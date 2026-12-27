package in.co.nbq.nbq_backend.listing.dto;

import java.util.List;

public record PaginatedResponse<T>(
        List<T> items,
        long totalItems,
        int totalPages,
        int currentPage,
        int pageSize
) {
}
