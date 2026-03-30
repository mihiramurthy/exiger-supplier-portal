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
import java.util.List;
import java.util.Locale;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Seeds a minimal local dataset so the Dockerized app is usable without external systems.
 */
@Configuration
public class DemoDataConfig {

    private static final String DEFAULT_MOCK_USER_EMAIL = "suchit.gupta@suppliercorp.com";
    private static final String LEGACY_MOCK_USER_EMAIL = "devsupplier@example.com";

    private static final List<ClientSeed> DEMO_CLIENTS = List.of(
        new ClientSeed("test-client-1", "Amazon"),
        new ClientSeed(clientIdFor("Credit Suisse Group"), "Credit Suisse Group"),
        new ClientSeed(clientIdFor("BMO Harris, NA"), "BMO Harris, NA"),
        new ClientSeed(clientIdFor("Goldman Sachs"), "Goldman Sachs"),
        new ClientSeed(clientIdFor("Groszko Enterprises"), "Groszko Enterprises"),
        new ClientSeed(clientIdFor("BNP Paribas USA"), "BNP Paribas USA"),
        new ClientSeed(clientIdFor("Sony records"), "Sony records"),
        new ClientSeed(clientIdFor("We are Toys"), "We are Toys"),
        new ClientSeed(clientIdFor("J.P. Morgan"), "J.P. Morgan"),
        new ClientSeed(clientIdFor("Marsh & McLennan Co."), "Marsh & McLennan Co."),
        new ClientSeed(clientIdFor("Centerbridge Partners LP"), "Centerbridge Partners LP"),
        new ClientSeed(clientIdFor("Doubleline LLC"), "Doubleline LLC"),
        new ClientSeed(clientIdFor("NBCU"), "NBCU"),
        new ClientSeed(clientIdFor("Pfizer"), "Pfizer"),
        new ClientSeed(clientIdFor("Axel Inc"), "Axel Inc"),
        new ClientSeed(clientIdFor("UIP"), "UIP"),
        new ClientSeed(clientIdFor("Google"), "Google"),
        new ClientSeed(clientIdFor("Virgin Trains"), "Virgin Trains"),
        new ClientSeed(clientIdFor("KPMG"), "KPMG"),
        new ClientSeed(clientIdFor("Coach"), "Coach"),
        new ClientSeed(clientIdFor("IHG"), "IHG"),
        new ClientSeed(clientIdFor("Tullow Oil"), "Tullow Oil"),
        new ClientSeed(clientIdFor("Bristow Group"), "Bristow Group"),
        new ClientSeed(clientIdFor("SOS International LLC"), "SOS International LLC"),
        new ClientSeed(clientIdFor("Mott Macdonald"), "Mott Macdonald"),
        new ClientSeed(clientIdFor("Bruker"), "Bruker"),
        new ClientSeed(clientIdFor("Volkswagen AG"), "Volkswagen AG"),
        new ClientSeed(clientIdFor("Burger King Deutschland GmbH"), "Burger King Deutschland GmbH"),
        new ClientSeed(clientIdFor("Terumo Europe"), "Terumo Europe"),
        new ClientSeed(clientIdFor("PSG"), "PSG"),
        new ClientSeed(clientIdFor("PSA"), "PSA"),
        new ClientSeed(clientIdFor("Louvre Group Hotels"), "Louvre Group Hotels"),
        new ClientSeed(clientIdFor("Carlson Wagonlit Travel"), "Carlson Wagonlit Travel"),
        new ClientSeed(clientIdFor("Antonio Third Party"), "Antonio Third Party"),
        new ClientSeed(clientIdFor("Green Plains Inc"), "Green Plains Inc"),
        new ClientSeed(clientIdFor("Port Authority of NY/NJ"), "Port Authority of NY/NJ"),
        new ClientSeed(clientIdFor("Aon Global"), "Aon Global"),
        new ClientSeed(clientIdFor("Bourbon Offshore"), "Bourbon Offshore"),
        new ClientSeed(clientIdFor("ATPI - Parent"), "ATPI - Parent"),
        new ClientSeed(clientIdFor("Lafarge Holcin"), "Lafarge Holcin"),
        new ClientSeed(clientIdFor("NFL"), "NFL"),
        new ClientSeed(clientIdFor("Dassault Systemes"), "Dassault Systemes"),
        new ClientSeed(clientIdFor("AMEC Foster Wheeler"), "AMEC Foster Wheeler")
    );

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
                DEFAULT_MOCK_USER_EMAIL);

            for (ClientSeed seed : DEMO_CLIENTS) {
                upsertClient(clientRepository, seed);
            }

            Client client = clientRepository.findById("test-client-1")
                .orElseThrow(() -> new IllegalStateException("Expected seed client test-client-1 to exist"));

            removeLegacyMockUser(userAccountRepository, userAccessRepository, mockUserEmail);

            UserAccount userAccount = userAccountRepository.findByUserEmail(mockUserEmail).orElseGet(() -> {
                UserAccount newUser = new UserAccount();
                newUser.setUserEmail(mockUserEmail);
                newUser.setFirstName(deriveNamePart(mockUserEmail, 0, "Local"));
                newUser.setLastName(deriveNamePart(mockUserEmail, 1, "Supplier"));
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

    private static void upsertClient(ClientRepository clientRepository, ClientSeed seed) {
        Client client = clientRepository.findById(seed.clientId()).orElseGet(() -> {
            Client newClient = new Client();
            newClient.setClientId(seed.clientId());
            return newClient;
        });

        if (!seed.clientName().equals(client.getClientName())) {
            client.setClientName(seed.clientName());
            clientRepository.save(client);
        }
    }

    private static String clientIdFor(String clientName) {
        return clientName
            .toLowerCase(Locale.ROOT)
            .replace("&", " and ")
            .replaceAll("[^a-z0-9]+", "-")
            .replaceAll("(^-+|-+$)", "");
    }

    private static void removeLegacyMockUser(
        UserAccountRepository userAccountRepository,
        UserAccessRepository userAccessRepository,
        String mockUserEmail
    ) {
        if (LEGACY_MOCK_USER_EMAIL.equalsIgnoreCase(mockUserEmail)) {
            return;
        }

        userAccountRepository.findByUserEmail(LEGACY_MOCK_USER_EMAIL).ifPresent(legacyUser -> {
            List<UserAccess> legacyAccessRecords =
                userAccessRepository.findAllByUserAccount_UserEmail(LEGACY_MOCK_USER_EMAIL);

            if (!legacyAccessRecords.isEmpty()) {
                userAccessRepository.deleteAll(legacyAccessRecords);
            }

            userAccountRepository.delete(legacyUser);
        });
    }

    private static String deriveNamePart(String userEmail, int index, String fallback) {
        if (userEmail == null || userEmail.isBlank()) {
            return fallback;
        }

        String localPart = userEmail.split("@")[0];
        String[] tokens = localPart.split("[._-]+");

        if (tokens.length <= index || tokens[index].isBlank()) {
            return fallback;
        }

        String token = tokens[index];
        return Character.toUpperCase(token.charAt(0)) + token.substring(1);
    }

    private record ClientSeed(String clientId, String clientName) {}
}
