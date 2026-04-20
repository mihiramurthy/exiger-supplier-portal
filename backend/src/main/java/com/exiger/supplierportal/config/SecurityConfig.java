package com.exiger.supplierportal.config;

import com.exiger.supplierportal.dto.clientsupplier.response.ApiErrorResponse;
import com.exiger.supplierportal.security.DeactivatedUserFilter;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.oauth2.client.oidc.web.logout.OidcClientInitiatedLogoutSuccessHandler;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.security.web.authentication.logout.LogoutSuccessHandler;
import org.springframework.security.web.context.SecurityContextHolderFilter;
import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher;
import org.springframework.security.web.savedrequest.HttpSessionRequestCache;
import org.springframework.security.web.savedrequest.SavedRequest;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.client.RestTemplate;

import java.util.Arrays;
import java.util.List;

/**
 * This class configures endpoint access permissions.
 * By default, any anonymous request to any endpoint returns a 401 Unauthorized error.
 * We allow one endpoint, /api/hello, to be accessible to anonymous users
 */
@Configuration
public class SecurityConfig {
    
    @Value("${cors.allowed.origins}")
    private String corsAllowedOrigins;

    @Value("${app.frontend.dashboard.url}")
    private String dashboardUrl;

    @Value("${app.frontend.url}")
    private String frontendUrl;

    private static final PathPatternRequestMatcher API_REQUEST_MATCHER =
        PathPatternRequestMatcher.withDefaults().matcher("/api/**");


    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            ClientRegistrationRepository repo,
            ObjectMapper objectMapper,
            DeactivatedUserFilter deactivatedUserFilter) throws Exception {
        http
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .authorizeHttpRequests(req -> req
                .requestMatchers("/", "/api/relationship", "/api/relationship/status", "/api/clients", "/api/user/**", "/api/register", "/api/register/verify-token", "/api/invite", "/api/verify-email", "/api/external/**", "/api/scrape/demo", "/api/scrape/website", "/api/about-page/generate", "/api/about-page/demo", "/api/internal/tasks", "/api/internal/tasks/**").permitAll()
                .anyRequest().authenticated()
            )
            .addFilterAfter(deactivatedUserFilter, SecurityContextHolderFilter.class)
            .exceptionHandling(ex -> ex
                .defaultAuthenticationEntryPointFor(
                    apiAuthenticationEntryPoint(objectMapper),
                    API_REQUEST_MATCHER
                )
                .defaultAccessDeniedHandlerFor(
                    apiAccessDeniedHandler(objectMapper),
                    API_REQUEST_MATCHER
                )
            )
            .oauth2Login(oauth2 -> oauth2
                    .successHandler(customAuthenticationSuccessHandler()))
            .requestCache(cache -> cache
                .requestCache(new HttpSessionRequestCache())
            )
            .logout((logout) -> logout
                .logoutSuccessHandler(oidcLogoutSuccessHandler(repo))
                .invalidateHttpSession(true)
                .deleteCookies("JSESSIONID")
            )
            .csrf(AbstractHttpConfigurer::disable); // Disable CSRF for API endpoints

        return http.build();
    }

    /**
     * CORS configuration to allow frontend requests with credentials.
     * This is critical for JSESSIONID cookie to work properly with the frontend.
     */
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        
        // Parse comma-separated origins from environment variable
        List<String> allowedOrigins = Arrays.asList(corsAllowedOrigins.split(","));
        configuration.setAllowedOriginPatterns(allowedOrigins);
        
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
        configuration.setAllowedHeaders(Arrays.asList("*"));
        configuration.setAllowCredentials(true); // Critical for JSESSIONID cookie
        configuration.setMaxAge(3600L);
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    /**
     * Enables RP-initiated logout, which allows us to request that Okta log out the user
     * @param repo Spring automatically creates this according to application.properties and injects it
     * @return LogoutSuccessHandler
     */
    private LogoutSuccessHandler oidcLogoutSuccessHandler(ClientRegistrationRepository repo) {
        OidcClientInitiatedLogoutSuccessHandler successHandler =
            new OidcClientInitiatedLogoutSuccessHandler(repo);

        successHandler.setPostLogoutRedirectUri(frontendUrl);
        return successHandler;
    }

    /**
     * Redirects user after successful Okta authentication.
     * If the user was attempting to access /api/verify-email/connect, redirects back to that endpoint
     * to complete registration process. Otherwise, redirects to the frontend dashboard.
     * 
     * @return AuthenticationSuccessHandler - redirecting user to /dashboard or /api/verify-email/connect endpoint
     */
    @Bean
    public AuthenticationSuccessHandler customAuthenticationSuccessHandler() {
        return (request, response, authentication) -> {
            SavedRequest savedRequest = new HttpSessionRequestCache()
                .getRequest(request, response);
            
            if (savedRequest != null) {
                String targetUrl = savedRequest.getRedirectUrl();
                
                // Only redirect back if it was the verify-email/connect endpoint
                if (targetUrl.contains("/api/verify-email/connect")) {
                    response.sendRedirect(targetUrl);
                    return;
                }
            }
            
            response.sendRedirect(dashboardUrl); // Redirect to frontend dashboard in all other cases
        };
    }

    @Bean
    public RestTemplate restTemplate() {
        return new RestTemplate();
    }

    private AuthenticationEntryPoint apiAuthenticationEntryPoint(ObjectMapper objectMapper) {
        return (request, response, authException) ->
            writeApiErrorResponse(
                response,
                objectMapper,
                HttpServletResponse.SC_UNAUTHORIZED,
                "Authentication required or session expired"
            );
    }

    private AccessDeniedHandler apiAccessDeniedHandler(ObjectMapper objectMapper) {
        return (request, response, accessDeniedException) ->
            writeApiErrorResponse(
                response,
                objectMapper,
                HttpServletResponse.SC_FORBIDDEN,
                "Access denied"
            );
    }

    private void writeApiErrorResponse(
            HttpServletResponse response,
            ObjectMapper objectMapper,
            int status,
            String message) throws java.io.IOException {
        response.setStatus(status);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);

        ApiErrorResponse errorResponse = new ApiErrorResponse();
        errorResponse.setStatus(status);
        errorResponse.setMessage(message);

        objectMapper.writeValue(response.getWriter(), errorResponse);
    }
}
