package com.exiger.supplierportal.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;

import jakarta.servlet.FilterChain;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DeactivatedUserFilterTest {

    @Mock
    private DeactivatedAccountEvaluator deactivatedAccountEvaluator;

    private DeactivatedUserFilter deactivatedUserFilter;

    @BeforeEach
    void setUp() {
        SecurityContextHolder.clearContext();
        deactivatedUserFilter = new DeactivatedUserFilter(deactivatedAccountEvaluator, new ObjectMapper());
    }

    @Test
    void doFilterInternal_WhenUserIsDeactivated_ReturnsForbidden() throws Exception {
        authenticate("deactivated@test.com");

        when(deactivatedAccountEvaluator.isDeactivated("deactivated@test.com")).thenReturn(true);

        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/admin");
        MockHttpServletResponse response = new MockHttpServletResponse();
        FilterChain filterChain = mock(FilterChain.class);

        deactivatedUserFilter.doFilter(request, response, filterChain);

        assertEquals(403, response.getStatus());
        assertTrue(response.getContentAsString().contains("User account is deactivated"));
        verify(filterChain, times(0)).doFilter(request, response);
    }

    @Test
    void doFilterInternal_WhenUserIsNotDeactivated_ContinuesChain() throws Exception {
        authenticate("active@test.com");

        when(deactivatedAccountEvaluator.isDeactivated("active@test.com")).thenReturn(false);

        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/admin");
        MockHttpServletResponse response = new MockHttpServletResponse();
        FilterChain filterChain = mock(FilterChain.class);

        deactivatedUserFilter.doFilter(request, response, filterChain);

        verify(filterChain, times(1)).doFilter(request, response);
    }

    @Test
    void doFilterInternal_WhenRequestIsNotApi_ContinuesChain() throws Exception {
        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/");
        MockHttpServletResponse response = new MockHttpServletResponse();
        FilterChain filterChain = mock(FilterChain.class);

        deactivatedUserFilter.doFilter(request, response, filterChain);

        verify(filterChain, times(1)).doFilter(request, response);
    }

    @Test
    void doFilterInternal_WhenUnauthenticated_ContinuesChain() throws Exception {
        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/admin");
        MockHttpServletResponse response = new MockHttpServletResponse();
        FilterChain filterChain = mock(FilterChain.class);

        deactivatedUserFilter.doFilter(request, response, filterChain);

        verify(filterChain, times(1)).doFilter(request, response);
    }

    private void authenticate(String userEmail) {
        OidcUser oidcUser = mock(OidcUser.class);
        when(oidcUser.getAttribute("preferred_username")).thenReturn(userEmail);

        Authentication auth = new UsernamePasswordAuthenticationToken(
            oidcUser,
            null,
            List.of()
        );

        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(auth);
        SecurityContextHolder.setContext(context);
    }
}
