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
        <div className="flex w-full max-w-sm flex-col gap-6">
          <div className="flex items-center gap-2 self-center font-medium">
            <ExigerLogo />
            <span>Exiger Supplier Portal</span>
          </div>
          <div className="w-96">
            <RegistrationForm token={token} />
          </div>
        </div>
      </div>
    </div>
  );
}
