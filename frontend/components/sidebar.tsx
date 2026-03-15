// components/sidebar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "./providers";
import {
  Car, LayoutDashboard, Users, BookOpen,
  DollarSign, LogOut, ChevronRight, TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navByRole = {
  ADMIN: [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/companies", label: "Companies", icon: Users },
    { href: "/admin/commission", label: "Commission", icon: DollarSign },
    { href: "/admin/rides", label: "All Rides", icon: TrendingUp },
  ],
  COMPANY: [
    { href: "/company", label: "Dashboard", icon: LayoutDashboard },
    { href: "/company/cars", label: "Fleet", icon: Car },
    { href: "/company/drivers", label: "Drivers", icon: Users },
    { href: "/company/rides", label: "Rides", icon: TrendingUp },
  ],
  DRIVER: [
    { href: "/driver", label: "Dashboard", icon: LayoutDashboard },
    { href: "/driver/journal", label: "Journal", icon: BookOpen },
    { href: "/driver/rides", label: "My Rides", icon: TrendingUp },
  ],
};

const roleBadgeColor = {
  ADMIN: "bg-purple-100 text-purple-700",
  COMPANY: "bg-teal-100 text-teal-700",
  DRIVER: "bg-amber-100 text-amber-700",
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const nav = navByRole[user?.role ?? "DRIVER"];

  return (
    <aside className="fixed inset-y-0 left-0 w-60 bg-slate-900 text-white flex flex-col z-40">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-slate-700/60">
        <div className="w-8 h-8 bg-yellow-400 rounded-lg flex items-center justify-center shrink-0">
          <Car className="w-4 h-4 text-slate-900" />
        </div>
        <span className="font-bold text-lg tracking-tight">TaxiFlow</span>
      </div>

      {/* User info */}
      <div className="px-5 py-4 border-b border-slate-700/60">
        <p className="text-sm font-medium text-white truncate">{user?.name}</p>
        <p className="text-xs text-slate-400 truncate mt-0.5">{user?.email}</p>
        <span className={cn("inline-block mt-2 text-xs px-2 py-0.5 rounded-full font-medium", roleBadgeColor[user?.role ?? "DRIVER"])}>
          {user?.role}
        </span>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== "/admin" && href !== "/company" && href !== "/driver" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors group",
                active
                  ? "bg-slate-700 text-white"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="flex-1">{label}</span>
              {active && <ChevronRight className="w-3 h-3 opacity-50" />}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="px-3 py-4 border-t border-slate-700/60">
        <button
          onClick={logout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
