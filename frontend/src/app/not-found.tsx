import { buttonVariants } from "@/components/ui/button";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="h-screen w-screen flex items-center justify-center text-center">
      <div>
        <h1 className="text-2xl font-bold mb-4">404: Page Not Found</h1>
        <p className="mb-4">The page you're looking for doesn't exist.</p>
        <Link href="/dashboard" className={buttonVariants()}>
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}
