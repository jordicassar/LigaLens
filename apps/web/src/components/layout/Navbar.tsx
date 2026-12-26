"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, List } from "lucide-react";
import { cn } from "@/lib/utils";
import LogoMark from "./LogoMark";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/standings", label: "Standings", icon: List},
  { href: "/accuracy", label: "Accuracy", icon: BarChart3 },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-col px-4 pt-8 pb-2 sm:px-6 md:h-16 md:flex-row md:items-center md:justify-between md:pt-0 md:pb-0 lg:px-8">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight text-foreground hover:text-primary transition-colors">
          <LogoMark className="h-7 w-7 text-foreground" />
          LigaLens
        </Link>

        <nav className="-mx-4 mt-3 flex items-center gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:mt-0 md:gap-1 md:overflow-visible md:px-0 md:pb-0">
          {navLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "min-w-[40%] shrink-0 whitespace-nowrap rounded-lg border px-4 py-1.5 text-center text-sm font-medium transition-colors md:min-w-0 md:rounded-none md:border-0 md:bg-transparent md:py-2",
                pathname === href
                  ? "border-primary bg-card font-semibold text-primary"
                  : "border-border bg-card text-foreground"
              )}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
