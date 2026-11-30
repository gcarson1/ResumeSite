// pages/blog.js
import Head from "next/head";
import SiteShell from "../components/SiteShell";
import PostCover from "../components/PostCover";
import { ArrowRight } from "../components/Icons";
import { BLOG_INTRO, POSTS, formatDate, readingMinutes } from "../lib/posts";

export default function Blog() {
  return (
    <>
      <Head>
        <title>Blog · Gabriel Carson</title>
        <meta name="description" content={BLOG_INTRO} />
        <meta property="og:title" content="Blog · Gabriel Carson" />
        <meta property="og:description" content={BLOG_INTRO} />
      </Head>

      <SiteShell page="blog">
        <section className="section page-top">
          <div className="section-head" data-reveal>
            <p className="eyebrow">Blog</p>
            <h1 className="section-title">
              Notes on <span className="grad">systems.</span>
            </h1>
            <p className="section-sub">{BLOG_INTRO}</p>
          </div>

          <ol className="post-list">
            {POSTS.map((p, i) => (
              <li key={p.slug} data-reveal style={{ "--d": i }}>
                <a className="card spot post-card" href={`/blog-post/${p.slug}`}>
                  <div className="post-card-media">
                    <PostCover slug={p.slug} tags={p.tags} className="cover-art" />
                  </div>
                  <div className="post-card-body">
                    <p className="work-meta">
                      <time dateTime={p.date}>{formatDate(p.date)}</time>
                      <span>{readingMinutes(p.html)} min read</span>
                    </p>
                    <h2 className="work-title">{p.title}</h2>
                    <p className="card-text">{p.summary}</p>
                    <span className="card-link">
                      Read post <ArrowRight />
                    </span>
                  </div>
                </a>
              </li>
            ))}
          </ol>
        </section>
      </SiteShell>
    </>
  );
}
