package in.co.nbq.nbq_backend.listing.dto;

import jakarta.validation.constraints.NotBlank;

public record ListingLocationDto(
        @NotBlank String district,
        @NotBlank String locality,
        String googleMapsUrl,
        CoordinatesDto coordinates
) {
}
