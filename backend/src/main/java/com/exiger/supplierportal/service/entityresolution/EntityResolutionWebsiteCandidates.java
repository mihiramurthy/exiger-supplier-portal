package com.exiger.supplierportal.service.entityresolution;

import java.util.List;

public record EntityResolutionWebsiteCandidates(
    String searchedCompanyName,
    String rawJson,
    double matchScore,
    String entityName,
    List<String> alternateNames,
    List<String> urls
) {
}
