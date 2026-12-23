// pages/index.js
import { useCallback, useEffect, useState } from "react";
import Head from "next/head";
import Image from "next/image";
import { useRouter } from "next/router";
import Modal from "../components/Modal";
import SiteShell, { useSite } from "../components/SiteShell";
import Timeline from "../components/Timeline";
import { ArrowUpRight, Copy, GitHub } from "../components/Icons";
import { EXPERIENCE, PROFILE, PROJECTS, SKILLS } from "../lib/site";

// The timeline runs up to the month the site was last built.
export function getStaticProps() {
  return { props: { now: new Date().toISOString().slice(0, 7) } };
}

/* ---------- small pieces ---------- */

function Cover({ project, sizes, priority }) {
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

function ExtLink({ href, children, className }) {
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

function ProjectLinks({ project, onDetails }) {
  return (
    <p className="links">
      {onDetails && (
        <button type="button" onClick={onDetails} aria-label={`Details: ${project.title}`}>
          Details
        </button>
      )}
      {project.live && (
        <ExtLink href={project.live}>
          Live site <ArrowUpRight />
        </ExtLink>
      )}
      {project.github && (
        <ExtLink href={project.github}>
          <GitHub /> Code
        </ExtLink>
      )}
    </p>
  );
}

function EmailButton() {
  const { copyEmail } = useSite();
  return (
    <button type="button" className="btn btn-ghost" onClick={copyEmail}>
      <Copy /> Copy address
    </button>
  );
}

/* ---------- page ---------- */

export default function Home({ now }) {
  const [projectId, setProjectId] = useState(null);

  const project = PROJECTS.find((p) => p.id === projectId) || null;
  const openProject = useCallback((id) => setProjectId(id), []);
  const closeProject = useCallback(() => setProjectId(null), []);

  // /?project=<id> (from the menu on other pages) opens that project's dialog.
  // Uses Next's router: it restores the query after hydration, undoing a plain replaceState.
  const router = useRouter();
  useEffect(() => {
    if (!router.isReady) return;
    const id = router.query.project;
    if (typeof id !== "string") return;
    if (PROJECTS.some((p) => p.id === id)) setProjectId(id);
    router.replace("/", undefined, { shallow: true, scroll: false });
  }, [router]);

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

      <SiteShell page="home" onOpenProject={openProject} onBeforePalette={closeProject}>
        <section className="hero" id="top">
          <h1 className="hero-name">{PROFILE.name}</h1>
          <p className="hero-lead">
            I&apos;m a sales engineer at Nutanix. I turn distributed systems into something people can see:
            animated architecture explainers, cloud platforms in Terraform, and a real-time audio engine in Rust.
          </p>
          <div className="hero-ctas">
            <a className="btn btn-primary" href={`mailto:${PROFILE.email}`}>
              Email me
            </a>
            <ExtLink className="btn btn-ghost" href={PROFILE.resume}>
              Resume (PDF)
            </ExtLink>
          </div>
          <Timeline now={now} onOpenProject={openProject} />
        </section>

        <section id="about" className="section split">
          <h2 className="section-title">About</h2>
          <div className="about">
            <p>
              I sit between a customer&apos;s problem and the engineering answer, and I like building the tools that
              make that conversation easier.
            </p>
            <p>
              Most days that means discovery calls, live demos and architecture whiteboards for teams running apps, data
              and AI across their own data centers, the edge and the public cloud. I focus on hybrid cloud, Kubernetes
              and AI infrastructure. Before this I did Azure cloud engineering, Terraform and full-stack apps.
            </p>
          </div>
        </section>

        <section id="work" className="section">
          <h2 className="section-title">Things I&apos;ve built</h2>
          <div className="work-list">
            {featured.map((p, i) => (
              <article key={p.id} className="work">
                <button
                  type="button"
                  className="work-media"
                  onClick={() => openProject(p.id)}
                  aria-label={`Details: ${p.title}`}
                >
                  <Cover
                    project={p}
                    sizes={i === 0 ? "(max-width: 1240px) 100vw, 1200px" : "(max-width: 760px) 100vw, 600px"}
                    priority={i === 0}
                  />
                </button>
                <div className="work-body">
                  <h3 className="work-title">
                    {p.title} <span>{p.year}</span>
                  </h3>
                  <div>
                    <p className="work-tagline">{p.tagline}</p>
                    <p className="work-tech">{p.tech.join(", ")}</p>
                    <ProjectLinks project={p} onDetails={() => openProject(p.id)} />
                  </div>
                </div>
              </article>
            ))}
          </div>

          <h3 className="more-title">From school</h3>
          <ul className="rows">
            {more.map((p) => (
              <li key={p.id} className="row">
                <span className="row-when">{p.year}</span>
                <div>
                  <h4 className="row-title">{p.title}</h4>
                  <p>{p.tagline}</p>
                  <ProjectLinks project={p} onDetails={() => openProject(p.id)} />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section id="experience" className="section">
          <h2 className="section-title">Experience</h2>
          <ol className="rows">
            {EXPERIENCE.map((x) => (
              <li key={x.title} className="row">
                <span className="row-when">{x.when}</span>
                <div>
                  <h3 className="row-title">
                    {x.title}, {x.org}
                  </h3>
                  {x.points.map((pt) => (
                    <p key={pt}>{pt}</p>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section id="skills" className="section">
          <h2 className="section-title">Skills</h2>
          <dl className="rows">
            {SKILLS.map((g) => (
              <div key={g.group} className="row">
                <dt className="row-when">{g.group}</dt>
                <dd>{g.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="contact" className="section contact">
          <h2 className="section-title">Contact</h2>
          <p className="contact-text">
            Questions about Nutanix, a project, or just want to compare notes on infrastructure? My inbox is open.
          </p>
          <a className="contact-email" href={`mailto:${PROFILE.email}`}>
            {PROFILE.email}
          </a>
          <div className="hero-ctas">
            <EmailButton />
            <ExtLink className="btn btn-ghost" href={PROFILE.linkedin}>
              LinkedIn
            </ExtLink>
            <ExtLink className="btn btn-ghost" href={PROFILE.github}>
              GitHub
            </ExtLink>
          </div>
        </section>

        {/* ---------------- PROJECT DIALOG ---------------- */}
      <Modal isOpen={!!project} onClose={closeProject} title={project?.title} className="project-modal">
        {project && (
          <div className="pm">
            <div className="pm-media">
              <Cover project={project} sizes="(max-width: 900px) 100vw, 860px" />
            </div>
            <p className="pm-tagline">{project.tagline}</p>
            <p className="pm-summary">{project.summary}</p>
            <ul className="pm-highlights">
              {project.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
            <p className="work-tech">Built with {project.tech.join(", ")}</p>
            <ProjectLinks project={project} />
          </div>
        )}
      </Modal>
      </SiteShell>
    </>
  );
}
