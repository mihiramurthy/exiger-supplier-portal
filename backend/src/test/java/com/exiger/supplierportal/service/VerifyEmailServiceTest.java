package com.exiger.supplierportal.service;

import com.exiger.supplierportal.exception.RegistrationException;
import com.exiger.supplierportal.model.Registration;
import com.exiger.supplierportal.model.UserAccount;
import com.exiger.supplierportal.repository.RegistrationRepository;
import com.exiger.supplierportal.repository.UserAccountRepository;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

public class VerifyEmailServiceTest {

    @Mock
    private UserAccountRepository userAccountRepository;

    @Mock
    private RegistrationRepository registrationRepository;

    @InjectMocks
    private VerifyEmailService verifyEmailService;

    @BeforeEach
    public void setup() {
        MockitoAnnotations.openMocks(this);
    }

    // *** validateRegistrationToken tests
    @Test
    public void validateRegistrationToken_validToken_doesNotThrow() {
        UUID token = UUID.randomUUID();

        Registration registration = new Registration();
        registration.setToken(token);
        registration.setExpiration(Instant.now().plusSeconds(3600));

        when(registrationRepository.findByTokenAndExpirationAfter(eq(token), any()))
            .thenReturn(Optional.of(registration));

        assertDoesNotThrow(() -> verifyEmailService.validateRegistrationToken(token));

        verify(registrationRepository, times(1))
            .findByTokenAndExpirationAfter(eq(token), any());
    }

    @Test
    public void validateRegistrationToken_invalidOrExpiredToken_throwsException() {
        UUID token = UUID.randomUUID();

        when(registrationRepository.findByTokenAndExpirationAfter(eq(token), any()))
            .thenReturn(Optional.empty());

        RegistrationException ex = assertThrows(
            RegistrationException.class,
            () -> verifyEmailService.validateRegistrationToken(token)
        );

        assertEquals("Invalid or expired registration token", ex.getMessage());

        verify(registrationRepository, times(1))
            .findByTokenAndExpirationAfter(eq(token), any());
    }

    // *** emailExists tests
    @Test
    public void emailExists_EmailExists_ReturnsTrue() {
        when(userAccountRepository.existsByUserEmail("test@test.com"))
            .thenReturn(true);

        assertTrue(verifyEmailService.emailExists("test@test.com"));
    }

    @Test
    public void emailExists_EmailDoesNotExist_ReturnsFalse() {
        assertFalse(verifyEmailService.emailExists("test2@test.com"));
    }

    @Test
    public void emailExists_EmailIsNull_ReturnsFalse() {
        assertFalse(verifyEmailService.emailExists(null));
    }

}
