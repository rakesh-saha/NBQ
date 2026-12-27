package in.co.nbq.nbq_backend.listing.dto;

import jakarta.validation.constraints.NotNull;

public record ListingStatusUpdateDto(
        @NotNull ListingStatus status,
        String adminRemarks
) {
}
