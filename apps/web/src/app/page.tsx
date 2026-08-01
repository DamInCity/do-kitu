import Link from "next/link";
import {
  ArrowRight,
  Search,
  Shield,
  Zap,
  Star,
  Users,
  Briefcase,
  CheckCircle2,
  Smartphone,
  MessageSquare,
  MapPin,
  Sparkles,
} from "lucide-react";
import { createServerCaller } from "@/lib/trpc/server";
import { Logo } from "@/components/brand/logo";
import { CategoryCard } from "@/components/discovery/category-card";
import { SectionHeader } from "@/components/discovery/section-header";

const steps = [
  {
    num: "01",
    title: "Post or browse",
    desc: "Share what you need — or explore services from verified Kenyan talent.",
    icon: Search,
  },
  {
    num: "02",
    title: "Connect & agree",
    desc: "Chat, review proposals, and lock in scope and price with confidence.",
    icon: MessageSquare,
  },
  {
    num: "03",
    title: "Pay with M-Pesa",
    desc: "Funds sit safely in escrow until you approve the delivery.",
    icon: Smartphone,
  },
  {
    num: "04",
    title: "Get results",
    desc: "Approve the work — the freelancer is paid instantly.",
    icon: CheckCircle2,
  },
];

const stats = [
  { label: "Freelancers ready", value: "1,000+", icon: Users },
  { label: "Services live", value: "5,000+", icon: Briefcase },
  { label: "Avg. rating", value: "4.8", icon: Star },
  { label: "Payouts", value: "Instant", icon: Zap },
];

const testimonials = [
  {
    name: "Amina W.",
    role: "Graphic Designer",
    location: "Nairobi",
    text: "Do Kitu changed how I find clients. M-Pesa means I get paid the same day — no more chasing invoices.",
    rating: 5,
    initial: "A",
  },
  {
    name: "James K.",
    role: "Restaurant Owner",
    location: "Mombasa",
    text: "I found a web developer for my restaurant site. Escrow gave me the confidence to work with someone new.",
    rating: 5,
    initial: "J",
  },
  {
    name: "Faith M.",
    role: "Content Writer",
    location: "Kisumu",
    text: "Finally a platform built for Kenyans. No dollar conversions, no PayPal headaches. Good work, quick payouts.",
    rating: 5,
    initial: "F",
  },
];

const floatingOpps = [
  { title: "Brand identity pack", price: "KES 18,000", tag: "Design", city: "Nairobi" },
  { title: "Landing page build", price: "KES 45,000", tag: "Web", city: "Remote" },
  { title: "Social media kit", price: "KES 12,500", tag: "Marketing", city: "Mombasa" },
];

const fallbackCategories = [
  { id: "1", name: "Web Development", icon: null },
  { id: "2", name: "Design & Graphics", icon: null },
  { id: "3", name: "Writing & Translation", icon: null },
  { id: "4", name: "Digital Marketing", icon: null },
  { id: "5", name: "Mobile Development", icon: null },
  { id: "6", name: "Video & Animation", icon: null },
  { id: "7", name: "Data & Analytics", icon: null },
  { id: "8", name: "Virtual Assistant", icon: null },
];

export default async function LandingPage() {
  let categories: { id: string; name: string; icon: string | null }[] = [];
  try {
    const caller = await createServerCaller();
    categories = await caller.category.list();
  } catch {
    // DB unavailable — use fallbacks
  }

  const displayCategories =
    categories.length > 0 ? categories.slice(0, 8) : fallbackCategories;

  return (
    <div className="flex flex-col">
      {/* ─── Navbar ─── */}
      <header className="sticky top-0 z-50 glass-chrome border-b">
        <div className="container flex h-14 items-center justify-between sm:h-16">
          <Logo size="md" />
          <nav className="flex items-center gap-1.5 sm:gap-2">
            <Link
              href="/auth/login"
              className="rounded-xl px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:px-4"
            >
              Log in
            </Link>
            <Link
              href="/auth/signup"
              className="inline-flex h-10 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-kitu-sm transition-all hover:bg-primary/92 hover:shadow-kitu-glow"
            >
              Get started
            </Link>
          </nav>
        </div>
      </header>

      {/* ─── Hero ─── */}
      <section className="relative overflow-hidden hero-mesh">
        {/* Decorative depth layers */}
        <div
          className="pointer-events-none absolute -right-20 top-20 h-72 w-72 rounded-full bg-primary/5 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -left-16 bottom-10 h-56 w-56 rounded-full bg-highlight/10 blur-3xl"
          aria-hidden
        />

        <div className="container relative py-14 sm:py-20 md:py-28">
          <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
            {/* Copy + search */}
            <div className="mx-auto max-w-xl text-center lg:mx-0 lg:text-left">
              <div className="animate-fade-up mb-5 inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/80 px-3 py-1.5 text-xs font-medium shadow-kitu-xs backdrop-blur-sm">
                <span className="flex h-1.5 w-1.5 rounded-full bg-primary" />
                Built for Kenya&apos;s digital economy
                <span className="hidden text-muted-foreground sm:inline">·</span>
                <span className="hidden items-center gap-1 text-muted-foreground sm:inline-flex">
                  <MapPin className="h-3 w-3" /> Nairobi · Mombasa · Remote
                </span>
              </div>

              <h1 className="animate-fade-up font-display text-display-sm text-balance sm:text-display md:text-display-lg">
                Work that moves{" "}
                <span className="relative whitespace-nowrap">
                  <span className="relative z-10 text-primary">your life</span>
                  <span
                    className="absolute -bottom-1 left-0 right-0 h-3 bg-highlight/25 -z-0 rounded-sm"
                    aria-hidden
                  />
                </span>{" "}
                forward.
              </h1>

              <p className="animate-fade-up mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
                Hire verified Kenyan freelancers, offer your skills, and get paid
                with M-Pesa. Career discovery that feels human — not like another
                job board.
              </p>

              {/* Search module */}
              <form
                action="/browse"
                method="get"
                className="animate-fade-up mt-8 rounded-2xl border border-border/80 bg-card p-2 shadow-kitu-lg sm:p-2.5"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      name="q"
                      type="search"
                      placeholder="Skill, service, or role…"
                      className="h-12 w-full rounded-xl border-0 bg-transparent pl-10 pr-3 text-sm outline-none placeholder:text-muted-foreground focus:ring-0"
                      aria-label="What are you looking for?"
                    />
                  </div>
                  <div className="hidden h-8 w-px bg-border sm:block" />
                  <div className="relative sm:w-40">
                    <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      name="location"
                      type="text"
                      placeholder="Anywhere"
                      className="h-12 w-full rounded-xl border-0 bg-transparent pl-10 pr-3 text-sm outline-none placeholder:text-muted-foreground focus:ring-0"
                      aria-label="Location"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-kitu-glow transition-all hover:bg-primary/92"
                  >
                    Discover
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </form>

              <div className="animate-fade-up mt-5 flex flex-wrap items-center justify-center gap-2 lg:justify-start">
                <span className="text-xs text-muted-foreground">Popular:</span>
                {["Web design", "Content writing", "Mobile apps", "Branding"].map(
                  (term) => (
                    <Link
                      key={term}
                      href={`/browse?q=${encodeURIComponent(term)}`}
                      className="chip chip-idle"
                    >
                      {term}
                    </Link>
                  )
                )}
              </div>

              <div className="animate-fade-up mt-8 flex flex-col items-center gap-3 sm:flex-row lg:justify-start">
                <Link
                  href="/auth/signup"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-kitu-glow transition-all hover:bg-primary/92 sm:w-auto"
                >
                  Start free
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/browse"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-border bg-card px-6 text-sm font-semibold shadow-kitu-xs transition-colors hover:bg-muted sm:w-auto"
                >
                  Explore opportunities
                </Link>
              </div>
            </div>

            {/* Visual composition — floating cards */}
            <div className="relative mx-auto hidden w-full max-w-md lg:block">
              <div className="relative aspect-square">
                {/* Ambient plate */}
                <div className="absolute inset-6 rounded-[2rem] bg-gradient-to-br from-primary/15 via-card to-highlight/10 shadow-kitu-lg" />
                <div className="absolute inset-0 flex flex-col justify-center gap-3 p-4">
                  {floatingOpps.map((opp, i) => (
                    <div
                      key={opp.title}
                      className={`animate-fade-up rounded-2xl border border-border/70 bg-card/95 p-4 shadow-kitu-md backdrop-blur-sm ${
                        i === 1 ? "ml-6 mr-0" : i === 2 ? "ml-2 mr-4" : "mr-8"
                      }`}
                      style={{ animationDelay: `${0.1 + i * 0.08}s` }}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="badge badge-featured mb-2">
                            {opp.tag}
                          </span>
                          <p className="font-display text-sm font-semibold leading-snug">
                            {opp.title}
                          </p>
                          <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                            <MapPin className="h-3 w-3" />
                            {opp.city}
                          </p>
                        </div>
                        <p className="price-display shrink-0 text-sm">
                          {opp.price}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                {/* Floating chip */}
                <div className="absolute -left-2 top-8 animate-float rounded-full border border-border/70 bg-card px-3 py-1.5 text-xs font-semibold shadow-kitu-md">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-highlight" />
                    M-Pesa escrow
                  </span>
                </div>
                <div
                  className="absolute -right-1 bottom-16 animate-float rounded-full border border-border/70 bg-card px-3 py-1.5 text-xs font-semibold shadow-kitu-md"
                  style={{ animationDelay: "1.5s" }}
                >
                  ⭐ 4.8 average
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Stats ─── */}
      <section className="border-y border-border/70 bg-surface-sunken/60">
        <div className="container grid grid-cols-2 gap-6 py-8 md:grid-cols-4 md:gap-4 md:py-10">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="flex flex-col items-center gap-1.5 text-center"
              >
                <Icon
                  className="h-4 w-4 text-primary"
                  strokeWidth={2}
                />
                <span className="font-display text-2xl font-bold tracking-tight tabular-nums">
                  {stat.value}
                </span>
                <span className="text-xs text-muted-foreground">
                  {stat.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* ─── Categories ─── */}
      <section className="container py-14 md:py-20">
        <SectionHeader
          eyebrow="Explore"
          title="Find your lane"
          description="Browse categories built around real work in Kenya"
          href="/browse"
          linkLabel="All categories"
        />
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 stagger-children">
          {displayCategories.map((cat, i) => (
            <div key={cat.id} className="animate-fade-up">
              <CategoryCard
                id={cat.id}
                name={cat.name}
                icon={cat.icon}
                index={i}
              />
            </div>
          ))}
        </div>
      </section>

      {/* ─── Discovery editorial ─── */}
      <section className="border-y border-border/70 bg-surface-sunken/40 py-14 md:py-20">
        <div className="container">
          <SectionHeader
            eyebrow="How it works"
            title="From idea to paid work"
            description="Four clear steps. No drama."
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="kitu-card relative overflow-hidden p-5 sm:p-6"
                >
                  <span className="font-display text-xs font-bold tracking-widest text-primary/70">
                    {step.num}
                  </span>
                  <div className="mt-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
                    <Icon className="h-5 w-5 text-primary" strokeWidth={1.75} />
                  </div>
                  <h3 className="mt-4 font-display text-base font-semibold">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {step.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── Why Do Kitu ─── */}
      <section className="container py-14 md:py-20">
        <SectionHeader
          eyebrow="Why Do Kitu"
          title="Built for how Kenya works"
          description="Global product quality. Local payment rails. Human tone."
        />
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {[
            {
              icon: Smartphone,
              title: "M-Pesa native",
              desc: "Pay and get paid via STK Push. No bank accounts, no international transfers — just your phone.",
            },
            {
              icon: Shield,
              title: "Escrow protection",
              desc: "Money is held safely until you approve delivery. Both sides protected, every time.",
            },
            {
              icon: Zap,
              title: "Fair fees",
              desc: "Only 5% on each side. Keep more of what you earn than on international platforms.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="kitu-card p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
                  <Icon className="h-5 w-5 text-primary" strokeWidth={1.75} />
                </div>
                <h3 className="mt-4 font-display text-base font-semibold">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ─── Testimonials ─── */}
      <section className="border-y border-border/70 bg-surface-sunken/40 py-14 md:py-20">
        <div className="container">
          <SectionHeader
            eyebrow="Stories"
            title="People already getting work done"
            description="Freelancers and clients across Kenya"
          />
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {testimonials.map((t) => (
              <blockquote
                key={t.name}
                className="kitu-card flex flex-col p-6"
              >
                <div className="flex gap-0.5" aria-label={`${t.rating} stars`}>
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-3.5 w-3.5 fill-highlight text-highlight"
                    />
                  ))}
                </div>
                <p className="mt-4 flex-1 text-sm leading-relaxed text-foreground/90">
                  &ldquo;{t.text}&rdquo;
                </p>
                <footer className="mt-5 flex items-center gap-3 border-t border-border/60 pt-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 font-display text-sm font-bold text-primary">
                    {t.initial}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{t.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {t.role} · {t.location}
                    </p>
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="container py-14 md:py-20">
        <div className="relative overflow-hidden rounded-[1.75rem] bg-primary px-6 py-12 text-center text-primary-foreground shadow-kitu-xl sm:px-10 md:py-16">
          <div
            className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-highlight/20 blur-2xl"
            aria-hidden
          />
          <p className="relative text-xs font-semibold uppercase tracking-[0.14em] text-primary-foreground/70">
            Ready when you are
          </p>
          <h2 className="relative mt-3 font-display text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl">
            Your next opportunity starts here.
          </h2>
          <p className="relative mx-auto mt-3 max-w-md text-sm text-primary-foreground/80 sm:text-base">
            Join freelancers and clients already hiring and earning on Do Kitu.
          </p>
          <div className="relative mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/auth/signup"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-card px-6 text-sm font-semibold text-primary shadow-kitu-md transition-colors hover:bg-card/95 sm:w-auto"
            >
              Create free account
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/browse"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-white/25 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/10 sm:w-auto"
            >
              Explore services
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer className="border-t border-border/70 bg-surface-sunken/50">
        <div className="container py-12 md:py-14">
          <div className="grid gap-10 md:grid-cols-4">
            <div className="md:col-span-1">
              <Logo size="md" />
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Kenya&apos;s freelance marketplace. Hire talent, offer services,
                get paid with M-Pesa.
              </p>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                For clients
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link href="/browse" className="text-foreground/80 hover:text-primary">
                    Browse services
                  </Link>
                </li>
                <li>
                  <Link href="/auth/signup" className="text-foreground/80 hover:text-primary">
                    Post a job
                  </Link>
                </li>
                <li>
                  <Link href="/browse?tab=jobs" className="text-foreground/80 hover:text-primary">
                    Open opportunities
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                For freelancers
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link href="/auth/signup?role=freelancer" className="text-foreground/80 hover:text-primary">
                    Become a freelancer
                  </Link>
                </li>
                <li>
                  <Link href="/browse?tab=jobs" className="text-foreground/80 hover:text-primary">
                    Find work
                  </Link>
                </li>
                <li>
                  <Link href="/auth/signup?role=freelancer" className="text-foreground/80 hover:text-primary">
                    List a service
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Company
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link href="/about" className="text-foreground/80 hover:text-primary">
                    About us
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="text-foreground/80 hover:text-primary">
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="text-foreground/80 hover:text-primary">
                    Terms
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border/70 pt-6 text-xs text-muted-foreground sm:flex-row">
            <p>© {new Date().getFullYear()} Do Kitu. Designed in Kenya.</p>
            <p className="flex items-center gap-1.5">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary" />
              Built to compete globally
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
