import { Button } from "@/components/ui/button";
import { useNavigate, useSearchParams } from "react-router-dom";

export default function RegisterErrorPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const errorMessage = searchParams.get("message") || "An unexpected error occurred";
  const token = searchParams.get("token");

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-lg">
        <div className="p-4 text-center">
          <h1 className="mb-2 text-2xl font-bold text-gray-900">Connection Error</h1>
          <p className="mb-6 text-red-500">{errorMessage}</p>
          {token && <Button onClick={() => navigate(`/register?token=${token}`)}>Try Again</Button>}
        </div>
      </div>
    </div>
  );
}
