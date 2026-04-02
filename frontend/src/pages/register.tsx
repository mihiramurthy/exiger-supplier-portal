import { Navigate, useSearchParams } from "react-router-dom";
import RegistrationForm from "@/components/auth/RegistrationForm";
import ExigerLogo from "@/components/layout/ExigerLogo";

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  if (!token) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex min-h-screen w-screen flex-row items-center justify-center space-x-10">
      <div className="flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
        <div className="flex w-96 flex-col gap-3">
          <div className="flex items-center justify-center gap-3 w-full">
            <ExigerLogo width={64} height={64} />
            <span className="text-2xl font-bold tracking-tight">Exiger Supplier Portal</span>
          </div>
          <div className="w-full">
            <RegistrationForm token={token} />
          </div>
        </div>
      </div>
    </div>
  );
}
