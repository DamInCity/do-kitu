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
  TrendingUp,
  MessageSquare,
  ChevronRight,
} from "lucide-react";
import { createServerCaller } from "@/lib/trpc/server";

const categoryIcons: Record<string, string> = {
  "Writing & Translation": "✍️",
  "Design & Graphics": "🎨",
  "Web Development": "💻",
  "Mobile Development": "📱",
  "Digital Marketing": "📈",
  "Video & Animation": "🎬",
  "Music & Audio": "🎵",
  "Photography": "📷",
  "Data & Analytics": "📊",
  "Business & Finance": "💼",
  "AI & Machine Learning": "🤖",
  "Virtual Assistant": "🗂️",
};

const steps = [
  {
    num: "01",
    title: "Post or Browse",
    desc: "Post a job or browse services from verified Kenyan freelancers.",
    icon: Search,
  },
  {
    num: "02",
    title: "Connect & Agree",
    desc: "Review proposals, chat with freelancers, and agree on scope and price.",
    icon: MessageSquare,
  },
  {
    num: "03",
    title: "Pay with M-Pesa",
    desc: "Funds are held in escrow via M-Pesa until you approve the delivery.",
    icon: Smartphone,
  },
  {
    num: "04",
    title: "Get Results",
    desc: "Approve the delivery and the freelancer gets paid instantly.",
    icon: CheckCircle2,
  },
];

const stats = [
  { label: "Freelancers", value: "1,000+", icon: Users },
  { label: "Services Listed", value: "5,000+", icon: Briefcase },
  { label: "Average Rating", value: "4.8★", icon: Star },
  { label: "Fast Payouts", value: "Instant", icon: Zap },
];

const testimonials = [
  {
    name: "Amina W.",
    role: "Graphic Designer",
    location: "Nairobi",
    text: "Do Kitu changed how I find clients. The M-Pesa integration means I get paid the same day — no more chasing invoices!",
    rating: 5,
  },
  {
    name: "James K.",
    role: "Small Business Owner",
    location: "Mombasa",
    text: "I found an amazing web developer for my restaurant website. The escrow system gave me confidence to work with someone new.",
    rating: 5,
  },
  {
    name: "Faith M.",
    role: "Content Writer",
    location: "Kisumu",
    text: "Finally a platform built for Kenyans. No dollar conversions, no PayPal headaches. Just good work and quick M-Pesa payouts.",
    rating: 5,
  },
];

export default async function LandingPage() {
  let categories: { id: string; name: string; icon: string | null }[] = [];
  try {
    const caller = await createServerCaller();
    categories = await caller.category.list();
  } catch {
    // Fallback if DB is not available
  }

  return (
    <div className="flex flex-col">
      {/* ─── Navbar ─── */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-lg font-bold">
            <span className="text-primary">Do</span> Kitu
          </Link>
          <nav className="flex items-center gap-2">
            <Link
              href="/auth/login"
              className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
            >
              Log in
            </Link>
            <Link
              href="/auth/register"
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Get Started
            </Link>
          </nav>
        </div>
      </header>

      {/* ─── Hero ─── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-background to-background">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(22,163,74,0.12),transparent)]" />
        <div className="container relative py-20 md:py-28">
          <div className="mx-auto max-w-2xl text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border bg-background/80 px-3 py-1 text-sm backdrop-blur">
              <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse" />
              Built for Kenya&apos;s digital economy
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl lg:text-6xl">
              Get Work Done with{" "}
              <span className="bg-gradient-to-r from-primary to-emerald-400 bg-clip-text text-transparent">
                Kenya&apos;s Best
              </span>{" "}
              Freelancers
            </h1>
            <p className="mt-4 text-lg text-muted-foreground md:text-xl">
              Hire verified talent, pay securely with M-Pesa, and grow your
              business — all on one platform.
            </p>
            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <Link
                href="/auth/register"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 text-base font-semibold text-primary-foreground shadow-lg shadow-primary/25 hover:bg-primary/90 sm:w-auto"
              >
                Start Hiring <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/browse"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg border bg-background px-6 text-base font-semibold hover:bg-muted sm:w-auto"
              >
                <Search className="h-4 w-4" /> Browse Services
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Stats Bar ─── */}
      <section className="border-y bg-muted/30">
        <div className="container grid grid-cols-2 gap-4 py-8 md:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="flex flex-col items-center gap-1 text-center">
                <Icon className="h-5 w-5 text-primary" />
                <span className="text-2xl font-bold">{stat.value}</span>
                <span className="text-xs text-muted-foreground">{stat.label}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* ─── Categories ─── */}
      <section className="container py-16 md:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold md:text-3xl">
            Explore by Category
          </h2>
          <p className="mt-2 text-muted-foreground">
            Find the right service for your needs
          </p>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {(categories.length > 0
            ? categories
            : [
                { id: "1", name: "Web Development", icon: null },
                { id: "2", name: "Design & Graphics", icon: null },
                { id: "3", name: "Writing & Translation", icon: null },
                { id: "4", name: "Digital Marketing", icon: null },
                { id: "5", name: "Mobile Development", icon: null },
                { id: "6", name: "Video & Animation", icon: null },
                { id: "7", name: "Data & Analytics", icon: null },
                { id: "8", name: "Virtual Assistant", icon: null },
              ]
          ).map((cat) => (
            <Link
              key={cat.id}
              href={`/browse?category=${cat.id}`}
              className="group flex flex-col items-center gap-2 rounded-xl border bg-card p-5 text-center transition hover:border-primary/30 hover:shadow-md hover:shadow-primary/5"
            >
              <span className="text-3xl">
                {cat.icon || categoryIcons[cat.name] || "📋"}
              </span>
              <span className="text-sm font-medium group-hover:text-primary">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ─── How It Works ─── */}
      <section className="border-y bg-muted/30 py-16 md:py-20">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold md:text-3xl">
              How It Works
            </h2>
            <p className="mt-2 text-muted-foreground">
              From posting to payment — simple, secure, and fast
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.num} className="relative rounded-xl border bg-card p-6">
                  <span className="text-xs font-bold text-primary">{step.num}</span>
                  <div className="mt-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="mt-3 font-semibold">{step.title}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── Why Do Kitu ─── */}
      <section className="container py-16 md:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold md:text-3xl">
            Why Choose Do Kitu?
          </h2>
          <p className="mt-2 text-muted-foreground">
            Built from the ground up for the Kenyan market
          </p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          <div className="rounded-xl border bg-card p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10">
              <Smartphone className="h-5 w-5 text-primary" />
            </div>
            <h3 className="mt-4 font-semibold">M-Pesa Native</h3>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              Pay and get paid via M-Pesa STK Push. No bank accounts, no
              international transfers. Just your phone.
            </p>
          </div>
          <div className="rounded-xl border bg-card p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10">
              <Shield className="h-5 w-5 text-primary" />
            </div>
            <h3 className="mt-4 font-semibold">Escrow Protection</h3>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              Your money is held safely in escrow until you approve the
              delivery. Both sides are protected.
            </p>
          </div>
          <div className="rounded-xl border bg-card p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10">
              <TrendingUp className="h-5 w-5 text-primary" />
            </div>
            <h3 className="mt-4 font-semibold">Low Fees, High Value</h3>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              Only 5% platform fee on each side. Keep more of what you
              earn compared to international platforms.
            </p>
          </div>
        </div>
      </section>

      {/* ─── Testimonials ─── */}
      <section className="border-y bg-muted/30 py-16 md:py-20">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold md:text-3xl">
              Loved by Freelancers &amp; Clients
            </h2>
            <p className="mt-2 text-muted-foreground">
              Hear from people who are already using Do Kitu
            </p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <div key={t.name} className="rounded-xl border bg-card p-6">
                <div className="flex gap-0.5">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-4 w-4 fill-yellow-500 text-yellow-500"
                    />
                  ))}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  &ldquo;{t.text}&rdquo;
                </p>
                <div className="mt-4 flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                    {t.name[0]}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{t.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {t.role} · {t.location}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="container py-16 md:py-20">
        <div className="mx-auto max-w-2xl rounded-2xl bg-gradient-to-br from-primary to-emerald-600 p-8 text-center text-primary-foreground shadow-xl shadow-primary/20 md:p-12">
          <h2 className="text-2xl font-bold md:text-3xl">
            Ready to Do Kitu?
          </h2>
          <p className="mt-3 text-primary-foreground/80">
            Join thousands of Kenyans already hiring and earning on the platform.
          </p>
          <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/auth/register"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-primary hover:bg-white/90 sm:w-auto"
            >
              Create Free Account <ChevronRight className="h-4 w-4" />
            </Link>
            <Link
              href="/browse"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-white/30 px-6 text-sm font-semibold text-white hover:bg-white/10 sm:w-auto"
            >
              Explore Services
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer className="border-t bg-muted/30">
        <div className="container py-10 md:py-12">
          <div className="grid gap-8 md:grid-cols-4">
            <div>
              <Link href="/" className="text-lg font-bold">
                <span className="text-primary">Do</span> Kitu
              </Link>
              <p className="mt-2 text-sm text-muted-foreground">
                Kenya&apos;s freelance marketplace. Hire talent, offer services,
                get paid with M-Pesa.
              </p>
            </div>
            <div>
              <h4 className="text-sm font-semibold">For Clients</h4>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="/browse" className="hover:text-foreground">
                    Browse Services
                  </Link>
                </li>
                <li>
                  <Link href="/auth/register" className="hover:text-foreground">
                    Post a Job
                  </Link>
                </li>
                <li>
                  <Link href="/browse?tab=jobs" className="hover:text-foreground">
                    How Escrow Works
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold">For Freelancers</h4>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="/auth/register" className="hover:text-foreground">
                    Become a Freelancer
                  </Link>
                </li>
                <li>
                  <Link href="/browse?tab=jobs" className="hover:text-foreground">
                    Find Jobs
                  </Link>
                </li>
                <li>
                  <Link href="/auth/register" className="hover:text-foreground">
                    Create a Service
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold">Company</h4>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="/about" className="hover:text-foreground">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-foreground">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-foreground">
                    Terms of Service
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-8 border-t pt-6 text-center text-xs text-muted-foreground">
            © {new Date().getFullYear()} Do Kitu. Made with ❤️ in Kenya.
          </div>
        </div>
      </footer>
    </div>
  );
}
