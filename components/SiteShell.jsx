// Shared page frame: nav, footer, ⌘K menu and toast. Used by every page.
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import NavBar from "./NavBar";
import Footer from "./Footer";
import CommandPalette from "./CommandPalette";
import { Check } from "./Icons";
import { PROFILE } from "../lib/site";

const SiteContext = createContext(null);
export const useSite = () => useContext(SiteContext);

/**
 * @param {{ page: 'home'|'blog', onOpenProject?: (id:string)=>void, onBeforePalette?: ()=>void, children: any }} props
 */
export default function SiteShell({ page, onOpenProject, onBeforePalette, children }) {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(0);
  const beforeRef = useRef(onBeforePalette);
  useEffect(() => {
    beforeRef.current = onBeforePalette;
  }, [onBeforePalette]);

  const notify = useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const copyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      notify(`Copied ${PROFILE.email}`);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  }, [notify]);

  const openPalette = useCallback(() => {
    beforeRef.current?.();
    setPaletteOpen(true);
  }, []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);

  // Off the home page, project commands open the project on the home page.
  const openProject = useCallback(
    (id) => (onOpenProject ? onOpenProject(id) : (window.location.href = `/?project=${encodeURIComponent(id)}`)),
    [onOpenProject]
  );

  // ⌘K / Ctrl+K toggles the menu. Anything else open (a project dialog) closes first.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        beforeRef.current?.();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Scroll reveal. Content is visible without JS; only hidden once this runs.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    root.classList.add("reveal-ready");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      root.classList.remove("reveal-ready");
    };
  }, []);

  // Pointer-tracked glow on cards and tilt on project media (mouse only).
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let tilted = null;
    const onMove = (e) => {
      const spot = e.target.closest?.(".spot");
      if (spot) {
        const r = spot.getBoundingClientRect();
        spot.style.setProperty("--mx", `${e.clientX - r.left}px`);
        spot.style.setProperty("--my", `${e.clientY - r.top}px`);
      }
      const tilt = reduce ? null : e.target.closest?.(".tilt");
      if (tilted && tilted !== tilt) tilted.style.transform = "";
      tilted = tilt;
      if (tilt) {
        const r = tilt.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        tilt.style.transform = `perspective(900px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg) scale(1.01)`;
      }
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => document.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <SiteContext.Provider value={{ copyEmail, openPalette, notify }}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="page-glow" aria-hidden="true" />
      <NavBar page={page} onOpenPalette={openPalette} />
      <main id="main">{children}</main>
      <Footer />

      <CommandPalette
        home={page === "home"}
        open={paletteOpen}
        onClose={closePalette}
        onCopyEmail={copyEmail}
        onOpenProject={openProject}
      />

      <div className="toast-region" role="status" aria-live="polite">
        {toast && (
          <div className="toast">
            <Check /> {toast}
          </div>
        )}
      </div>
    </SiteContext.Provider>
  );
}
