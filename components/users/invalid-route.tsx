import Link from "next/link";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

/** Slug validation failed (`/users/:id`). */
export function InvalidUserRoute() {
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6 px-4 py-12">
      <Alert variant="destructive">
        <AlertTitle>Invalid user id</AlertTitle>
        <AlertDescription>
          The identifier in the URL is not a positive numeric id. Demo data only
          supports integer ids such as 1&nbsp;through&nbsp;10.
        </AlertDescription>
      </Alert>
      <Button variant="outline" size="lg" className="w-fit min-h-11" asChild>
        <Link href="/users">← Back to users directory</Link>
      </Button>
    </div>
  );
}
