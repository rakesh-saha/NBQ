package in.co.nbq.nbq_backend.listing.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;

import java.util.List;

public record ListingContentBlockDto(
        @NotBlank String id,
        @Positive int order,
        @NotBlank String type,
        String heading,
        String body,
        List<String> images,
        String caption
) {
    public ListingContentBlockDto withImages(List<String> resolvedImages) {
        return new ListingContentBlockDto(id, order, type, heading, body, resolvedImages, caption);
    }
}
