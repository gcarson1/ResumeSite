// pages/blog.js
import Head from "next/head";
import SiteShell from "../components/SiteShell";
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
          <h1 className="page-title">Blog</h1>
          <p className="page-intro">{BLOG_INTRO}</p>
          <ol className="rows">
            {POSTS.map((p) => (
              <li key={p.slug} className="row post-row">
                <p className="row-when">
                  <time dateTime={p.date}>{formatDate(p.date)}</time>
                  <span>{readingMinutes(p.html)} min read</span>
                </p>
                <div>
                  <h2 className="post-title">
                    <a href={`/blog-post/${p.slug}`}>{p.title}</a>
                  </h2>
                  <p>{p.summary}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </SiteShell>
    </>
  );
}
