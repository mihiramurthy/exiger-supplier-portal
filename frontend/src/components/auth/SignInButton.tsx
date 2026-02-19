import React from "react";
import { Button } from "../ui/button";

function SignInButton({
  text = "Sign in with Okta SSO",
  className,
  ...props
}: React.ComponentProps<"button"> & { text?: string }) {
  const handleClick = () => {
    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    if (!backendUrl) {
      throw new Error("Missing VITE_BACKEND_URL");
    }
    window.location.assign(`${backendUrl}/oauth2/authorization/okta`);
  };

  return (
    <Button onClick={handleClick} className={className} {...props}>
      {text}
    </Button>
  );
}

export default SignInButton;
