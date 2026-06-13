import { useState, useRef, useEffect } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  AnimatePresence,
  useReducedMotion,
} from 'framer-motion';

const ease = [0.22, 1, 0.36, 1];

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.07, ease },
  }),
};

const stagger = { visible: { transition: { staggerChildren: 0.07 } } };

/* ─── Data ─── */

const NAV = [
  { label: 'Product', href: '#product' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Stories', href: '#stories' },
  { label: 'FAQ', href: '#faq' },
];

const FOOTER_LINKS = [
  { label: 'Privacy', href: '#' },
  { label: 'Terms', href: '#' },
  { label: 'Support', href: 'mailto:hello@localfriend.mu' },
];

const APP_STORES = [
  { platform: 'apple', label: 'Download on the', name: 'App Store', href: '#' },
  { platform: 'google', label: 'Get it on', name: 'Google Play', href: '#' },
];

const OFFICE = {
  lines: ['Local Friend Ltd.', 'Rue Sir William Newton', 'Port Louis 11302', 'Mauritius'],
  email: 'hello@localfriend.mu',
  phone: '+230 5123 4567',
  mapSrc: 'https://www.openstreetmap.org/export/embed.html?bbox=57.25%2C-20.55%2C57.85%2C-19.95&layer=mapnik&marker=-20.1619%2C57.5012',
};

const PRIMARY_CTA = 'Start my trip';
const CTA_MICRO = 'First question free · No subscription · Cancel anytime';

const HERO_STATS = [
  { value: '2,400+', label: 'travelers helped' },
  { value: '<3s', label: 'avg AI response' },
  { value: '4.9★', label: 'trip rating' },
];

const TRAVELER_ORIGINS = [
  { flag: '🇫🇷', name: 'France' },
  { flag: '🇩🇪', name: 'Germany' },
  { flag: '🇮🇳', name: 'India' },
  { flag: '🇬🇧', name: 'UK' },
  { flag: '🇺🇸', name: 'USA' },
  { flag: '🇦🇺', name: 'Australia' },
];

const PHOTOS = {
  airport: {
    src: '/images/hero-airport.png',
    alt: 'Friendly local guide welcoming travelers at the airport',
    label: 'Meet your guide',
  },
  street: {
    src: '/images/hero-street.png',
    alt: 'Local helping a traveler with directions on the street',
    label: 'On-the-ground help',
  },
  support: {
    src: '/images/hero-support.png',
    alt: 'Human support agent ready to help on the phone',
    label: 'Human backup',
  },
  restaurant: {
    src: '/images/hero-restaurant.png',
    alt: 'Travelers enjoying an authentic local restaurant',
    label: 'Hidden gems',
  },
};

const PAIN_POINTS = [
  { n: '01', title: 'The restaurant everyone recommends', sub: 'is usually just fine.' },
  { n: '02', title: 'Taxi prices feel invented', sub: 'because they might be.' },
  { n: '03', title: 'You land without a SIM', sub: 'and every shop has a different story.' },
  { n: '04', title: 'Guidebooks send you', sub: 'where every other tourist goes.' },
];

const SHOWCASES = [
  {
    id: 'ask',
    label: 'Instant answers',
    title: 'Ask anything. Get the real answer.',
    desc: 'Local knowledge in your language, not blog lists, not sponsored picks.',
    visual: 'chat',
    span: 'lg:col-span-7',
  },
  {
    id: 'human',
    label: 'Human backup',
    title: 'A Mauritian picks up in under 30 seconds.',
    desc: 'Call, negotiate, book. A real person when it actually matters.',
    visual: 'call',
    photo: 'support',
    span: 'lg:col-span-5',
  },
  {
    id: 'honest',
    label: 'Zero sponsors',
    title: "We tell you what we'd tell a friend.",
    desc: 'No commissions. If a spot is overrated, we say so.',
    visual: 'map',
    span: 'lg:col-span-5',
  },
  {
    id: 'offline',
    label: 'Works offline',
    title: 'Cached guides when signal dies.',
    desc: 'Exchange rates, emergency numbers, beach directions, on your phone.',
    visual: 'offline',
    span: 'lg:col-span-7',
  },
];

const STEPS = [
  { step: '01', title: 'Download before you land', desc: 'Two-minute setup at the airport or on the plane.' },
  { step: '02', title: 'Ask the AI anything', desc: 'Food, taxis, beaches, money, answered in seconds.' },
  { step: '03', title: 'Call a human when it matters', desc: 'Bookings, negotiations, emergencies. Locals on the line.' },
];

const TESTIMONIALS = [
  {
    quote: 'Found a restaurant in Port Louis where I was the only tourist. Changed how I see the island.',
    name: 'Marie L.',
    meta: 'Paris · 12-day stay',
    lang: 'FR',
    rating: 5,
  },
  {
    quote: 'Airport taxi quoted double. Human agent resolved it in 90 seconds. That alone paid for the app.',
    name: 'Thomas K.',
    meta: 'Munich · business trip',
    lang: 'DE',
    rating: 5,
  },
  {
    quote: 'Asked for calm water for my kids. Got a beach locals keep quiet. No crowds.',
    name: 'Ananya P.',
    meta: 'Mumbai · family holiday',
    lang: 'IN',
    rating: 5,
  },
];

const FAQ = [
  {
    q: 'Is this just ChatGPT with a Mauritius skin?',
    a: 'No. Our knowledge is built from local sources, updated by Mauritians, and backed by humans on the island, not generic web scraping.',
  },
  {
    q: 'Do you earn commission on recommendations?',
    a: 'Never. We have no sponsors, no affiliate links, and no reason to send you anywhere except where we\'d actually go.',
  },
  {
    q: 'What if the AI gets it wrong?',
    a: 'Tap "Talk to a human." A local picks up in under 30 seconds and fixes it: booking, calling, negotiating.',
  },
  {
    q: 'Does it work without internet?',
    a: 'Core guides, including exchange rates, emergency numbers, and key phrases, are cached offline before you need them.',
  },
];

/* ─── CRO utilities (30 best-practice patterns) ─── */

function ScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
      const max = scrollHeight - clientHeight;
      setProgress(max > 0 ? scrollTop / max : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div
      className="scroll-progress"
      style={{ transform: `scaleX(${progress})` }}
      role="progressbar"
      aria-valuenow={Math.round(progress * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="Page scroll progress"
    />
  );
}

function TrustSignals({ compact = false, chips = false, centered = false }) {
  if (chips) {
    return (
      <div className={`flex flex-wrap gap-3 ${centered ? 'justify-center' : ''}`}>
        <span className="marquee-chip !px-4 !py-2.5 !text-sm sm:!text-base">
          <span className="trust-stars font-extrabold" aria-label="4.9 out of 5 stars">★★★★★</span>
          <span className="font-bold text-ink">4.9/5</span>
        </span>
        <span className="marquee-chip !px-4 !py-2.5 !text-sm sm:!text-base">2,400+ travelers</span>
        <span className="marquee-chip !px-4 !py-2.5 !text-sm sm:!text-base">0 sponsored picks</span>
      </div>
    );
  }

  return (
    <div className={`flex flex-wrap items-center gap-x-4 gap-y-2 ${compact ? 'text-xs' : 'text-sm'} ${centered ? 'justify-center' : ''}`}>
      <span className="trust-stars font-extrabold" aria-label="4.9 out of 5 stars">★★★★★</span>
      <span className="font-bold text-ink">4.9/5</span>
      <span className="text-slate-soft">·</span>
      <span className="text-slate">2,400+ travelers</span>
      <span className="text-slate-soft">·</span>
      <span className="text-slate">0 sponsored picks</span>
    </div>
  );
}

function CTABlock({ href = '#contact', primary = PRIMARY_CTA, secondary, micro = CTA_MICRO, showTrust = true, align = 'start' }) {
  const alignClass = align === 'center' ? 'items-center text-center' : 'items-start text-left';

  return (
    <div className={`cta-zone ${alignClass}`}>
      <div className={`flex flex-wrap gap-4 ${align === 'center' ? 'justify-center' : ''}`}>
        <a href={href} className="btn-primary">{primary}</a>
        {secondary && <a href={secondary.href} className="btn-secondary">{secondary.label}</a>}
      </div>
      {micro && <p className={`cta-microcopy max-w-sm ${align === 'center' ? 'mx-auto' : ''}`}>{micro}</p>}
      {showTrust && <TrustSignals compact />}
    </div>
  );
}

function MidPageCTA({ headline, sub }) {
  return (
    <section className="band-snow py-16 md:py-24">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={fadeUp}
        className="container-main"
      >
        <div className="cta-panel relative mx-auto max-w-2xl overflow-hidden text-center">
          <div
            className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-brand via-accent to-brand"
            aria-hidden="true"
          />
          <p className="eyebrow">Start free</p>
          <h2 className="heading-xl mt-4">{headline}</h2>
          {sub && <p className="body-lg mx-auto mt-4 max-w-md">{sub}</p>}

          <div className="mt-8 flex flex-col items-center gap-4">
            <a href="#contact" className="btn-primary">
              {PRIMARY_CTA}
            </a>
            <p className="cta-microcopy max-w-sm">{CTA_MICRO}</p>
            <div className="flex justify-center">
              <TrustSignals compact />
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

function LogoMarquee() {
  const items = [...TRAVELER_ORIGINS, ...TRAVELER_ORIGINS];

  return (
    <div className="logo-marquee overflow-hidden py-4">
      <div className="flex w-max animate-[marquee_28s_linear_infinite] gap-3">
        {items.map((origin, i) => (
          <span key={`${origin.name}-${i}`} className="marquee-chip">
            <span className="text-base leading-none" aria-hidden="true">{origin.flag}</span>
            {origin.name}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ─── Logo ─── */

function Logo({ size = 'nav' }) {
  const sizes = {
    nav: 'logo-nav',
    hero: 'logo-hero',
    footer: 'logo-footer',
  };

  return (
    <img
      src="/images/logo.png"
      alt="local Friend"
      className={`logo-img ${sizes[size]}`}
      width={280}
      height={120}
    />
  );
}

/* ─── Navbar ─── */

function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="glass-nav fixed inset-x-0 top-0 z-50 border-b border-sage-soft/50">
      <div className="container-main flex h-[104px] items-center justify-between sm:h-[124px]">
        <a href="#" className="flex shrink-0 items-center py-2">
          <Logo size="nav" />
        </a>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
          {NAV.map((l) => (
            <a key={l.href} href={l.href} className="text-[14px] font-bold text-slate transition-colors hover:text-brand-deep">
              {l.label}
            </a>
          ))}
        </nav>

        <a href="#contact" className="btn-primary hidden !min-h-10 !px-5 !py-2 !text-[13px] md:inline-flex">
          {PRIMARY_CTA}
        </a>

        <button type="button" className="flex flex-col gap-1.5 p-2 md:hidden" aria-label="Menu" onClick={() => setOpen(!open)}>
          <span className="h-0.5 w-5 bg-ink" />
          <span className="h-0.5 w-5 bg-ink" />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-paper md:hidden"
          >
            <div className="container-main flex flex-col gap-4 py-5">
              {NAV.map((l) => (
                <a key={l.href} href={l.href} className="text-base font-medium text-ink" onClick={() => setOpen(false)}>
                  {l.label}
                </a>
              ))}
              <a href="#contact" className="btn-primary text-center" onClick={() => setOpen(false)}>{PRIMARY_CTA}</a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

/* ─── Mobile CTA bar (2026: thumb-zone conversion) ─── */

function MobileCTA() {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 bg-fog-soft/95 px-4 pt-3 backdrop-blur-lg md:hidden"
      style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
      role="complementary"
      aria-label="Quick action"
    >
      <a href="#contact" className="btn-primary w-full">{PRIMARY_CTA}</a>
      <p className="mt-2 text-center text-xs text-slate">{CTA_MICRO}</p>
    </div>
  );
}

/* ─── Photo frame (shared visual language) ─── */

function PhotoFrame({
  photo,
  aspect = 'portrait',
  caption = 'light',
  overlay = false,
  className = '',
  index = 0,
  priority = false,
}) {
  const { src, alt, label } = PHOTOS[photo];
  const aspects = {
    portrait: 'aspect-[4/5]',
    square: 'aspect-square',
    landscape: 'aspect-[5/4]',
    wide: 'aspect-[16/9]',
    tall: 'aspect-[3/4]',
  };

  return (
    <motion.figure
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-60px' }}
      variants={fadeUp}
      custom={index}
      className={`photo-frame ${aspects[aspect]} ${className}`}
    >
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
      />
      <span className="photo-accent" aria-hidden="true" />
      {overlay && <div className="absolute inset-0 bg-gradient-to-t from-ink/45 via-ink/5 to-transparent" />}
      {label && (
        <figcaption className={`photo-caption photo-caption--${caption} absolute bottom-4 left-4`}>
          {label}
        </figcaption>
      )}
    </motion.figure>
  );
}

/* ─── Hero ─── */

function Hero() {
  const reducedMotion = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const contentY = useTransform(scrollYProgress, [0, 1], [0, reducedMotion ? 0 : 40]);

  return (
    <section ref={ref} className="mesh-hero relative overflow-hidden pt-[104px] sm:pt-[124px]">
      <motion.div style={{ y: contentY }} className="container-main grid items-center gap-12 py-14 sm:py-16 lg:grid-cols-[1fr_1.05fr] lg:gap-14 lg:py-20">
        <div className="max-w-lg">
          <span className="marquee-chip !px-3 !py-1.5 text-xs">🇲🇺 Your local insider · Mauritius</span>

          <h1 className="mt-4 text-balance text-[clamp(2rem,5.5vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.02em] text-ink">
            You're not alone here.
            <span className="block text-brand">We've got your trip covered.</span>
          </h1>

          <p className="mt-4 text-base leading-relaxed text-slate sm:text-lg">
            Taxis, food, beaches, SIM cards. Honest local picks. AI in seconds, a Mauritian on the line in 30.
          </p>

          <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
            {HERO_STATS.map((stat) => (
              <div key={stat.label} className="hero-stat">
                <p className="text-base font-extrabold text-brand-deep sm:text-lg">{stat.value}</p>
                <p className="mt-1 text-[10px] leading-tight text-slate sm:text-xs">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a href="#contact" className="btn-primary sm:w-auto">{PRIMARY_CTA}</a>
            <a href="#how-it-works" className="btn-secondary sm:w-auto">See how it works</a>
          </div>
          <p className="cta-microcopy mt-4">{CTA_MICRO}</p>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:mx-0 lg:max-w-none">
          <PhotoFrame photo="airport" aspect="square" overlay priority className="max-h-[560px] lg:max-h-none" />
          <div className="mt-5 flex flex-wrap justify-center gap-2 lg:absolute lg:-bottom-4 lg:left-0 lg:right-0 lg:mt-0">
            <span className="rounded-full bg-fog-soft px-3.5 py-1.5 text-xs font-bold text-ink">&lt;3s AI response</span>
            <span className="rounded-full bg-fog-soft px-3.5 py-1.5 text-xs font-bold text-ink">Human in 30s</span>
          </div>
        </div>
      </motion.div>

      <a href="#product" className="scroll-hint absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-slate-soft lg:flex" aria-hidden="true">
        <span className="text-[10px] font-medium uppercase tracking-widest">Scroll</span>
        <span className="text-lg">↓</span>
      </a>
    </section>
  );
}

/* ─── Problem ─── */

function ProblemSection() {
  return (
    <section className="section-pad band-white">
      <div className="container-main grid items-start gap-12 lg:grid-cols-2 lg:gap-20">
        <PhotoFrame photo="street" aspect="tall" caption="dark" className="lg:sticky lg:top-28" index={0} />

        <div>
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={fadeUp}
          >
            <p className="eyebrow">The problem</p>
            <h2 className="heading-xl mt-4">
              Paradise is easy to find.<br />The real Mauritius isn't.
            </h2>
            <p className="body-lg mt-5">
              Overpriced taxis. Empty recommendations. Language barriers. Local Friend is built for the moment you land and reality hits.
            </p>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="mt-12">
            {PAIN_POINTS.map((p, i) => (
              <motion.div key={p.n} variants={fadeUp} custom={i} className="py-8 lg:py-10">
                <span className="text-xs font-medium tabular-nums text-slate-soft">{p.n}</span>
                <h3 className="mt-2 text-xl font-extrabold tracking-tight text-ink">{p.title}</h3>
                <p className="mt-1 text-base text-slate">{p.sub}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ─── Product bento ─── */

function ShowcaseVisual({ type, photo }) {
  if (photo) {
    return (
      <PhotoFrame
        photo={photo}
        aspect="landscape"
        caption="light"
        className="mt-1 !shadow-none"
        overlay
      />
    );
  }

  const shell = 'min-h-[180px] rounded-xl bg-paper/95 p-5';

  if (type === 'chat') {
    return (
      <div className="overflow-hidden rounded-2xl bg-paper">
        <div className="flex items-center justify-between bg-fog-soft/80 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">LF</span>
            <div>
              <p className="text-sm font-bold text-ink">Local Friend</p>
              <p className="text-[11px] text-slate">Chat · English</p>
            </div>
          </div>
          <span className="rounded-full bg-accent px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-ink">
            &lt;3 sec
          </span>
        </div>

        <div className="space-y-5 bg-snow px-4 py-5 sm:px-5">
          <div className="flex flex-col items-end gap-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-soft">You · 2:14 PM</span>
            <div className="max-w-[88%] rounded-2xl rounded-br-md bg-fog-soft px-4 py-3 text-sm font-medium leading-snug text-ink">
              Where do locals eat in Port Louis?
            </div>
          </div>

          <div className="flex items-start gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-[10px] font-bold text-white">LF</span>
            <div className="min-w-0 flex-1 space-y-1.5">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-soft">Local Friend · 2:14 PM</span>
              <div className="rounded-2xl rounded-bl-md bg-paper px-4 py-3 text-sm leading-relaxed text-ink">
                <span className="font-bold text-brand-deep">Marché Central</span>: dholl puri at the north stall. Go before 11am, skip the tourist spots on the waterfront.
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-fog-soft/60 px-4 py-3 sm:px-5">
          <div className="flex-1 rounded-full border border-sage-soft bg-paper px-4 py-2.5 text-sm text-slate-soft">
            Ask about food, taxis, beaches…
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white" aria-hidden="true">
            ↑
          </span>
        </div>
      </div>
    );
  }
  if (type === 'call') {
    return (
      <div className={`${shell} flex items-center justify-center`}>
        <div className="text-center">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-fog-soft text-xl">📞</div>
          <p className="text-sm font-medium text-ink">Human connected</p>
          <p className="text-xs text-slate">28s avg pickup</p>
        </div>
      </div>
    );
  }
  if (type === 'map') {
    return (
      <div className="overflow-hidden rounded-2xl bg-paper">
        <div className="flex items-center justify-between bg-fog-soft/80 px-4 py-3 sm:px-5">
          <div>
            <p className="text-sm font-bold text-ink">Place picks</p>
            <p className="text-[11px] text-slate">Zero sponsors · zero commissions</p>
          </div>
          <span className="rounded-full bg-accent px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-ink">
            Honest
          </span>
        </div>

        <div className="space-y-3 bg-snow px-4 py-5 sm:px-5">
          <div className="rounded-2xl bg-paper/50 px-4 py-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium text-slate line-through decoration-slate-soft">
                Waterfront Grill · #1 on TripAdvisor
              </p>
              <span className="shrink-0 rounded-full bg-fog-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-soft">
                Sponsored
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-soft">Paid listing · we won't recommend this</p>
          </div>

          <div className="rounded-2xl bg-paper px-4 py-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ink">
                Our pick
              </span>
              <p className="text-sm font-bold text-ink">Chez Rosy</p>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate">
              Family-run canteen in Curepipe. What we'd actually tell a friend, not what pays us.
            </p>
            <p className="mt-2 text-xs font-semibold text-brand-deep">
              Skip the waterfront spot. Overrated for tourists.
            </p>
          </div>
        </div>
      </div>
    );
  }
  if (type === 'offline') {
    const guides = [
      {
        title: 'Emergency numbers',
        detail: '999 · 112 · ambulance & police',
        icon: '🆘',
      },
      {
        title: 'Exchange rates',
        detail: 'MUR ↔ EUR · saved before you landed',
        icon: '💱',
      },
      {
        title: 'Beach directions',
        detail: 'Le Morne trail · public access points',
        icon: '🏖️',
      },
    ];

    return (
      <div className="overflow-hidden rounded-2xl bg-paper">
        <div className="flex items-center justify-between bg-fog-soft/80 px-4 py-3 sm:px-5">
          <div>
            <p className="text-sm font-bold text-ink">Saved guides</p>
            <p className="text-[11px] text-slate">On your phone · no signal needed</p>
          </div>
          <span className="rounded-full bg-sage-soft px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-ink">
            Offline
          </span>
        </div>

        <div className="flex items-center gap-2 bg-fog-soft/50 px-4 py-2 sm:px-5">
          <span className="text-xs" aria-hidden="true">📵</span>
          <p className="text-xs font-medium text-slate">No signal · cached guides still available</p>
        </div>

        <div className="space-y-2.5 bg-snow px-4 py-4 sm:px-5">
          {guides.map((guide) => (
            <div key={guide.title} className="flex items-start gap-3 rounded-2xl bg-paper px-4 py-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-fog-soft text-base" aria-hidden="true">
                {guide.icon}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold text-ink">{guide.title}</p>
                  <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ink">
                    Cached
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate">{guide.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={`${shell} flex flex-wrap gap-3`}>
      {['Emergency numbers', 'Exchange rates'].map((label) => (
        <div key={label} className="rounded-lg bg-fog-soft px-3 py-2">
          <p className="text-[10px] uppercase tracking-wider text-slate-soft">Offline</p>
          <p className="text-xs font-medium text-ink">{label}</p>
        </div>
      ))}
    </div>
  );
}

function ProductSection() {
  return (
    <section id="product" className="section-pad mesh-cta relative overflow-hidden">
      <div className="cta-blob cta-blob--wasabi product-blob-wasabi" aria-hidden="true" />
      <div className="cta-blob cta-blob--orange product-blob-orange" aria-hidden="true" />
      <div className="container-main relative">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="mb-16 max-w-2xl">
          <p className="eyebrow">Product</p>
          <h2 className="heading-xl mt-4">
            Built for the ground.<br />Not the guidebook.
          </h2>
        </motion.div>

        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-40px' }} variants={stagger} className="grid gap-4 lg:grid-cols-12">
          {SHOWCASES.map((s, i) => (
            <motion.article
              key={s.id}
              variants={fadeUp}
              custom={i}
              className={`card-lift surface-card bubble-card p-6 sm:p-8 ${s.span}`}
            >
              <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-brand-deep">{s.label}</p>
              <h3 className="mt-3 text-xl font-extrabold leading-snug tracking-tight text-ink sm:text-2xl">{s.title}</h3>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-slate sm:text-[15px]">{s.desc}</p>
              <div className="mt-6"><ShowcaseVisual type={s.visual} photo={s.photo} /></div>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* ─── How it works ─── */

function HowItWorks() {
  return (
    <section id="how-it-works" className="section-pad band-white">
      <div className="container-main">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="mx-auto mb-16 max-w-2xl text-center">
          <p className="eyebrow">How it works</p>
          <h2 className="heading-xl mt-4">Three steps. Zero guesswork.</h2>
          <p className="body-lg mt-5">
            From the moment you land to the last dinner reservation. One app, real locals behind every answer.
          </p>
        </motion.div>

        <div className="grid gap-5 lg:grid-cols-3">
          {STEPS.map((s, i) => (
            <motion.div key={s.step} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i} className="card-lift bubble-card bg-paper p-8">
              <span className="text-4xl font-extrabold tracking-tight text-accent">{s.step}</span>
              <h3 className="mt-5 text-lg font-extrabold text-ink">{s.title}</h3>
              <p className="mt-2 text-base leading-relaxed text-slate">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Trust ─── */

function TrustBand() {
  return (
    <section className="band-snow py-16 md:py-24" aria-label="Trust signals">
      <div className="container-main">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          className="mx-auto mb-12 max-w-2xl text-center"
        >
          <p className="eyebrow">Trusted worldwide</p>
          <h2 className="heading-xl mt-4">Loved by travelers landing in Mauritius.</h2>
          <p className="body-lg mx-auto mt-4 max-w-lg">Trusted by travelers from 40+ countries</p>
          <div className="mt-8">
            <TrustSignals chips centered />
          </div>
        </motion.div>

        <LogoMarquee />

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={stagger}
          className="mx-auto mt-12 grid max-w-4xl gap-4 sm:grid-cols-3"
        >
          {[
            { n: '0', label: 'Sponsored recommendations' },
            { n: '24/7', label: 'Human + AI availability' },
            { n: '12+', label: 'Languages supported' },
          ].map((s, i) => (
            <motion.div key={s.label} variants={fadeUp} custom={i} className="cta-stat text-center">
              <p className="text-[clamp(2rem,4vw,2.75rem)] font-extrabold tracking-tight text-brand-deep">{s.n}</p>
              <p className="mt-2 text-sm leading-relaxed text-slate">{s.label}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* ─── Testimonials ─── */

function Testimonials() {
  return (
    <section id="stories" className="section-pad band-white">
      <div className="container-main">
        <div className="mb-14 grid items-end gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            <p className="eyebrow">Stories</p>
            <h2 className="heading-xl mt-4">Real trips. Real relief.</h2>
            <p className="body-lg mt-5 max-w-md">
              Travelers who stopped guessing and started eating where locals actually eat.
            </p>
          </motion.div>
          <PhotoFrame photo="restaurant" aspect="wide" caption="light" overlay index={3} />
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <motion.blockquote
              key={t.name}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={i}
              className="card-lift surface-card bubble-card flex flex-col justify-between p-7 lg:p-8"
            >
              <div>
                <span className="trust-stars text-sm" aria-label={`${t.rating} out of 5 stars`}>
                  {'★'.repeat(t.rating)}{'☆'.repeat(5 - t.rating)}
                </span>
                <p className="mt-3 text-base leading-[1.7] text-ink sm:text-[17px]">"{t.quote}"</p>
              </div>
              <footer className="mt-8 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-fog-soft text-xs font-bold text-ink">{t.lang}</span>
                <div>
                  <cite className="not-italic text-sm font-extrabold text-ink">{t.name}</cite>
                  <p className="text-sm text-slate">{t.meta}</p>
                </div>
              </footer>
            </motion.blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── FAQ (2026: objection handling before CTA) ─── */

function FAQSection() {
  const [open, setOpen] = useState(0);

  return (
    <section id="faq" className="section-pad band-snow">
      <div className="container-main grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
          <p className="eyebrow">FAQ</p>
          <h2 className="heading-xl mt-4">Questions travelers ask before they download.</h2>
        </motion.div>

        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="space-y-3">
          {FAQ.map((item, i) => (
            <motion.div key={item.q} variants={fadeUp} custom={i} className="overflow-hidden rounded-2xl bg-paper">
              <button
                type="button"
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                onClick={() => setOpen(open === i ? -1 : i)}
                aria-expanded={open === i}
              >
                <span className="text-base font-bold text-ink sm:text-[17px]">{item.q}</span>
                <span className="shrink-0 text-xl text-slate">{open === i ? '−' : '+'}</span>
              </button>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <p className="px-5 pb-5 pt-1 text-base leading-relaxed text-slate sm:px-6 sm:pb-6">{item.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* ─── Final CTA ─── */

function FinalCTA() {
  return (
    <section className="section-pad mesh-cta relative overflow-hidden">
      <div className="cta-blob cta-blob--wasabi" aria-hidden="true" />
      <div className="cta-blob cta-blob--orange" aria-hidden="true" />
      <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="container-main relative">
        <div className="cta-panel relative mx-auto max-w-2xl overflow-hidden text-center">
          <div
            className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-brand via-accent to-brand"
            aria-hidden="true"
          />

          <p className="eyebrow">Ready when you land</p>
          <h2 className="heading-xl mt-4">
            Don't arrive alone.<br />Arrive with a Local Friend.
          </h2>
          <p className="body-lg mx-auto mt-4 max-w-md">
            Download before you land. First question free.
          </p>

          <div className="mt-8 flex flex-col items-center gap-4">
            <a href="#contact" className="btn-primary">
              {PRIMARY_CTA}
            </a>
            <p className="cta-microcopy max-w-sm">{CTA_MICRO}</p>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-2 sm:gap-3">
            {HERO_STATS.map((stat) => (
              <div key={stat.label} className="cta-stat">
                <p className="text-base font-extrabold text-brand-deep sm:text-lg">{stat.value}</p>
                <p className="mt-1 text-[10px] leading-tight text-slate sm:text-xs">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <span className="marquee-chip !px-3 !py-1.5 text-xs">★★★★★ 4.9/5</span>
            <span className="marquee-chip !px-3 !py-1.5 text-xs">0 sponsored picks</span>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

/* ─── Footer ─── */

function StoreBadge({ platform, label, name, href }) {
  return (
    <a href={href} className="store-badge" aria-label={`${name}, coming soon`}>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-fog-soft" aria-hidden="true">
        {platform === 'apple' ? (
          <svg className="h-5 w-5 text-ink" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
          </svg>
        ) : (
          <svg className="h-5 w-5 text-brand" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3.609 1.814L13.792 12 3.61 22.186a1.008 1.008 0 0 1-.601-.918V2.732a1.008 1.008 0 0 1 .601-.918zm10.89 10.893l2.302 2.302-10.937 6.333 8.635-8.635zm3.199-3.198l2.807 1.626a1.008 1.008 0 0 1 0 1.748l-2.808 1.626L13.5 12l4.198-4.491zM5.864 2.658L16.802 8.99l-2.303 2.303L5.864 2.658z" />
          </svg>
        )}
      </span>
      <span>
        <span className="store-badge-label">{label}</span>
        <span className="store-badge-name">{name}</span>
      </span>
    </a>
  );
}

function MauritiusMap() {
  return (
    <div className="footer-map">
      <iframe
        title="Map of Mauritius, Local Friend office in Port Louis"
        src={OFFICE.mapSrc}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}

function Footer() {
  return (
    <footer id="contact" className="mesh-footer border-t border-sage-soft/60">
      <div
        className="h-1.5 bg-gradient-to-r from-brand via-accent to-sage"
        aria-hidden="true"
      />

      <div className="container-main py-14 md:py-16">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <a href="#" className="inline-flex rounded-2xl bg-paper/80 px-4 py-3">
              <Logo size="footer" />
            </a>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate">
              Your local insider for Mauritius. AI answers in seconds, a real Mauritian on the line when it matters.
            </p>

            <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-deep">Download the app</p>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              {APP_STORES.map((store) => (
                <StoreBadge key={store.platform} {...store} />
              ))}
            </div>
          </div>

          <div className="grid gap-10 sm:grid-cols-2 lg:col-span-5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-deep">Explore</p>
              <nav className="mt-4 flex flex-col gap-2.5" aria-label="Footer">
                {NAV.map((l) => (
                  <a key={l.href} href={l.href} className="text-sm text-slate transition-colors hover:text-brand-deep">
                    {l.label}
                  </a>
                ))}
              </nav>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-deep">Visit us</p>
              <address className="mt-4 space-y-1 text-sm not-italic leading-relaxed text-slate">
                {OFFICE.lines.map((line) => (
                  <span key={line} className="block">{line}</span>
                ))}
              </address>
              <div className="mt-4 flex flex-col gap-2">
                <a href={`mailto:${OFFICE.email}`} className="text-sm text-slate transition-colors hover:text-brand-deep">
                  {OFFICE.email}
                </a>
                <a href={`tel:${OFFICE.phone.replace(/\s/g, '')}`} className="text-sm text-slate transition-colors hover:text-brand-deep">
                  {OFFICE.phone}
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-deep">Mauritius</p>
            <p className="mt-4 text-sm text-slate">Indian Ocean · UTC+4</p>
            <div className="mt-4">
              <MauritiusMap />
            </div>
            <a
              href="https://www.openstreetmap.org/?mlat=-20.1619&mlon=57.5012#map=10/-20.1619/57.5012"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block text-xs font-medium text-brand-deep transition-colors hover:text-brand"
            >
              Open full map →
            </a>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-sage-soft/60 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-soft">© {new Date().getFullYear()} Local Friend · Made for travelers landing in Mauritius</p>
          <div className="flex flex-wrap gap-5">
            {FOOTER_LINKS.map((l) => (
              <a key={l.label} href={l.href} className="text-sm text-slate transition-colors hover:text-brand-deep">
                {l.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ─── App ─── */

export default function App() {
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <ScrollProgress />
      <Navbar />
      <main id="main" className="mobile-cta-pad md:pb-0">
        <Hero />
        <ProblemSection />
        <ProductSection />
        <MidPageCTA
          headline="Ready to stop guessing?"
          sub="Join 2,400+ travelers who landed with a Local Friend."
        />
        <HowItWorks />
        <TrustBand />
        <Testimonials />
        <FAQSection />
        <FinalCTA />
      </main>
      <Footer />
      <MobileCTA />
    </>
  );
}
