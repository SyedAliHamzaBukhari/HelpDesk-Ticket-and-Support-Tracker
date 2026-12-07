import { requireStaff } from "@/lib/auth/session";

/**
 * Staff-only segment. A customer who opens `/dashboard` directly is redirected
 * to `/tickets` here, on the server, before any dashboard markup is rendered.
 */
export const instant = false;

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await requireStaff();
  return children;
}
