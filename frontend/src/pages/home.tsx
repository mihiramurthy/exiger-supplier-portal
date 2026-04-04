import SignInButton from "@/components/auth/SignInButton";
import { Card } from "@/components/ui/card";
import ExigerLogo from "@/components/layout/ExigerLogo";

const HomePage = () => {
  return (
    <div className="flex min-h-screen w-screen flex-row items-center justify-center space-x-10">
      <div className="flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
        <Card className="p-10 flex flex-col gap-15">
          <div className="flex items-center gap-4 self-center font-medium text-2xl">
            <ExigerLogo width={50} height={50} />
            <span>Exiger Supplier Portal</span>
          </div>
          <SignInButton />
        </Card>
      </div>
    </div>
  );
};

export default HomePage;
