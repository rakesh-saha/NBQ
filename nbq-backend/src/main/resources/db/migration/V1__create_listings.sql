CREATE TABLE listings
(
    id              UUID PRIMARY KEY,
    slug            VARCHAR(180) NOT NULL UNIQUE,
    module          VARCHAR(50) NOT NULL,
    sub_category    VARCHAR(120) NOT NULL,
    title           VARCHAR(300) NOT NULL,
    summary         TEXT NOT NULL,
    status          VARCHAR(40) NOT NULL,
    admin_remarks   TEXT,
    submitted_by    VARCHAR(120) NOT NULL,
    featured        BOOLEAN NOT NULL DEFAULT FALSE,
    listing_payload JSONB NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL,
    updated_at      TIMESTAMPTZ NOT NULL
);

CREATE INDEX idx_listings_status_created ON listings (status, created_at DESC);
CREATE INDEX idx_listings_module_subcategory ON listings (module, sub_category);
