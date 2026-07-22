import Link from "next/link";
import {
  ClipboardList,
  FileClock,
  LayoutDashboard,
  Package,
  Settings,
  ShieldCheck,
  Smartphone,
  UserRound,
} from "lucide-react";
import type { AdminSession } from "@zimphones/types";
import { LogoutButton } from "./logout-button";
const links = [
  [LayoutDashboard, "Dashboard", "/"],
  [Smartphone, "Phone models", "/models"],
  [Package, "Offers", "/offers"],
  [ClipboardList, "Orders", "/orders"],
  [Settings, "Settings", "/settings"],
  [FileClock, "Audit log", "/audit-log"],
  [UserRound, "Account", "/account"],
] as const;
export function AdminShell({
  session,
  children,
}: {
  session: AdminSession;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="no-print border-b border-neutral-200 bg-neutral-950 text-white lg:sticky lg:top-0 lg:h-screen lg:border-r lg:border-b-0">
        <div className="flex h-16 items-center justify-between px-5 lg:justify-start">
          <Link href="/" className="flex items-center gap-2 font-bold">
            <span className="grid size-9 place-items-center rounded-xl bg-emerald-600">
              <ShieldCheck className="size-5" />
            </span>
            ZimPhones Admin
          </Link>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:block lg:space-y-1 lg:overflow-visible">
          {links.map(([Icon, label, href]) => (
            <Link
              key={href}
              href={href}
              className="flex min-w-max items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-neutral-300 hover:bg-white/10 hover:text-white"
            >
              <Icon className="size-4" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="hidden border-t border-neutral-800 p-4 text-xs text-neutral-400 lg:absolute lg:inset-x-0 lg:bottom-0 lg:block">
          <p className="truncate">{session.email ?? session.uid}</p>
          <div className="mt-2">
            <LogoutButton />
          </div>
        </div>
      </aside>
      <div>
        <header className="no-print flex h-16 items-center justify-between border-b border-neutral-200 bg-white px-5 lg:px-8">
          <div>
            <p className="text-sm font-semibold text-neutral-950">
              Administrator workspace
            </p>
            <p className="text-xs text-neutral-500">
              Catalogue, orders and business settings
            </p>
          </div>
          <div className="lg:hidden">
            <LogoutButton />
          </div>
        </header>
        <main className="container-admin py-7 lg:py-9">{children}</main>
      </div>
    </div>
  );
}
