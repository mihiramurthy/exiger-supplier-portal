package com.exiger.supplierportal.controller.exiger;

import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCCompanyResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCComponentResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCLocationResponse;
import com.exiger.supplierportal.exception.ExigerServiceUnavailableException;
import com.exiger.supplierportal.service.exiger.ExigerSCCService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.Pattern;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Exiger SCC API", description = "Operations for Exiger SCC reference lookups")
@RestController
@RequestMapping("/api/exiger/scc")
@RequiredArgsConstructor
@Slf4j
public class ExigerSCCController {

    private final ExigerSCCService exigerSCCService;

    @Operation(summary = "Get component by reference ID")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Component found"),
            @ApiResponse(responseCode = "400", description = "Invalid client/reference ID"),
            @ApiResponse(responseCode = "404", description = "Component not found"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/client/{clientId}/component/{referenceId}")
    public ResponseEntity<ExigerSCCComponentResponse> getComponentByReferenceId(
            @PathVariable
            @Pattern(regexp = "^[A-Za-z0-9_-]+$", message = "Client ID contains invalid characters")
            String clientId,
            @PathVariable
            @Pattern(regexp = "^[A-Za-z0-9_-]+$", message = "Reference ID contains invalid characters")
            String referenceId) {

                if (!isValidIdentifier(clientId) || !isValidIdentifier(referenceId)) {
                        return ResponseEntity.badRequest().build();
                }

                try {
                        return exigerSCCService.getComponentByReferenceId(clientId, referenceId)
                                        .map(ResponseEntity::ok)
                                        .orElseGet(() -> ResponseEntity.notFound().build());
                } catch (IllegalArgumentException ex) {
                        log.warn("Invalid SCC component lookup request for clientId={} referenceId={}", clientId, referenceId, ex);
                        return ResponseEntity.badRequest().build();
                } catch (ExigerServiceUnavailableException ex) {
                        log.error("SCC component lookup failed for clientId={} referenceId={}", clientId, referenceId, ex);
                        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
                }
    }

    @Operation(summary = "Get location by reference ID")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Location found"),
            @ApiResponse(responseCode = "400", description = "Invalid client/reference ID"),
            @ApiResponse(responseCode = "404", description = "Location not found"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/client/{clientId}/location/{referenceId}")
    public ResponseEntity<ExigerSCCLocationResponse> getLocationByReferenceId(
            @PathVariable
            @Pattern(regexp = "^[A-Za-z0-9_-]+$", message = "Client ID contains invalid characters")
            String clientId,
            @PathVariable
            @Pattern(regexp = "^[A-Za-z0-9_-]+$", message = "Reference ID contains invalid characters")
            String referenceId) {

                if (!isValidIdentifier(clientId) || !isValidIdentifier(referenceId)) {
                        return ResponseEntity.badRequest().build();
                }

                try {
                        return exigerSCCService.getLocationByReferenceId(clientId, referenceId)
                                        .map(ResponseEntity::ok)
                                        .orElseGet(() -> ResponseEntity.notFound().build());
                } catch (IllegalArgumentException ex) {
                        log.warn("Invalid SCC location lookup request for clientId={} referenceId={}", clientId, referenceId, ex);
                        return ResponseEntity.badRequest().build();
                } catch (ExigerServiceUnavailableException ex) {
                        log.error("SCC location lookup failed for clientId={} referenceId={}", clientId, referenceId, ex);
                        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
                }
    }

    @Operation(summary = "Get company by reference ID")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Company found"),
            @ApiResponse(responseCode = "400", description = "Invalid client/reference ID"),
            @ApiResponse(responseCode = "404", description = "Company not found"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/client/{clientId}/company/{referenceId}")
    public ResponseEntity<ExigerSCCCompanyResponse> getCompanyByReferenceId(
            @PathVariable
            @Pattern(regexp = "^[A-Za-z0-9_-]+$", message = "Client ID contains invalid characters")
            String clientId,
            @PathVariable
            @Pattern(regexp = "^[A-Za-z0-9_-]+$", message = "Reference ID contains invalid characters")
            String referenceId) {

                if (!isValidIdentifier(clientId) || !isValidIdentifier(referenceId)) {
                        return ResponseEntity.badRequest().build();
                }

                try {
                        return exigerSCCService.getCompanyByReferenceId(clientId, referenceId)
                                        .map(ResponseEntity::ok)
                                        .orElseGet(() -> ResponseEntity.notFound().build());
                } catch (IllegalArgumentException ex) {
                        log.warn("Invalid SCC company lookup request for clientId={} referenceId={}", clientId, referenceId, ex);
                        return ResponseEntity.badRequest().build();
                } catch (ExigerServiceUnavailableException ex) {
                        log.error("SCC company lookup failed for clientId={} referenceId={}", clientId, referenceId, ex);
                        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
                }
    }

        private boolean isValidIdentifier(String value) {
                return value != null && !value.isBlank() && value.matches("^[A-Za-z0-9_-]+$");
        }
}
