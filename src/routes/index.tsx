import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, FileSearch, GitBranch, Gavel, SlidersHorizontal, Sparkles, Check, ShieldCheck, Github, Play, ClipboardList, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { draftsFor, useApi } from "@/lib/api";
import { CosmicNotice } from "@/components/cosmic-notice";
const heroUrl = "/images/judging-hero.png";
const githubUrl = "https://github.com/QiRifky/GavelMind";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Gavel Mind — AI prepares. You decide." },
    { name: "description", content: "A hackathon judging workspace for project material, evidence and AI evidence notes. Your rubric. Your final decision." },
    { property: "og:title", content: "Gavel Mind — AI prepares. You decide." },
    { property: "og:description", content: "Review project evidence and AI evidence notes in one workspace. Human judges make every final decision." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: LandingPage,
});

export function LandingPage() {
  const state = useApi();
  const project = state.projects.find((p) => p.status === "done" && state.reports[p.id]);
  const report = project ? state.reports[project.id] : undefined;

  return (
    <div className="landing-page">
      <CosmicNotice />
      <section className="landing-hero relative isolate overflow-hidden">
        <img src={heroUrl} alt="A titanium and amber glass judge's gavel on a charcoal sound block" className="landing-hero-image pointer-events-none absolute inset-0 -z-10 h-full w-full object-cover" fetchPriority="high" />
        <div className="landing-hero-inner px-5 sm:px-6">
          <p className="flex items-center gap-2 text-xs font-medium text-accent-foreground"><span className="size-1.5 rounded-full bg-primary" /> THE HACKATHON JUDGING WORKSPACE</p>
          <h1 className="mt-6 text-5xl font-medium leading-none sm:text-7xl">GavelMind<span className="text-primary">.</span></h1>
          <h2 className="mt-6 text-3xl font-normal leading-tight sm:text-4xl">AI prepares.<br /><span className="text-muted-foreground">You decide.</span></h2>
          <p className="mt-5 max-w-sm text-sm leading-7 text-muted-foreground sm:text-base">From repository to review. Project material, evidence, and AI notes in one place — with the final call always yours.</p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Button asChild size="lg" className="h-12 rounded-full px-6"><Link to="/app">Open workspace <ArrowRight /></Link></Button>
            {project && <Button asChild variant="ghost" className="glass-nav h-12 rounded-full px-5"><Link to="/app/p/$id" params={{ id: project.id }}>Explore a sample report <ArrowUpRight /></Link></Button>}
            <Button asChild variant="ghost" className="glass-nav h-12 rounded-full px-5"><a href="#quickstart">How to run it <ArrowRight /></a></Button>
            <Button asChild variant="ghost" className="glass-nav h-12 rounded-full px-5"><a href={githubUrl} target="_blank" rel="noreferrer">GitHub <Github /></a></Button>
          </div>
        </div>
      </section>

      <div className="px-4 sm:px-6">
        <div className="glass-nav rounded-full flex flex-wrap items-center justify-between gap-x-8 gap-y-4 px-5 py-6 sm:px-6">
          <span className="flex items-center gap-2 text-sm"><ShieldCheck className="size-4 text-primary" /> Human judgment, at the center.</span>
          <div className="flex flex-wrap gap-x-7 gap-y-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-2"><Check className="size-3.5" /> Evidence alongside scores</span>
            <span className="flex items-center gap-2"><Check className="size-3.5" /> Your own rubric</span>
            <span className="flex items-center gap-2"><Check className="size-3.5" /> Judge-only final rankings</span>
          </div>
        </div>
      </div>

      <section className="px-5 py-16 sm:px-6 sm:py-20" aria-labelledby="review-heading">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div><p className="text-xs font-medium text-primary">FROM SUBMISSION TO DECISION</p><h2 id="review-heading" className="mt-3 text-3xl font-normal sm:text-4xl">A clearer path to your final call.</h2></div>
          <p className="max-w-xs text-sm leading-6 text-muted-foreground">Let AI organize the material.<br />Give the projects your full attention.</p>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          <div className="glass-panel p-6"><div className="flex items-center justify-between"><GitBranch className="size-6 text-primary" /><span className="font-mono text-xs text-muted-foreground">01 / COLLECT</span></div><h3 className="mt-6 text-xl">Bring the projects together.</h3><p className="mt-3 text-sm leading-7 text-muted-foreground">Add repositories and demo links to a single review queue. Keep every submission in sight.</p></div>
          <div className="glass-panel p-6"><div className="flex items-center justify-between"><FileSearch className="size-6 text-primary" /><span className="font-mono text-xs text-muted-foreground">02 / REVIEW</span></div><h3 className="mt-6 text-xl">See the evidence. Not just a score.</h3><p className="mt-3 text-sm leading-7 text-muted-foreground">Review summaries, rule checks, and per-criterion notes, with quoted sources beside them.</p></div>
          <div className="glass-panel p-6"><div className="flex items-center justify-between"><Gavel className="size-6 text-primary" /><span className="font-mono text-xs text-muted-foreground">03 / DECIDE</span></div><h3 className="mt-6 text-xl">Make it your decision.</h3><p className="mt-3 text-sm leading-7 text-muted-foreground">Set final scores against your rubric. Choose the winners yourself, then finalize and export the results.</p></div>
        </div>
      </section>

      <section className="px-5 py-16 sm:px-6 sm:py-20" aria-labelledby="how-heading">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div><p className="text-xs font-medium text-primary">HOW IT WORKS</p><h2 id="how-heading" className="mt-3 text-3xl font-normal sm:text-4xl">From event page to final decision.</h2></div>
          <p className="max-w-xs text-sm leading-6 text-muted-foreground">Five steps, one rule:<br />AI prepares, the judge decides.</p>
        </div>
        <ol className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[
            { icon: ClipboardList, step: "01 / SETUP", title: "Create an event folder.", body: "Paste the event page URL. AI drafts the eligibility rules and scoring criteria from that page, with quoted sources. You confirm them before anything is used." },
            { icon: GitBranch, step: "02 / ENTRIES", title: "Fill the review queue.", body: "Add repositories one by one, paste many URLs at once, upload a CSV/JSON/TXT list, or scan a public showcase page. Only real, source-backed projects enter the queue." },
            { icon: FileSearch, step: "03 / ANALYZE", title: "AI prepares the material.", body: "GavelMind reads public GitHub metadata, README, sample source files and commit dates, then writes a project summary, rule checks and per-criterion draft scores — each with exact quotes as evidence." },
            { icon: SlidersHorizontal, step: "04 / JUDGE", title: "You make every call.", body: "Open a project, weigh the evidence, and set the final score per criterion. AI suggestions can be applied with one click, but they never save themselves." },
            { icon: Trophy, step: "05 / RESULTS", title: "Rank, pick winners, finalize.", body: "The leaderboard ranks only by your final scores. Pick the winners, press Finalize to lock the results, then export the CSV or copy the summary." },
            { icon: ShieldCheck, step: "ALWAYS", title: "AI never declares a winner.", body: "Drafts, notes and recommendations stay labeled until a human judge confirms them. Suspicious or unverifiable claims stay flagged for your review." },
          ].map((s) => (
            <li key={s.step} className="glass-panel p-6">
              <div className="flex items-center justify-between"><s.icon className="size-6 text-primary" /><span className="font-mono text-xs text-muted-foreground">{s.step}</span></div>
              <h3 className="mt-6 text-xl">{s.title}</h3>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {project && report && <section className="px-4 sm:px-6" aria-labelledby="sample-heading">
        <div className="glass-panel grid gap-10 px-5 py-16 sm:px-6 lg:grid-cols-[1fr_1.3fr] lg:items-center">
          <div><p className="text-xs font-medium text-primary">A LOOK INSIDE</p><h2 id="sample-heading" className="mt-3 text-3xl leading-tight sm:text-4xl">Prepared by AI.<br />Reviewed by you.</h2><p className="mt-5 max-w-sm text-sm leading-7 text-muted-foreground">AI summarizes the project, cites evidence, and suggests draft scores. Compare the material, weigh the evidence, and record your own judgment.</p><Button asChild variant="ghost" className="glass-nav mt-6 h-11 rounded-full"><Link to="/app/p/$id" params={{ id: project.id }}>Open sample report <ArrowUpRight /></Link></Button></div>
          <div className="bento overflow-hidden">
            <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4"><div className="flex min-w-0 items-center gap-2 text-sm"><GitBranch className="size-4 shrink-0 text-primary" /><span className="truncate">{project.name}</span></div><span className="shrink-0 text-xs text-muted-foreground">Sample report</span></div>
            <div className="px-5 py-5"><div className="mb-5 flex items-center gap-2 text-xs text-accent-foreground"><Sparkles className="size-3.5" /> AI DRAFT · NOT FINAL</div><div className="grid grid-cols-[1fr_auto_auto] gap-x-5 gap-y-4 text-sm"><span className="text-xs text-muted-foreground">Criterion</span><span className="text-xs text-muted-foreground">Evidence</span><span className="text-xs text-muted-foreground">Judge</span>{state.criteria.map((c) => <div key={c.id} className="contents"><span>{c.name}</span><span className="text-right text-xs text-muted-foreground">{draftsFor(report, c).length ? "Noted" : "—"}</span><span className="text-right font-mono text-muted-foreground">{state.judge[project.id]?.[c.id]?.score ?? "—"}</span></div>)}</div></div>
            <div className="border-t border-border bg-accent/40 px-5 py-4 text-xs leading-6 text-muted-foreground">AI notes are suggestions to help you decide. The final decision is yours.</div>
          </div>
        </div>
      </section>}

      <section id="quickstart" className="px-4 sm:px-6" aria-labelledby="quickstart-heading">
        <div className="glass-panel grid gap-10 px-5 py-16 sm:px-6 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div>
            <p className="text-xs font-medium text-primary">RUN IT YOURSELF</p>
            <h2 id="quickstart-heading" className="mt-3 text-3xl leading-tight sm:text-4xl">Get GavelMind running in minutes.</h2>
            <p className="mt-5 max-w-sm text-sm leading-7 text-muted-foreground">Clone the repository, install the dependencies, and start the dev server. For live analysis you also need a GitHub API gateway and a Groq API key on the server — without them the workspace still opens, but analysis will report an error instead of inventing results.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild className="h-11 rounded-full px-5"><a href={githubUrl} target="_blank" rel="noreferrer">View on GitHub <Github /></a></Button>
              <Button asChild variant="ghost" className="glass-nav h-11 rounded-full px-5"><a href={githubUrl} target="_blank" rel="noreferrer">Read the README <ArrowUpRight /></a></Button>
            </div>
          </div>
          <div className="bento overflow-hidden">
            <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4"><span className="flex items-center gap-2 text-sm"><Play className="size-4 text-primary" /> Quickstart</span><span className="shrink-0 text-xs text-muted-foreground">bun + Vite</span></div>
            <div className="px-5 py-5 font-mono text-xs leading-7 text-accent-foreground">
              <pre className="overflow-x-auto whitespace-pre">{`git clone ${githubUrl}.git
cd GavelMind
bun install
bun dev`}</pre>
            </div>
            <div className="border-t border-border px-5 py-5 text-xs leading-6 text-muted-foreground">
              <p className="font-mono text-accent-foreground">Server environment variables</p>
              <p className="mt-2"><span className="font-mono">GH_GATEWAY</span> — your verified GitHub API base URL (from the Sprites connector configuration).</p>
              <p className="mt-1"><span className="font-mono">GROQ_API_KEY</span> — one key, or several comma-separated keys; <span className="font-mono">GROQ_MODEL</span> is optional.</p>
            </div>
            <div className="border-t border-border bg-accent/40 px-5 py-4 text-xs leading-6 text-muted-foreground">Workspace data lives in browser memory and resets on reload. The judge's final scores are the only numbers that ever rank a project.</div>
          </div>
        </div>
      </section>

      <section className="mx-4 my-16 glass-panel flex flex-col gap-6 px-5 py-10 sm:mx-6 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div><div className="mb-3 flex items-center gap-2 text-xs text-primary"><SlidersHorizontal className="size-4" /> YOUR RUBRIC. YOUR CALL.</div><h2 className="text-3xl">The next great project is waiting.</h2></div>
        <Button asChild size="lg" className="h-12 w-fit rounded-full"><Link to="/app">Start reviewing <ArrowRight /></Link></Button>
      </section>
      <footer className="border-t border-border"><div className="flex flex-wrap items-center justify-between gap-4 px-5 py-6 text-xs text-muted-foreground sm:px-6"><Link to="/" className="text-sm text-foreground">GavelMind<span className="text-primary">.</span></Link><span>AI assists. Humans decide.</span><div className="flex flex-wrap items-center gap-x-6 gap-y-2"><a href={githubUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-foreground">GitHub <ArrowUpRight className="size-3" /></a><Link to="/app" className="hover:text-foreground">Enter workspace ↗</Link></div></div></footer>
    </div>
  );
}
