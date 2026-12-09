"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowDownRight } from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "Overview" },
  { href: "/residential-solar-goa", label: "Home Solar" },
  { href: "/commercial-solar-goa", label: "Hotels & Resorts" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const bookHref =
    pathname === "/commercial-solar-goa"
      ? "#site-visit-form"
      : pathname === "/residential-solar-goa"
        ? "#site-visit-form"
        : "/residential-solar-goa#site-visit-form";

  return (
    <header className="sticky top-0 z-40 border-b border-[#E4E7E9] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="group flex flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-[#086957] rounded-sm"
          aria-label="Suncoast Energy Home"
        >
          <span className="font-heading text-xl font-bold tracking-tight bg-gradient-to-r from-[#F29430] to-[#EC522E] bg-clip-text text-transparent sm:text-2xl">
            SUNCOAST
          </span>
          <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#086957]">
            <span className="inline-block h-[1px] w-3 bg-[#113849]" aria-hidden="true" />
            Goa Rooftop Solar
            <span className="inline-block h-[1px] w-3 bg-[#113849]" aria-hidden="true" />
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`min-h-[40px] inline-flex items-center rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#E6F0ED] text-[#086957]"
                    : "text-[#233B48] hover:bg-[#F8FAF9] hover:text-[#113849]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href={bookHref}
            className="hidden sm:inline-flex min-h-[44px] items-center gap-1.5 rounded-md bg-[#086957] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#065345] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#113849] focus-visible:ring-offset-2"
          >
            Request Site Visit
            <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-[#E4E7E9] text-[#113849] hover:bg-[#F8FAF9] md:hidden"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="border-t border-[#E4E7E9] bg-white px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1.5">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`min-h-[48px] flex items-center rounded-md px-3.5 text-base font-medium ${
                    active
                      ? "bg-[#E6F0ED] text-[#086957]"
                      : "text-[#233B48] hover:bg-[#F8FAF9]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href={bookHref}
              onClick={() => setMobileOpen(false)}
              className="mt-1 min-h-[48px] flex items-center justify-center gap-2 rounded-md bg-[#086957] px-4 text-base font-semibold text-white hover:bg-[#065345]"
            >
              Request Site Visit
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
