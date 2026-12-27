package in.co.nbq.nbq_backend.listing.entity;

import in.co.nbq.nbq_backend.listing.dto.ListingStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.math.BigDecimal;
import java.util.Map;
import java.util.UUID;

@Entity
@Table(
        name = "listings",
        indexes = {
                @Index(name = "idx_listings_status_created", columnList = "status, created_at"),
                @Index(name = "idx_listings_module_subcategory", columnList = "module, sub_category")
        }
)
@Getter
@Setter
@NoArgsConstructor
public class ListingEntity {
    @Id
    @Column(nullable = false, updatable = false)
    private UUID id;

    @Column(nullable = false, unique = true, length = 180)
    private String slug;

    @Column(nullable = false, length = 50)
    private String module;

    @Column(name = "sub_category", nullable = false, length = 120)
    private String subCategory;

    @Column(nullable = false, length = 300)
    private String title;

    @Column(nullable = false, columnDefinition = "text")
    private String summary;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private ListingStatus status;

    @Column(name = "admin_remarks", columnDefinition = "text")
    private String adminRemarks;

    @Column(name = "submitted_by", nullable = false, length = 120)
    private String submittedBy;

    @Column(nullable = false)
    private boolean featured;

    @Column(name = "numeric_price")
    private BigDecimal numericPrice;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "listing_payload", nullable = false, columnDefinition = "jsonb")
    private Map<String, Object> listingPayload;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
