import React from "react";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";

function SignInButton({
  text = "Sign in with Okta SSO",
  className,
  ...props
}: React.ComponentProps<"button"> & { text?: string }) {
  const backendUrl = import.meta.env.VITE_BACKEND_URL;
  const signInUrl = `${backendUrl}/oauth2/authorization/okta`;

  return (
    <a href={signInUrl} className="w-full">
      <Button className={cn("w-full", className)} {...props}>
        {text}
      </Button>
    </a>
  );
}

export default SignInButton;
