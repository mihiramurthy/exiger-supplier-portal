package com.exiger.supplierportal.util;

import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;

/**
 * Utility class for extracting information from Spring Security Authentication objects.
 * Provides common methods for working with Okta authentication.
 */
public class AuthenticationUtils {

    /**
     * Extracts the user's email from Okta authentication.
     *
     * @param authentication The Okta authentication object
     * @return The user's email address
     * @throws IllegalArgumentException when Authentication is null (anonymous user)
     */
    public static String getUserEmail(Authentication authentication) {
        if (authentication == null) {
            throw new IllegalArgumentException("Authentication must not be null");
        }

        OidcUser oidcUser = (OidcUser) authentication.getPrincipal();
        return oidcUser.getAttribute("preferred_username");
    }
}
