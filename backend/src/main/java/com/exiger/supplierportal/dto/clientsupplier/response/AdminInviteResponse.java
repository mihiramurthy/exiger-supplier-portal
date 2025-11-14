package com.exiger.supplierportal.dto.clientsupplier.response;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import lombok.Data;
import java.time.Instant;

/**
 * DTO for returning a unique registration link and when it expires from admin dashboard (temporary). 
 */
@Schema(description = "Response object containing admin invite response data from POST /api/admin/invite")
@Data
public class AdminInviteResponse {
   @Schema(description = "One-time unique link for the supplier to click on to register. Expires in 24 hours after creation", example = "https://supplierportal.exiger.com/api/register?token=abcdefg")
   private String registrationUrl;

   @Schema(description = "Expiration date of registration link", example = "1970-01-01T00:00:00Z")
   private Instant expiresAt;

   @Schema(description = "Email of the supplier that is inviting a new user (for logging purposes)", example = "test@supplier.com")
   @Email(message = "Invalid email format")
   private String inviterEmail;

   @Schema(description = "Email of the supplier that is being invited (for logging purposes)", example = "test@supplier.com")
   @Email(message = "Invalid email format")
   private String inviteeEmail;


}
