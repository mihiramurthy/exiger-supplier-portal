package com.exiger.supplierportal.dto.clientsupplier.response;

import java.util.List;
import java.util.Map;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

@Schema(description = "Exiger third-party response payload")
@Data
public class ExigerThirdPartyDataResponse {

    @Schema(description = "Third-party data records from Exiger")
    private List<Map<String, Object>> data;
}
