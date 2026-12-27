package in.co.nbq.nbq_backend.listing.dto;

import jakarta.validation.constraints.NotBlank;

public record ListingContactDto(
        @NotBlank String name,
        @NotBlank String phone,
        String email,
        String whatsapp
) {
}
