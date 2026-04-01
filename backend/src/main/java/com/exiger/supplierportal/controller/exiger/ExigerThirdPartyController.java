package com.exiger.supplierportal.controller.exiger;


import com.exiger.supplierportal.dto.clientsupplier.response.ExigerThirdPartyDataResponse;
import com.exiger.supplierportal.service.exiger.ExigerThirdPartyService;
import com.fasterxml.jackson.databind.JsonNode;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.Pattern;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;


@Tag(name = "Exiger API", description = "Operations for accessing Exiger third-party reports")
@RestController
@RequestMapping("/api/exiger")
@Validated
@RequiredArgsConstructor
public class ExigerThirdPartyController {

   private final ExigerThirdPartyService exigerService;

   @Operation(
       summary = "Get third-party reports for client based on client ID",
       description = "Fetches third-party report data from the Exiger API.",
       parameters = {
           @io.swagger.v3.oas.annotations.Parameter(
               name = "id",
               description = "Client ID for which to retrieve third-party reports",
               required = true,
               example = "client_1275"
           )
       }
   )
   @ApiResponses(value = {
       @ApiResponse(responseCode = "200", description = "Third-party reports retrieved successfully"),
       @ApiResponse(responseCode = "400", description = "Invalid request or missing configuration"),
       @ApiResponse(responseCode = "500", description = "Unexpected server error")
   })
   @GetMapping("/third-party/reports/{id}")
   public ResponseEntity<ExigerThirdPartyDataResponse> getThirdPartiesAction(
            @PathVariable
            @Pattern(regexp = "^[A-Za-z0-9_-]+$", message = "Client ID contains invalid characters")
            String id ) {
        if (id == null || id.isBlank()) {
            return ResponseEntity.status(400).body(null);
        }
       return ResponseEntity.ok(exigerService.getThirdPartiesAction(id));
   }


   @Operation(
        summary = "Get third-party by ID",
        description = "Retrieves a third-party record from Exiger by its numeric ID"
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Successful response from Exiger API"),
        @ApiResponse(responseCode = "400", description = "Invalid ID provided"),
        @ApiResponse(responseCode = "500", description = "Internal server error"),
    })
    @GetMapping("/third-party/{id}")
    public ResponseEntity<JsonNode> getThirdPartyById(
            @PathVariable
            @Pattern(regexp = "^\\d+$", message = "ID must be a positive integer")
            String id) {
        long thirdPartyId = Long.parseLong(id);
        if (thirdPartyId <= 0) {
            return ResponseEntity.status(400).body(null);
        }

        return ResponseEntity.ok(exigerService.getThirdPartyById(thirdPartyId));
    }
}
