package in.co.nbq.nbq_backend.listing.repository;

import in.co.nbq.nbq_backend.listing.entity.ListingEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.Optional;
import java.util.UUID;

public interface ListingRepository extends JpaRepository<ListingEntity, UUID>,
        JpaSpecificationExecutor<ListingEntity> {
    boolean existsBySlug(String slug);

    Optional<ListingEntity> findBySlug(String slug);
}
