// pages/index.js
import { useCallback, useEffect, useRef, useState } from "react";
import Head from "next/head";
import Image from "next/image";
import NavBar, { useModKey } from "../components/NavBar";
import Footer from "../components/Footer";
import Modal from "../components/Modal";
import CommandPalette from "../components/CommandPalette";
import HeroCanvas from "../components/HeroCanvas";
import Scramble from "../components/Scramble";
import CanaryCover from "../components/CanaryCover";
import { ArrowRight, ArrowUpRight, Check, Copy, FileText, GitHub, LinkedIn, Mail } from "../components/Icons";
import { EXPERIENCE, HERO_WORDS, PROFILE, PROJECTS, SKILLS } from "../lib/site";

const ALL_SKILLS = SKILLS.flatMap((g) => g.items);

/* ---------- small pieces ---------- */

function Cover({ project, sizes, priority }) {
  if (project.cover === "canary") return <CanaryCover className="cover-art" />;
  return (
    <Image
      src={project.img}
      alt={`${project.title} screenshot`}
      fill
      sizes={sizes}
      priority={priority}
      className="cover-img"
      style={project.fit ? { objectFit: project.fit, objectPosition: "center", background: project.bg } : undefined}
    />
  );
}

function CountUp({ to, suffix = "" }) {
  const ref = useRef(null);
  const [n, setN] = useState(to);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setN(0);
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - start) / 1400);
        setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    io.observe(ref.current);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to]);
  return (
    <span ref={ref}>
      {n}
      {suffix}
    </span>
  );
}

function SectionHead({ eyebrow, title, children }) {
  return (
    <div className="section-head" data-reveal>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="section-title">{title}</h2>
      {children && <p className="section-sub">{children}</p>}
    </div>
  );
}

function ExtLink({ href, children, className = "btn btn-ghost" }) {
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

/* ---------- page ---------- */

export default function Home() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [projectId, setProjectId] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(0);
  const mod = useModKey();

  const project = PROJECTS.find((p) => p.id === projectId) || null;
  const openProject = useCallback((id) => setProjectId(id), []);
  const closeProject = useCallback(() => setProjectId(null), []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);

  const copyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setToast(`Copied ${PROFILE.email}`);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
      return;
    }
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  // ⌘K / Ctrl+K opens the palette.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        // Close any open project first so only one dialog owns focus and inert.
        setProjectId(null);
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

  const featured = PROJECTS.filter((p) => p.featured);
  const more = PROJECTS.filter((p) => !p.featured);

  return (
    <>
      <Head>
        <title>Gabriel Carson · Sales Engineer at Nutanix</title>
        <meta name="description" content={PROFILE.intro} />
        <meta property="og:title" content="Gabriel Carson · Sales Engineer at Nutanix" />
        <meta property="og:description" content={PROFILE.intro} />
        <meta property="og:type" content="website" />
      </Head>

      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="page-glow" aria-hidden="true" />
      <NavBar onOpenPalette={() => setPaletteOpen(true)} />

      <main id="main">
        {/* ---------------- HERO ---------------- */}
        <section className="hero" id="top">
          <HeroCanvas />
          <div className="hero-aurora" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>

          <div className="hero-inner">
            <a className="hero-badge" href="#experience">
              <span className="pulse-dot" aria-hidden="true" />
              Now: {PROFILE.role} at {PROFILE.company}
              <ArrowRight />
            </a>

            <h1 className="hero-name" aria-label={PROFILE.name}>
              {PROFILE.name.split(" ").map((word, wi) => (
                <span className="hero-word-wrap" key={word} aria-hidden="true">
                  {[...word].map((ch, ci) => (
                    <span key={ci} className="hero-letter" style={{ "--i": wi * 7 + ci }}>
                      {ch}
                    </span>
                  ))}
                </span>
              ))}
            </h1>

            <p className="hero-headline">
              <span className="sr-only">I make complex infrastructure make sense.</span>
              <span aria-hidden="true">
                I make <Scramble words={HERO_WORDS} className="hero-scramble" />
                <br />
                make sense.
              </span>
            </p>

            <p className="hero-intro">{PROFILE.intro}</p>

            <div className="hero-ctas">
              <a className="btn btn-primary" href="#work">
                See my work <ArrowRight />
              </a>
              <a className="btn btn-ghost" href="#contact">
                Get in touch
              </a>
              <button type="button" className="hero-hint" onClick={() => setPaletteOpen(true)}>
                or press <kbd>{mod}</kbd>
                <kbd>K</kbd>
              </button>
            </div>
          </div>

          <a href="#about" className="scroll-cue" aria-label="Scroll to About">
            <span />
          </a>
        </section>

        {/* ---------------- ABOUT ---------------- */}
        <section id="about" className="section">
          <SectionHead eyebrow="About" title={<>Engineer by training.<br />Translator by trade.</>}>
            I sit between a customer&apos;s problem and the engineering answer, and I like building the
            tools that make that conversation easier.
          </SectionHead>

          <div className="bento">
            <article className="card spot bento-now" data-reveal>
              <p className="card-kicker">
                <span className="pulse-dot" aria-hidden="true" /> Right now
              </p>
              <h3 className="card-title-lg">
                {PROFILE.role} at <span className="grad">{PROFILE.company}</span>
              </h3>
              <p className="card-text">
                Helping teams run apps, data and AI on one platform, across their own data centers, the
                edge and the public cloud. Most days that means discovery calls, live demos and architecture
                whiteboards.
              </p>
              <div className="stack" aria-hidden="true">
                <div className="stack-row">
                  <span>Apps</span>
                  <span>Data</span>
                  <span>AI</span>
                </div>
                <div className="stack-row stack-core">
                  <span>One platform</span>
                </div>
                <div className="stack-row">
                  <span>Data center</span>
                  <span>Edge</span>
                  <span>Public cloud</span>
                </div>
              </div>
              <dl className="facts">
                <div>
                  <dt>Focus</dt>
                  <dd>Hybrid cloud · Kubernetes · AI infrastructure</dd>
                </div>
                <div>
                  <dt>Background</dt>
                  <dd>Azure cloud engineering, Terraform, full-stack apps</dd>
                </div>
              </dl>
            </article>

            <article className="card spot bento-stat" data-reveal style={{ "--d": 1 }}>
              <p className="card-kicker">Shipped</p>
              <p className="stat">
                <CountUp to={26} />
              </p>
              <p className="card-text">
                animated modules in my Nutanix Architecture Explorer, used in live customer meetings.
              </p>
              <button type="button" className="card-link" onClick={() => openProject("ez-nutanix")}>
                See the project <ArrowRight />
              </button>
            </article>

            <article className="card spot bento-build" data-reveal style={{ "--d": 2 }}>
              <p className="card-kicker">Building</p>
              <div className="eq" aria-hidden="true">
                {Array.from({ length: 18 }, (_, i) => (
                  <span key={i} style={{ "--i": i }} />
                ))}
              </div>
              <p className="card-text">
                <strong>Canary</strong>, a macOS DAW in Rust with a lock-free, zero-allocation audio thread.
              </p>
              <button type="button" className="card-link" onClick={() => openProject("canary")}>
                Why that&apos;s hard <ArrowRight />
              </button>
            </article>

            <article className="card spot bento-edu" data-reveal style={{ "--d": 1 }}>
              <p className="card-kicker">Education</p>
              <h3 className="card-title">University of Tennessee, Knoxville</h3>
              <p className="card-text">B.S. Computer Science · December 2025</p>
              <p className="card-foot">Led senior design with Capgemini advisors</p>
            </article>

            <article className="card spot bento-prev" data-reveal style={{ "--d": 2 }}>
              <p className="card-kicker">Previously</p>
              <h3 className="card-title">Oak Ridge National Laboratory</h3>
              <p className="card-text">
                Azure cloud engineer intern. Terraformed a secure data platform built for{" "}
                <strong className="grad">multi-TB/s</strong> real-time ingest.
              </p>
            </article>
          </div>
        </section>

        {/* ---------------- WORK ---------------- */}
        <section id="work" className="section">
          <SectionHead eyebrow="Selected work" title="Things I've built.">
            From customer-facing explainers to a real-time audio engine. Click any project for the details.
          </SectionHead>

          <div className="work-list">
            {featured.map((p, i) => (
              <article key={p.id} className={`work-card spot ${i % 2 ? "work-card--flip" : ""}`} data-reveal>
                <button
                  type="button"
                  className="work-media tilt"
                  onClick={() => openProject(p.id)}
                  aria-label={`Details: ${p.title}`}
                >
                  <Cover project={p} sizes="(max-width: 900px) 100vw, 640px" priority={i === 0} />
                  <span className="work-media-cta" aria-hidden="true">
                    View details <ArrowUpRight />
                  </span>
                </button>
                <div className="work-body">
                  <p className="work-meta">
                    <span className="work-index">0{i + 1}</span>
                    <span>{p.year}</span>
                    {p.live && (
                      <span className="live-tag">
                        <span className="pulse-dot" aria-hidden="true" /> Live
                      </span>
                    )}
                  </p>
                  <h3 className="work-title">{p.title}</h3>
                  <p className="work-tagline">{p.tagline}</p>
                  <ul className="chips" aria-label="Built with">
                    {p.tech.slice(0, 5).map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                  <div className="work-actions">
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => openProject(p.id)}>
                      Details
                    </button>
                    {p.live && (
                      <ExtLink href={p.live} className="btn btn-ghost btn-sm">
                        Live <ArrowUpRight />
                      </ExtLink>
                    )}
                    {p.github && (
                      <ExtLink href={p.github} className="btn btn-ghost btn-sm">
                        <GitHub /> Code
                      </ExtLink>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>

          <h3 className="more-title" data-reveal>
            More projects
          </h3>
          <div className="more-grid">
            {more.map((p, i) => (
              <article key={p.id} className="card spot mini-card" data-reveal style={{ "--d": i }}>
                <button
                  type="button"
                  className="mini-media"
                  onClick={() => openProject(p.id)}
                  aria-label={`Details: ${p.title}`}
                >
                  <Cover project={p} sizes="(max-width: 700px) 100vw, 480px" />
                </button>
                <p className="work-meta">
                  <span>{p.year}</span>
                </p>
                <h4 className="card-title">{p.title}</h4>
                <p className="card-text">{p.tagline}</p>
                <button type="button" className="card-link" onClick={() => openProject(p.id)}>
                  Details <ArrowRight />
                </button>
              </article>
            ))}
          </div>
        </section>

        {/* ---------------- EXPERIENCE ---------------- */}
        <section id="experience" className="section">
          <SectionHead eyebrow="Experience" title="Where I've been." />
          <ol className="timeline">
            {EXPERIENCE.map((x, i) => (
              <li key={x.title} className={`tl-item ${x.current ? "tl-item--now" : ""}`} data-reveal style={{ "--d": i }}>
                <span className="tl-node" aria-hidden="true" />
                <div className="card spot tl-card">
                  <p className="tl-when">{x.when}</p>
                  <h3 className="card-title">
                    {x.title} <span className="tl-org">· {x.org}</span>
                  </h3>
                  <ul className="tl-points">
                    {x.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* ---------------- SKILLS ---------------- */}
        <section id="skills" className="section">
          <SectionHead eyebrow="Skills" title="The toolbox." />
          <div className="marquee" aria-hidden="true">
          {[0, 1].map((row) => (
            <div key={row} className={`marquee-row ${row ? "marquee-row--rev" : ""}`}>
              {[0, 1].map((copy) => (
                <div key={copy} className="marquee-track">
                  {(row ? [...ALL_SKILLS].reverse() : ALL_SKILLS).map((s) => (
                    <span key={s} className="marquee-chip">
                      {s}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          ))}
          </div>
          <div className="skills-grid">
            {SKILLS.map((g, i) => (
              <div key={g.group} className="card spot" data-reveal style={{ "--d": i }}>
                <h3 className="card-kicker">{g.group}</h3>
                <ul className="chips chips--lg">
                  {g.items.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* ---------------- CONTACT ---------------- */}
        <section id="contact" className="section contact">
          <div className="contact-glow" aria-hidden="true" />
          <p className="eyebrow" data-reveal>
            Contact
          </p>
          <h2 className="contact-title" data-reveal>
            Let&apos;s <span className="grad">talk.</span>
          </h2>
          <p className="section-sub" data-reveal>
            Questions about Nutanix, a project, or just want to compare notes on infrastructure? My inbox is
            open.
          </p>
          <div className="contact-actions" data-reveal>
            <button type="button" className="email-btn" onClick={copyEmail}>
              <Mail />
              <span>{PROFILE.email}</span>
              <span className="email-btn-hint">
                <Copy /> Copy
              </span>
            </button>
            <div className="contact-links">
              <a className="btn btn-ghost" href={`mailto:${PROFILE.email}`}>
                <Mail /> Email me
              </a>
              <ExtLink href={PROFILE.linkedin}>
                <LinkedIn /> LinkedIn
              </ExtLink>
              <ExtLink href={PROFILE.github}>
                <GitHub /> GitHub
              </ExtLink>
              <ExtLink href={PROFILE.resume}>
                <FileText /> Resume
              </ExtLink>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {/* ---------------- DIALOGS ---------------- */}
      <CommandPalette
        open={paletteOpen}
        onClose={closePalette}
        onCopyEmail={copyEmail}
        onOpenProject={openProject}
      />

      <Modal isOpen={!!project} onClose={closeProject} title={project?.title} className="project-modal">
        {project && (
          <div className="pm">
            <div className="pm-media">
              <Cover project={project} sizes="(max-width: 900px) 100vw, 860px" />
            </div>
            <p className="pm-tagline">{project.tagline}</p>
            <p className="pm-summary">{project.summary}</p>
            <h3 className="card-kicker">Highlights</h3>
            <ul className="pm-highlights">
              {project.highlights.map((h) => (
                <li key={h}>
                  <Check /> {h}
                </li>
              ))}
            </ul>
            <h3 className="card-kicker">Built with</h3>
            <ul className="chips">
              {project.tech.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <div className="work-actions">
              {project.live && (
                <ExtLink href={project.live} className="btn btn-primary btn-sm">
                  Open live site <ArrowUpRight />
                </ExtLink>
              )}
              {project.github && (
                <ExtLink href={project.github} className="btn btn-ghost btn-sm">
                  <GitHub /> View code
                </ExtLink>
              )}
            </div>
          </div>
        )}
      </Modal>

      <div className="toast-region" role="status" aria-live="polite">
        {toast && (
          <div className="toast">
            <Check /> {toast}
          </div>
        )}
      </div>
    </>
  );
}
