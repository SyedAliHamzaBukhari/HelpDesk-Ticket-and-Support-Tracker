import Link from "next/link";
import { LifeBuoyIcon } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 px-4 py-12">
      <Link href="/" className="flex items-center gap-2 text-lg font-semibold">
        <LifeBuoyIcon className="size-6" />
        <span>HelpDesk</span>
      </Link>
      <div className="w-full max-w-md space-y-6">{children}</div>
    </div>
  );
}
