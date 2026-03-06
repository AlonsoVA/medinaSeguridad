"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home" },
  { href: "/hash", label: "Hash" },
  { href: "/integrity", label: "Integridad" },
  { href: "/passwords", label: "Contraseñas" },
  { href: "/signatures", label: "Firmas" }
];

export default function Nav() {
  const pathname = usePathname();

  return (
    <header className="nav">
      <div className="navInner">
        <div className="brand">
          <span className="brandDot" />
          <span className="brandText">Hash Security App</span>
        </div>
        <nav className="navLinks">
          {links.map((l) => {
            const active = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={active ? "navLink navLinkActive" : "navLink"}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

