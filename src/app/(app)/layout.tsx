import { AppNav } from "@/components/app-nav";
import { requireUser } from "@/lib/auth/session";
import { isDemoMode } from "@/lib/env";

/**
 * Shell for every authenticated page: the session is resolved once here and
 * the role decides which navigation renders.
 *
 * `instant = false` lets the segment block on the session read instead of
 * being prerendered into the static shell.
 */
export const instant = false;

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  return (
    <div className="flex flex-1 flex-col bg-muted/30">
      <AppNav role={user.role} name={user.name} email={user.email} demoMode={isDemoMode()} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
    </div>
  );
}
