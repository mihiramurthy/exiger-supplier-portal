import AboutTable from "@/components/about/AboutTable";
import { getInsightScoreShape } from "@/lib/utils/insightScore";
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
    <div className="mx-auto min-w-0 flex flex-col gap-8">
      <div className="flex items-center gap-6">
        <div className="flex shrink-0 flex-col items-center">
          <div
            className={`h-16 w-16 shrink-0 ${getInsightScoreShape(thirdPartyData.insightScore)}`}
          />
        </div>

        <div className="flex flex-col gap-4 pt-2">
          <div>
            <h1 className="text-2xl font-bold">{thirdPartyData.name}</h1>
          </div>

          <div className="flex flex-row items-center gap-2">
            {thirdPartyData.insightScoreValue && (
              <p className="text-lg font-semibold">{thirdPartyData.insightScoreValue}</p>
            )}
            <p className="text-lg font-medium">{thirdPartyData.insightScore}</p>
          </div>
        </div>
      </div>

      <AboutTable
        name={thirdPartyData.name}
        alternateNames={thirdPartyData.alternateNames}
        corporateRegistrationNumber={thirdPartyData.corporateRegistrationNumber}
        address={thirdPartyData.address}
        country={thirdPartyData.country}
        region={thirdPartyData.region}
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
