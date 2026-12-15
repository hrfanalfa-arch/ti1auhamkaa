"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Images, Users, FolderUp, Sparkles, Gamepad2 } from "lucide-react";

const tabs = [
  { label: "Home", href: "/", Icon: Home },
  { label: "Gallery", href: "/gallery", Icon: Images },
  { label: "Biodata", href: "/biodata", Icon: Users },
  { label: "Tugas", href: "/tugas", Icon: FolderUp },
  { label: "Girls", href: "/girls", Icon: Sparkles },
  { label: "Boys", href: "/boys", Icon: Gamepad2 },
];

export default function MobileBottomNav() {
  const pathname = usePathname();

  function isActive(href) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  return (
    <nav
      aria-label="Navigasi cepat mobile"
      className="mobile-bottom-nav md:hidden fixed bottom-0 left-0 right-0 z-40 bg-paper-bg/95 backdrop-blur-md border-t-[1.5px] border-ink px-1.5 py-1.5"
    >
      <div className="flex items-center justify-between gap-1">
        {tabs.map(({ label, href, Icon }) => {
          const active = isActive(href);
          let activeClass = "bg-ink text-surface-card font-bold";
          if (active && href === "/girls") {
            activeClass =
              "bg-girls-pink text-girls-plum font-bold border border-girls-plum shadow-[2px_2px_0px_#C2185B]";
          } else if (active && href === "/boys") {
            activeClass =
              "bg-boys-blue text-white font-bold border border-boys-navy shadow-[2px_2px_0px_#0B1B3F]";
          }

          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex-1 min-h-[46px] rounded-lg flex flex-col items-center justify-center gap-0.5 transition-all ${
                active ? activeClass : "text-ink-muted hover:text-ink"
              }`}
            >
              <Icon size={18} strokeWidth={1.75} />
              <span className="font-mono text-[10px] uppercase tracking-wider">
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
