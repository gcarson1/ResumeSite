// pages/blog-post/[slug].js
import Head from "next/head";
import SiteShell, { useSite } from "../../components/SiteShell";
import PostCover from "../../components/PostCover";
import { ArrowRight, Copy, LinkedIn, Mail } from "../../components/Icons";
import { POSTS, formatDate, readingMinutes } from "../../lib/posts";
import { PROFILE } from "../../lib/site";

export function getStaticPaths() {
  return { paths: POSTS.map((p) => ({ params: { slug: p.slug } })), fallback: false };
}

export function getStaticProps({ params }) {
  return { props: { slug: params.slug } };
}

function Share({ url, title }) {
  const { notify } = useSite();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      notify("Link copied");
    } catch {
      notify("Couldn't copy the link");
    }
  };
  const enc = encodeURIComponent;
  return (
    <div className="share">
      <p className="card-kicker">Share this post</p>
      <div className="contact-links">
        <button type="button" className="btn btn-ghost btn-sm" onClick={copy}>
          <Copy /> Copy link
        </button>
        <a
          className="btn btn-ghost btn-sm"
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <LinkedIn /> LinkedIn
        </a>
        <a
          className="btn btn-ghost btn-sm"
          href={`https://x.com/intent/post?url=${enc(url)}&text=${enc(title)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span aria-hidden="true">𝕏</span> Post
        </a>
      </div>
    </div>
  );
}

export default function BlogPost({ slug }) {
  const post = POSTS.find((p) => p.slug === slug);
  const url = `${PROFILE.site}/blog-post/${post.slug}`;
  const others = POSTS.filter((p) => p.slug !== post.slug).slice(0, 2);

  return (
    <>
      <Head>
        <title>{`${post.title} · Gabriel Carson`}</title>
        <meta name="description" content={post.summary} />
        <meta property="og:title" content={post.title} />
        <meta property="og:description" content={post.summary} />
        <meta property="og:type" content="article" />
        <link rel="canonical" href={url} />
      </Head>

      <SiteShell page="blog">
        <article className="section page-top article">
          <header className="article-head" data-reveal>
            <a className="back-link" href="/blog">
              <ArrowRight /> All posts
            </a>
            <h1 className="article-title">{post.title}</h1>
            <p className="work-meta">
              <time dateTime={post.date}>{formatDate(post.date)}</time>
              <span>{readingMinutes(post.html)} min read</span>
              {post.tags.map((t) => (
                <span key={t} className="article-tag">
                  {t}
                </span>
              ))}
            </p>
          </header>

          <div className="article-cover" data-reveal>
            <PostCover slug={post.slug} tags={post.tags} className="cover-art" />
          </div>

          <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />

          <footer className="article-foot">
            <Share url={url} title={post.title} />
            <div className="card spot article-cta">
              <h2 className="card-title">Want to talk it through?</h2>
              <p className="card-text">Questions, corrections or a system you want explained: my inbox is open.</p>
              <a className="btn btn-primary btn-sm" href={`mailto:${PROFILE.email}`}>
                <Mail /> Email me
              </a>
            </div>
            <p className="article-note">Views here are my own, not Nutanix's.</p>
          </footer>

          {others.length > 0 && (
            <nav className="more-posts" aria-label="More posts">
              <h2 className="more-title">More posts</h2>
              <ul className="more-grid">
                {others.map((p) => (
                  <li key={p.slug}>
                    <a className="card spot mini-card" href={`/blog-post/${p.slug}`}>
                      <p className="work-meta">
                        <time dateTime={p.date}>{formatDate(p.date)}</time>
                      </p>
                      <h3 className="card-title">{p.title}</h3>
                      <p className="card-text">{p.summary}</p>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </article>
      </SiteShell>
    </>
  );
}
