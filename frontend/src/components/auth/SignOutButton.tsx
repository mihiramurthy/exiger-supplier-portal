"use client";
import React from "react";
import { Button } from "../ui/button";
import { useRouter } from "next/navigation";

function SignOutButton({
  text = "Sign Out",
  className,
  ...props
}: React.ComponentProps<"button"> & { text?: string }) {
  const router = useRouter();
  const authDisabled = process.env.NEXT_PUBLIC_DISABLE_AUTH === "true";

  const handleClick = () => {
    if (authDisabled) {
      router.push("/");
      return;
    }

    router.push(`${process.env.NEXT_PUBLIC_BACKEND_URL}/logout`);
  };

  return (
    <Button variant={"secondary"} onClick={handleClick} className={className} {...props}>
      {text}
    </Button>
  );
}

export default SignOutButton;
