package com.exiger.supplierportal.config;

import com.exiger.supplierportal.enums.SupplierStatus;
import com.exiger.supplierportal.enums.UserRole;
import com.exiger.supplierportal.model.Client;
import com.exiger.supplierportal.model.ClientSupplier;
import com.exiger.supplierportal.model.UserAccess;
import com.exiger.supplierportal.model.UserAccount;
import com.exiger.supplierportal.repository.ClientRepository;
import com.exiger.supplierportal.repository.ClientSupplierRepository;
import com.exiger.supplierportal.repository.UserAccessRepository;
import com.exiger.supplierportal.repository.UserAccountRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Seeds a minimal local dataset so the Dockerized app is usable without external systems.
 */
@Configuration
public class DemoDataConfig {

    @Bean
    @ConditionalOnProperty(name = "app.seed-demo-data", havingValue = "true")
    public CommandLineRunner demoDataInitializer(
            ClientRepository clientRepository,
            ClientSupplierRepository clientSupplierRepository,
            UserAccountRepository userAccountRepository,
            UserAccessRepository userAccessRepository,
            org.springframework.core.env.Environment environment) {
        return args -> {
            String mockUserEmail = environment.getProperty(
                "app.auth.mock-user-email",
                "devsupplier@example.com");

            Client client = clientRepository.findById("test-client-1").orElseGet(() -> {
                Client newClient = new Client();
                newClient.setClientId("test-client-1");
                newClient.setClientName("Test Client 1");
                return clientRepository.save(newClient);
            });

            UserAccount userAccount = userAccountRepository.findByUserEmail(mockUserEmail).orElseGet(() -> {
                UserAccount newUser = new UserAccount();
                newUser.setUserEmail(mockUserEmail);
                newUser.setFirstName("Local");
                newUser.setLastName("Supplier");
                return userAccountRepository.save(newUser);
            });

            ClientSupplier clientSupplier = clientSupplierRepository
                .findByClient_ClientIdAndSupplierId(client.getClientId(), "dev-supplier-1")
                .orElseGet(() -> {
                    ClientSupplier relationship = new ClientSupplier();
                    relationship.setClient(client);
                    relationship.setSupplierId("dev-supplier-1");
                    relationship.setSupplierName("Dev Supplier");
                    relationship.setStatus(SupplierStatus.APPROVED);
                    return clientSupplierRepository.save(relationship);
                });

            if (!userAccessRepository.existsByUserAccount_UserEmailAndClientSupplier_Id(
                    userAccount.getUserEmail(),
                    clientSupplier.getId())) {
                UserAccess access = new UserAccess();
                access.setClientSupplier(clientSupplier);
                access.setUserAccount(userAccount);
                access.setUserRole(UserRole.ADMIN);
                userAccessRepository.save(access);
            }
        };
    }
}
