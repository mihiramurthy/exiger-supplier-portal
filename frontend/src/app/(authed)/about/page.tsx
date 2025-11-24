"use client";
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

        // Step 2: Get the first third party's ID
        const thirdParties = result.data;
        const thirdPartyId = thirdParties[0].id;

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

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Third Party Details</h1>

      {loading && <p className="text-gray-600">Loading...</p>}

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          Error: {error}
        </div>
      )}

      {thirdPartyData && (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-gray-300">
            <thead className="bg-gray-100">
              <tr>
                <th className="border border-gray-300 px-4 py-2 text-left font-semibold">
                  Company Name
                </th>
                <th className="border border-gray-300 px-4 py-2 text-left font-semibold">
                  Corporate Registration Number
                </th>
                <th className="border border-gray-300 px-4 py-2 text-left font-semibold">
                  3rd-Party ID
                </th>
                <th className="border border-gray-300 px-4 py-2 text-left font-semibold">
                  Address
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-2">{thirdPartyData.name}</td>
                <td className="border border-gray-300 px-4 py-2">
                  {thirdPartyData.corporateRegistrationNumber}
                </td>
                <td className="border border-gray-300 px-4 py-2">{thirdPartyData.thirdPartyId}</td>
                <td className="border border-gray-300 px-4 py-2">{thirdPartyData.address}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
