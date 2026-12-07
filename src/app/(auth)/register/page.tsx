import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { RegisterForm } from "@/components/auth/register-form";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { getSessionUser } from "@/lib/auth/session";
import { homePathForRole } from "@/lib/domain";

export const metadata: Metadata = { title: "Create account" };

export const instant = false;

export default async function RegisterPage() {
  const user = await getSessionUser();
  if (user) redirect(homePathForRole(user.role));

  return (
    <>
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Create account</h1>
        <p className="text-sm text-muted-foreground">
          New accounts start as customers. An admin can promote you to agent later.
        </p>
      </div>

      <Card>
        <CardContent>
          <RegisterForm />
        </CardContent>
        <CardFooter className="justify-center text-sm text-muted-foreground">
          <span>
            Already have an account?{" "}
            <Link href="/login" className="font-medium text-foreground underline-offset-4 hover:underline">
              Sign in
            </Link>
          </span>
        </CardFooter>
      </Card>
    </>
  );
}
