import AboutTable from "@/components/about/AboutTable";
import { getThirdPartiesAction, getThirdPartyByIdAction } from "@/lib/exiger_api/exiger-actions";

// TODO: update with real third party id
const getExigerData = async () => {
  // Step 1: Fetch all third parties
  // const result = await getThirdPartiesAction();

  // if (!result.ok) {
  //   throw new Error(result.error);
  // }

  // // Step 2: Get some random third party's ID
  // const thirdParties = result.data;
  // const thirdPartyId = thirdParties[1].id;

  const thirdPartyId = 1042852; // hardcoded for demo

  // fetch data for that third party
  const thirdPartyIdRes = await getThirdPartyByIdAction(thirdPartyId);

  if (thirdPartyIdRes.ok) {
    console.log("Fetched third party data: ", thirdPartyIdRes.data);
    return thirdPartyIdRes.data;
  } else {
    throw new Error(thirdPartyIdRes.error);
  }
};

export const getInsightScoreShape = (insightScore: string) => {
  switch (insightScore) {
    case "Low":
      return "bg-green-500 rounded-full"; // circle

    case "Medium":
      return "bg-yellow-500 rotate-45"; // diamond (rotated square)

    case "High":
      return "bg-red-500 [clip-path:polygon(30%_0%,70%_0%,100%_30%,100%_70%,70%_100%,30%_100%,0%_70%,0%_30%)]";
    // stop-sign / octagon

    case "Pending":
      return "bg-gray-400 rounded-full"; // gray circle

    default:
      return "bg-gray-400 rounded-full"; // fallback
  }
};

export default async function AboutPage() {
  const thirdPartyData = await getExigerData();
  return (
    <div className="min-w-10xl mx-auto">
      {thirdPartyData && (
        <>
          <div className="space-y-4">
            {/* Header Section */}
            <div className="flex items-center gap-6 mb-10 ">
              {/* Score Shape */}
              <div className="flex flex-col items-center flex-shrink-0">
                <div
                  className={`w-18 h-18 flex items-center justify-center text-white font-bold text-2xl ${getInsightScoreShape(thirdPartyData.insightScore)}`}
                ></div>
              </div>

              <div className="flex flex-col gap-4 pt-2">
                <div>
                  <h1 className="text-2xl font-bold">{thirdPartyData.name}</h1>
                </div>

                <div className="flex flex-row items-center gap-2">
                  {/* if we have insightScore number, render it out */}
                  {thirdPartyData.insightScoreValue && (
                    <p className="text-lg font-semibold">{thirdPartyData.insightScoreValue}</p>
                  )}

                  <p className="text-lg font-medium">{thirdPartyData.insightScore}</p>
                </div>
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
        </>
      )}
    </div>
  );
}
