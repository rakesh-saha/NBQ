package in.co.nbq.nbq_backend.listing.mapper;

import in.co.nbq.nbq_backend.listing.dto.ListingRequestDto;
import in.co.nbq.nbq_backend.listing.dto.ListingResponseDto;
import in.co.nbq.nbq_backend.listing.dto.ListingStatus;
import in.co.nbq.nbq_backend.listing.entity.ListingEntity;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class ListingMapper {
    private static final TypeReference<Map<String, Object>> PAYLOAD_TYPE = new TypeReference<>() {
    };

    private final ObjectMapper objectMapper;

    public ListingEntity toNewEntity(ListingRequestDto request) {
        ListingEntity entity = new ListingEntity();
        entity.setId(UUID.randomUUID());
        entity.setCreatedAt(Instant.now());
        entity.setUpdatedAt(entity.getCreatedAt());
        entity.setStatus(ListingStatus.PENDING);
        entity.setAdminRemarks(null);
        applyRequest(entity, request);
        storePayload(entity, request);
        return entity;
    }

    public void updateEntity(ListingEntity entity, ListingRequestDto request) {
        entity.setUpdatedAt(Instant.now());
        applyRequest(entity, request);
        storePayload(entity, request);
    }

    public ListingResponseDto toResponse(ListingEntity entity) {
        ListingRequestDto request = objectMapper.convertValue(
                entity.getListingPayload(),
                ListingRequestDto.class
        );
        return new ListingResponseDto(
                entity.getId().toString(),
                entity.getSlug(),
                entity.getModule(),
                entity.getSubCategory(),
                entity.getTitle(),
                entity.getSummary(),
                request.location(),
                request.coverImage(),
                request.gallery(),
                request.seoTags(),
                request.attributes(),
                request.blocks(),
                request.contact(),
                entity.getStatus(),
                entity.getAdminRemarks(),
                entity.getSubmittedBy(),
                entity.isFeatured(),
                request.safetyLevel(),
                request.safetyNotes(),
                entity.getCreatedAt(),
                entity.getUpdatedAt()
        );
    }

    private void applyRequest(ListingEntity entity, ListingRequestDto request) {
        entity.setSlug(request.slug());
        entity.setModule(request.module());
        entity.setSubCategory(request.subCategory());
        entity.setTitle(request.title());
        entity.setSummary(request.summary());
        entity.setSubmittedBy(request.submittedBy());
        entity.setFeatured(Boolean.TRUE.equals(request.isFeatured()));
        entity.setNumericPrice(numericPrice(request.attributes()));
    }

    private BigDecimal numericPrice(Map<String, Object> attributes) {
        Object value = attributes.get("numericPrice");
        if (value == null) {
            return null;
        }
        try {
            return new BigDecimal(value.toString());
        } catch (NumberFormatException exception) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "The numericPrice listing attribute must be a valid number.",
                    exception
            );
        }
    }

    private void storePayload(ListingEntity entity, ListingRequestDto request) {
        Map<String, Object> payload = objectMapper.convertValue(request, PAYLOAD_TYPE);
        payload.put("status", entity.getStatus().name());
        payload.put("submittedBy", entity.getSubmittedBy());
        entity.setListingPayload(payload);
    }
}
