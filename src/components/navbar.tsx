"use client";

import { useAuth } from "@/components/auth-context";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

function Logo() {
  return (
    <Link href="/dashboard" className="flex items-center gap-2.5 group">
      <div className="relative w-7 h-7">
        <svg viewBox="0 0 76 65" fill="none" className="w-full h-full">
          <path d="M37.5274 0L75.0548 65H0L37.5274 0Z" fill="white" />
        </svg>
      </div>
      <span className="text-[15px] font-semibold tracking-tight text-white group-hover:text-gray-300 transition-colors">
        Ethara
      </span>
    </Link>
  );
}

function NavLink({
  href,
  children,
  active,
}: {
  href: string;
  children: React.ReactNode;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={`relative px-3 py-2 text-[13px] font-medium rounded-md transition-all duration-200 min-h-[40px] flex items-center ${
        active
          ? "text-white bg-white/[0.08]"
          : "text-[#888] hover:text-white"
      }`}
    >
      {children}
      {active && (
        <span className="absolute bottom-[-13px] left-1/2 -translate-x-1/2 w-full h-[2px] bg-white rounded-full" />
      )}
    </Link>
  );
}

function UserMenu() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  if (!user) return null;

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="relative">
      <button
        id="user-menu-button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-white/[0.06] transition-colors"
      >
        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#0070f3] to-[#7928ca] flex items-center justify-center text-[10px] font-bold text-white">
          {initials}
        </div>
        <span className="text-[13px] text-[#888] hidden sm:block max-w-[120px] truncate">
          {user.name}
        </span>
        <svg
          className={`w-3 h-3 text-[#666] transition-transform ${open ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 top-full mt-2 w-56 py-1 bg-[#111] border border-[#333] rounded-lg shadow-xl z-50 animate-scale-in">
            <div className="px-3 py-2 border-b border-[#222]">
              <p className="text-[13px] font-medium text-white truncate">
                {user.name}
              </p>
              <p className="text-[12px] text-[#666] truncate">{user.email}</p>
            </div>
            <button
              id="logout-button"
              onClick={() => {
                setOpen(false);
                logout();
              }}
              className="w-full text-left px-3 py-2 text-[13px] text-[#888] hover:text-white hover:bg-white/[0.04] transition-colors"
            >
              Log out
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const { user } = useAuth();

  if (!user) return null;

  return (
    <nav className="sticky top-0 z-50 border-b border-[#222] bg-black/80 backdrop-blur-xl">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14">
          <div className="flex items-center gap-6">
            <Logo />
            <div className="hidden sm:flex items-center gap-1">
              <NavLink href="/dashboard" active={pathname === "/dashboard"}>
                Overview
              </NavLink>
              <NavLink
                href="/projects"
                active={pathname.startsWith("/projects")}
              >
                Projects
              </NavLink>
            </div>
          </div>
          <UserMenu />
        </div>
        {/* Mobile nav */}
        <div className="flex sm:hidden items-center gap-1 -mt-1 pb-2">
          <NavLink href="/dashboard" active={pathname === "/dashboard"}>
            Overview
          </NavLink>
          <NavLink
            href="/projects"
            active={pathname.startsWith("/projects")}
          >
            Projects
          </NavLink>
        </div>
      </div>
    </nav>
  );
}
