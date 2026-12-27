package in.co.nbq.nbq_backend.listing.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;
import java.util.Map;

public record ListingRequestDto(
        @NotBlank @Size(max = 180) String slug,
        @NotBlank @Size(max = 50) String module,
        @NotBlank @Size(max = 120) String subCategory,
        @NotBlank @Size(max = 300) String title,
        @NotBlank String summary,
        @NotNull @Valid ListingLocationDto location,
        @NotBlank String coverImage,
        @NotNull List<String> gallery,
        @NotNull @Size(max = 30) List<@Size(max = 50) String> seoTags,
        @NotNull Map<String, Object> attributes,
        @NotNull List<@Valid ListingContentBlockDto> blocks,
        @NotNull @Valid ListingContactDto contact,
        ListingStatus status,
        @NotBlank String submittedBy,
        Boolean isFeatured,
        String safetyLevel,
        String safetyNotes
) {
    public ListingRequestDto withResolvedImages(
            String resolvedCoverImage,
            List<ListingContentBlockDto> resolvedBlocks
    ) {
        return new ListingRequestDto(
                slug,
                module,
                subCategory,
                title,
                summary,
                location,
                resolvedCoverImage,
                gallery,
                seoTags,
                attributes,
                resolvedBlocks,
                contact,
                status,
                submittedBy,
                isFeatured,
                safetyLevel,
                safetyNotes
        );
    }

    public ListingRequestDto withServerValues(ListingStatus resolvedStatus, String resolvedSubmitter) {
        return new ListingRequestDto(
                slug,
                module,
                subCategory,
                title,
                summary,
                location,
                coverImage,
                gallery,
                seoTags,
                attributes,
                blocks,
                contact,
                resolvedStatus,
                resolvedSubmitter,
                isFeatured,
                safetyLevel,
                safetyNotes
        );
    }
}
