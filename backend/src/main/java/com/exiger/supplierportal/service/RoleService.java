package com.exiger.supplierportal.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class RoleService {
    private final UserAccessRepository userAccessRepo;
    private final ClientSupplierRepository clientSupplierRepo;

    public RoleService(UserAccessRepository userAccessRepo, ClientSupplierRepository clientSupplierRepo) {
        this.userAccessRepo = userAccessRepo;
        this.clientSupplierRepo = clientSupplierRepo;
    }

    public boolean hasRole(String supplierId, String clientId, UserRole role) {
        Long clientSupplierId = clientSupplierRepo.findBySupplierIdAndClientId(supplierId, clientId).getId();
        return userAccessRepo.findRoleBySupplierIdAndClientId(clientSupplierId).equals(role);
    }

    public void requireAdmin(String supplierId, String clientId) {
        Long clientSupplierId = clientSupplierRepo.findBySupplierIdAndClientId(supplierId, clientId).getId();
        if (!userAccessRepo.existsByClientSupplierIdAndRole(clientSupplierId, UserRole.ADMIN)) {
            throw new IllegalArgumentException("Supplier does not have admin role");
        }
    }
}