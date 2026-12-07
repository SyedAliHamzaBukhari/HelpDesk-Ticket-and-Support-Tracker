import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DEMO_USERS } from "@/lib/auth/demo";
import { ROLE_LABELS } from "@/lib/domain";
import { isDemoMode } from "@/lib/env";

/**
 * Shows the seeded demo credentials when no Supabase project is configured, so
 * the three role flows can be exercised without external setup.
 */
export function DemoAccounts() {
  if (!isDemoMode()) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Demo accounts</CardTitle>
        <CardDescription>
          Supabase is not configured, so these seeded accounts sign in against a local demo session.
          Add Supabase keys to <code className="font-mono text-xs">.env</code> to use real auth.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="divide-y text-sm">
          {DEMO_USERS.map((user) => (
            <li key={user.id} className="flex items-center justify-between gap-4 py-2 first:pt-0 last:pb-0">
              <div>
                <div className="font-medium">{ROLE_LABELS[user.role]}</div>
                <div className="font-mono text-xs text-muted-foreground">{user.email}</div>
              </div>
              <code className="rounded-md bg-muted px-2 py-1 font-mono text-xs">{user.password}</code>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
