package com.exiger.supplierportal.dto.clientsupplier.response;

import lombok.Data;
import io.swagger.v3.oas.annotations.media.Schema;

/**
 * DTO for sending token verification result data from GET /api/register/verify-token.
 * Returns the client name associated with a valid registration token.
 */
@Schema(description = "Response object containing token verification result data from GET /api/register/verify-token")
@Data
public class TokenVerificationResponse {
    @Schema(description = "Client name associated with the registration token", example = "Home Depot")
    private String clientName;
}

