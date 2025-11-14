import RegistrationForm from "@/components/auth/RegistrationForm";
import { SignupForm } from "@/components/auth/signup-form";
import Image from "next/image";
import { redirect } from "next/navigation";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const params = await searchParams;
  const token = params.token;
  console.log("Token from params:", token);

  if (!token) {
    redirect("/");
  }

  // we comment this out since we are using postman to generate the token for the demo
  // const [token, setToken] = useState<string>("");
  // useEffect(() => {
  //   const fetching = async () => {
  //     const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/invite`, {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //         Authorization: `Bearer ${process.env.NEXT_PUBLIC_API_TOKEN}`,
  //       },
  //       body: JSON.stringify({
  //         clientId: "wgraham-test2",
  //         supplierId: "test-supplier",
  //         supplierEmail: "test2@gmail.com",
  //       }),
  //     });

  //     if (!response.ok) {
  //       throw new Error("Failed to create invite");
  //     }

  //     const data = await response.json();
  //     const url = data.registrationUrl; // might be "/api/register?token=abc"
  //     console.log("URL: ", data.registrationUrl);

  //     const token = new URL(url, window.location.origin).searchParams.get("token");
  //     console.log("Extracted token:", token);

  //     if (token) setToken(token);
  //     return token;
  //   };

  //   fetching();
  // }, []);

  return (
    <div className="flex min-h-screen w-screen flex-row items-center justify-center space-x-10">
      <div className="flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
        <div className="flex w-full max-w-sm flex-col gap-6">
          <div className="flex items-center gap-2 self-center font-medium">
            <Image src="/favicon.png" alt="Exiger" width={24} height={24} unoptimized />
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
