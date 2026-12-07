"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LifeBuoyIcon, LogOutIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { logoutAction } from "@/lib/auth/actions";
import { ROLE_LABELS, isStaff, type Role } from "@/lib/domain";

type NavItem = { href: string; label: string };

/**
 * Navigation differs per role: customers get self-service links only, staff get
 * the queue plus the dashboard.
 */
function navItemsForRole(role: Role): NavItem[] {
  if (!isStaff(role)) {
    return [
      { href: "/tickets", label: "My tickets" },
      { href: "/tickets/new", label: "New ticket" },
    ];
  }
  return [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/tickets", label: "Tickets" },
    { href: "/tickets/new", label: "New ticket" },
  ];
}

function isActive(pathname: string, href: string): boolean {
  if (href === "/tickets") return pathname === "/tickets" || /^\/tickets\/[^/]+$/.test(pathname);
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppNav({
  role,
  name,
  email,
  demoMode,
}: {
  role: Role;
  name: string;
  email: string;
  demoMode: boolean;
}) {
  const pathname = usePathname();
  const items = navItemsForRole(role);

  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <LifeBuoyIcon className="size-5" />
            <span>HelpDesk</span>
          </Link>
          <nav aria-label="Main" className="flex items-center gap-1">
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
                className={buttonVariants({
                  variant: isActive(pathname, item.href) ? "secondary" : "ghost",
                  size: "sm",
                })}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {demoMode ? (
            <Badge variant="outline" title="Supabase is not configured; data is mocked.">
              Demo mode
            </Badge>
          ) : null}
          <div className="hidden text-right text-sm leading-tight sm:block">
            <div className="font-medium">{name}</div>
            <div className="text-muted-foreground">{email}</div>
          </div>
          <Badge variant="secondary">{ROLE_LABELS[role]}</Badge>
          <Separator orientation="vertical" className="h-6" />
          <form action={logoutAction}>
            <Button type="submit" variant="ghost" size="sm">
              <LogOutIcon data-icon="inline-start" />
              Sign out
            </Button>
          </form>
        </div>
      </div>
    </header>
  );
}
