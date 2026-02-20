import { Link } from "react-router-dom";
import { buttonVariants } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="flex h-screen w-screen items-center justify-center text-center">
      <div>
        <h1 className="mb-4 text-2xl font-bold">404: Page Not Found</h1>
        <p className="mb-4">The page you&apos;re looking for doesn&apos;t exist.</p>
        <Link to="/dashboard" className={buttonVariants()}>
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}
