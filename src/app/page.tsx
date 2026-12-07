import { redirect } from "next/navigation";

import { getSessionUser } from "@/lib/auth/session";
import { homePathForRole } from "@/lib/domain";

// Reads the session cookie, so this route blocks instead of prerendering.
export const instant = false;

export default async function RootPage() {
  const user = await getSessionUser();
  redirect(user ? homePathForRole(user.role) : "/login");
}
