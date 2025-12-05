package com.exiger.supplierportal.service;

import com.exiger.supplierportal.dto.clientsupplier.request.UserAccessRequest;
import com.exiger.supplierportal.dto.clientsupplier.response.UserAccessResponse;
import com.exiger.supplierportal.enums.SupplierStatus;
import com.exiger.supplierportal.enums.UserRole;
import com.exiger.supplierportal.exception.RelationshipNotFoundException;
import com.exiger.supplierportal.model.Client;
import com.exiger.supplierportal.model.ClientSupplier;
import com.exiger.supplierportal.model.UserAccount;
import com.exiger.supplierportal.repository.ClientSupplierRepository;
import com.exiger.supplierportal.repository.UserAccessRepository;
import com.exiger.supplierportal.repository.UserAccountRepository;

import jakarta.persistence.EntityManager;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

import static org.hibernate.validator.internal.util.Contracts.assertNotNull;
import static org.junit.jupiter.api.Assertions.*;

import com.exiger.supplierportal.dto.clientsupplier.response.UserPermissionResponse;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
public class UserAccessServiceTest {

    @Autowired
    private UserAccessService userAccessService;

    @Autowired
    private UserAccessRepository userAccessRepository;

    @Autowired
    private ClientSupplierRepository clientSupplierRepository;

    @Autowired
    private UserAccountRepository userAccountRepository;

    @Autowired
    private EntityManager entityManager;

    private UserAccount testUser;
    private ClientSupplier testClientSupplier;

    @BeforeEach
    public void setUp() {
        userAccessRepository.deleteAll();
        clientSupplierRepository.deleteAll();
        userAccountRepository.deleteAll();

        testUser = new UserAccount();
        testUser.setUserEmail("user@test.com");
        testUser.setFirstName("Test");
        testUser.setLastName("User");
        userAccountRepository.save(testUser);

        // Create a test client-supplier
        Client client = new Client();
        client.setClientId("client1");
        client.setClientName("Test Client");
        entityManager.persist(client);

        testClientSupplier = new ClientSupplier();
        testClientSupplier.setClient(client);
        testClientSupplier.setSupplierId("supplier1");
        testClientSupplier.setSupplierName("Supplier Name");
        testClientSupplier.setStatus(SupplierStatus.APPROVED);
        clientSupplierRepository.save(testClientSupplier);

        entityManager.flush();
    }

    @Test
    public void createUserAccess_WhenValid_ShouldReturnAccess() {
        UserAccessRequest request = new UserAccessRequest();
        request.setClientSupplierId(testClientSupplier.getId());
        request.setUserEmail(testUser.getUserEmail());
        request.setUserRole(UserRole.ADMIN);

        UserAccessResponse response = userAccessService.createUserAccess(request);

        assertNotNull(response.getId());
        assertEquals(testClientSupplier.getId(), response.getClientSupplierId());
        assertEquals(testUser.getUserEmail(), response.getUserEmail());

        assertTrue(userAccessRepository.existsById(response.getId()));
    }

    @Test
    public void createUserAccess_WhenExists_ShouldThrowException() {
        UserAccessRequest request = new UserAccessRequest();
        request.setClientSupplierId(testClientSupplier.getId());
        request.setUserEmail(testUser.getUserEmail());
        request.setUserRole(UserRole.ADMIN);
        userAccessService.createUserAccess(request);

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () ->
            userAccessService.createUserAccess(request)
        );
        assertTrue(exception.getMessage().contains("User access already exists"));
    }

    @Test
    public void createUserAccess_WhenRelationshipNotFound_ShouldThrowException() {
        UserAccessRequest request = new UserAccessRequest();
        request.setClientSupplierId(9999L);
        request.setUserEmail(testUser.getUserEmail());
        request.setUserRole(UserRole.ADMIN);

        assertThrows(RelationshipNotFoundException.class, () ->
            userAccessService.createUserAccess(request)
        );
    }

    @Test
    public void createUserAccess_WhenUserNotFound_ShouldThrowException() {
        UserAccessRequest request = new UserAccessRequest();
        request.setClientSupplierId(testClientSupplier.getId());
        request.setUserEmail("nonexistent@test.com");
        request.setUserRole(UserRole.ADMIN);

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () ->
            userAccessService.createUserAccess(request)
        );
        assertTrue(exception.getMessage().contains("User account does not exist"));
    }

    @Test
    public void deleteUserAccess_WhenValid_ShouldReturnUser() {
        UserAccessRequest request = new UserAccessRequest();
        request.setClientSupplierId(testClientSupplier.getId());
        request.setUserEmail(testUser.getUserEmail());
        request.setUserRole(UserRole.ADMIN);

        userAccessService.createUserAccess(request);

        UserAccessResponse response = userAccessService.deleteUserAccess(request);
        assertEquals(testClientSupplier.getId(), response.getClientSupplierId());
        assertEquals(testUser.getUserEmail(), response.getUserEmail());
        assertEquals(UserRole.ADMIN, response.getUserRole());
        assertFalse(userAccessRepository.existsByUserAccount_UserEmailAndClientSupplier_Id(
            testUser.getUserEmail(), testClientSupplier.getId()));
    }

    @Test
    public void deleteUserAccess_WhenAccessNotFound_ShouldThrowException() {
        UserAccessRequest request = new UserAccessRequest();
        request.setClientSupplierId(testClientSupplier.getId());
        request.setUserEmail(testUser.getUserEmail());
        request.setUserRole(UserRole.ADMIN);

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () ->
            userAccessService.deleteUserAccess(request)
        );
        assertTrue(exception.getMessage().contains("User access does not exist"));
    }

    @Test
    public void getUserAccessListByUser_WhenValid_ShouldReturnList() {
        UserAccessRequest request1 = new UserAccessRequest();
        request1.setClientSupplierId(testClientSupplier.getId());
        request1.setUserEmail(testUser.getUserEmail());
        request1.setUserRole(UserRole.ADMIN);
        userAccessService.createUserAccess(request1);

        List<UserAccessResponse> accessList = userAccessService.getUserAccessListByUser(testUser.getUserEmail());
        assertEquals(1, accessList.size());
        assertEquals(testUser.getUserEmail(), accessList.get(0).getUserEmail());
    }

    @Test
    public void getUserAccessListByClientSupplierId_WhenValid_ShouldReturnList() {
        UserAccessRequest request1 = new UserAccessRequest();
        request1.setClientSupplierId(testClientSupplier.getId());
        request1.setUserEmail(testUser.getUserEmail());
        request1.setUserRole(UserRole.ADMIN);
        userAccessService.createUserAccess(request1);

        List<UserAccessResponse> accessList = userAccessService.getUserAccessListByClientSupplierId(testClientSupplier.getId());
        assertEquals(1, accessList.size());
        assertEquals(testClientSupplier.getId(), accessList.get(0).getClientSupplierId());
    }

    @Test
    public void createUserAccess_ShouldSetDateCreatedAndDateUpdated() {
        // Given
        Instant beforeCreation = Instant.now();
        
        UserAccessRequest request = new UserAccessRequest();
        request.setClientSupplierId(testClientSupplier.getId());
        request.setUserEmail(testUser.getUserEmail());
        request.setUserRole(UserRole.BASE);

        // When
        userAccessService.createUserAccess(request);
        entityManager.flush();

        // Then
        var access = userAccessRepository.findByUserAccount_UserEmailAndClientSupplier_Id(
            testUser.getUserEmail(), testClientSupplier.getId())
            .orElseThrow(() -> new AssertionError("UserAccess not persisted"));
        
        assertNotNull(access.getDateCreated(), "dateCreated should not be null");
        assertNotNull(access.getDateUpdated(), "dateUpdated should not be null");
        assertTrue(access.getDateCreated().isAfter(beforeCreation.minusSeconds(1)), 
            "dateCreated should be set to a recent timestamp");
        assertTrue(access.getDateCreated().isBefore(Instant.now().plusSeconds(1)), 
            "dateCreated should not be in the future");
        assertTrue(access.getDateUpdated().isAfter(beforeCreation.minusSeconds(1)), 
            "dateUpdated should be set to a recent timestamp");
        assertTrue(access.getDateUpdated().isBefore(Instant.now().plusSeconds(1)), 
            "dateUpdated should not be in the future");
        
        // On creation, dateCreated and dateUpdated should be the same (or very close)
        long timeDifference = Math.abs(access.getDateCreated().toEpochMilli() - access.getDateUpdated().toEpochMilli());
        assertTrue(timeDifference < 1000, 
            "dateCreated and dateUpdated should be set at the same time on creation");
    }

    @Test
    public void createUserAccess_DateCreatedShouldNotChangeOnUpdate() throws InterruptedException {
        // Given
        UserAccessRequest request = new UserAccessRequest();
        request.setClientSupplierId(testClientSupplier.getId());
        request.setUserEmail(testUser.getUserEmail());
        request.setUserRole(UserRole.ADMIN);

        // When
        userAccessService.createUserAccess(request);
        entityManager.flush();
        
        var access = userAccessRepository.findByUserAccount_UserEmailAndClientSupplier_Id(
            testUser.getUserEmail(), testClientSupplier.getId())
            .orElseThrow(() -> new AssertionError("UserAccess not persisted"));
        Instant originalDateCreated = access.getDateCreated();
        Instant originalDateUpdated = access.getDateUpdated();
        
        // Wait a bit to ensure timestamp difference
        Thread.sleep(100);
        
        // Update the access
        access.setUserRole(UserRole.BASE);
        userAccessRepository.save(access);
        entityManager.flush();
        entityManager.refresh(access);

        // Then
        assertEquals(originalDateCreated, access.getDateCreated(), 
            "dateCreated should not change when updating the access");
        assertTrue(access.getDateUpdated().isAfter(originalDateUpdated), 
            "dateUpdated should change when updating the access");
    }

    @Test
    public void createUserAccess_DateUpdatedShouldChangeOnUpdate() throws InterruptedException {
        // Given
        UserAccessRequest request = new UserAccessRequest();
        request.setClientSupplierId(testClientSupplier.getId());
        request.setUserEmail(testUser.getUserEmail());
        request.setUserRole(UserRole.ADMIN);

        // When
        userAccessService.createUserAccess(request);
        entityManager.flush();
        
        var access = userAccessRepository.findByUserAccount_UserEmailAndClientSupplier_Id(
            testUser.getUserEmail(), testClientSupplier.getId())
            .orElseThrow(() -> new AssertionError("UserAccess not persisted"));
        Instant originalDateUpdated = access.getDateUpdated();
        
        // Wait a bit to ensure timestamp difference
        Thread.sleep(100);
        
        // Update the access
        access.setUserRole(UserRole.BASE);
        userAccessRepository.save(access);
        entityManager.flush();
        entityManager.refresh(access);

        // Then
        assertTrue(access.getDateUpdated().isAfter(originalDateUpdated), 
            "dateUpdated should be updated when modifying the access");
        assertTrue(access.getDateUpdated().isAfter(access.getDateCreated()), 
            "dateUpdated should be after dateCreated after an update");
    }

    @Test
    public void getUserPermissions_ShouldReturnPermissionResponses_WithClientName() {
        UserAccessRequest request = new UserAccessRequest();
        request.setClientSupplierId(testClientSupplier.getId());
        request.setUserEmail(testUser.getUserEmail());
        request.setUserRole(UserRole.ADMIN);
        userAccessService.createUserAccess(request);
        entityManager.flush();

        List<UserPermissionResponse> permissions = userAccessService.getUserPermissions(
            testUser.getUserEmail(), null, null
        );

        assertEquals(1, permissions.size());
        UserPermissionResponse response = permissions.get(0);
        assertEquals(testClientSupplier.getId(), response.getClientSupplierId());
        assertEquals(testClientSupplier.getClient().getClientId(), response.getClientId());
        assertEquals(testClientSupplier.getClient().getClientName(), response.getClientName());
        assertEquals(testClientSupplier.getSupplierId(), response.getSupplierId());
        assertEquals(testClientSupplier.getSupplierName(), response.getSupplierName());
        assertEquals(testClientSupplier.getStatus(), response.getSupplierStatus());
        assertEquals(testUser.getUserEmail(), response.getUserEmail());
        assertEquals(UserRole.ADMIN, response.getUserRole());
    }

    @Test
    public void deactivateUserAccess_WhenUserHasMultipleAccesses_ShouldOnlyDeleteAccess() {
        Client client2 = new Client();
        client2.setClientId("client2");
        client2.setClientName("Test Client 2");
        entityManager.persist(client2);

        ClientSupplier testClientSupplier2 = new ClientSupplier();
        testClientSupplier2.setClient(client2);
        testClientSupplier2.setSupplierId("supplier2");
        testClientSupplier2.setSupplierName("Supplier Name 2");
        testClientSupplier2.setStatus(SupplierStatus.APPROVED);
        clientSupplierRepository.save(testClientSupplier2);
        entityManager.flush();

        UserAccessRequest request1 = new UserAccessRequest();
        request1.setClientSupplierId(testClientSupplier.getId());
        request1.setUserEmail(testUser.getUserEmail());
        request1.setUserRole(UserRole.ADMIN);
        userAccessService.createUserAccess(request1);

        UserAccessRequest request2 = new UserAccessRequest();
        request2.setClientSupplierId(testClientSupplier2.getId());
        request2.setUserEmail(testUser.getUserEmail());
        request2.setUserRole(UserRole.BASE);
        userAccessService.createUserAccess(request2);

        UserAccessResponse response = userAccessService.deactivateUserAccess(
            testUser.getUserEmail(), 
            testClientSupplier.getId()
        );

        assertNotNull(response);
        assertEquals(testClientSupplier.getId(), response.getClientSupplierId());
        assertFalse(userAccessRepository.existsByUserAccount_UserEmailAndClientSupplier_Id(
            testUser.getUserEmail(), testClientSupplier.getId()));

        assertTrue(userAccountRepository.existsById(testUser.getUserEmail()));

        assertTrue(userAccessRepository.existsByUserAccount_UserEmailAndClientSupplier_Id(
            testUser.getUserEmail(), testClientSupplier2.getId()));
    }

    @Test
    public void deactivateUserAccess_WhenAccessNotFound_ShouldThrowException() {
        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () ->
            userAccessService.deactivateUserAccess(testUser.getUserEmail(), testClientSupplier.getId())
        );
        assertTrue(exception.getMessage().contains("User access does not exist"));
    }

    @Test
    public void deactivateUserAccess_WhenInvalidClientSupplierId_ShouldThrowException() {
        UserAccessRequest request = new UserAccessRequest();
        request.setClientSupplierId(testClientSupplier.getId());
        request.setUserEmail(testUser.getUserEmail());
        request.setUserRole(UserRole.ADMIN);
        userAccessService.createUserAccess(request);

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () ->
            userAccessService.deactivateUserAccess(testUser.getUserEmail(), 9999L)
        );
        assertTrue(exception.getMessage().contains("User access does not exist"));
    }
}

