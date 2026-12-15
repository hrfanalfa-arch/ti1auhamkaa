"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, LogIn, LogOut, Shield } from "lucide-react";
import Container from "../ui/Container";
import { createClient } from "../../lib/supabase/client";

const desktopLinks = [
  { label: "Beranda", href: "/" },
  { label: "Gallery", href: "/gallery" },
  { label: "Biodata", href: "/biodata" },
  { label: "Tugas", href: "/tugas" },
  { label: "Girls' Space", href: "/girls" },
  { label: "Boys' Space", href: "/boys" },
  { label: "Credits", href: "/credits" },
];

const mobileMenuItems = [
  { label: "Beranda", href: "/", code: "01", accent: "text-ink" },
  { label: "Gallery Kelas", href: "/gallery", code: "02", accent: "text-ink" },
  { label: "Biodata Formal", href: "/biodata", code: "03", accent: "text-ink" },
  { label: "Girls' Space", href: "/girls", code: "04", accent: "text-girls-raspberry" },
  { label: "Tell Me (Girls)", href: "/girls/tell-me", code: "05", accent: "text-girls-raspberry" },
  { label: "Boys' Space", href: "/boys", code: "06", accent: "text-boys-blue" },
  { label: "Tell Me (Boys)", href: "/boys/tell-me", code: "07", accent: "text-boys-blue" },
  { label: "Pengumpulan Tugas", href: "/tugas", code: "08", accent: "text-ink" },
  { label: "Credits", href: "/credits", code: "09", accent: "text-ink" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const isGirlsRoute = pathname.startsWith("/girls");
  const isBoysRoute = pathname.startsWith("/boys");

  useEffect(() => {
    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ) {
      return;
    }

    const supabase = createClient();

    async function syncAuth() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setIsAdmin(false);
        return;
      }
      const { data: adminResult, error: adminErr } = await supabase.rpc("is_admin");
      setIsAdmin(Boolean(!adminErr && adminResult));
    }

    syncAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      syncAuth();
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === "Escape") setIsOpen(false);
    }
    if (isOpen) {
      window.addEventListener("keydown", onKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  async function handleLogout() {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch {
      // Abaikan jika env belum dikonfigurasi
    }
    setIsAdmin(false);
    setIsOpen(false);
    router.push("/");
    router.refresh();
  }

  function isActive(href) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  const headerThemeClass = isGirlsRoute
    ? "bg-girls-bg/95 border-girls-plum text-girls-plum"
    : isBoysRoute
    ? "bg-boys-bg/95 border-boys-navy text-boys-navy"
    : "bg-paper-bg/95 border-ink text-ink";

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 backdrop-blur-sm border-b-[1.5px] transition-colors ${headerThemeClass}`}
      >
        <Container>
          <div className="h-16 md:h-20 flex items-center justify-between gap-4">
            {/* Wordmark */}
            <Link
              href="/"
              className="inline-flex items-center gap-2 min-h-[44px]"
              onClick={() => setIsOpen(false)}
            >
              <span className="font-display text-2xl md:text-[28px] font-bold tracking-tight">
                TI 1A
              </span>
              <span
                className={`font-mono text-[10px] font-bold uppercase tracking-widest px-1.5 py-0.5 border-[1.5px] rounded ${
                  isGirlsRoute
                    ? "border-girls-plum bg-girls-pink text-girls-plum"
                    : isBoysRoute
                    ? "border-boys-navy bg-boys-blue text-white"
                    : "border-ink bg-ink text-surface-card"
                }`}
              >
                UHAMKA
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav
              className="hidden md:flex items-center gap-1"
              aria-label="Navigasi utama"
            >
              {desktopLinks.map((link) => {
                const active = isActive(link.href);
                let activeClass = "bg-ink text-surface-card border-ink";
                if (active && isGirlsRoute) {
                  activeClass = "bg-girls-raspberry text-white border-girls-plum";
                } else if (active && isBoysRoute) {
                  activeClass = "bg-boys-blue text-white border-boys-navy";
                }

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={`px-3 py-1.5 text-sm rounded transition-colors border-[1.5px] ${
                      active
                        ? `${activeClass} font-bold`
                        : "border-transparent opacity-80 hover:opacity-100 font-medium hover:border-current/20"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* Auth Actions + Mobile Menu Button */}
            <div className="flex items-center gap-2">
              {isAdmin ? (
                <div className="hidden md:flex items-center gap-1.5">
                  <Link
                    href="/admin"
                    className="min-h-[38px] px-3 py-1.5 rounded-lg border-[1.5px] border-ink bg-marker-highlight text-ink font-mono text-xs font-bold uppercase inline-flex items-center gap-1.5 hover:opacity-90"
                  >
                    <Shield size={14} />
                    <span>Admin</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="min-h-[38px] px-3 py-1.5 rounded-lg border-[1.5px] border-ink bg-surface-card text-ink font-mono text-xs font-bold uppercase inline-flex items-center gap-1.5 hover:bg-paper-bg"
                  >
                    <LogOut size={14} />
                    <span>Keluar</span>
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  className="hidden md:inline-flex min-h-[38px] px-3 py-1.5 rounded-lg border-[1.5px] border-ink bg-surface-card text-ink font-mono text-xs font-bold uppercase items-center gap-1.5 hover:bg-marker-highlight transition-colors"
                >
                  <LogIn size={14} />
                  <span>Login</span>
                </Link>
              )}

              <button
                type="button"
                onClick={() => setIsOpen((v) => !v)}
                aria-expanded={isOpen}
                aria-controls="mobile-paper-menu"
                aria-label={isOpen ? "Tutup menu" : "Buka menu"}
                className="md:hidden min-h-[44px] px-3 py-1.5 rounded-lg bg-surface-card border-[1.5px] border-ink text-ink inline-flex items-center gap-1.5 shadow-[2px_2px_0px_#14171F] active:translate-x-[1px] active:translate-y-[1px]"
              >
                <Menu size={18} strokeWidth={1.75} />
                <span className="font-mono text-xs font-bold uppercase tracking-wider">
                  Menu
                </span>
              </button>
            </div>
          </div>
        </Container>
      </header>

      {/* Mobile Fullscreen Zine Sheet */}
      {isOpen && (
        <div
          id="mobile-paper-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi kelas TI 1A"
          className="fixed inset-0 z-50 bg-paper-bg px-4 py-3 flex flex-col justify-between overflow-y-auto md:hidden"
        >
          <div>
            <div className="flex items-center justify-between h-14 border-b-[1.5px] border-ink pb-2">
              <div className="flex items-center gap-2">
                <span className="font-display text-2xl font-bold text-ink">
                  TI 1A
                </span>
                <span className="font-mono text-[10px] font-bold bg-ink text-surface-card px-1.5 py-0.5 rounded uppercase">
                  ZINE
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Tutup menu"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center bg-surface-card border-[1.5px] border-ink rounded-lg text-ink shadow-[2px_2px_0px_#14171F]"
              >
                <X size={20} strokeWidth={2} />
              </button>
            </div>

            <nav className="py-5 flex flex-col gap-1.5" aria-label="Daftar halaman">
              <span className="font-mono text-[11px] text-ink-muted uppercase tracking-widest mb-1">
                Daftar Halaman
              </span>
              {mobileMenuItems.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className={`font-display text-xl font-bold py-2 px-3 rounded-lg flex items-center justify-between border-[1.5px] transition-colors ${
                      active
                        ? "bg-surface-card border-ink shadow-[2px_2px_0px_#14171F]"
                        : "border-transparent hover:bg-surface-card/70"
                    }`}
                  >
                    <span className={item.accent}>{item.label}</span>
                    <span className="font-mono text-xs text-ink-muted">
                      [{item.code}]
                    </span>
                  </Link>
                );
              })}

              <div className="pt-3 mt-2 border-t-[1.5px] border-ink/20 flex flex-col gap-2">
                {isAdmin ? (
                  <>
                    <Link
                      href="/admin"
                      onClick={() => setIsOpen(false)}
                      className="min-h-[46px] px-4 rounded-lg border-[1.5px] border-ink bg-marker-highlight text-ink font-mono text-xs font-bold uppercase flex items-center justify-between"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Shield size={16} />
                        <span>Dashboard Admin</span>
                      </span>
                      <span>[ADM]</span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="min-h-[46px] px-4 rounded-lg border-[1.5px] border-ink bg-surface-card text-ink font-mono text-xs font-bold uppercase flex items-center justify-between"
                    >
                      <span className="inline-flex items-center gap-2">
                        <LogOut size={16} />
                        <span>Keluar</span>
                      </span>
                      <span>[OUT]</span>
                    </button>
                  </>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setIsOpen(false)}
                    className="min-h-[46px] px-4 rounded-lg border-[1.5px] border-ink bg-ink text-surface-card font-mono text-xs font-bold uppercase flex items-center justify-between"
                  >
                    <span className="inline-flex items-center gap-2">
                      <LogIn size={16} />
                      <span>Login Admin</span>
                    </span>
                    <span>[AUTH]</span>
                  </Link>
                )}
              </div>
            </nav>
          </div>

          <div className="border-t-[1.5px] border-ink/20 pt-4 pb-6">
            <p className="font-mono text-xs text-ink-muted">
              Proyek kelas TI 1A UHAMKA. Bukan situs resmi kampus.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
