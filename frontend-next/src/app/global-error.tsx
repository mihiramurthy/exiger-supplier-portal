"use client";

import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const tryAgain = () => {
    try {
      reset();
    } catch {
      window.location.reload(); // trigger hard reload if reset fails
    }
  };

  return (
    <html>
      <body className="h-screen w-screen flex items-center justify-center text-center">
        <div className="flex flex-col gap-4 max-w-3xl items-center">
          <h1 className="text-2xl font-bold">An error occurred</h1>
          <p>Error Message: {error.message}</p>
          <Button onClick={tryAgain} className="w-52">
            Try Again
          </Button>
        </div>
      </body>
    </html>
  );
}
