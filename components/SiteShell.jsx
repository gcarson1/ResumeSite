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

  return (
    <SiteContext.Provider value={{ copyEmail, openPalette, notify }}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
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
