package in.co.nbq.nbq_backend.listing.dto;

import java.time.Instant;
import java.util.List;
import java.util.Map;

public record ListingResponseDto(
        String id,
        String slug,
        String module,
        String subCategory,
        String title,
        String summary,
        ListingLocationDto location,
        String coverImage,
        List<String> gallery,
        List<String> seoTags,
        Map<String, Object> attributes,
        List<ListingContentBlockDto> blocks,
        ListingContactDto contact,
        ListingStatus status,
        String adminRemarks,
        String submittedBy,
        Boolean isFeatured,
        String safetyLevel,
        String safetyNotes,
        Instant createdAt,
        Instant updatedAt
) {
}
