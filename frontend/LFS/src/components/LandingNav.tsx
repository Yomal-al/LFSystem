import { Link } from "react-router-dom";
import type { MouseEvent } from "react";
import logo from "../assets/logo.svg";
import "../assets/LandingNav.css";

interface LandingNavProps {
  theme: "light" | "dark";
  onToggleTheme: () => void;
}

const sectionLinks = [
  { label: "Home", href: "#lf-main" },
  { label: "How it works", href: "#how-it-works" },
  { label: "FAQs", href: "#faq" },
  { label: "About us", href: "#about-us" },
];

function closeMenu(event: MouseEvent<HTMLAnchorElement>) {
  const menu = event.currentTarget.closest("details");
  if (menu) menu.open = false;
}

export default function LandingNav({ theme, onToggleTheme }: LandingNavProps) {
  return (
      <header className="lf-topnav">
        <div className="lf-topnav-inner">
          <Link className="lf-topnav-brand" to="/" aria-label="LFS home">
            <img className="lf-topnav-logo" src={logo} alt="" />
            <span>LFS</span>
          </Link>

          <nav className="lf-topnav-links" aria-label="Main navigation">
            {sectionLinks.map((item) => (
                <a key={item.href} href={item.href}>
                  {item.label}
                </a>
            ))}
          </nav>

          <div className="lf-topnav-actions">
            <button
                className="lf-topnav-theme"
                type="button"
                onClick={onToggleTheme}
                aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
                title={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
            >
              <span aria-hidden="true">{theme === "light" ? "☾" : "☀"}</span>
            </button>
            <Link className="lf-topnav-login" to="/login">
              Log in
            </Link>
            <Link className="lf-topnav-cta" to="/signup">
              Create account
            </Link>
          </div>

          <details className="lf-topnav-mobile">
            <summary aria-label="Toggle navigation menu">
            <span className="lf-topnav-menu-icon" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            </summary>
            <nav className="lf-topnav-mobile-panel" aria-label="Mobile navigation">
              {sectionLinks.map((item) => (
                  <a key={item.href} href={item.href} onClick={closeMenu}>
                    {item.label}
                  </a>
              ))}
              <div className="lf-topnav-mobile-auth">
                <Link to="/login" onClick={closeMenu}>
                  Log in
                </Link>
                <Link className="lf-topnav-cta" to="/signup" onClick={closeMenu}>
                  Create account
                </Link>
              </div>
            </nav>
          </details>
        </div>
      </header>
  );
}



