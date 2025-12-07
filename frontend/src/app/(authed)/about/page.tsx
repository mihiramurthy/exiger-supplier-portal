"use client";
import AboutTable from "@/components/about/AboutTable";
import { getThirdPartiesAction, getThirdPartyByIdAction } from "@/lib/exiger_api/exiger-actions";
import { ThirdPartyData } from "@/lib/types";
import { useEffect, useState } from "react";

export default function AboutPage() {
  const [thirdPartyData, setThirdPartyData] = useState<ThirdPartyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchThirdParties = async () => {
      setLoading(true);
      setError(null);

      try {
        // Step 1: Fetch all third parties
        const result = await getThirdPartiesAction();

        if (!result.ok) {
          setError(result.error);
          setLoading(false);
          return;
        }

        // Step 2: Get some random third party's ID
        const thirdParties = result.data;
        const thirdPartyId = thirdParties[1].id;

        // fetch data for that third party
        const thirdPartyIdRes = await getThirdPartyByIdAction(thirdPartyId);

        if (thirdPartyIdRes.ok) {
          setThirdPartyData(thirdPartyIdRes.data);
        } else {
          setError(thirdPartyIdRes.error);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    };

    fetchThirdParties();
  }, []);

  const getInsightScoreColor = (insightScore: string) => {
    switch (insightScore) {
      case "High":
        return "bg-red-400";
      case "Medium":
        return "bg-orange-400";
      case "Low":
        return "bg-green-400";
      case "Pending":
        return "bg-gray-400";
      default:
        return "bg-gray-400";
    }
  };

  return (
    <div className="p-6 min-w-10xl mx-auto">
      {loading && <p className="text-gray-600">Loading...</p>}

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          Error: {error}
        </div>
      )}

      {thirdPartyData && (
        <>
          <div className="space-y-4">
            {/* Header Section */}
            <div className="flex items-start gap-6 mb-10">
              {/* Score Circle */}
              <div className="flex flex-col items-center flex-shrink-0">
                <div
                  className={`w-20 h-20 rounded-full flex items-center justify-center text-white font-bold text-2xl ${getInsightScoreColor(thirdPartyData.insightScore)}`}
                ></div>
              </div>

              <div className="flex flex-col gap-4 pt-2">
                <div>
                  <h1 className="text-2xl font-bold">{thirdPartyData.name}</h1>
                </div>

                <div className="flex flex-row gap-2">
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
            website={thirdPartyData.website}
            relationshipStatus={thirdPartyData.relationshipStatus}
            thirdPartyId={thirdPartyData.thirdPartyId}
            postalCode={thirdPartyData.postalCode}
            city={thirdPartyData.city}
          />
        </>
      )}
    </div>
  );
}
