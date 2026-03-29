package com.exiger.supplierportal.dto.clientsupplier.request;

import lombok.Data;
import jakarta.validation.constraints.NotBlank;
import io.swagger.v3.oas.annotations.media.Schema;

/**
 * DTO for receiving data to create a new client.
 * Requires the id and name of the client.
 */
@Schema(description = "Request object for creating a new client")
@Data
public class ClientRequest {
    @Schema(description = "Unique identifier for the client", example = "[client-id]")
    @NotBlank
    private String clientId;

    @Schema(description = "Name of the client company", example = "Test Client")
    @NotBlank
    private String clientName;
}
