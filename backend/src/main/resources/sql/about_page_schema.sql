-- =====================================================
-- Supplier About Page / Capability & Risk Profile Schema
-- =====================================================

CREATE TABLE supplier_about_page_profile (
    id BIGSERIAL PRIMARY KEY,
    client_supplier_id BIGINT NOT NULL UNIQUE,
    supplier_id VARCHAR(255) NOT NULL,
    template_version VARCHAR(100),
    overall_criticality_tier VARCHAR(50),
    composite_risk_score DECIMAL(8, 3),
    overall_supplier_risk_tier VARCHAR(50),
    recommended_action VARCHAR(255),
    executive_summary TEXT,
    created_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ,
    CONSTRAINT fk_sapp_client_supplier
        FOREIGN KEY (client_supplier_id)
        REFERENCES client_supplier (id)
        ON DELETE CASCADE
);

CREATE INDEX idx_sapp_supplier_id
    ON supplier_about_page_profile (supplier_id);

CREATE TABLE supplier_legal_identity (
    id BIGSERIAL PRIMARY KEY,
    profile_id BIGINT NOT NULL UNIQUE,
    legal_name VARCHAR(255),
    dba_names TEXT,
    registration_numbers TEXT,
    duns_uei VARCHAR(255),
    tax_id VARCHAR(255),
    country_of_incorporation VARCHAR(100),
    year_established INT,
    ownership_type VARCHAR(100),
    parent_company VARCHAR(255),
    sanctions_screening_status VARCHAR(100),
    adverse_media_screening_status VARCHAR(100),
    CONSTRAINT fk_sli_profile
        FOREIGN KEY (profile_id)
        REFERENCES supplier_about_page_profile (id)
        ON DELETE CASCADE
);

CREATE TABLE supplier_ultimate_beneficial_owner (
    id BIGSERIAL PRIMARY KEY,
    legal_identity_id BIGINT NOT NULL,
    owner_name VARCHAR(255) NOT NULL,
    ownership_percentage DECIMAL(5, 2),
    risk_flags TEXT,
    CONSTRAINT fk_subo_legal_identity
        FOREIGN KEY (legal_identity_id)
        REFERENCES supplier_legal_identity (id)
        ON DELETE CASCADE
);

CREATE TABLE supplier_corporate_structure_entry (
    id BIGSERIAL PRIMARY KEY,
    profile_id BIGINT NOT NULL,
    entity_name VARCHAR(255) NOT NULL,
    jurisdiction VARCHAR(150),
    function_role VARCHAR(150),
    ownership_percentage DECIMAL(5, 2),
    risk_flags TEXT,
    CONSTRAINT fk_scse_profile
        FOREIGN KEY (profile_id)
        REFERENCES supplier_about_page_profile (id)
        ON DELETE CASCADE
);

CREATE TABLE supplier_service_product_classification (
    id BIGSERIAL PRIMARY KEY,
    profile_id BIGINT NOT NULL UNIQUE,
    primary_service_category VARCHAR(255),
    subcategory VARCHAR(255),
    naics_industry_code VARCHAR(100),
    strategic_supplier_type VARCHAR(150),
    sole_source BOOLEAN,
    CONSTRAINT fk_sspc_profile
        FOREIGN KEY (profile_id)
        REFERENCES supplier_about_page_profile (id)
        ON DELETE CASCADE
);

CREATE TABLE supplier_criticality_factor (
    id BIGSERIAL PRIMARY KEY,
    profile_id BIGINT NOT NULL,
    factor_name VARCHAR(150) NOT NULL,
    rating INT,
    rationale TEXT,
    CONSTRAINT chk_scf_rating_range CHECK (rating BETWEEN 1 AND 5),
    CONSTRAINT fk_scf_profile
        FOREIGN KEY (profile_id)
        REFERENCES supplier_about_page_profile (id)
        ON DELETE CASCADE
);

CREATE TABLE supplier_capability (
    id BIGSERIAL PRIMARY KEY,
    profile_id BIGINT NOT NULL,
    capability_domain VARCHAR(255) NOT NULL,
    description TEXT,
    in_house_or_outsourced VARCHAR(100),
    location VARCHAR(255),
    capacity_highlights TEXT,
    CONSTRAINT fk_scap_profile
        FOREIGN KEY (profile_id)
        REFERENCES supplier_about_page_profile (id)
        ON DELETE CASCADE
);

CREATE TABLE supplier_technical_depth (
    id BIGSERIAL PRIMARY KEY,
    profile_id BIGINT NOT NULL,
    capability_name VARCHAR(255) NOT NULL,
    key_specs TEXT,
    standards_systems TEXT,
    redundancy_details TEXT,
    CONSTRAINT fk_std_profile
        FOREIGN KEY (profile_id)
        REFERENCES supplier_about_page_profile (id)
        ON DELETE CASCADE
);

CREATE TABLE supplier_operational_resilience_control (
    id BIGSERIAL PRIMARY KEY,
    profile_id BIGINT NOT NULL,
    control_area VARCHAR(150) NOT NULL,
    status VARCHAR(100),
    evidence TEXT,
    residual_risk VARCHAR(100),
    CONSTRAINT fk_sorc_profile
        FOREIGN KEY (profile_id)
        REFERENCES supplier_about_page_profile (id)
        ON DELETE CASCADE
);

CREATE TABLE supplier_risk_assessment (
    id BIGSERIAL PRIMARY KEY,
    profile_id BIGINT NOT NULL,
    risk_domain VARCHAR(100) NOT NULL,
    area_or_metric VARCHAR(255),
    status_or_data TEXT,
    risk_level VARCHAR(100),
    source_or_evidence TEXT,
    CONSTRAINT fk_sra_profile
        FOREIGN KEY (profile_id)
        REFERENCES supplier_about_page_profile (id)
        ON DELETE CASCADE
);

CREATE TABLE supplier_inherent_residual_risk (
    id BIGSERIAL PRIMARY KEY,
    profile_id BIGINT NOT NULL,
    risk_domain VARCHAR(100) NOT NULL,
    inherent_risk VARCHAR(100),
    control_strength_or_controls_present TEXT,
    residual_risk VARCHAR(100),
    CONSTRAINT fk_sirr_profile
        FOREIGN KEY (profile_id)
        REFERENCES supplier_about_page_profile (id)
        ON DELETE CASCADE
);

CREATE TABLE supplier_fourth_party_exposure (
    id BIGSERIAL PRIMARY KEY,
    profile_id BIGINT NOT NULL,
    category VARCHAR(150) NOT NULL,
    details TEXT,
    CONSTRAINT fk_sfpe_profile
        FOREIGN KEY (profile_id)
        REFERENCES supplier_about_page_profile (id)
        ON DELETE CASCADE
);

CREATE TABLE supplier_monitoring_framework (
    id BIGSERIAL PRIMARY KEY,
    profile_id BIGINT NOT NULL,
    area VARCHAR(150) NOT NULL,
    monitoring_frequency VARCHAR(100),
    data_source VARCHAR(255),
    owner VARCHAR(150),
    CONSTRAINT fk_smf_profile
        FOREIGN KEY (profile_id)
        REFERENCES supplier_about_page_profile (id)
        ON DELETE CASCADE
);

CREATE TABLE supplier_domain_weighted_score (
    id BIGSERIAL PRIMARY KEY,
    profile_id BIGINT NOT NULL,
    domain VARCHAR(100) NOT NULL,
    weight_percentage DECIMAL(5, 2),
    score DECIMAL(5, 2),
    weighted_total DECIMAL(8, 3),
    CONSTRAINT uq_sdws_profile_domain UNIQUE (profile_id, domain),
    CONSTRAINT fk_sdws_profile
        FOREIGN KEY (profile_id)
        REFERENCES supplier_about_page_profile (id)
        ON DELETE CASCADE
);

CREATE TABLE supplier_mitigation_plan_item (
    id BIGSERIAL PRIMARY KEY,
    profile_id BIGINT NOT NULL,
    risk_identified TEXT NOT NULL,
    mitigation_action TEXT,
    owner VARCHAR(150),
    deadline_date DATE,
    status VARCHAR(100),
    CONSTRAINT fk_smpi_profile
        FOREIGN KEY (profile_id)
        REFERENCES supplier_about_page_profile (id)
        ON DELETE CASCADE
);
