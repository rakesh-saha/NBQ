package in.co.nbq.nbq_backend.listing.service;

import in.co.nbq.nbq_backend.listing.dto.ListingContentBlockDto;
import in.co.nbq.nbq_backend.listing.dto.ListingRequestDto;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class ListingImageUploadService {
    private static final String UPLOAD_REFERENCE_PREFIX = "upload:";

    private final ListingImageStorageService imageStorageService;

    public ListingRequestDto persistUploadReferences(
            ListingRequestDto listing,
            Map<String, MultipartFile> multipartParts
    ) {
        Map<String, MultipartFile> imageParts = new HashMap<>(multipartParts);
        imageParts.remove("listing");

        Set<String> referencedParts = new HashSet<>();
        addUploadReference(listing.coverImage(), referencedParts);
        listing.blocks().stream()
                .map(ListingContentBlockDto::images)
                .filter(images -> images != null)
                .flatMap(List::stream)
                .forEach(reference -> addUploadReference(reference, referencedParts));

        if (!imageParts.keySet().equals(referencedParts)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Uploaded image parts must match the image references in the listing JSON."
            );
        }

        Map<String, String> storedUrls = new HashMap<>();
        String coverImage = resolveReference(listing.coverImage(), imageParts, storedUrls);
        List<ListingContentBlockDto> blocks = listing.blocks().stream()
                .map(block -> block.withImages(block.images() == null
                        ? null
                        : block.images().stream()
                                .map(reference -> resolveReference(reference, imageParts, storedUrls))
                                .toList()))
                .toList();

        return listing.withResolvedImages(coverImage, blocks);
    }

    private void addUploadReference(String reference, Set<String> references) {
        if (reference != null && reference.startsWith(UPLOAD_REFERENCE_PREFIX)) {
            references.add(reference.substring(UPLOAD_REFERENCE_PREFIX.length()));
        }
    }

    private String resolveReference(
            String reference,
            Map<String, MultipartFile> imageParts,
            Map<String, String> storedUrls
    ) {
        if (reference == null || !reference.startsWith(UPLOAD_REFERENCE_PREFIX)) {
            return reference;
        }

        String partName = reference.substring(UPLOAD_REFERENCE_PREFIX.length());
        return storedUrls.computeIfAbsent(partName, key -> {
            MultipartFile image = imageParts.get(key);
            if (image == null || image.isEmpty()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Missing uploaded image part: " + key
                );
            }
            return imageStorageService.store(image);
        });
    }
}
