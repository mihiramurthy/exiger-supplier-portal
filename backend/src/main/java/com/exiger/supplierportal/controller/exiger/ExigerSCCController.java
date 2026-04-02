package com.exiger.supplierportal.controller.exiger;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCSupplierProductsResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCCompiledResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCCompanyLookupResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCComponentLookupResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCLocationLookupResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCNodeListResponse;
import com.exiger.supplierportal.dto.clientsupplier.response.ExigerSCCTargetNodesResponse;
import com.exiger.supplierportal.exception.ExigerServiceUnavailableException;
import com.exiger.supplierportal.service.ClientSupplierService;
import com.exiger.supplierportal.service.exiger.ExigerSCCService;
import com.exiger.supplierportal.util.AuthenticationUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Tag(name = "Exiger SCC API", description = "Operations for Exiger SCC reference lookups")
@RestController
@RequestMapping("/api/exiger/scc")
@RequiredArgsConstructor
@Slf4j
public class ExigerSCCController {

                private final ObjectMapper objectMapper;

                private final ExigerSCCService exigerSCCService;

                private final ClientSupplierService clientSupplierService;

                private static final String NODES_RESPONSE = """
                                                {
                                                        "data": [
                                                                {
                                                                        "node": {
                                                                                "nodeId": "sdx_prd_1f1cab2d_4173_40cb_8a3a_2118e291262b",
                                                                                "bomIndex": "sdx_prd_1f1cab2d_4173_40cb_8a3a_2118e291262b",
                                                                                "nodeType": "PRODUCT",
                                                                                "referenceId": "sdx_cmpnt_g6qqjs096jp63aom0upfi4qb8g",
                                                                                "headId": "sdx_prd_1f1cab2d_4173_40cb_8a3a_2118e291262b",
                                                                                "validation": null
                                                                        },
                                                                        "productCategory": {
                                                                                "productCategoryId": "sdx_prd_175b7b1a_fdef_4ddc_8058_1fd69bfe867f",
                                                                                "displayName": "Trucks & Vans",
                                                                                "categoryIndex": "sdx_prd_175b7b1a_fdef_4ddc_8058_1fd69bfe867f"
                                                                        },
                                                                        "aggregations": {
                                                                                "nodeId": "sdx_prd_1f1cab2d_4173_40cb_8a3a_2118e291262b",
                                                                                "componentCount": 0,
                                                                                "companyCount": 1,
                                                                                "materialCount": 0,
                                                                                "materialComponentCount": 0
                                                                        }
                                                                },
                                                                {
                                                                        "node": {
                                                                                "nodeId": "sdx_prd_305c7c7b_07d3_42b5_a532_ad89bf63e535",
                                                                                "bomIndex": "sdx_prd_305c7c7b_07d3_42b5_a532_ad89bf63e535",
                                                                                "nodeType": "PRODUCT",
                                                                                "referenceId": "sdx_cmpnt_10kt1hmt05l12pg3i1msb5au8c",
                                                                                "headId": "sdx_prd_305c7c7b_07d3_42b5_a532_ad89bf63e535",
                                                                                "validation": null
                                                                        },
                                                                        "productCategory": {
                                                                                "productCategoryId": "sdx_prd_0cc68db7_a988_401f_8fdc_dfc865f8770e",
                                                                                "displayName": "Electric & Hybrid",
                                                                                "categoryIndex": "sdx_prd_0cc68db7_a988_401f_8fdc_dfc865f8770e"
                                                                        },
                                                                        "aggregations": {
                                                                                "nodeId": "sdx_prd_305c7c7b_07d3_42b5_a532_ad89bf63e535",
                                                                                "componentCount": 31,
                                                                                "companyCount": 18,
                                                                                "materialCount": 0,
                                                                                "materialComponentCount": 0
                                                                        }
                                                                },
                                                                {
                                                                        "node": {
                                                                                "nodeId": "sdx_prd_3b792f8f_b4b4_4f69_9956_869d78953438",
                                                                                "bomIndex": "sdx_prd_3b792f8f_b4b4_4f69_9956_869d78953438",
                                                                                "nodeType": "PRODUCT",
                                                                                "referenceId": "sdx_cmpnt_fjdg31md86fi6atf2b3goh6ti4",
                                                                                "headId": "sdx_prd_3b792f8f_b4b4_4f69_9956_869d78953438",
                                                                                "validation": null
                                                                        },
                                                                        "productCategory": {
                                                                                "productCategoryId": "sdx_prd_0cc68db7_a988_401f_8fdc_dfc865f8770e",
                                                                                "displayName": "Electric & Hybrid",
                                                                                "categoryIndex": "sdx_prd_0cc68db7_a988_401f_8fdc_dfc865f8770e"
                                                                        },
                                                                        "aggregations": {
                                                                                "nodeId": "sdx_prd_3b792f8f_b4b4_4f69_9956_869d78953438",
                                                                                "componentCount": 31,
                                                                                "companyCount": 18,
                                                                                "materialCount": 0,
                                                                                "materialComponentCount": 0
                                                                        }
                                                                },
                                                                {
                                                                        "node": {
                                                                                "nodeId": "sdx_prd_4c22ce5c_4238_4312_9185_5059d13bc00b",
                                                                                "bomIndex": "sdx_prd_4c22ce5c_4238_4312_9185_5059d13bc00b",
                                                                                "nodeType": "PRODUCT",
                                                                                "referenceId": "sdx_cmpnt_cugins7s031u42dl7k7i29iem8",
                                                                                "headId": "sdx_prd_4c22ce5c_4238_4312_9185_5059d13bc00b",
                                                                                "validation": null
                                                                        },
                                                                        "productCategory": {
                                                                                "productCategoryId": "sdx_prd_175b7b1a_fdef_4ddc_8058_1fd69bfe867f",
                                                                                "displayName": "Trucks & Vans",
                                                                                "categoryIndex": "sdx_prd_175b7b1a_fdef_4ddc_8058_1fd69bfe867f"
                                                                        },
                                                                        "aggregations": {
                                                                                "nodeId": "sdx_prd_4c22ce5c_4238_4312_9185_5059d13bc00b",
                                                                                "componentCount": 10,
                                                                                "companyCount": 8,
                                                                                "materialCount": 0,
                                                                                "materialComponentCount": 0
                                                                        }
                                                                },
                                                                {
                                                                        "node": {
                                                                                "nodeId": "sdx_prd_59863b67_a7aa_40d0_b0ad_65c34b318613",
                                                                                "bomIndex": "sdx_prd_59863b67_a7aa_40d0_b0ad_65c34b318613",
                                                                                "nodeType": "PRODUCT",
                                                                                "referenceId": "sdx_cmpnt_4relpu0puf1kb6rmg5uke1mb8s",
                                                                                "headId": "sdx_prd_59863b67_a7aa_40d0_b0ad_65c34b318613",
                                                                                "validation": null
                                                                        },
                                                                        "productCategory": {
                                                                                "productCategoryId": "sdx_prd_7f9b9f2b_bbaf_4971_92fd_42a3c2bd40e9",
                                                                                "displayName": "Performance Vehicles",
                                                                                "categoryIndex": "sdx_prd_7f9b9f2b_bbaf_4971_92fd_42a3c2bd40e9"
                                                                        },
                                                                        "aggregations": {
                                                                                "nodeId": "sdx_prd_59863b67_a7aa_40d0_b0ad_65c34b318613",
                                                                                "componentCount": 10,
                                                                                "companyCount": 8,
                                                                                "materialCount": 0,
                                                                                "materialComponentCount": 0
                                                                        }
                                                                },
                                                                {
                                                                        "node": {
                                                                                "nodeId": "sdx_prd_7c9211c1_3c79_48ed_bb60_19c2cceea459",
                                                                                "bomIndex": "sdx_prd_7c9211c1_3c79_48ed_bb60_19c2cceea459",
                                                                                "nodeType": "PRODUCT",
                                                                                "referenceId": "sdx_cmpnt_f6q8e3lbeg9h8kevj9ni33m2bk",
                                                                                "headId": "sdx_prd_7c9211c1_3c79_48ed_bb60_19c2cceea459",
                                                                                "validation": null
                                                                        },
                                                                        "productCategory": {
                                                                                "productCategoryId": "sdx_prd_175b7b1a_fdef_4ddc_8058_1fd69bfe867f",
                                                                                "displayName": "Trucks & Vans",
                                                                                "categoryIndex": "sdx_prd_175b7b1a_fdef_4ddc_8058_1fd69bfe867f"
                                                                        },
                                                                        "aggregations": {
                                                                                "nodeId": "sdx_prd_7c9211c1_3c79_48ed_bb60_19c2cceea459",
                                                                                "componentCount": 0,
                                                                                "companyCount": 1,
                                                                                "materialCount": 0,
                                                                                "materialComponentCount": 0
                                                                        }
                                                                },
                                                                {
                                                                        "node": {
                                                                                "nodeId": "sdx_prd_ab2c7594_97f9_4343_b739_c2ebe48e3246",
                                                                                "bomIndex": "sdx_prd_ab2c7594_97f9_4343_b739_c2ebe48e3246",
                                                                                "nodeType": "PRODUCT",
                                                                                "referenceId": "sdx_cmpnt_dj9lpk1cl4bp149m82uqlavgdk",
                                                                                "headId": "sdx_prd_ab2c7594_97f9_4343_b739_c2ebe48e3246",
                                                                                "validation": null
                                                                        },
                                                                        "productCategory": {
                                                                                "productCategoryId": "sdx_prd_7f9b9f2b_bbaf_4971_92fd_42a3c2bd40e9",
                                                                                "displayName": "Performance Vehicles",
                                                                                "categoryIndex": "sdx_prd_7f9b9f2b_bbaf_4971_92fd_42a3c2bd40e9"
                                                                        },
                                                                        "aggregations": {
                                                                                "nodeId": "sdx_prd_ab2c7594_97f9_4343_b739_c2ebe48e3246",
                                                                                "componentCount": 10,
                                                                                "companyCount": 8,
                                                                                "materialCount": 0,
                                                                                "materialComponentCount": 0
                                                                        }
                                                                },
                                                                {
                                                                        "node": {
                                                                                "nodeId": "sdx_prd_c239923a_f259_43c7_b668_37eb622f0ea1",
                                                                                "bomIndex": "sdx_prd_c239923a_f259_43c7_b668_37eb622f0ea1",
                                                                                "nodeType": "PRODUCT",
                                                                                "referenceId": "sdx_cmpnt_dm77ciptp721a5is268f1q113g",
                                                                                "headId": "sdx_prd_c239923a_f259_43c7_b668_37eb622f0ea1",
                                                                                "validation": null
                                                                        },
                                                                        "productCategory": {
                                                                                "productCategoryId": "sdx_prd_3dd22158_dd9a_4724_9e9f_e66163adc4e8",
                                                                                "displayName": "SUVs & Cars",
                                                                                "categoryIndex": "sdx_prd_3dd22158_dd9a_4724_9e9f_e66163adc4e8"
                                                                        },
                                                                        "aggregations": {
                                                                                "nodeId": "sdx_prd_c239923a_f259_43c7_b668_37eb622f0ea1",
                                                                                "componentCount": 10,
                                                                                "companyCount": 8,
                                                                                "materialCount": 0,
                                                                                "materialComponentCount": 0
                                                                        }
                                                                },
                                                                {
                                                                        "node": {
                                                                                "nodeId": "sdx_prd_c96d98fc_c905_4692_9866_93e550700f66",
                                                                                "bomIndex": "sdx_prd_c96d98fc_c905_4692_9866_93e550700f66",
                                                                                "nodeType": "PRODUCT",
                                                                                "referenceId": "sdx_cmpnt_s2knbmje72qrk57639a5o0fne8",
                                                                                "headId": "sdx_prd_c96d98fc_c905_4692_9866_93e550700f66",
                                                                                "validation": null
                                                                        },
                                                                        "productCategory": {
                                                                                "productCategoryId": "sdx_prd_175b7b1a_fdef_4ddc_8058_1fd69bfe867f",
                                                                                "displayName": "Trucks & Vans",
                                                                                "categoryIndex": "sdx_prd_175b7b1a_fdef_4ddc_8058_1fd69bfe867f"
                                                                        },
                                                                        "aggregations": {
                                                                                "nodeId": "sdx_prd_c96d98fc_c905_4692_9866_93e550700f66",
                                                                                "componentCount": 60,
                                                                                "companyCount": 11,
                                                                                "materialCount": 0,
                                                                                "materialComponentCount": 0
                                                                        }
                                                                },
                                                                {
                                                                        "node": {
                                                                                "nodeId": "sdx_prd_cc130c80_c21f_4e1f_bcfe_9f4d47550353",
                                                                                "bomIndex": "sdx_prd_cc130c80_c21f_4e1f_bcfe_9f4d47550353",
                                                                                "nodeType": "PRODUCT",
                                                                                "referenceId": "sdx_cmpnt_o0qhj7nhl40bb358ji4shu4qj0",
                                                                                "headId": "sdx_prd_cc130c80_c21f_4e1f_bcfe_9f4d47550353",
                                                                                "validation": null
                                                                        },
                                                                        "productCategory": {
                                                                                "productCategoryId": "sdx_prd_175b7b1a_fdef_4ddc_8058_1fd69bfe867f",
                                                                                "displayName": "Trucks & Vans",
                                                                                "categoryIndex": "sdx_prd_175b7b1a_fdef_4ddc_8058_1fd69bfe867f"
                                                                        },
                                                                        "aggregations": {
                                                                                "nodeId": "sdx_prd_cc130c80_c21f_4e1f_bcfe_9f4d47550353",
                                                                                "componentCount": 60,
                                                                                "companyCount": 11,
                                                                                "materialCount": 0,
                                                                                "materialComponentCount": 0
                                                                        }
                                                                }
                                                        ],
                                                        "pageToken": "sdx_prd_cc130c80_c21f_4e1f_bcfe_9f4d47550353",
                                                        "totalCount": 14
                                                }
                                                """;

                private static final String TARGET_NODES_RESPONSE = """
                                                {
                                                        "sourceNode": {
                                                                "nodeId": "sdx_prd_1f1cab2d_4173_40cb_8a3a_2118e291262b",
                                                                "bomIndex": "sdx_prd_1f1cab2d_4173_40cb_8a3a_2118e291262b",
                                                                "nodeType": "PRODUCT",
                                                                "referenceId": "sdx_cmpnt_g6qqjs096jp63aom0upfi4qb8g",
                                                                "headId": "sdx_prd_1f1cab2d_4173_40cb_8a3a_2118e291262b",
                                                                "validation": null
                                                        },
                                                        "targetNodesEdges": [
                                                                {
                                                                        "node": {
                                                                                "nodeId": "sdx_prd_af977b01_80a5_461e_b8ab_0d926a7c18c9",
                                                                                "bomIndex": "sdx_prd_1f1cab2d_4173_40cb_8a3a_2118e291262b.sdx_prd_af977b01_80a5_461e_b8ab_0d926a7c18c9",
                                                                                "nodeType": "COMPANY",
                                                                                "referenceId": "sdx_loc_5f289f47_f3e1_423b_8c0d_e865385bf3a4",
                                                                                "headId": "sdx_prd_1f1cab2d_4173_40cb_8a3a_2118e291262b",
                                                                                "validation": null
                                                                        },
                                                                        "edgeToSource": {
                                                                                "edgeId": "sdx_prd_7a0f8ab0_e652_49eb_b37f_e1989cf20237",
                                                                                "sourceNodeId": "sdx_prd_1f1cab2d_4173_40cb_8a3a_2118e291262b",
                                                                                "targetNodeId": "sdx_prd_af977b01_80a5_461e_b8ab_0d926a7c18c9",
                                                                                "headId": "sdx_prd_1f1cab2d_4173_40cb_8a3a_2118e291262b",
                                                                                "relationshipUnit": null,
                                                                                "relationshipValue": null
                                                                        }
                                                                }
                                                        ],
                                                        "pageToken": null
                                                }
                                                """;

                private static final String COMPONENT_RESPONSE = """
                                                {
                                                        "sdx_cmpnt_g6qqjs096jp63aom0upfi4qb8g": {
                                                                "id": "sdx_cmpnt_g6qqjs096jp63aom0upfi4qb8g",
                                                                "version": 1,
                                                                "stereotypeId": "sdx_cmpnt_goldstereo0000000001",
                                                                "stereotypeVersion": 1,
                                                                "createdDate": "2026-02-05T14:17:40.103681Z",
                                                                "lastModifiedDate": "2026-02-05T14:17:40.103681Z",
                                                                "attributes": {
                                                                        "partNumber": "940001",
                                                                        "criticality": "LOW",
                                                                        "description": "Ford Maverick",
                                                                        "overallRiskScore": 0
                                                                },
                                                                "adjudicationStatusId": null,
                                                                "lastAdjudicationDate": "2026-02-05T14:17:40.103681Z"
                                                        }
                                                }
                                                """;

                private static final String LOCATION_RESPONSE = """
                                                {
                                                        "sdx_loc_5f289f47_f3e1_423b_8c0d_e865385bf3a4": {
                                                                "location": {
                                                                        "locationId": "sdx_loc_5f289f47_f3e1_423b_8c0d_e865385bf3a4",
                                                                        "version": 1,
                                                                        "entityId": "seeded_location",
                                                                        "entityVersion": 1,
                                                                        "createdDate": "2026-02-05T14:17:41.068871Z",
                                                                        "lastModifiedDate": "2026-02-05T14:17:41.068871Z",
                                                                        "customAttributeData": {},
                                                                        "companyId": "sdx_cmpny_4d8dc789_fcdb_4bac_95c7_640736af3dfa",
                                                                        "oneIdIdentifier": null,
                                                                        "adjudicationStatusId": "sdx_cmpny_sadjudic003",
                                                                        "thirdPartyId": null,
                                                                        "criticality": null
                                                                },
                                                                "unvalidatedLocationData": {
                                                                        "locationId": "sdx_loc_5f289f47_f3e1_423b_8c0d_e865385bf3a4",
                                                                        "country": "Japan",
                                                                        "iso3166Code": null,
                                                                        "language": "en",
                                                                        "route": null,
                                                                        "locality": null,
                                                                        "postCode": null,
                                                                        "region": null,
                                                                        "fullAddress": null,
                                                                        "latitude": 35.6895,
                                                                        "longitude": 139.6917
                                                                },
                                                                "mergeSource": null
                                                        }
                                                }
                                                """;

                private static final String COMPANY_RESPONSE = """
                                                {
                                                        "sdx_cmpny_4d8dc789_fcdb_4bac_95c7_640736af3dfa": {
                                                                "company": {
                                                                        "companyId": "sdx_cmpny_4d8dc789_fcdb_4bac_95c7_640736af3dfa",
                                                                        "version": 1,
                                                                        "entityId": "seeded_company",
                                                                        "entityVersion": 1,
                                                                        "createdDate": "2026-02-05T14:17:22.108604Z",
                                                                        "lastModifiedDate": "2026-02-05T14:17:22.108604Z",
                                                                        "customAttributeData": {
                                                                                "city": "Tokyo",
                                                                                "name": "Ford"
                                                                        },
                                                                        "oneIdIdentifier": null,
                                                                        "adjudicationStatusId": "sdx_cmpny_sadjudic003",
                                                                        "thirdPartyId": null
                                                                },
                                                                "unvalidatedCompanyData": {
                                                                        "companyId": "sdx_cmpny_4d8dc789_fcdb_4bac_95c7_640736af3dfa",
                                                                        "name": "Ford",
                                                                        "website": null,
                                                                        "duns": null,
                                                                        "naics": null,
                                                                        "cage": null,
                                                                        "uei": null,
                                                                        "language": "en",
                                                                        "unit": null,
                                                                        "buildingNumber": null,
                                                                        "streetAddress": null,
                                                                        "city": "Tokyo",
                                                                        "county": null,
                                                                        "district": null,
                                                                        "state": null,
                                                                        "postCode": null,
                                                                        "country": "Japan",
                                                                        "iso3166Code": null,
                                                                        "fullAddress": null,
                                                                        "industryCode": null
                                                                },
                                                                "mergeSource": null
                                                        }
                                                }
                                                """;

                private static final String COMPILED_RESPONSE = """
                                                {
                                                        "displayName": "Trucks & Vans",
                                                        "createdDate": "2026-02-05T14:17:40.103681Z",
                                                        "lastModifiedDate": "2026-02-05T14:17:40.103681Z",
                                                        "lastAdjudicationDate": "2026-02-05T14:17:40.103681Z",
                                                        "country": "Japan",
                                                        "language": "en",
                                                        "route": null,
                                                        "locality": null,
                                                        "postCode": null,
                                                        "region": null,
                                                        "fullAddress": null,
                                                        "latitude": 35.6895,
                                                        "longitude": 139.6917,
                                                        "criticality": "LOW",
                                                        "unit": null,
                                                        "buildingNumber": null,
                                                        "city": "Tokyo",
                                                        "county": null,
                                                        "district": null,
                                                        "state": null
                                                }
                                                """;

    @Operation(summary = "Get SCC node list by node type")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Node list found"),
            @ApiResponse(responseCode = "400", description = "Invalid client/node type"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/v1/client/{clientId}/{nodeType}")
        public ResponseEntity<ExigerSCCNodeListResponse> getNodesByType(
            @PathVariable
            @Pattern(regexp = "^[A-Za-z0-9_-]+$", message = "Client ID contains invalid characters")
            String clientId,
            @PathVariable
            @Pattern(regexp = "^[A-Za-z_]+$", message = "Node type contains invalid characters")
            String nodeType) {

        // if (!isValidIdentifier(clientId)) {
        //     return ResponseEntity.badRequest().build();
        // }

        return jsonResponse(NODES_RESPONSE, ExigerSCCNodeListResponse.class);
    }

    @Operation(summary = "Get SCC target nodes")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Target nodes found"),
            @ApiResponse(responseCode = "400", description = "Invalid request"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/v1/client/{clientId}/{nodeType}/targetNodes")
        public ResponseEntity<ExigerSCCTargetNodesResponse> getTargetNodes(
            @PathVariable
            @Pattern(regexp = "^[A-Za-z0-9_-]+$", message = "Client ID contains invalid characters")
            String clientId,
            @PathVariable
            @Pattern(regexp = "^[A-Za-z_]+$", message = "Node type contains invalid characters")
            String nodeType,
            @RequestParam(required = false) String sourceNodeId) {

        // if (!isValidIdentifier(clientId) || !isValidIdentifier(sourceNodeId)) {
        //     return ResponseEntity.badRequest().build();
        // }

        return jsonResponse(TARGET_NODES_RESPONSE, ExigerSCCTargetNodesResponse.class);
    }

    @Operation(summary = "Get component by reference ID")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Component found"),
            @ApiResponse(responseCode = "400", description = "Invalid client/reference ID"),
            @ApiResponse(responseCode = "404", description = "Component not found"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/v1/client/{clientId}/components/{referenceId}")
        public ResponseEntity<ExigerSCCComponentLookupResponse> getComponentByReferenceId(
            @PathVariable
            @Pattern(regexp = "^[A-Za-z0-9_-]+$", message = "Client ID contains invalid characters")
            String clientId,
            @PathVariable
            @Pattern(regexp = "^[A-Za-z0-9_-]+$", message = "Reference ID contains invalid characters")
            String referenceId) {

        // if (!isValidIdentifier(clientId) || !isValidIdentifier(referenceId)) {
        //     return ResponseEntity.badRequest().build();
        // }

        // try {
        //     return exigerSCCService.getComponentByReferenceId(clientId, referenceId)
        //             .map(ResponseEntity::ok)
        //             .orElseGet(() -> ResponseEntity.notFound().build());
        // } catch (IllegalArgumentException ex) {
        //     log.warn("Invalid SCC component lookup request for clientId={} referenceId={}", clientId, referenceId, ex);
        //     return ResponseEntity.badRequest().build();
        // } catch (ExigerServiceUnavailableException ex) {
        //     log.error("SCC component lookup failed for clientId={} referenceId={}", clientId, referenceId, ex);
        //     return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        // }

        return jsonResponse(COMPONENT_RESPONSE, ExigerSCCComponentLookupResponse.class);
    }

    @Operation(summary = "Get location by reference ID")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Location found"),
            @ApiResponse(responseCode = "400", description = "Invalid client/reference ID"),
            @ApiResponse(responseCode = "404", description = "Location not found"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
        @GetMapping("/v1/client/{clientId}/location/{referenceId}")
        public ResponseEntity<ExigerSCCLocationLookupResponse> getLocationByReferenceId(
            @PathVariable
            @Pattern(regexp = "^[A-Za-z0-9_-]+$", message = "Client ID contains invalid characters")
            String clientId,
            @PathVariable
            @Pattern(regexp = "^[A-Za-z0-9_-]+$", message = "Reference ID contains invalid characters")
            String referenceId) {

        // if (!isValidIdentifier(clientId) || !isValidIdentifier(referenceId)) {
        //     return ResponseEntity.badRequest().build();
        // }

        // try {
        //     return exigerSCCService.getLocationByReferenceId(clientId, referenceId)
        //             .map(ResponseEntity::ok)
        //             .orElseGet(() -> ResponseEntity.notFound().build());
        // } catch (IllegalArgumentException ex) {
        //     log.warn("Invalid SCC location lookup request for clientId={} referenceId={}", clientId, referenceId, ex);
        //     return ResponseEntity.badRequest().build();
        // } catch (ExigerServiceUnavailableException ex) {
        //     log.error("SCC location lookup failed for clientId={} referenceId={}", clientId, referenceId, ex);
        //     return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        // }

        return jsonResponse(LOCATION_RESPONSE, ExigerSCCLocationLookupResponse.class);
    }

    @Operation(summary = "Get company by reference ID")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Company found"),
            @ApiResponse(responseCode = "400", description = "Invalid client/reference ID"),
            @ApiResponse(responseCode = "404", description = "Company not found"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/v1/client/{clientId}/company/{referenceId}")
        public ResponseEntity<ExigerSCCCompanyLookupResponse> getCompanyByReferenceId(
            @PathVariable
            @Pattern(regexp = "^[A-Za-z0-9_-]+$", message = "Client ID contains invalid characters")
            String clientId,
            @PathVariable
            @Pattern(regexp = "^[A-Za-z0-9_-]+$", message = "Reference ID contains invalid characters")
            String referenceId) {

        // if (!isValidIdentifier(clientId) || !isValidIdentifier(referenceId)) {
        //     return ResponseEntity.badRequest().build();
        // }

        // try {
        //     return exigerSCCService.getCompanyByReferenceId(clientId, referenceId)
        //             .map(ResponseEntity::ok)
        //             .orElseGet(() -> ResponseEntity.notFound().build());
        // } catch (IllegalArgumentException ex) {
        //     log.warn("Invalid SCC company lookup request for clientId={} referenceId={}", clientId, referenceId, ex);
        //     return ResponseEntity.badRequest().build();
        // } catch (ExigerServiceUnavailableException ex) {
        //     log.error("SCC company lookup failed for clientId={} referenceId={}", clientId, referenceId, ex);
        //     return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        // }

        return jsonResponse(COMPANY_RESPONSE, ExigerSCCCompanyLookupResponse.class);
    }

    @Operation(summary = "Get compiled SCC response across product, component, location, and company data")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Compiled SCC response found"),
            @ApiResponse(responseCode = "400", description = "Invalid request"),
            @ApiResponse(responseCode = "404", description = "Compiled SCC response not found"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/v1/client/{clientId}/{nodeType}/compiled")
        public ResponseEntity<ExigerSCCCompiledResponse> getCompiledResponse(
            @PathVariable
            @Pattern(regexp = "^[A-Za-z0-9_-]+$", message = "Client ID contains invalid characters")
            String clientId,
            @PathVariable
            @Pattern(regexp = "^[A-Za-z_]+$", message = "Node type contains invalid characters")
            String nodeType,
            @RequestParam(required = false) String sourceNodeId) {

        // if (!isValidIdentifier(clientId) || (sourceNodeId != null && !isValidIdentifier(sourceNodeId))) {
        //     return ResponseEntity.badRequest().build();
        // }

        // try {
        //     return exigerSCCService.getCompiledResponse(clientId, nodeType, sourceNodeId)
        //             .map(ResponseEntity::ok)
        //             .orElseGet(() -> ResponseEntity.notFound().build());
        // } catch (IllegalArgumentException ex) {
        //     log.warn("Invalid compiled SCC lookup request for clientId={} nodeType={} sourceNodeId={}",
        //             clientId, nodeType, sourceNodeId, ex);
        //     return ResponseEntity.badRequest().build();
        // } catch (ExigerServiceUnavailableException ex) {
        //     log.error("Compiled SCC lookup failed for clientId={} nodeType={} sourceNodeId={}",
        //             clientId, nodeType, sourceNodeId, ex);
        //     return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        // }

        return jsonResponse(COMPILED_RESPONSE, ExigerSCCCompiledResponse.class);
    }

    @Operation(
            summary = "Get aggregated SCC products for a supplier",
            description = "Returns a list of SCC product records for the supplier-client relationship. "
                    + "If supplierId is omitted, it is resolved from the authenticated user's relationship for the client."
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Products retrieved successfully"),
            @ApiResponse(responseCode = "400", description = "Invalid client or supplier request"),
            @ApiResponse(responseCode = "404", description = "Client-supplier relationship not found"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    @GetMapping("/products")
    public ResponseEntity<ExigerSCCSupplierProductsResponse> getSupplierProducts(
            Authentication authentication,
            @RequestParam @NotBlank(message = "clientId parameter is required") String clientId,
            @RequestParam(required = false) String supplierId) {

        String resolvedSupplierId = supplierId;
        if (resolvedSupplierId == null || resolvedSupplierId.isBlank()) {
            String userEmail = AuthenticationUtils.getUserEmail(authentication);
            resolvedSupplierId = clientSupplierService
                    .getRelationshipByClientIdUserEmail(clientId, userEmail)
                    .getSupplierId();
        }

        return ResponseEntity.ok(exigerSCCService.getSupplierProducts(clientId, resolvedSupplierId));
    }

    // TODO: This operation is very expensive - it requires iterating through all of a supplier's client relationships and aggregating product data across each one.
    // Consider implementing caching or pagination if this endpoint is expected to return large result sets or be called frequently.
//     @Operation(
//             summary = "Get aggregated SCC products across all clients for the authenticated supplier",
//             description = "Returns a flattened list of SCC product records across every active client relationship "
//                     + "available to the authenticated supplier user."
//     )
//     @ApiResponses(value = {
//             @ApiResponse(responseCode = "200", description = "Products retrieved successfully"),
//             @ApiResponse(responseCode = "400", description = "Invalid request"),
//             @ApiResponse(responseCode = "500", description = "Internal server error")
//     })
//     @GetMapping("/products/all-clients")
//     public ResponseEntity<List<ExigerSCCProductDetailsResponse>> getSupplierProductsAcrossAllClients(
//             Authentication authentication) {

//         String userEmail = AuthenticationUtils.getUserEmail(authentication);
//         return ResponseEntity.ok(exigerSCCService.getSupplierProductsAcrossAllClients(userEmail));
//     }

        private <T> ResponseEntity<T> jsonResponse(String payload, Class<T> responseType) {
        try {
                        return ResponseEntity.ok(objectMapper.readValue(payload, responseType));
        } catch (Exception ex) {
            log.error("Failed to parse hardcoded SCC payload", ex);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // private boolean isValidIdentifier(String value) {
    //     return value != null && !value.isBlank() && value.matches("^[A-Za-z0-9_-]+$");
    // }
}


