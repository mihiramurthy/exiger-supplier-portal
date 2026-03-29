import AboutTable from "@/components/about/AboutTable";
import { ThirdPartyData } from "@/lib/types";

const mockThirdPartyData: ThirdPartyData = {
  email: "owner@example.com",
  employer: "Exiger",
  id: 1042852,
  name: "Sample Supplier LLC",
  insightScore: "Low",
  ddiqScore: "Medium",
  insightScoreValue: 4.9,
  website: "https://example.com",
  exigerId: "EXIGER-1042852",
  thirdPartyId: 1042852,
  thirdPartyType: "Supplier",
  clientAccountId: 5050,
  relationshipStatus: "UnderReview",
  alternateNames: ["Sample Supplier"],
  corporateRegistrationNumber: "A1234567",
  address: "123 Main St",
  city: "New York",
  region: "NY",
  postalCode: "10001",
  country: "United States",
  dateUpdated: new Date().toISOString(),
  requestorFullName: "Portal Admin",
  requestorEmail: "portal-admin@example.com",
  submissionType: "Mock",
};

export default function AboutPage() {
  const thirdPartyData = mockThirdPartyData;

  return (
    <div className="mx-auto min-w-0 h-full flex flex-col">
      <AboutTable
        name={thirdPartyData.name}
        alternateNames={thirdPartyData.alternateNames}
        corporateRegistrationNumber={thirdPartyData.corporateRegistrationNumber}
        address={thirdPartyData.address}
        country={thirdPartyData.country}
        region={thirdPartyData.region}
        insightScore={thirdPartyData.insightScore}
        website={thirdPartyData.website}
        relationshipStatus={thirdPartyData.relationshipStatus}
        thirdPartyId={thirdPartyData.thirdPartyId}
        postalCode={thirdPartyData.postalCode}
        city={thirdPartyData.city}
        dateUpdated={thirdPartyData.dateUpdated}
        requestorFullName={thirdPartyData.requestorFullName}
        requestorEmail={thirdPartyData.requestorEmail}
        submissionType={thirdPartyData.submissionType}
      />
    </div>
  );
}
