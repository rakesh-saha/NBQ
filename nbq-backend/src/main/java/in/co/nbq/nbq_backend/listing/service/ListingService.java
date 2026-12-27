package in.co.nbq.nbq_backend.listing.service;

import in.co.nbq.nbq_backend.listing.dto.ListingRequestDto;
import in.co.nbq.nbq_backend.listing.dto.ListingResponseDto;
import in.co.nbq.nbq_backend.listing.dto.ListingStatus;
import in.co.nbq.nbq_backend.listing.dto.PaginatedResponse;
import in.co.nbq.nbq_backend.listing.entity.ListingEntity;
import in.co.nbq.nbq_backend.listing.mapper.ListingMapper;
import in.co.nbq.nbq_backend.listing.repository.ListingRepository;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Expression;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ListingService {
    private final ListingRepository listingRepository;
    private final ListingMapper listingMapper;
    private final ListingImageUploadService imageUploadService;
    private final ListingImageStorageService imageStorageService;

    public ListingResponseDto create(
            ListingRequestDto request,
            Map<String, MultipartFile> imageParts
    ) {
        if (listingRepository.existsBySlug(request.slug())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "A listing with this slug already exists.");
        }

        ListingRequestDto listingWithStoredImages =
                imageUploadService.persistUploadReferences(request, imageParts);
        ListingEntity entity = listingRepository.save(listingMapper.toNewEntity(listingWithStoredImages));
        return listingMapper.toResponse(entity);
    }

    public PaginatedResponse<ListingResponseDto> findListings(
            String module,
            String subCategory,
            String search,
            String sortBy,
            int page,
            int pageSize,
            boolean includeUnapproved,
            Map<String, String> filters
    ) {
        int normalizedPage = Math.max(page, 1);
        int normalizedPageSize = Math.min(Math.max(pageSize, 1), 100);
        Sort sort = "featured".equalsIgnoreCase(sortBy)
                ? Sort.by(Sort.Order.desc("featured"), Sort.Order.desc("updatedAt"))
                : "title_asc".equalsIgnoreCase(sortBy)
                        ? Sort.by(Sort.Order.asc("title"))
                        : "price_asc".equalsIgnoreCase(sortBy)
                                ? Sort.by(Sort.Order.asc("numericPrice").nullsFirst())
                                : "price_desc".equalsIgnoreCase(sortBy)
                                        ? Sort.by(Sort.Order.desc("numericPrice").nullsLast())
                                        : Sort.by(Sort.Order.desc("updatedAt"));
        Pageable pageable = PageRequest.of(normalizedPage - 1, normalizedPageSize, sort);

        Specification<ListingEntity> specification = (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (!includeUnapproved) {
                predicates.add(criteriaBuilder.equal(root.get("status"), ListingStatus.APPROVED));
            }
            if (module != null && !module.isBlank()) {
                predicates.add(criteriaBuilder.equal(root.get("module"), module));
            }
            if (subCategory != null && !subCategory.isBlank()) {
                predicates.add(criteriaBuilder.equal(
                        criteriaBuilder.lower(root.get("subCategory")),
                        subCategory.toLowerCase(Locale.ROOT)
                ));
            }
            if (search != null && !search.isBlank()) {
                String searchTerm = "%" + search.toLowerCase(Locale.ROOT) + "%";
                Expression<String> district = payloadText(root, criteriaBuilder, "location", "district");
                Expression<String> locality = payloadText(root, criteriaBuilder, "location", "locality");
                Expression<String> tags = payloadText(root, criteriaBuilder, "seoTags");
                predicates.add(criteriaBuilder.or(
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("title")), searchTerm),
                        criteriaBuilder.like(criteriaBuilder.lower(root.get("summary")), searchTerm),
                        criteriaBuilder.like(criteriaBuilder.lower(district), searchTerm),
                        criteriaBuilder.like(criteriaBuilder.lower(locality), searchTerm),
                        criteriaBuilder.like(criteriaBuilder.lower(tags), searchTerm)
                ));
            }
            if (filters != null) {
                filters.forEach((key, value) -> {
                    if (value == null || value.isBlank()) {
                        return;
                    }
                    Expression<String> field = switch (key) {
                        case "district" -> payloadText(root, criteriaBuilder, "location", "district");
                        case "safetyLevel" -> payloadText(root, criteriaBuilder, "safetyLevel");
                        default -> payloadText(root, criteriaBuilder, "attributes", key);
                    };
                    predicates.add(criteriaBuilder.equal(
                            criteriaBuilder.lower(field),
                            value.toLowerCase(Locale.ROOT)
                    ));
                });
            }
            return criteriaBuilder.and(predicates.toArray(Predicate[]::new));
        };

        Page<ListingEntity> result = listingRepository.findAll(specification, pageable);
        return new PaginatedResponse<>(
                result.getContent().stream().map(listingMapper::toResponse).toList(),
                result.getTotalElements(),
                result.getTotalPages(),
                result.getNumber() + 1,
                result.getSize()
        );
    }

    private Expression<String> payloadText(
            jakarta.persistence.criteria.Root<ListingEntity> root,
            jakarta.persistence.criteria.CriteriaBuilder criteriaBuilder,
            String... path
    ) {
        Expression<?>[] arguments = new Expression<?>[path.length + 1];
        arguments[0] = root.get("listingPayload");
        for (int index = 0; index < path.length; index++) {
            arguments[index + 1] = criteriaBuilder.literal(path[index]);
        }
        return criteriaBuilder.function("jsonb_extract_path_text", String.class, arguments);
    }

    public ListingResponseDto findBySlug(String slug, boolean includeUnapproved) {
        ListingEntity entity = listingRepository.findBySlug(slug)
                .filter(listing -> includeUnapproved || listing.getStatus() == ListingStatus.APPROVED)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Listing not found."));
        return listingMapper.toResponse(entity);
    }

    public ListingResponseDto update(
            UUID id,
            ListingRequestDto request,
            Map<String, MultipartFile> imageParts
    ) {
        ListingEntity entity = listingRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Listing not found."));
        ListingResponseDto previous = listingMapper.toResponse(entity);
        ListingRequestDto listingWithStoredImages =
                imageUploadService.persistUploadReferences(request, imageParts)
                        .withServerValues(entity.getStatus(), entity.getSubmittedBy());

        listingMapper.updateEntity(entity, listingWithStoredImages);
        ListingEntity saved = listingRepository.save(entity);
        ListingResponseDto updated = listingMapper.toResponse(saved);
        imageStorageService.deleteImagesNoLongerUsed(previous, updated);
        return updated;
    }

    public ListingResponseDto updateStatus(UUID id, ListingStatus status, String adminRemarks) {
        ListingEntity entity = listingRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Listing not found."));
        entity.setStatus(status);
        entity.setAdminRemarks(adminRemarks);
        entity.setUpdatedAt(java.time.Instant.now());
        ListingEntity saved = listingRepository.save(entity);
        return listingMapper.toResponse(saved);
    }

    public void delete(UUID id) {
        ListingEntity entity = listingRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Listing not found."));
        ListingResponseDto previous = listingMapper.toResponse(entity);
        listingRepository.delete(entity);
        imageStorageService.deleteListingImages(previous);
    }
}
