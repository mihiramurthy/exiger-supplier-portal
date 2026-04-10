package com.exiger.supplierportal.repository;

import com.exiger.supplierportal.model.ClientSupplier;
import com.exiger.supplierportal.model.UserAccess;
import com.exiger.supplierportal.enums.UserRole;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;


/**
 * Repository for managing user accounts
 */
@Repository
public interface UserAccessRepository extends JpaRepository<UserAccess, Long> {

    /**
     * Get all UserAccess objects that userEmail has access to
     *
     * @param userEmail email of user account
     * @return List of UserAccess objects that associate to userEmail
     */
    List<UserAccess> findAllByUserAccount_UserEmail(String userEmail);

    /**
     * Get all UserAccess objects that include clientSupplierId
     *
     * @param clientSupplierId ID of ClientSupplier object
     * @return List of UserAccess objects that have access to ClientSupplier object
     */
    List<UserAccess> findAllByClientSupplier_Id(Long clientSupplierId);

    /**
     * Get all UserAccess objects that include clientSupplierId
     *
     * @param clientSupplierId ID of ClientSupplier object
     * @param pageable Pagination object
     * @return Page object of UserAccess rows that have access to ClientSupplier relationship
     */
    Page<UserAccess> findAllByClientSupplier_Id(Long clientSupplierId, Pageable pageable);

    /**
     * Check if userEmail has access to clientSupplierId
     * @param userEmail email of user account
     * @param clientSupplierId ID of ClientSupplier object
     * @return true if user has access, false otherwise
     */
    boolean existsByUserAccount_UserEmailAndClientSupplier_Id(String userEmail, Long clientSupplierId);

    /**
     * Check if user has specific role for a client-supplier relationship
     * @param userEmail email of user account
     * @param clientSupplierId ID of ClientSupplier object
     * @param userRole specific role to check
     * @return true if user has exact role for the relationship
     */
    boolean existsByUserAccount_UserEmailAndClientSupplier_IdAndUserRole(String userEmail, Long clientSupplierId, UserRole userRole);

    /**
     * Check if a user has any access row with a specific role.
     *
     * @param userEmail email of user account
     * @param userRole specific role to check
     * @return true if any relationship row has the exact role
     */
    boolean existsByUserAccount_UserEmailAndUserRole(String userEmail, UserRole userRole);

    /**
     * Returns true when the user has a relationship access row whose role is not the provided role.
     *
     * @param userEmail email of user account
     * @param clientSupplierId ID of ClientSupplier object
     * @param userRole role to exclude
     * @return true if the user has access and it is not the excluded role
     */
    boolean existsByUserAccount_UserEmailAndClientSupplier_IdAndUserRoleNot(String userEmail, Long clientSupplierId, UserRole userRole);

    /**
     * Get UserAccess object between userEmail and clientSupplierId, if it exists
     * @param userEmail email of user account
     * @param clientSupplierId ID of ClientSupplier object
     * @return UserAccess if it exists, null otherwise
     */
    Optional<UserAccess> findByUserAccount_UserEmailAndClientSupplier_Id(String userEmail, Long clientSupplierId);


    /**
     * Get supplier's UserRole (ADMIN or BASE) for a clientSupplierId, if it exists
     * @param clientSupplierId ID of ClientSupplier object
     * @return UserRole if it exists, null otherwise
     */
    @Query("SELECT ua.userRole FROM UserAccess ua WHERE ua.clientSupplier.id = :clientSupplierId")
    Optional<UserRole> findRoleBySupplierIdAndClientId(@Param("clientSupplierId") Long clientSupplierId);


    /**
     * Returns true if clientSupplierId relationship has given role (ADMIN or BASE), if it exists
     * @param clientSupplierId ID of ClientSupplier object
     * @param userRole role to check for
     * @return true if it exists, false otherwise
     */
    boolean existsByClientSupplier_IdAndUserRole(Long clientSupplierId, UserRole userRole);



    /**
     * Get all ClientSupplier objects by userEmail.
     *
     * @param userEmail email of user account
     * @return List of ClientSupplier objects
     */
    @Query("SELECT access.clientSupplier FROM UserAccess access WHERE access.userAccount.userEmail = :userEmail")
    List<ClientSupplier> findAllClientSuppliersByUserEmail(@Param("userEmail") String userEmail);


    /**
     * Get all ClientSupplier objects for which user is active by userEmail.
     *
     * @param userEmail email of user account
     * @return List of ClientSupplier objects
     */
    @Query("SELECT access.clientSupplier FROM UserAccess access WHERE access.userAccount.userEmail = :userEmail AND access.userRole != 'DEACTIVATED'")
    List<ClientSupplier> findAllActiveClientSuppliersByUserEmail(@Param("userEmail") String userEmail);

    /**
     * Get ClientSupplier object by userEmail and clientId, if exists
     *
     * @param userEmail email of user account
     * @param clientId ID of client
     * @return Optional ClientSupplier
     */
    @Query("SELECT access.clientSupplier FROM UserAccess access WHERE access.userAccount.userEmail = :userEmail AND access.clientSupplier.client.clientId = :clientId")
    Optional<ClientSupplier> findClientSupplierByUserEmailAndClientId(
        @Param("userEmail") String userEmail,
        @Param("clientId") String clientId);

    /**
     * Count the number of access entries for a specific user
     * @param userEmail email of user account
     * @return count of UserAccess entries for this user
     */
    long countByUserAccount_UserEmail(String userEmail);


    /**
     * Search for users belonging to a clientSupplierId with optional filters.
     *
     * @param clientSupplierId required client-supplier relationship id
     * @param firstName optional partial match (case-insensitive)
     * @param lastName optional partial match (case-insensitive)
     * @param email optional partial match (case-insensitive)
     * @param userRole optional exact role match
     */
    @Query("""
        SELECT ua
        FROM UserAccess ua
        WHERE ua.clientSupplier.id = :clientSupplierId
        AND (:firstName IS NULL OR LOWER(ua.userAccount.firstName) LIKE %:firstName%)
        AND (:lastName IS NULL OR LOWER(ua.userAccount.lastName) LIKE %:lastName%)
        AND (:email IS NULL OR LOWER(ua.userAccount.userEmail) LIKE %:email%)
        AND (:userRole IS NULL OR ua.userRole = :userRole)""")
    Page<UserAccess> searchAdminUsers(
            @Param("clientSupplierId") Long clientSupplierId,
            @Param("firstName") String firstName,
            @Param("lastName") String lastName,
            @Param("email") String email,
            @Param("userRole") UserRole userRole,
            Pageable pageable);
}
