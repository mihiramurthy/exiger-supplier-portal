CREATE TABLE supplier_field_override (
    id BIGSERIAL PRIMARY KEY,
    profile_id BIGINT NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id BIGINT NOT NULL,
    field_name VARCHAR(100) NOT NULL,
    user_overridden BOOLEAN NOT NULL DEFAULT TRUE,
    confidence DECIMAL(3,2) NOT NULL DEFAULT 1.00,
    overridden_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_field_override UNIQUE(entity_type, entity_id, field_name),
    CONSTRAINT fk_fo_profile FOREIGN KEY (profile_id)
        REFERENCES supplier_about_page_profile(id) ON DELETE CASCADE
);
