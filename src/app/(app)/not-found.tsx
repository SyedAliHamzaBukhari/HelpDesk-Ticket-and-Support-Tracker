import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";

/**
 * Keeps the signed-in shell for 404s inside the app: a customer who guesses the
 * id of somebody else's ticket sees this instead of the raw Next.js 404 page.
 */
export default function AppNotFound() {
  return (
    <Card className="mx-auto max-w-lg">
      <CardHeader>
        <h1 className="font-heading text-base font-medium leading-snug">Not found</h1>
        <CardDescription>
          That ticket does not exist, or it does not belong to your account.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Link href="/tickets" className={buttonVariants()}>
          Back to tickets
        </Link>
      </CardContent>
    </Card>
  );
}
