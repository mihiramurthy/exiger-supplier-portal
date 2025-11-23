"use client";
import { getThirdPartiesAction } from "@/lib/exiger_api/exiger-actions";
import { useState } from "react";

export default function AboutPage() {
  const [jsonData, setJsonData] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFetchData = async () => {
    setLoading(true);
    setError(null);
    setJsonData(null);

    const result = await getThirdPartiesAction();

    if (result.ok) {
      setJsonData(JSON.stringify(result.data, null, 2));
    } else {
      setError(result.error);
    }

    setLoading(false);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Third Parties</h1>

      <button
        onClick={handleFetchData}
        disabled={loading}
        className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400 mb-6"
      >
        {loading ? "Loading..." : "Fetch Third Parties"}
      </button>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          Error: {error}
        </div>
      )}

      {jsonData && (
        <pre className="bg-gray-900 text-gray-100 p-4 rounded overflow-x-auto text-sm">
          {jsonData}
        </pre>
      )}
    </div>
  );
}
