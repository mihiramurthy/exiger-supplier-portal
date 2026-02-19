"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useRouter } from "next/navigation"; 

import { Button } from "@/components/ui/button";

function ErrorContent() {
  const searchParams = useSearchParams();
  const errorMessage = searchParams.get("message") || "An unexpected error occurred";
  const token = searchParams.get("token");
  const router = useRouter();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
        <div className="text-center p-4">
          
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Connection Error
          </h1>
          
          <p className="text-red-500 mb-6">
            {errorMessage}
          </p>

          <div className="space-y-3">
            {token && (
                <Button
                    onClick={() => router.push(`/register?token=${token}`)}
                >
                  Try Again
                </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ErrorPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div>Loading...</div>
      </div>
    }>
      <ErrorContent />
    </Suspense>
  );
}