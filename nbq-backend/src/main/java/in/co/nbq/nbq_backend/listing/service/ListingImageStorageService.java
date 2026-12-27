package in.co.nbq.nbq_backend.listing.service;

import in.co.nbq.nbq_backend.listing.dto.ListingContentBlockDto;
import in.co.nbq.nbq_backend.listing.dto.ListingResponseDto;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import software.amazon.awssdk.core.exception.SdkException;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
public class ListingImageStorageService {
    private static final String IMAGE_URL_PREFIX = "/api/v1/listing-images/";
    private static final String STORED_FILENAME_PATTERN = "[0-9a-fA-F-]{36}\\.(jpg|png|webp)";
    private static final String STORED_R2_KEY_PATTERN = "listings/[0-9a-fA-F-]{36}\\.(jpg|png|webp)";

    private final Path uploadDirectory;
    private final boolean r2Enabled;
    private final String r2Bucket;
    private final String r2PublicBaseUrl;
    private final S3Client s3Client;

    public ListingImageStorageService(
            @Value("${nbq.upload-dir:uploads}") String uploadDirectory,
            @Value("${nbq.image-storage.provider:local}") String storageProvider,
            @Value("${nbq.r2.bucket:}") String r2Bucket,
            @Value("${nbq.r2.public-base-url:}") String r2PublicBaseUrl,
            ObjectProvider<S3Client> s3ClientProvider
    ) {
        this.uploadDirectory = Path.of(uploadDirectory).toAbsolutePath().normalize();
        if (!"local".equalsIgnoreCase(storageProvider) && !"r2".equalsIgnoreCase(storageProvider)) {
            throw new IllegalStateException("nbq.image-storage.provider must be either 'local' or 'r2'.");
        }
        this.r2Enabled = "r2".equalsIgnoreCase(storageProvider);
        this.r2Bucket = r2Bucket;
        this.r2PublicBaseUrl = r2PublicBaseUrl.replaceAll("/+$", "");
        this.s3Client = s3ClientProvider.getIfAvailable();
        if (r2Enabled && s3Client == null) {
            throw new IllegalStateException("Cloudflare R2 is enabled but its S3 client is not configured.");
        }
    }

    public String store(MultipartFile image) {
        if (image.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Uploaded image is empty.");
        }

        String extension = extensionFor(image.getContentType());
        String filename = UUID.randomUUID() + extension;
        if (r2Enabled) {
            String key = "listings/" + filename;
            try (InputStream inputStream = image.getInputStream()) {
                s3Client.putObject(
                        PutObjectRequest.builder()
                                .bucket(r2Bucket)
                                .key(key)
                                .contentType(image.getContentType())
                                .cacheControl("public, max-age=31536000, immutable")
                                .build(),
                        RequestBody.fromInputStream(inputStream, image.getSize())
                );
                return r2PublicBaseUrl + "/" + key;
            } catch (IOException | SdkException exception) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "Unable to store uploaded image in Cloudflare R2.",
                        exception
                );
            }
        }

        Path destination = uploadDirectory.resolve(filename).normalize();
        if (!destination.startsWith(uploadDirectory)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid image path.");
        }

        try {
            Files.createDirectories(uploadDirectory);
            try (var inputStream = image.getInputStream()) {
                Files.copy(inputStream, destination);
            }
            return IMAGE_URL_PREFIX + filename;
        } catch (IOException exception) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to store uploaded image.",
                    exception
            );
        }
    }

    public StoredImage load(String filename) {
        if (!filename.matches(STORED_FILENAME_PATTERN)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Image not found.");
        }

        Path imagePath = uploadDirectory.resolve(filename).normalize();
        if (!imagePath.startsWith(uploadDirectory) || !Files.isRegularFile(imagePath)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Image not found.");
        }
        return new StoredImage(new FileSystemResource(imagePath), mediaTypeFor(filename));
    }

    public void deleteListingImages(ListingResponseDto listing) {
        deleteImageNames(imageNames(listing));
    }

    public void deleteImagesNoLongerUsed(ListingResponseDto oldListing, ListingResponseDto newListing) {
        Set<String> oldNames = imageNames(oldListing);
        oldNames.removeAll(imageNames(newListing));
        deleteImageNames(oldNames);
    }

    private Set<String> imageNames(ListingResponseDto listing) {
        Set<String> names = new HashSet<>();
        addImageName(listing.coverImage(), names);
        if (listing.gallery() != null) {
            listing.gallery().forEach(url -> addImageName(url, names));
        }
        if (listing.blocks() != null) {
            listing.blocks().stream()
                    .map(ListingContentBlockDto::images)
                    .filter(images -> images != null)
                    .flatMap(List::stream)
                    .forEach(url -> addImageName(url, names));
        }
        return names;
    }

    private void addImageName(String imageUrl, Set<String> names) {
        if (imageUrl == null) {
            return;
        }
        if (imageUrl.startsWith(IMAGE_URL_PREFIX)) {
            String filename = imageUrl.substring(IMAGE_URL_PREFIX.length());
            if (filename.matches(STORED_FILENAME_PATTERN)) {
                names.add(filename);
            }
            return;
        }

        String publicUrlPrefix = r2PublicBaseUrl + "/";
        if (!r2PublicBaseUrl.isBlank() && imageUrl.startsWith(publicUrlPrefix)) {
            String key = imageUrl.substring(publicUrlPrefix.length());
            if (key.matches(STORED_R2_KEY_PATTERN)) {
                names.add(key);
            }
        }
    }

    private void deleteImageNames(Set<String> imageKeys) {
        for (String imageKey : imageKeys) {
            if (imageKey.matches(STORED_R2_KEY_PATTERN)) {
                if (s3Client == null) {
                    throw new ResponseStatusException(
                            HttpStatus.SERVICE_UNAVAILABLE,
                            "Cannot delete an R2 image while Cloudflare R2 is not configured."
                    );
                }
                try {
                    s3Client.deleteObject(DeleteObjectRequest.builder()
                            .bucket(r2Bucket)
                            .key(imageKey)
                            .build());
                } catch (SdkException exception) {
                    throw new ResponseStatusException(
                            HttpStatus.BAD_GATEWAY,
                            "Unable to delete image from Cloudflare R2.",
                            exception
                    );
                }
                continue;
            }
            try {
                Files.deleteIfExists(uploadDirectory.resolve(imageKey).normalize());
            } catch (IOException exception) {
                throw new ResponseStatusException(
                        HttpStatus.INTERNAL_SERVER_ERROR,
                        "Unable to delete stored image.",
                        exception
                );
            }
        }
    }

    private String extensionFor(String contentType) {
        if (contentType == null) {
            throw new ResponseStatusException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "Image type is missing.");
        }
        return switch (contentType.toLowerCase(Locale.ROOT)) {
            case "image/jpeg" -> ".jpg";
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            default -> throw new ResponseStatusException(
                    HttpStatus.UNSUPPORTED_MEDIA_TYPE,
                    "Only JPEG, PNG, and WebP images are supported."
            );
        };
    }

    private MediaType mediaTypeFor(String filename) {
        if (filename.endsWith(".jpg")) return MediaType.IMAGE_JPEG;
        if (filename.endsWith(".png")) return MediaType.IMAGE_PNG;
        return MediaType.parseMediaType("image/webp");
    }

    public record StoredImage(Resource resource, MediaType contentType) {
    }
}
