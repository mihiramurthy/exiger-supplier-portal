package com.exiger.supplierportal.security;

import com.exiger.supplierportal.dto.clientsupplier.response.ApiErrorResponse;
import com.exiger.supplierportal.util.AuthenticationUtils;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * Ensures deactivated users receive a 4xx response before request handlers are executed.
 */
@Component
@RequiredArgsConstructor
public class DeactivatedUserFilter extends OncePerRequestFilter {

    private static final PathPatternRequestMatcher API_REQUEST_MATCHER =
        PathPatternRequestMatcher.withDefaults().matcher("/api/**");

    private final DeactivatedAccountEvaluator deactivatedAccountEvaluator;
    private final ObjectMapper objectMapper;

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !API_REQUEST_MATCHER.matches(request);
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null
            || !authentication.isAuthenticated()
            || authentication instanceof AnonymousAuthenticationToken) {
            filterChain.doFilter(request, response);
            return;
        }

        String userEmail;
        try {
            userEmail = AuthenticationUtils.getUserEmail(authentication);
        } catch (RuntimeException ex) {
            filterChain.doFilter(request, response);
            return;
        }

        if (!deactivatedAccountEvaluator.isDeactivated(userEmail)) {
            filterChain.doFilter(request, response);
            return;
        }

        response.setStatus(HttpServletResponse.SC_FORBIDDEN);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);

        ApiErrorResponse errorResponse = new ApiErrorResponse();
        errorResponse.setStatus(HttpServletResponse.SC_FORBIDDEN);
        errorResponse.setMessage("User account is deactivated");

        objectMapper.writeValue(response.getWriter(), errorResponse);
    }
}
