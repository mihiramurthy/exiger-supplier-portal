package com.exiger.supplierportal.controller;


import com.exiger.supplierportal.service.exiger.ExigerThirdPartyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;


@Tag(name = "Exiger API", description = "Operations for accessing Exiger third-party reports")
@RestController
@RequestMapping("/api/exiger")
@RequiredArgsConstructor
public class ExigerThirdPartyController {

   private final ExigerThirdPartyService exigerService;

   @Operation(
       summary = "Get third-party reports",
       description = "Fetches third-party report data from the Exiger API."
   )
   @ApiResponses(value = {
       @ApiResponse(responseCode = "200", description = "Third-party reports retrieved successfully"),
       @ApiResponse(responseCode = "400", description = "Invalid request or missing configuration"),
       @ApiResponse(responseCode = "500", description = "Unexpected server error")
   })
   @GetMapping("/third-party/reports")
   public ResponseEntity<List<Map<String, Object>>> getThirdPartiesAction() {
       return ResponseEntity.ok(exigerService.getThirdPartiesAction());
   }
}