"use client";

import { useEffect } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export default function UserDetailRouteErrorBoundary({
  error,
  reset,
}: Readonly<{
  error: Error & { digest?: string };
  reset: () => void;
}>) {
  useEffect(() => {
    console.error("[users/[id]]", error.message);
  }, [error.message]);

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-10">
      <Alert variant="destructive">
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          {error.message || "Something went wrong on this route."}
        </AlertDescription>
      </Alert>
      <Button type="button" onClick={() => reset()}>
        Try again
      </Button>
    </div>
  );
}
