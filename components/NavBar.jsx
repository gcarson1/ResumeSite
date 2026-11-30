// Floating glass nav with scroll-spy and the ⌘K trigger.
import { useEffect, useState } from "react";
import { SECTIONS } from "./CommandPalette";
import { Search } from "./Icons";

// "⌘" on Apple devices, "Ctrl" elsewhere. Starts as "⌘" so server and client HTML match.
export function useModKey() {
  const [mod, setMod] = useState("⌘");
  useEffect(() => {
    if (!/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) setMod("Ctrl");
  }, []);
  return mod;
}

export default function NavBar({ page = "home", onOpenPalette }) {
  const home = page === "home";
  const [active, setActive] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const mod = useModKey();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id);
          else setActive((a) => (a === e.target.id ? "" : a));
        }
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    });
    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  return (
    <header className={`nav ${scrolled ? "nav--scrolled" : ""}`}>
      <div className="nav-progress" aria-hidden="true" />
      <a href={home ? "#top" : "/"} className="nav-logo" aria-label={home ? "Gabriel Carson, back to top" : "Gabriel Carson, home"}>
        <span>GC</span>
      </a>
      <nav aria-label="Sections">
        <ul className="nav-links">
          {SECTIONS.map((s) => (
            <li key={s.id}>
              <a
                href={home ? `#${s.id}` : `/#${s.id}`}
                className={active === s.id ? "is-active" : undefined}
                aria-current={active === s.id ? "true" : undefined}
              >
                {s.label}
              </a>
            </li>
          ))}
          <li>
            <a
              href="/blog"
              className={page === "blog" ? "is-active" : undefined}
              aria-current={page === "blog" ? "page" : undefined}
            >
              Blog
            </a>
          </li>
        </ul>
      </nav>
      <button type="button" className="nav-cmd" onClick={onOpenPalette} aria-label="Open command menu">
        <Search />
        <span className="nav-cmd-label">Menu</span>
        <kbd className="nav-cmd-kbd">{mod} K</kbd>
      </button>
    </header>
  );
}
