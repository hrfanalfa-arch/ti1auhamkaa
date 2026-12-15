"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Images,
  Home,
  Users,
  Archive,
  Award,
  MessageSquare,
  GraduationCap,
  FolderUp,
  LogOut,
  ExternalLink,
} from "lucide-react";
import Container from "../ui/Container";
import { createClient } from "../../lib/supabase/client";

const adminNavItems = [
  { label: "Ringkasan", href: "/admin", Icon: LayoutDashboard, exact: true },
  { label: "Gallery", href: "/admin/gallery", Icon: Images },
  { label: "Beranda", href: "/admin/home", Icon: Home },
  { label: "Biodata", href: "/admin/biodata", Icon: GraduationCap },
  { label: "Tell Me", href: "/admin/profiles", Icon: Users },
  { label: "Archive", href: "/admin/archive", Icon: Archive },
  { label: "Credits", href: "/admin/credits", Icon: Award },
  { label: "NGL", href: "/admin/ngl", Icon: MessageSquare },
  { label: "Tugas", href: "/admin/tugas", Icon: FolderUp },
];

export default function AdminShell({ userEmail = "", children }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <Container className="py-6 md:py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar Desktop & Top Tab Mobile */}
        <aside className="lg:col-span-3 bg-surface-card border-[1.5px] border-ink rounded-xl p-4 shadow-[3px_3px_0px_#14171F] flex flex-col gap-4 lg:sticky lg:top-24">
          <div className="flex items-center justify-between lg:flex-col lg:items-start gap-1 border-b border-ink/15 pb-3">
            <div>
              <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-marker-highlight border border-ink text-ink">
                PANEL ADMIN
              </span>
              <h2 className="font-display text-lg font-bold text-ink mt-1.5">
                TI 1A UHAMKA
              </h2>
              {userEmail && (
                <p className="font-mono text-[11px] text-ink-muted truncate max-w-[200px]">
                  {userEmail}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="lg:hidden min-h-[38px] px-3 rounded-lg border-[1.5px] border-ink bg-paper-bg font-mono text-xs font-bold uppercase inline-flex items-center gap-1.5"
            >
              <LogOut size={14} />
              <span>Keluar</span>
            </button>
          </div>

          <nav
            aria-label="Menu Dashboard Admin"
            className="flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0"
          >
            {adminNavItems.map(({ label, href, Icon, exact }) => {
              const active = exact
                ? pathname === href
                : pathname.startsWith(href);

              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`shrink-0 min-h-[42px] px-3 py-2 rounded-lg border-[1.5px] font-mono text-xs font-bold uppercase inline-flex items-center gap-2 transition-colors ${
                    active
                      ? "bg-ink text-surface-card border-ink"
                      : "bg-paper-bg/60 text-ink border-transparent hover:border-ink/30"
                  }`}
                >
                  <Icon size={15} />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="hidden lg:flex flex-col gap-2 pt-3 border-t border-ink/15">
            <Link
              href="/"
              className="min-h-[40px] px-3 rounded-lg border-[1.5px] border-ink bg-paper-bg text-ink font-mono text-xs font-bold uppercase inline-flex items-center justify-between hover:bg-surface-container"
            >
              <span>Lihat Situs</span>
              <ExternalLink size={14} />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[40px] px-3 rounded-lg border-[1.5px] border-ink bg-surface-card text-status-error font-mono text-xs font-bold uppercase inline-flex items-center justify-between hover:bg-red-50"
            >
              <span>Keluar Sesi</span>
              <LogOut size={14} />
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9 min-w-0 flex flex-col gap-6">
          {children}
        </div>
      </div>
    </Container>
  );
}
