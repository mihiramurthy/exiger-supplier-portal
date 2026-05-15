package com.exiger.supplierportal.config;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

@Configuration
public class EntityResolutionRestClientConfig {

    @Bean
    @Qualifier("entityResolutionRestClient")
    public RestClient entityResolutionRestClient(EntityResolutionProperties properties) {
        String base = properties.getBaseUrl() == null ? "" : properties.getBaseUrl().trim();
        if (base.endsWith("/")) {
            base = base.substring(0, base.length() - 1);
        }
        if (base.isEmpty()) {
            base = "https://entity-resolution-disabled.invalid";
        }
        RestClient.Builder b = RestClient.builder().baseUrl(base);
        if (properties.isConfigured()) {
            b.defaultHeaders(headers -> headers.setBasicAuth(properties.getUsername(), properties.getPassword()));
        }
        return b.build();
    }
}
