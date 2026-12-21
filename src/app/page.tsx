import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChartNoAxesColumnIncreasing, Check, Handshake, Heart, ShieldCheck, Zap } from "lucide-react";
import { LandingNavbar } from "@/features/landing/landing-navbar";
import { HeroIllustration } from "@/features/landing/hero-illustration";

const benefits = [
  { icon: ShieldCheck, label: "Secure & Reliable" },
  { icon: Zap, label: "Instant Access" },
  { icon: ChartNoAxesColumnIncreasing, label: "Grow Without Limits" },
  { icon: Heart, label: "Trusted by 10K+ Businesses" },
];

const plans = [
  { name: "GrolyX Free", price: "₹0", cadence: "/ forever", features: ["1 business", "1 owner account", "Private workspace"], cta: "Get Started" },
  { name: "GrolyX Growth", price: "₹999", cadence: "/ month", features: ["Up to 3 businesses", "1 owner account", "Private workspaces"], cta: "Choose Growth", badge: "Most Popular" },
  { name: "GrolyX Portfolio", price: "₹1,499", cadence: "/ month", features: ["Up to 5 businesses", "1 owner account", "Private workspaces"], cta: "Choose Portfolio", badge: "Best Value" },
];

export default function HomePage() {
  return (
    <div className="landing-page min-h-screen w-full overflow-x-clip bg-background text-foreground">
      <LandingNavbar />
      <main>
        <section id="hero" aria-labelledby="hero-title" className="landing-hero relative isolate overflow-hidden">
          <div aria-hidden="true" className="landing-hero-glow absolute inset-0 -z-10" />
          <div className="landing-hero-inner mx-auto grid max-w-[1560px] items-center gap-3 px-6 pb-7 pt-8 sm:px-10 lg:min-h-[560px] lg:grid-cols-[.91fr_1.09fr] lg:gap-0 lg:px-14 lg:pb-4 lg:pt-0">
            <div id="about" className="relative z-10 flex min-w-0 scroll-mt-28 flex-col items-start">
              <p className="inline-flex items-center gap-2 rounded-full border border-[#ebdfbc] bg-[#f5eaca]/90 px-4 py-2 text-sm font-semibold text-[#1d3925] shadow-sm">
                <span className="h-2.5 w-2.5 rounded-full bg-[#299747]" />Your businesses. Your control.
              </p>
              <h1 id="hero-title" className="landing-display mt-4 max-w-[12ch] text-balance text-[clamp(2.65rem,5.2vw,5rem)] font-semibold leading-[.96] tracking-[-.045em] text-[#082e1c]">
                You Own the<br />Portfolio.
                <span className="landing-gold-italic mt-1 block">Plant Heads.</span>
                <span className="landing-gold-italic block">Run the Day.</span>
              </h1>
              <p className="mt-4 max-w-[33rem] text-[17px] leading-[1.5] text-[#30372f] sm:text-xl">
                Add a business, assign its plant head, and see daily updates come together in one owner’s workspace. Each team gets a clear lead; you keep every business in view.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link href="/register" className="landing-button-primary group inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold text-white transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c59b28] focus-visible:ring-offset-2">
                  Create Your Workspace <ArrowRight size={18} className="text-[#edc748] transition-transform group-hover:translate-x-1" />
                </Link>
                <a href="#pricing" className="inline-flex min-h-[52px] items-center justify-center gap-3 rounded-full px-5 text-sm font-semibold text-[#183323] transition hover:bg-white/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c59b28]">
                  View Pricing <ArrowRight size={17} className="text-[#a77c21]" />
                </a>
              </div>
            </div>
            <div className="relative z-0 min-w-0 lg:-ml-5">
              <HeroIllustration />
            </div>
          </div>
          <div id="services" className="landing-benefits-wrap mx-auto max-w-[1560px] scroll-mt-24 px-6 pb-7 sm:px-10 lg:px-14 lg:pb-8">
            <ul className="landing-benefits grid grid-cols-2 gap-2 rounded-full border border-white/70 bg-[#fffaf0]/55 px-4 py-3 shadow-[0_10px_35px_rgba(70,70,40,.08)] backdrop-blur-md sm:grid-cols-4 sm:px-7 sm:py-3.5">
              {benefits.map(({ icon: Icon, label }, index) => (
                <li key={label} className={`flex min-h-8 items-center justify-center gap-2 text-center text-[11px] font-medium text-[#20362a] sm:gap-3 sm:text-sm lg:text-[15px] ${index > 0 ? "sm:border-l sm:border-[#a99e79]" : ""}`}>
                  <Icon size={24} strokeWidth={2.5} className="shrink-0 text-[#0b4328]" /><span>{label}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="security" aria-labelledby="security-title" className="landing-security scroll-mt-20 px-5 py-12 sm:px-8 sm:py-16 lg:py-20">
          <div className="landing-security-card mx-auto grid max-w-6xl gap-10 rounded-[30px] border border-white/80 px-6 py-8 shadow-[0_24px_70px_rgba(56,76,49,.10)] sm:px-10 sm:py-11 lg:grid-cols-[1.08fr_.92fr] lg:items-center lg:gap-14 lg:px-14 lg:py-14">
            <div>
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#d9c984] bg-[#f4efd9] text-[#a77e1b] shadow-sm">
                <ShieldCheck size={29} strokeWidth={1.9} />
              </div>
              <h2 id="security-title" className="max-w-[17ch] text-balance text-3xl font-semibold leading-[1.1] tracking-[-.035em] text-[#183b29] sm:text-4xl lg:text-[2.8rem]">
                The right people see the right business.
              </h2>
              <p className="mt-5 max-w-[38rem] text-base leading-7 text-[#5b665d] sm:text-lg sm:leading-8">
                Access is deliberate. Every protected request is checked, so owners keep the full picture and heads only see what they run.
              </p>
            </div>
            <ul className="space-y-4 sm:space-y-5">
              {[
                "Owner and head access checked on every request",
                "Invitations expire automatically after 48 hours",
                "Only the invited email can accept an invite",
              ].map((item) => (
                <li key={item} className="flex items-start gap-4 text-base leading-7 text-[#45564a] sm:text-lg">
                  <span className="mt-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#f0ebd7] text-[#ae8424]"><Check size={16} strokeWidth={3} /></span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="pricing" aria-labelledby="pricing-title" className="landing-pricing scroll-mt-20 relative overflow-hidden px-5 pb-16 pt-7 sm:px-8 sm:pb-20 sm:pt-8">
          <div aria-hidden="true" className="landing-pricing-wash absolute inset-0 -z-10" />
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto max-w-3xl text-center">
              <div className="flex items-center justify-center gap-4 text-sm font-bold uppercase tracking-[.08em] text-[#a47712] sm:text-base">
                <span aria-hidden="true" className="h-px w-12 bg-[#bc902a] sm:w-20" />Choose Your Plan<span aria-hidden="true" className="h-px w-12 bg-[#bc902a] sm:w-20" />
              </div>
              <h2 id="pricing-title" className="landing-display mt-2 text-balance text-[clamp(2rem,4.5vw,3.1rem)] leading-tight tracking-[-.035em] text-[#0a2f1e]">Simple Pricing. Big Possibilities.</h2>
            </div>
            <div className="mt-8 grid items-stretch gap-5 md:grid-cols-3 md:gap-4 lg:mt-10 lg:gap-6">
              {plans.map((plan) => (
                <article key={plan.name} className={`landing-plan relative flex flex-col rounded-[25px] border px-6 pb-5 pt-7 sm:px-7 sm:pb-6 sm:pt-7 ${plan.badge === "Most Popular" ? "landing-plan-featured" : ""}`}>
                  {plan.badge && <span className="landing-plan-badge absolute -top-[17px] left-1/2 -translate-x-1/2 rounded-full px-5 py-2 text-xs font-semibold text-white shadow-md">{plan.badge}</span>}
                  <h3 className="landing-display text-center text-xl font-semibold tracking-[-.025em] text-[#102f20] sm:text-2xl">{plan.name}</h3>
                  <p className="mt-2 flex items-baseline justify-center gap-2 text-[#102f20]">
                    <span className="text-[2.6rem] font-semibold tracking-[-.045em] sm:text-5xl">{plan.price}</span><span className="text-sm text-[#344239]">{plan.cadence}</span>
                  </p>
                  <ul className="mt-4 flex-1 space-y-2.5 text-sm text-[#25362c]">
                    {plan.features.map((feature) => <li key={feature} className="flex items-center gap-3"><Check size={20} strokeWidth={3} className="shrink-0 text-[#b48415]" />{feature}</li>)}
                  </ul>
                  <Link href={`/register?plan=${plan.name.replace("GrolyX ", "").toLowerCase()}`} className={`mt-5 inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c59b28] focus-visible:ring-offset-2 ${plan.badge === "Most Popular" ? "landing-button-primary text-white" : "border border-[#b68a28] bg-[#fffaf0]/60 text-[#183323] hover:bg-white"}`}>
                    {plan.cta}<ArrowRight size={17} className={plan.badge === "Most Popular" ? "text-[#edc748]" : ""} />
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
      <footer id="contact" className="landing-footer relative scroll-mt-20 overflow-hidden px-5 pb-5 pt-11 text-white sm:px-8 sm:pt-12">
        <div aria-hidden="true" className="landing-footer-wave absolute inset-x-0 top-0 h-8" />
        <div className="relative z-10 mx-auto max-w-[1560px]">
          <div className="grid gap-9 border-b border-white/15 pb-8 sm:grid-cols-2 lg:grid-cols-[1.35fr_.8fr_.95fr_1.1fr] lg:gap-12 lg:pb-10">
            <div>
              <Link href="/" aria-label="GrolyX home" className="inline-flex items-center rounded-xl bg-[#fbf8ef] px-2.5 py-1.5">
                <Image src="/grolyx-header-logo.png?v=5d7a229" alt="GrolyX" width={183} height={51} className="h-12 w-[145px] object-cover object-top" />
              </Link>
              <p className="mt-4 max-w-[19rem] text-sm leading-6 text-white/65 sm:text-base">Built for business owners and the teams they trust.</p>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white sm:text-base">Explore</h2>
              <nav aria-label="Explore" className="mt-4 flex flex-col items-start gap-3 text-sm text-white/65 sm:text-base">
                <Link href="#hero" className="transition hover:text-[#edcc66]">Portfolio overview</Link>
                <Link href="#security" className="transition hover:text-[#edcc66]">Security</Link>
                <Link href="#pricing" className="transition hover:text-[#edcc66]">Pricing</Link>
              </nav>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white sm:text-base">Account &amp; legal</h2>
              <nav aria-label="Account and legal" className="mt-4 flex flex-col items-start gap-3 text-sm text-white/65 sm:text-base">
                <Link href="/login" className="transition hover:text-[#edcc66]">Sign in</Link>
                <Link href="/register" className="transition hover:text-[#edcc66]">Create account</Link>
                <Link href="/privacy" className="transition hover:text-[#edcc66]">Privacy</Link>
                <Link href="/terms" className="transition hover:text-[#edcc66]">Terms</Link>
                <Link href="/cancellation-refunds" className="transition hover:text-[#edcc66]">Cancellation &amp; refunds</Link>
              </nav>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white sm:text-base">Contact us</h2>
              <p className="mt-4 max-w-[20rem] text-sm leading-6 text-white/65 sm:text-base">Questions about your workspace or getting started?</p>
              <a href="mailto:info.grolyx@gmail.com" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#edc323] transition hover:text-[#ffe27a] sm:text-base">
                info.grolyx@gmail.com <ArrowRight size={18} />
              </a>
            </div>
          </div>
          <p className="pt-4 text-center text-xs text-white/50 sm:text-left">© {new Date().getFullYear()} GrolyX. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
