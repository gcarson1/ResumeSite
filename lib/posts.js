// Blog posts. Newest first. `html` is my own trusted content, rendered as-is.

export const BLOG_INTRO =
  "I write here to practice explaining technical systems clearly: architecture decisions, failure modes and tradeoffs, the way I'd walk a customer or another engineer through them.";

export const POSTS = [
  {
    slug: "paid-the-jury-three-times",
    title: "I paid the jury three times",
    date: "2026-12-22",
    tags: ["Data pipelines", "Correctness"],
    summary:
      "My scoring system had a rule against paying anyone twice. It kept paying them anyway, because the key it checked changed every week.",
    html: `
      <p><a href="https://compbeast.app">Comp Beast</a>, my fantasy league app for reality TV, reads show results from public pages and turns them into points. In Big Brother, reaching the jury is worth 15 points, once per season.</p>
      <p>This fall I checked the live scores and found four players who'd been paid for it three times. That's 45 points for a 15-point award. The five people still in the house, who had clearly made it that far, had none.</p>

      <h2>A good rule with a bad key</h2>
      <p>The app syncs again and again as a season airs, so it has to avoid paying for the same thing twice. Each event gets a key, and a key that's already been paid is skipped. That's a normal way to do it, and the check worked fine.</p>
      <p>The key was the problem. The jury award was tied to "the latest week," and the latest week changes every week. So each week the same award showed up with a new key, looked new, and got paid.</p>
      <p>The fix was to tie it to something that doesn't move: the week the first juror was evicted. Everyone still in the game that week gets paid once, finalists included.</p>

      <h2>Paying for things that hadn't happened yet</h2>
      <p>The same check turned up a second bug. A sync in the middle of the week was handing out "survived the week" before the eviction. Then someone got evicted and kept the points. Now anything you earn by still being there waits for the result.</p>

      <h2>Adding was the only thing it could do</h2>
      <p>Both bugs lasted because the pipeline could only add. If a page was corrected, or my own logic was, the old points stayed next to the new ones.</p>
      <p>So every sync now compares what it paid before with what the source says today. Points with nothing behind them are withdrawn, and the reason is logged. If the fact comes back, so do the points. Anything a person entered or removed by hand is left alone.</p>

      <h2>A brake</h2>
      <p>A system that can take points away can also wipe a leaderboard. If the page I read from changes its layout and my parser breaks, it looks exactly like the source taking back half the season.</p>
      <p>So there's a limit. If one sync wants to withdraw more than 25 events, or 10% of the season if that's more, it withdraws nothing and flags it for me to look at.</p>

      <h2>Checking it a second way</h2>
      <p>I also wrote an audit that runs on every deploy. It adds up each team's score with separate code that shares nothing with the scoring engine, then compares the two. It looks for both of these bugs by name.</p>
      <p>The first time it ran, it skipped the season I'd written it for. It only looked at seasons that had leagues, and that one didn't have any. The scores were still on public pages, though. Now it checks every season with points in it.</p>

      <h2>What I took from it</h2>
      <p>"Don't do it twice" is only as good as your definition of "it." If a key has the word "latest" or "current" anywhere behind it, it's going to change on you.</p>
      <p>The other one is to check what a check actually covered. A clean report on the wrong seasons looks just like a clean report.</p>
    `,
  },
  {
    slug: "offline-sales-tool",
    title: "A sales tool has to work where the Wi-Fi doesn't",
    date: "2026-11-30",
    tags: ["Field tools", "Offline-first"],
    summary:
      "How we built the Nutanix Architecture Explorer to open on any customer network, and how that one rule shaped the rest of it.",
    html: `
      <p>A lot of the rooms I present in run networks I don't control. Guest Wi-Fi is blocked, or a laptop on their network can't reach the internet at all. So when we started building the Nutanix Architecture Explorer, the first rule was that it had to open anywhere, with nothing to install and nothing to load.</p>

      <h2>What it is</h2>
      <p>The Explorer is a set of short, looping animations that show how the Nutanix platform works. A node fails and the cluster heals itself. Ransomware gets caught. There are 26 modules, and every one uses the same layout: the picture and controls on the left, the steps and caption on the right. I use it live in customer meetings, and the bar was that it should make sense to someone seeing the platform for the first time.</p>

      <h2>One file, no network</h2>
      <p>The whole app builds to a single <code>index.html</code>. <a href="https://github.com/richardtallent/vite-plugin-singlefile">vite-plugin-singlefile</a> inlines the JavaScript, CSS and fonts, so there's nothing else to fetch. The build fails if the file goes over 2 MB or references an outside script or stylesheet, so nobody can break the rule by accident.</p>
      <p>The file also carries its own Content Security Policy, starting with <code>default-src 'none'</code>. The page can't fetch anything on its own. The only time it touches the network is when you click one of its source links. When a customer's security team asks what the file sends out, they can check the answer themselves by reading one line at the top of the file. That's a much easier conversation than "trust me."</p>
      <p>It runs offline, off a USB stick, or as an email attachment. Some mail filters block .html attachments, and a zipped copy usually gets through.</p>

      <h2>Two builds from one codebase</h2>
      <p>I wanted to send customers the same thing I presented, but some of it was just for me. Every module has presenter notes: a talk track, the key numbers, the questions customers usually ask with honest answers, and what to click next. The customer shouldn't get my talk track.</p>
      <p>So there are two builds. The presenter copy has everything. The customer copy keeps the key numbers, the questions and the links, and the talk track is stripped out at build time. We could have hidden it behind a URL flag, but then anyone could add the flag. A check in CI opens both files and proves the customer copy doesn't have it and the presenter copy does.</p>

      <h2>The link is the follow-up</h2>
      <p>Everything you change on screen is saved in the address bar. If I set the cluster to eight nodes with three copies of the data, the link becomes <code>#/nci/capacity?nodes=8&amp;rf=3</code>. After the meeting I send that link, and the customer opens exactly what we looked at instead of the home page.</p>
      <p>Decks work the same way. I can string modules into a short talk for one customer, like a VMware exit or ransomware resilience, and the whole deck rides along in the link. The link I present from is the follow-up email.</p>

      <h2>Pacing for the person reading</h2>
      <p>The early animations were way too fast. I knew what was happening, so they looked fine to me, but a customer seeing them for the first time had no chance to read the caption. Now every step runs for at least 0.3 seconds per word in its caption, playback goes from 0.25x to 2x, and you can scrub a step at a time. People with reduced motion turned on get a still of how each story ends.</p>

      <h2>Where to start</h2>
      <p>If I had to pick one lesson, it's to start from the worst network you'll ever present on and work backwards. Almost every good decision in the Explorer came from that.</p>
      <p>You can try the customer build at <a href="https://gcarson1.github.io/Ez-Nutanix/">gcarson1.github.io/Ez-Nutanix</a>. It's the same file I bring to meetings, minus my notes.</p>
    `,
  },
  {
    slug: "technical-review",
    title: "A technical review found 20 issues in my app. Here's what changed.",
    date: "2026-11-30",
    tags: ["Accuracy", "Testing"],
    summary: "What a senior technical review taught me about accuracy in anything a customer sees.",
    html: `
      <p>A few weeks after we started sharing the Nutanix Architecture Explorer, I was already getting compliments on it. Then a senior technical reviewer went through it and sent back a report with 20 issues.</p>

      <h2>The one word I had to take back</h2>
      <p>The issue I remember most was one I caused. The HA animation shows a host failing and its VMs restarting on the rest of the cluster. An earlier caption said this "typically takes about two minutes." I changed it to "instantly," because the time a VM takes to boot up felt like the guest's problem, not ours.</p>
      <p>The review pointed out that "instantly" was wrong, and it was in seven places. On AHV the cluster first has to decide the host has really failed, which takes about 60 seconds. Then it restarts the VMs on the other hosts, all within about two minutes, and they still have to boot after that (<a href="https://www.nutanixbible.com/5b-book-of-ahv-how-it-works.html">Nutanix Bible</a>). Every one of those captions now says the VMs restart "automatically once the host is declared failed (about 60 s)."</p>
      <p>That sounds like a small wording fix, but in a customer meeting it matters. The person across the table is often an architect who has run HA clusters for years. If they catch one overclaim, they stop trusting the rest of the demo, and they'd be right to.</p>

      <h2>Wrong in both directions</h2>
      <p>Some issues went the other way. We showed the cluster waiting 60 seconds before it started re-protecting data after a failure. In reality re-protection starts as soon as the failure is detected (<a href="https://www.nutanixbible.com/4i-book-of-aos-data-resilience-and-ha.html">Nutanix Bible</a>), so we were making the platform look slower than it is.</p>
      <p>Another was about fault domains. With erasure coding on, block and rack awareness needs more blocks: 4 instead of 3 at RF2, and 6 instead of 5 at RF3. Our capacity math didn't know that.</p>

      <h2>Making it hard to go stale</h2>
      <p>The fix I'm proudest of was a test. Something in tech preview today goes GA next quarter, and a line like "targeted for the second half of the year" turns false on January 1. So now the build fails once any "targeted for" date in the app has passed. The app can't quietly go stale; someone has to go look and update it.</p>
      <p>Technical claims also carry a small qualifier where they show up, like "target" on recovery points and "typical" on timings. Anything simplified for the animation has an Illustrative tag you can hover to see what was simplified.</p>

      <h2>The rest of the list</h2>
      <p>The report also covered engineering I'd been putting off: a stricter content security policy, CI hardening, an accessibility sweep with axe-core, and screen reader support that announces each step once instead of talking over the animation. When axe found contrast problems, we fixed the colors in the design tokens instead of turning the rule off. All of it now sits behind 350+ unit tests and a Playwright smoke suite that run on every change before a release.</p>

      <h2>What I took from it</h2>
      <p>In presales the customer can't check most of what you say in the moment, so they decide whether to trust you from the few things they can check. That's why one word in a caption mattered so much.</p>
      <p>I also started writing feedback up as a table: what it says now, what it should say, and the source. That's how the review was written, and it made every fix easy to verify.</p>
      <p>Now I write every caption like their architect is going to read it, because they usually do.</p>
    `,
  },
  {
    slug: "scope-the-poc-in-discovery",
    title: "Scope the POC during discovery, not after it",
    date: "2026-11-30",
    tags: ["Discovery", "POCs"],
    summary: "What I've learned about discovery so far as a sales engineer, and the tool I built to help with it.",
    html: `
      <p>I'm still pretty new to this job, but the pattern on the POCs I've been part of is simple. The ones that drag on didn't go wrong in week three. They went wrong on the first call, when nobody wrote down what the customer needed to see.</p>
      <p>The ones that move fast test a few problems the customer said out loud, with a pass line everyone agreed on before any hardware showed up. That comes out of discovery.</p>

      <h2>Fewer questions, better ones</h2>
      <p>Gong looked at more than half a million recorded discovery calls and found the best ones asked about 11 to 14 questions spread through the call, and got to three or four real business problems. Past that, it starts to feel like an interrogation (<a href="https://www.gong.io/blog/deal-closing-discovery-call">Gong</a>).</p>
      <p>So I plan about nine questions and leave room for follow-ups. They go in order: what made now the time, what's actually hard, how big it is, and what fixing it would mean. That's SPIN underneath, but I want it to feel like a conversation. If I actually listened, the pitch kind of writes itself.</p>

      <h2>Ask the right person, in their language</h2>
      <p>The same question lands differently depending on who hears it. A CIO thinks about outcomes and timing: "If nothing changes, what happens next, and is there a date that forces a decision?" An infrastructure admin thinks about what breaks and how long things take: "What's changed on the VMware side for you this year?" Security and finance each have their own version too.</p>
      <p>Before the call I look at who's going to be on it and write each question for the person best placed to answer it. It sounds obvious, but it changes the answers a lot.</p>

      <h2>Don't push for a dollar figure on the first call</h2>
      <p>A lot of sales methods want a dollar figure for the pain on the first call. In my experience customers rarely hand an SE that number, and pushing for it is the fastest way to get them to stop telling you things.</p>
      <p>So I size problems in their terms: hours a week, how often it happens, how many people it touches. A rough answer is still useful. The dollar case gets built later, with them, so it's their business case.</p>

      <h2>Play it back, then write the POC plan</h2>
      <p>Before anyone pitches, I play it back: "So if I'm hearing you right, the renewal went up, patching eats two weekends a month, and the hardware refresh is due in Q3. Did I get that right?" Whatever they correct is the most useful thing said on the call.</p>
      <p>That recap becomes the POC plan almost line for line. For each problem they confirmed, I write down:</p>
      <ul>
        <li>what we'll show, on their workload if we can</li>
        <li>what "pass" means, as a number they gave us</li>
        <li>who on their side signs off, and by when</li>
      </ul>
      <p>That number isn't the dollar figure from earlier. I don't need their cost of downtime. I need something like "failover in under five minutes."</p>
      <p>If a problem isn't on that list, it doesn't get tested. If the list is empty, that's an answer too, and the honest move is telling my AE this one isn't ready for a POC.</p>

      <h2>I built a tool for it</h2>
      <p>I got tired of doing all this from memory, so I built a discovery guide for first and second calls. It words each question for whoever's on the call, tells you what to listen for, sizes each problem one at a time, and ends with a recap in their words and either a pitch or a reason to stop. Every screen says who to ask, the question to read out loud, and what to click. It should be that easy.</p>
    `,
  },
  {
    slug: "compliance-is-architecture",
    title: "Compliance is an architecture decision",
    date: "2026-11-30",
    tags: ["Compliance", "Azure"],
    summary:
      "What building a regulated Azure data platform at Oak Ridge National Laboratory taught me about designing for customers with strict rules.",
    html: `
      <p>For a year I was a cloud engineer intern at Oak Ridge National Laboratory, working on an Azure data platform built for high-volume, real-time ingest. It had to meet FedRAMP-aligned governance requirements from day one.</p>
      <p>Compliance shaped what we built more than any other requirement.</p>

      <h2>What FedRAMP actually asks for</h2>
      <p>FedRAMP is the US government's program for authorizing cloud services, and its baselines are built on the NIST SP 800-53 security controls (<a href="https://www.fedramp.gov/2026/providers/rev5/controls/">FedRAMP</a>). A system built on authorized services inherits some of those controls from the provider and still has to meet the rest itself: who can access what, how that access gets reviewed, what gets logged, and where data is allowed to go.</p>
      <p>Least privilege (<a href="https://fedramp.gov/2026/reference/controls/access-control/">AC-6</a>) is a good example. It's one line in a catalog. In practice it means designing roles so each person and each service can touch only what it needs, and being able to prove that to an auditor.</p>

      <h2>Put the security posture in code</h2>
      <p>We deployed Azure Data Explorer, Synapse and Data Factory into locked-down virtual networks with OpenTofu and Terraform. Automating it cut setup time by about 80%.</p>
      <p>The bigger win was that the security posture became something you could review. Network rules, role assignments and private connectivity all lived in code, so a reviewer could read a diff and see exactly what changed, instead of clicking through the portal and hoping nobody had changed something by hand.</p>

      <h2>Find the sensitive data before you protect it</h2>
      <p>You can't mask what you can't find, so we used Microsoft Purview to scan and classify the data (<a href="https://learn.microsoft.com/en-us/purview/data-map-classification">Microsoft Learn</a>). Azure Functions then masked whatever Purview flagged as personal data, and role-based access control decided who could see the rest.</p>

      <h2>Keep it usable</h2>
      <p>Locking data down is only half the job. If nobody can find anything, people work around the platform, and that's its own security problem. We added natural-language search with Azure AI Search so non-technical users could find datasets by describing what they wanted.</p>

      <h2>What changed while I was there</h2>
      <p>Azure didn't sit still. In mid-2024 Microsoft announced it was retiring virtual network injection for Azure Data Explorer and moving customers to private endpoints, with the cutoff in 2025 (<a href="https://learn.microsoft.com/en-us/azure/data-explorer/security-network-migrate-vnet-to-private-endpoint">Microsoft Learn</a>).</p>
      <p>If I built it today, I'd start with private endpoints. Knowing when last year's right answer has turned into the wrong one is part of the job too.</p>

      <h2>How this shows up in my work now</h2>
      <p>When compliance comes up, I try to do what I learned at ORNL: turn the requirement into specific design decisions early, and put them somewhere a reviewer can check. These customers already know the rules. What they want to see is how the design meets them.</p>
    `,
  },
  {
    slug: "where-should-your-ai-run",
    title: "Where should your AI run?",
    date: "2026-11-30",
    tags: ["AI infra", "Architecture"],
    summary:
      "I built a RAG app on a cloud API that has since been shut down. Now I help customers decide where their AI should run, and that app taught me which question to ask first.",
    html: `
      <p>In early 2025 I built SmartCart, a grocery assistant that answers questions about price, stock and where things are in the store. It ran retrieval over live inventory data, with the OpenAI Assistants API doing the model work and Flask and PostgreSQL in containers on Azure App Service.</p>
      <p>OpenAI shut the Assistants API down on August 26, 2026 (<a href="https://developers.openai.com/api/docs/assistants/migration">OpenAI</a>).</p>
      <p>Honestly, running it on-prem wouldn't have saved SmartCart. A thin layer of my own between the app and whoever serves the model would have. Customers mix those two questions up a lot, so I try to separate them early: where the model runs, and how tightly the app is tied to it.</p>

      <h2>Where the model runs</h2>
      <p>I work at Nutanix, so weigh this with that in mind. These are the questions I ask.</p>
      <p><strong>Where does the data live, and who's allowed to see it?</strong> If the prompts include patient records or source code, sending them to a third-party API is a legal and security conversation before it's a technical one. Sometimes it's fine with the right agreements in place. Sometimes the data can't leave the building.</p>
      <p><strong>How busy would the GPUs be?</strong> The number that decides cost is utilization. If GPUs you own would be busy most of the day, owning them usually wins. If they'd sit idle nights and weekends, per-token pricing is hard to beat. I'd rather model that with their real numbers than guess.</p>
      <p><strong>Can the network reach the internet?</strong> Some environments can't, and then a hosted API is off the table whatever it costs.</p>
      <p><strong>Who's going to run it?</strong> Running models yourself means someone owns the GPUs and the Kubernetes under them. If nobody on the team wants that job, the cloud might be the better answer, at least to start.</p>

      <h2>How tied the app is to the model</h2>
      <p>New models come out every few months, and the app shouldn't need a rewrite each time. Whatever serves the model, the app should call it through one interface the team controls. Nutanix Enterprise AI 2.6 puts self-hosted models and external providers' models behind one API (<a href="https://www.nutanix.com/blog/orchestrating-the-hybrid-ai-frontier">Nutanix</a>). Its gateway launched in tech preview, so I check where it stands before I promise anything.</p>

      <h2>Usually it's both</h2>
      <p>Most of the time the answer isn't one place. Sensitive workloads run on infrastructure the customer controls, and experiments go to a provider. The architecture's job is to make moving between them cheap, so the next deprecation notice is a config change instead of a rewrite.</p>
    `,
  },
  {
    slug: "debugging-flaky-ci",
    title: "Debugging a Flaky CI Pipeline",
    date: "2025-10-12",
    tags: ["CI/CD", "Testing"],
    summary:
      "Intermittent CI failures can come from test order dependence, shared state or resource limits. A reproducible approach: isolate flaky tests, seed randomness and surface hidden dependencies with parallel runs.",
    html: `
      <p>Intermittent CI failures can be caused by test order dependence, shared state, or resource limits. I walk through a reproducible approach: isolate flaky tests, add deterministic seeding, and surface hidden dependencies with parallel runs.</p>

      <h2>Understanding flakiness</h2>
      <p>Flaky tests are one of the most frustrating problems in continuous integration. They pass sometimes and fail other times, making it hard to know if your changes actually broke something or if the test suite is just being unreliable.</p>

      <h2>Root causes</h2>
      <p>There are several common causes of test flakiness:</p>
      <ul>
        <li><strong>Test order dependence:</strong> tests that pass when run individually but fail when run after other tests</li>
        <li><strong>Shared state:</strong> tests that don't properly clean up after themselves</li>
        <li><strong>Resource limits:</strong> tests that depend on available system resources</li>
        <li><strong>Timing issues:</strong> tests that rely on specific timing or network delays</li>
        <li><strong>Non-deterministic randomness:</strong> tests using random data without proper seeding</li>
      </ul>

      <h2>Solving the problem</h2>
      <p>A systematic approach to solving flaky tests involves:</p>
      <ol>
        <li>Isolate the flaky test by running it multiple times</li>
        <li>Add deterministic seeding to remove randomness</li>
        <li>Run tests in parallel to surface hidden dependencies</li>
        <li>Add proper cleanup and setup hooks</li>
        <li>Monitor CI metrics to catch new flakiness early</li>
      </ol>

      <h2>Conclusion</h2>
      <p>By taking a methodical approach to test flakiness, you can build confidence in your CI system and prevent it from becoming a bottleneck to development velocity.</p>
    `,
  },
];

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// Formatted by hand so server and browser always agree (no time zone or locale drift).
export function formatDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

export function readingMinutes(html) {
  const words = html.replace(/<[^>]+>/g, " ").trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 220));
}
