import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="text-muted-foreground">This page may have moved, or the car may have been sold.</p>
      <Button asChild>
        <Link href="/cars-for-sale/">Browse cars for sale</Link>
      </Button>
    </div>
  );
}
