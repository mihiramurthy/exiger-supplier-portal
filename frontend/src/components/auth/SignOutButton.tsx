import React from "react";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";

function SignOutButton({
  text = "Sign Out",
  className,
  ...props
}: React.ComponentProps<"button"> & { text?: string }) {
  const handleClick = () => {
    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    if (!backendUrl) {
      throw new Error("Missing VITE_BACKEND_URL");
    }
    window.location.assign(`${backendUrl}/logout`);
  };

  return (
    <Button
      variant={"secondary"}
      onClick={handleClick}
      className={cn(
        "hover:bg-primary hover:text-primary-foreground transition-colors",
        "dark:hover:bg-primary dark:hover:text-primary-foreground transition-colors",
        className
      )}
      {...props}
    >
      {text}
    </Button>
  );
}

export default SignOutButton;
