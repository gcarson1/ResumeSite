import { PROFILE } from "../lib/site";
import { ArrowUp, GitHub, LinkedIn } from "./Icons";

export default function Footer() {
  return (
    <footer className="footer">
      {/* The year can differ between build time and the visitor's clock. */}
      <p suppressHydrationWarning>
        © {new Date().getFullYear()} {PROFILE.name}. Designed and built by me, with Next.js.
      </p>
      <div className="footer-links">
        <a href={PROFILE.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
          <GitHub />
        </a>
        <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
          <LinkedIn />
        </a>
        <a href="#top" className="footer-top">
          Back to top <ArrowUp />
        </a>
      </div>
    </footer>
  );
}
