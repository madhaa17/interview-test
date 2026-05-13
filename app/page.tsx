import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-background px-4 py-24">
      <main className="flex max-w-xl flex-col items-center gap-6 text-center">
        <p className="text-muted-foreground text-sm uppercase tracking-[0.2em]">
          take-home scaffold
        </p>
        <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
          User operations workspace demo
        </h1>
        <p className="text-muted-foreground text-lg leading-relaxed">
          Inspect the hydrated directory backed by React Query plus client-side
          search, contextual filters, and profile routes that persist list
          navigation state inside the URL.
        </p>
        <Button asChild size="lg" className="min-h-11 px-8">
          <Link href="/users">Open Users directory →</Link>
        </Button>
      </main>
    </div>
  );
}
