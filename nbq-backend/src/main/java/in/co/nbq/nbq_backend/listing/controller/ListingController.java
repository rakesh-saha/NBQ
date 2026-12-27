package in.co.nbq.nbq_backend.listing.controller;

import in.co.nbq.nbq_backend.listing.dto.ListingRequestDto;
import in.co.nbq.nbq_backend.listing.dto.ListingResponseDto;
import in.co.nbq.nbq_backend.listing.dto.ListingStatusUpdateDto;
import in.co.nbq.nbq_backend.listing.dto.PaginatedResponse;
import in.co.nbq.nbq_backend.listing.service.ListingImageStorageService;
import in.co.nbq.nbq_backend.listing.service.ListingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.multipart.MultipartHttpServletRequest;

import java.time.Duration;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class ListingController {
    private final ListingService listingService;
    private final ListingImageStorageService imageStorageService;

    @PostMapping(value = "/listings", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ListingResponseDto> create(
            @Valid @RequestPart("listing") ListingRequestDto listing,
            MultipartHttpServletRequest request
    ) {
        ListingResponseDto created = listingService.create(listing, imageParts(request));
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/listings")
    public PaginatedResponse<ListingResponseDto> getListings(
            @RequestParam(required = false) String module,
            @RequestParam(required = false) String subCategory,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "newest") String sortBy,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "12") int pageSize,
            @RequestParam(defaultValue = "false") boolean includeUnapproved,
            @RequestParam Map<String, String> allParams
    ) {
        Map<String, String> filters = allParams.entrySet().stream()
                .filter(entry -> entry.getKey().startsWith("filter_"))
                .collect(Collectors.toMap(
                        entry -> entry.getKey().substring("filter_".length()),
                        Map.Entry::getValue
                ));
        return listingService.findListings(
                module,
                subCategory,
                search,
                sortBy,
                page,
                pageSize,
                includeUnapproved,
                filters
        );
    }

    @GetMapping("/listings/{slug}")
    public ListingResponseDto getListing(
            @PathVariable String slug,
            @RequestParam(defaultValue = "false") boolean includeUnapproved
    ) {
        return listingService.findBySlug(slug, includeUnapproved);
    }

    @PatchMapping(value = "/listings/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ListingResponseDto update(
            @PathVariable UUID id,
            @Valid @RequestPart("listing") ListingRequestDto listing,
            MultipartHttpServletRequest request
    ) {
        return listingService.update(id, listing, imageParts(request));
    }

    @PatchMapping(value = "/admin/listings/{id}/status", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ListingResponseDto updateStatus(
            @PathVariable UUID id,
            @Valid @RequestBody ListingStatusUpdateDto update
    ) {
        return listingService.updateStatus(id, update.status(), update.adminRemarks());
    }

    @DeleteMapping("/listings/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        listingService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/listing-images/{filename}")
    public ResponseEntity<?> getImage(@PathVariable String filename) {
        ListingImageStorageService.StoredImage image = imageStorageService.load(filename);
        return ResponseEntity.ok()
                .contentType(image.contentType())
                .cacheControl(CacheControl.maxAge(Duration.ofDays(1)).cachePublic())
                .body(image.resource());
    }

    private Map<String, MultipartFile> imageParts(MultipartHttpServletRequest request) {
        Map<String, MultipartFile> parts = new HashMap<>(request.getFileMap());
        parts.remove("listing");
        return parts;
    }
}
