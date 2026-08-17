"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import Icon from "./Icons";
import StatusPill from "./StatusPill";
import ReserveButton from "./ReserveButton";
import styles from "./Nav.module.css";

const LINKS = [
  { href: "/device", label: "Device" },
  { href: "/model", label: "Model" },
  { href: "/#impact", label: "Impact" },
  { href: "/careers", label: "Work with us" },
  { href: "/donate", label: "Donate" },
  { href: "/contact", label: "Contact" },
];

export default function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className={`${styles.header} ${scrolled ? styles.scrolled : ""} ${open ? styles.open : ""}`}>
      <div className={`wrap ${styles.inner}`}>
        <Link href="/" className={styles.logo} aria-label="Corpus Medtech — home">
          <Logo size={30} />
          <span className={styles.wordmark}>
            Corpus Medtech
            <small>AI Medical Diagnostic Pod</small>
          </span>
        </Link>

        <nav className={styles.links} aria-label="Primary">
          {LINKS.map((l) => {
            const active = l.href !== "/#impact" && pathname === l.href;
            return (
              <Link key={l.href} href={l.href} className={active ? styles.active : undefined} aria-current={active ? "page" : undefined}>
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className={styles.right}>
          <StatusPill status="available" className={styles.pill} />
          <span className={styles.reserve}>
            <ReserveButton size="sm" />
          </span>
          <button
            type="button"
            className={styles.burger}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <Icon name={open ? "close" : "menu"} />
          </button>
        </div>
      </div>

      <div id="mobile-menu" className={styles.mobile} hidden={!open}>
        <nav aria-label="Primary (mobile)" className={styles.mobileLinks}>
          {LINKS.map((l, i) => (
            <Link key={l.href} href={l.href} style={{ transitionDelay: `${i * 30}ms` }}>
              {l.label}
              <Icon name="arrowRight" />
            </Link>
          ))}
        </nav>
        <div className={styles.mobileFoot}>
          <ReserveButton />
          <p className="faint">Launching November 2026 · prototyping now</p>
        </div>
      </div>
    </header>
  );
}
