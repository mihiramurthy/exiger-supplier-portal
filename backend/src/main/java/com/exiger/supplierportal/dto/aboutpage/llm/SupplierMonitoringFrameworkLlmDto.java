package com.exiger.supplierportal.dto.aboutpage.llm;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class SupplierMonitoringFrameworkLlmDto {
    private String area;
    private String monitoringFrequency;
    private String dataSource;
    private String owner;
}
