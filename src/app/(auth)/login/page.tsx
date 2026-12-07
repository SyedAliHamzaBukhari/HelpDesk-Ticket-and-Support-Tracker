import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/auth/login-form";
import { DemoAccounts } from "@/components/auth/demo-accounts";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { getSessionUser } from "@/lib/auth/session";
import { homePathForRole } from "@/lib/domain";

export const metadata: Metadata = { title: "Sign in" };

// Reads the session cookie to bounce signed-in users to their landing page.
export const instant = false;

export default async function LoginPage() {
  const user = await getSessionUser();
  if (user) redirect(homePathForRole(user.role));

  return (
    <>
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
        <p className="text-sm text-muted-foreground">Access your tickets and the support queue.</p>
      </div>

      <Card>
        <CardContent>
          <LoginForm />
        </CardContent>
        <CardFooter className="justify-center text-sm text-muted-foreground">
          <span>
            No account?{" "}
            <Link href="/register" className="font-medium text-foreground underline-offset-4 hover:underline">
              Create one
            </Link>
          </span>
        </CardFooter>
      </Card>

      <DemoAccounts />
    </>
  );
}
