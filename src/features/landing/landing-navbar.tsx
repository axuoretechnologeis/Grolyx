"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Overview", href: "#hero" },
  { label: "Security", href: "#security" },
  { label: "Pricing", href: "#pricing" },
];

export function LandingNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("#hero");

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
      if (window.scrollY < 120) setActive("#hero");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = navItems
      .map(({ href }) => document.getElementById(href.slice(1)))
      .filter((element): element is HTMLElement => element !== null);
    if (sections.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const inView = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (window.scrollY < 120) setActive("#hero");
        else if (inView) setActive("#" + inView.target.id);
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: [0, 0.25, 0.5, 1] },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const wide = window.matchMedia("(min-width: 768px)");
    const onResize = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    wide.addEventListener("change", onResize);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      wide.removeEventListener("change", onResize);
    };
  }, [open]);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-300",
        scrolled || open
          ? "border-b border-[#e6dec9] bg-[#fbf8ef] shadow-[0_10px_40px_-25px_rgba(22,54,35,.18)]"
          : "border-b border-[#efe9d9] bg-[#fbf8ef]",
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-[1720px] items-center justify-between gap-6 px-5 sm:px-8 lg:h-[86px]">
        <Link
          href="/"
          aria-label="Grolyx home"
          className="flex h-11 shrink-0 items-center rounded-md transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c59b28]"
        >
          <Image src="/grolyx-header-logo.png?v=5d7a229" alt="Grolyx" width={183} height={51} priority className="h-12 w-[146px] object-cover object-top sm:h-14 sm:w-[166px]" />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-2 md:flex lg:gap-5">
          {navItems.map(({ label, href }) => {
            const isActive = active === href;
            return (
              <a
                key={label}
                href={href}
                aria-current={isActive ? "true" : undefined}
                className={cn(
                  "relative inline-flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c59b28]",
                  isActive ? "text-[#0b3020]" : "text-[#26372d] hover:text-[#0b5a32]",
                )}
              >
                {label}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-x-3.5 -bottom-px h-[2px] rounded-full bg-[#be9023] transition-opacity",
                    isActive ? "opacity-100" : "opacity-0",
                  )}
                />
              </a>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <Link
            href="/register"
            className="landing-nav-cta group inline-flex h-11 items-center gap-2 rounded-full px-6 text-sm font-semibold transition-all hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c59b28] focus-visible:ring-offset-2"
          >
            Get Started
            <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-[#dfd4b9] bg-white/60 text-[#0b3020] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c59b28] md:hidden"
        >
          {open ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>

      <div
        id="mobile-nav"
        inert={!open}
        className={cn(
          "overflow-hidden border-t border-[#e6dec9] bg-[#fbf8ef]/95 backdrop-blur-xl transition-[max-height,opacity] duration-300 md:hidden",
          open ? "max-h-96 opacity-100" : "max-h-0 border-transparent opacity-0",
        )}
      >
        <nav aria-label="Mobile" className="mx-auto flex max-w-7xl flex-col gap-1 px-5 py-4 sm:px-8">
          {navItems.map(({ label, href }) => (
            <a
              key={label}
              href={href}
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center rounded-xl px-3 text-sm font-medium text-[#26372d] transition-colors hover:bg-white/70 hover:text-[#0b5a32]"
            >
              {label}
            </a>
          ))}
          <div className="mt-3 flex flex-col gap-2 border-t border-[#e6dec9] pt-4">
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="inline-flex h-11 items-center justify-center rounded-full border border-[#d9cda9] text-sm font-semibold text-[#153422]"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              onClick={() => setOpen(false)}
              className="landing-button-primary inline-flex h-11 items-center justify-center gap-2 rounded-full text-sm font-semibold text-white"
            >
              Get started <ArrowRight size={15} />
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
