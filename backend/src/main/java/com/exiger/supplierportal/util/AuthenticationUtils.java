package com.exiger.supplierportal.util;

import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;

/**
 * Utility class for extracting information from Spring Security Authentication objects.
 * Provides common methods for working with Okta authentication.
 */
public class AuthenticationUtils {

    /**
     * Extracts the sub ID from Okta authentication.
     * 
     * @param authentication The Okta authentication object
     * @return The sub ID attribute
     */
    public static String getSubId(Authentication authentication) {
        if (authentication == null) {
            return null;
        }

        Object principal = authentication.getPrincipal();
        if (principal instanceof OidcUser oidcUser) {
            return oidcUser.getAttribute("sub"); // unique okta id
        }

        return authentication.getName();
    }

    /**
     * Extracts the user's email from Okta authentication.
     *
     * @param authentication The Okta authentication object
     * @return The user's email address
     */
    public static String getUserEmail(Authentication authentication) {
        if (authentication == null) {
            return null;
        }

        Object principal = authentication.getPrincipal();
        if (principal instanceof OidcUser oidcUser) {
            String preferredUsername = oidcUser.getAttribute("preferred_username");
            return preferredUsername != null ? preferredUsername : oidcUser.getEmail();
        }

        String name = authentication.getName();
        if (name != null && !name.isBlank()) {
            return name;
        }

        return principal != null ? principal.toString() : null;
    }

    public static String getFirstName(Authentication authentication) {
        if (authentication == null) {
            return null;
        }

        Object principal = authentication.getPrincipal();
        if (principal instanceof OidcUser oidcUser) {
            return oidcUser.getAttribute("given_name");
        }

        return null;
    }

    public static String getLastName(Authentication authentication) {
        if (authentication == null) {
            return null;
        }

        Object principal = authentication.getPrincipal();
        if (principal instanceof OidcUser oidcUser) {
            return oidcUser.getAttribute("family_name");
        }

        return null;
    }
}
