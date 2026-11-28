import Link from "next/link";
import { SITE } from "@/lib/constants";
import { NmtiMark } from "./NmtiLogo";

const NAV = [
  { href: "/quiz", label: "测一测" },
  { href: "/types", label: "人格图鉴" },
  { href: "/team", label: "团队说明书" },
  { href: "/about", label: "关于" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-paper/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-2 px-3 sm:h-16 sm:px-4">
        <Link href="/" className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <NmtiMark className="h-6 w-6 shrink-0 sm:h-8 sm:w-8" />
          <span className="flex flex-col justify-center leading-none">
            <span className="font-display text-lg font-black tracking-tight sm:text-xl">
              {SITE.name}
            </span>
            <span className="mt-0.5 hidden text-[10px] font-bold text-cattle sm:block">
              {SITE.tagline}
            </span>
          </span>
        </Link>
        <nav className="flex items-center gap-0 sm:gap-3">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap px-1 py-1 text-xs font-bold hover:underline sm:px-3 sm:text-sm"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}