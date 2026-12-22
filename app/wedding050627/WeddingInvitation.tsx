'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  DEMO_INVITES,
  TIMELINE_EVENTS,
  type GuestInvite,
  type GuestTier,
} from './data';
import './wedding.css';

type Stage = 'sealed' | 'flap-open' | 'card-rising' | 'card-expanding' | 'revealed';

const PETALS = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  left: `${(i * 7.3) % 100}%`,
  duration: `${14 + (i % 6) * 2.5}s`,
  delay: `${(i * 1.4) % 10}s`,
}));

const MENU_COURSES = [
  {
    course: 'Starter',
    items: [
      {
        name: 'Arancini Balls',
        note: 'Crispy golden risotto bites — full accompaniments to be confirmed.',
      },
    ],
  },
  {
    course: 'Main Course',
    items: [
      {
        name: 'Beef',
        note: 'Seasonal woodland main — sauces & sides to be confirmed.',
      },
      {
        name: 'Vegetarian Wellington',
        badge: 'Vegetarian Alternative',
        note: 'Golden puff pastry parcel with rich herb & vegetable filling.',
      },
    ],
  },
  {
    course: 'Dessert',
    items: [
      {
        name: 'Sticky Toffee Pudding',
        note: 'Warm sponge pudding — finishing touches to be confirmed.',
      },
    ],
  },
];

function LavenderSprig({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 260"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M24 242C58 176 112 104 196 34"
        stroke="#364a3b"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M74 166C52 156 38 158 26 164C44 172 60 172 74 166Z"
        fill="#364a3b"
        fillOpacity="0.72"
      />
      <path
        d="M96 138C104 114 118 102 134 96C126 116 114 130 96 138Z"
        fill="#243528"
        fillOpacity="0.72"
      />
      <path
        d="M126 106C106 98 94 100 84 106C98 112 112 112 126 106Z"
        fill="#364a3b"
        fillOpacity="0.62"
      />
      <ellipse cx="148" cy="78" rx="9" ry="15" transform="rotate(-38 148 78)" fill="#8c7a9e" fillOpacity="0.58" />
      <ellipse cx="168" cy="60" rx="8" ry="14" transform="rotate(-38 168 60)" fill="#8c7a9e" fillOpacity="0.68" />
      <ellipse cx="186" cy="45" rx="7" ry="12" transform="rotate(-38 186 45)" fill="#8c7a9e" fillOpacity="0.78" />
      <ellipse cx="134" cy="96" rx="7" ry="12" transform="rotate(-24 134 96)" fill="#dcd3e6" fillOpacity="0.88" />
    </svg>
  );
}

function RosemarySprig({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 260"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M196 242C156 178 104 108 24 38"
        stroke="#243528"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M148 168L178 158M136 148L162 132M118 124L142 106M98 100L116 78M76 78L88 54"
        stroke="#243528"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeOpacity="0.68"
      />
      <path
        d="M138 154L112 152M120 128L92 122M96 98L68 92M72 72L48 64"
        stroke="#364a3b"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeOpacity="0.68"
      />
    </svg>
  );
}

export default function WeddingInvitation() {
  const [stage, setStage] = useState<Stage>('sealed');
  const [overlayMounted, setOverlayMounted] = useState(true);
  const [codeInput, setCodeInput] = useState('');
  const [error, setError] = useState('');
  const [activeInvite, setActiveInvite] = useState<GuestInvite>(DEMO_INVITES.WOODLAND26);

  const [rsvpState, setRsvpState] = useState<Record<string, 'yes' | 'no'>>({});
  const [mainChoice, setMainChoice] = useState<Record<string, 'Beef' | 'Vegetarian Wellington'>>({});
  const [dietary, setDietary] = useState('');
  const [songRequest, setSongRequest] = useState('');
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);

  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const visibleTimeline = useMemo(() => {
    return TIMELINE_EVENTS.filter((event) =>
      activeInvite.tier === 'all-day'
        ? true
        : event.tier === 'evening' || event.tier === 'both'
    );
  }, [activeInvite.tier]);

  const initGuestDefaults = (invite: GuestInvite) => {
    const rsvpDefaults: Record<string, 'yes' | 'no'> = {};
    const mealDefaults: Record<string, 'Beef' | 'Vegetarian Wellington'> = {};
    invite.guests.forEach((g) => {
      rsvpDefaults[g] = 'yes';
      mealDefaults[g] = 'Beef';
    });
    setRsvpState(rsvpDefaults);
    setMainChoice(mealDefaults);
  };

  const triggerOpenSequence = (invite: GuestInvite) => {
    clearTimers();
    setOverlayMounted(true);
    setActiveInvite(invite);
    setError('');
    setRsvpSubmitted(false);
    initGuestDefaults(invite);

    setStage('flap-open');
    timersRef.current.push(window.setTimeout(() => setStage('card-rising'), 620));
    timersRef.current.push(window.setTimeout(() => setStage('card-expanding'), 1450));
    timersRef.current.push(window.setTimeout(() => setStage('revealed'), 2050));
    timersRef.current.push(window.setTimeout(() => setOverlayMounted(false), 2850));
  };

  const handleCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = codeInput.trim().toUpperCase();
    const found = DEMO_INVITES[normalized];
    if (!found) {
      setError('Code not found. Try WOODLAND26 (All-Day) or EVENING26 (Evening).');
      return;
    }
    triggerOpenSequence(found);
  };

  const switchDemoTier = (tier: GuestTier) => {
    const invite = tier === 'all-day' ? DEMO_INVITES.WOODLAND26 : DEMO_INVITES.EVENING26;
    setActiveInvite(invite);
    initGuestDefaults(invite);
    setRsvpSubmitted(false);
  };

  const replayEnvelope = () => {
    clearTimers();
    setOverlayMounted(true);
    setStage('sealed');
    setCodeInput('');
    setError('');
  };

  const guestBadgeText = `${activeInvite.partyName.toUpperCase()} (${activeInvite.guests.length} ${
    activeInvite.guests.length === 1 ? 'GUEST' : 'GUESTS'
  }) • ${activeInvite.tier === 'all-day' ? 'ALL-DAY GUESTS' : 'EVENING GUESTS'}`;

  return (
    <div className="wedding-root relative overflow-x-hidden selection:bg-[#dcd3e6] selection:text-[#23201c]">
      {/* Floating ambient petals */}
      {PETALS.map((p) => (
        <span
          key={p.id}
          className="petal"
          style={{
            left: p.left,
            animationDuration: p.duration,
            animationDelay: p.delay,
          }}
        />
      ))}

      {/* ================= STAGE 1–4: DEEP FOREST ENVELOPE & FLUID ZOOM ================= */}
      {overlayMounted && (
        <div
          className={`envelope-overlay fixed inset-0 z-50 flex flex-col items-center justify-center px-4 ${
            stage === 'revealed' ? 'fading-out' : ''
          }`}
        >
          <LavenderSprig className="pointer-events-none absolute -top-6 -left-8 h-56 w-48 opacity-45 sm:h-72 sm:w-60" />
          <RosemarySprig className="pointer-events-none absolute -right-8 -bottom-6 h-56 w-48 opacity-40 sm:h-72 sm:w-60" />

          <div
            className={`relative z-10 mb-10 text-center transition-opacity duration-500 ${
              stage === 'card-expanding' || stage === 'revealed' ? 'opacity-0' : 'opacity-100'
            }`}
          >
            <p className="text-xs uppercase tracking-[0.3em] text-[#c2a878]">
              You are warmly invited
            </p>
            <h1 className="wedding-serif mt-2 text-4xl font-medium tracking-wide text-[#f8f5ef] sm:text-5xl">
              Kris <span className="italic text-[#c2a878]">&amp;</span> Lauren
            </h1>
            <p className="mt-1 text-sm text-[#ece5d9]/75">
              5th June 2027 &bull; The Barns at Hunsbury Hill
            </p>
          </div>

          <div className="envelope-perspective relative z-10 flex items-center justify-center">
            <div
              className={`envelope-shell ${
                stage === 'card-expanding' || stage === 'revealed' ? 'receding' : ''
              }`}
            >
              <div className="envelope-back" />

              {/* Inner card mirrors the hero's exact botanicals & texture */}
              <div
                className={`invite-card-inner ${
                  stage === 'card-rising' ? 'rising' : ''
                } ${stage === 'card-expanding' || stage === 'revealed' ? 'expanding' : ''}`}
              >
                <LavenderSprig className="pointer-events-none absolute -top-3 -left-4 h-28 w-24 opacity-80" />
                <RosemarySprig className="pointer-events-none absolute -right-4 -bottom-3 h-28 w-24 opacity-65" />

                <p className="relative z-10 text-[9px] uppercase tracking-[0.26em] text-[#7b698d]">
                  {activeInvite.tableNote}
                </p>
                <h2 className="wedding-serif relative z-10 mt-2 text-3xl font-normal tracking-tight text-[#243528]">
                  Kris <span className="italic text-[#c2a878]">&amp;</span> Lauren
                </h2>
                <div className="relative z-10 my-2.5 h-px w-12 bg-[#c2a878]" />
                <p className="relative z-10 text-[11px] leading-relaxed text-[#4f3f31]">
                  Together with their families, request the pleasure of{' '}
                  <span className="font-medium text-[#243528]">
                    {activeInvite.partyName}
                  </span>
                </p>
                <p className="relative z-10 mt-1.5 text-[10px] uppercase tracking-[0.2em] text-[#364a3b]">
                  The Barns at Hunsbury Hill
                </p>
              </div>

              <div className="envelope-pocket-left" />
              <div className="envelope-pocket-right" />
              <div className="envelope-pocket-bottom" />

              <div
                className={`envelope-flap ${stage !== 'sealed' ? 'open' : ''}`}
              />

              <button
                type="button"
                aria-label="Open Invitation"
                onClick={() => triggerOpenSequence(DEMO_INVITES.WOODLAND26)}
                className={`wax-seal flex items-center justify-center text-[#f8f5ef] ${
                  stage !== 'sealed' ? 'cracked' : 'cursor-pointer hover:scale-105'
                }`}
              >
                <span className="wedding-serif text-lg tracking-wider">
                  K&amp;L
                </span>
              </button>
            </div>
          </div>

          {/* Code Input Form */}
          <div
            className={`relative z-10 mt-10 w-full max-w-sm transition-all duration-500 ${
              stage !== 'sealed'
                ? 'pointer-events-none translate-y-4 opacity-0'
                : 'opacity-100'
            }`}
          >
            <form onSubmit={handleCodeSubmit} className="flex flex-col gap-3">
              <div className="flex overflow-hidden rounded-full border border-[#c2a878]/40 bg-[#f8f5ef]/95 p-1 shadow-lg focus-within:border-[#c2a878]">
                <input
                  type="text"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder="Enter your invite code..."
                  className="flex-1 bg-transparent px-4 py-2 text-sm text-[#23201c] outline-none placeholder:text-[#7e7468]"
                />
                <button
                  type="submit"
                  className="rounded-full bg-[#243528] px-5 py-2 text-xs font-medium uppercase tracking-wider text-[#f8f5ef] transition hover:bg-[#364a3b]"
                >
                  Open
                </button>
              </div>
              {error && (
                <p className="text-center text-xs text-rose-200">{error}</p>
              )}
            </form>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="text-[#ece5d9]/70">Try demo:</span>
              <button
                type="button"
                onClick={() => triggerOpenSequence(DEMO_INVITES.WOODLAND26)}
                className="rounded-full border border-[#c2a878]/45 bg-[#243528]/80 px-3 py-1 text-[#f8f5ef] transition hover:bg-[#364a3b]"
              >
                WOODLAND26 (All-Day)
              </button>
              <button
                type="button"
                onClick={() => triggerOpenSequence(DEMO_INVITES.EVENING26)}
                className="rounded-full border border-[#dcd3e6]/45 bg-[#4a3c56]/75 px-3 py-1 text-[#f8f5ef] transition hover:bg-[#6c5b7b]"
              >
                EVENING26 (Evening)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= STAGE 5: REVEALED FULL WEBSITE ================= */}
      {stage === 'revealed' && (
  <nav
    style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 45 }}
    className="border-b border-[#c2a878]/25 bg-[#1f2e23]/95 text-[#f8f5ef] shadow-md backdrop-blur-md"
  >
    <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
      <a href="#" className="wedding-serif text-2xl tracking-[0.18em] text-[#f8f5ef]">
        K <span className="italic text-[#c2a878]">&amp;</span> L
      </a>
      <div className="flex items-center gap-6 sm:gap-8">
        <a href="#venue" className="hidden text-[11px] font-medium uppercase tracking-[0.22em] text-[#ece5d9]/85 hover:text-[#c2a878] sm:inline-block">
          The Venue
        </a>
        <a href="#schedule" className="hidden text-[11px] font-medium uppercase tracking-[0.22em] text-[#ece5d9]/85 hover:text-[#c2a878] sm:inline-block">
          Order of Day
        </a>
        <a href="#menu" className="hidden text-[11px] font-medium uppercase tracking-[0.22em] text-[#ece5d9]/85 hover:text-[#c2a878] sm:inline-block">
          Menu
        </a>
        <a href="#rsvp" className="rounded-full border border-[#c2a878]/60 bg-[#364a3b] px-5 py-2 text-[11px] font-medium uppercase tracking-[0.22em] text-[#f8f5ef] hover:bg-[#c2a878] hover:text-[#1b281f]">
          RSVP
        </a>
      </div>
    </div>
  </nav>
)}
      <main
        className={`hero-reveal-stage relative z-10 ${
          stage === 'revealed' || stage === 'card-expanding' ? 'ready' : 'waiting'
        }`}
      >
        {/* Fixed Editorial Top Nav (always follows scroll) */}
        <nav className="fixed inset-x-0 top-0 z-40 border-b border-[#243528]/20 bg-[#1f2e23]/95 text-[#f8f5ef] shadow-sm backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <a
              href="#"
              className="wedding-serif text-2xl tracking-[0.18em] text-[#f8f5ef]"
            >
              K <span className="italic text-[#c2a878]">&amp;</span> L
            </a>

            <div className="flex items-center gap-6 sm:gap-8">
              <a
                href="#venue"
                className="hidden text-[11px] font-medium uppercase tracking-[0.22em] text-[#ece5d9]/85 transition hover:text-[#c2a878] sm:inline-block"
              >
                The Venue
              </a>
              <a
                href="#schedule"
                className="hidden text-[11px] font-medium uppercase tracking-[0.22em] text-[#ece5d9]/85 transition hover:text-[#c2a878] sm:inline-block"
              >
                Order of Day
              </a>
              <a
                href="#menu"
                className="hidden text-[11px] font-medium uppercase tracking-[0.22em] text-[#ece5d9]/85 transition hover:text-[#c2a878] sm:inline-block"
              >
                Menu
              </a>
              <a
                href="#rsvp"
                className="rounded-full border border-[#c2a878]/60 bg-[#364a3b] px-5 py-2 text-[11px] font-medium uppercase tracking-[0.22em] text-[#f8f5ef] transition hover:bg-[#c2a878] hover:text-[#1b281f]"
              >
                RSVP
              </a>
            </div>
          </div>
        </nav>

        {/* Hero with Botanical Framing */}
        <header className="relative overflow-hidden border-b border-[#243528]/15 px-6 pt-36 pb-24 text-center sm:pt-40 sm:pb-28">
          <LavenderSprig className="pointer-events-none absolute top-4 -left-10 h-64 w-52 opacity-85 sm:h-80 sm:w-64" />
          <RosemarySprig className="pointer-events-none absolute right-0 bottom-0 h-56 w-48 opacity-65 sm:h-72 sm:w-60" />

          <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#243528]/20 bg-white/85 px-5 py-2 text-[11px] font-medium uppercase tracking-[0.2em] text-[#243528] shadow-xs">
              <span className="text-[#7b698d]">✦</span>
              <span>{guestBadgeText}</span>
            </div>

            <p className="mt-8 text-xs font-medium uppercase tracking-[0.34em] text-[#364a3b]">
              We&apos;re Getting Married
            </p>

            <h1 className="wedding-serif mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-6xl font-normal tracking-tight text-[#1f2e23] sm:text-8xl">
              <span>Kris</span>
              <span className="wedding-serif italic text-[#c2a878]">&amp;</span>
              <span>Lauren</span>
            </h1>

            <div className="mt-8 flex w-full max-w-xs items-center gap-4">
              <span className="h-px flex-1 bg-[#c2a878]/75" />
              <a
                href="#venue"
                aria-label="Scroll to venue details"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#243528]/25 bg-[#243528] text-[#f8f5ef] shadow-xs transition hover:bg-[#364a3b] hover:translate-y-0.5"
              >
                ↓
              </a>
              <span className="h-px flex-1 bg-[#c2a878]/75" />
            </div>

            <p className="wedding-serif mt-6 text-2xl italic text-[#364a3b]">
              5th June 2027
            </p>

            <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#4f3f31] sm:text-base">
              We&apos;re getting married at{' '}
              <strong className="font-medium text-[#243528]">
                The Barns at Hunsbury Hill
              </strong>
              , surrounded by woodland greenery, wild lavender, rosemary, and the
              people we love most.
            </p>

            <a
              href="#rsvp"
              className="mt-8 rounded-full bg-[#243528] px-8 py-3 text-xs font-medium uppercase tracking-[0.2em] text-[#f8f5ef] shadow-sm transition hover:bg-[#364a3b]"
            >
              RSVP Now
            </a>
          </div>
        </header>

        {/* Venue Details */}
        <section id="venue" className="mx-auto max-w-4xl scroll-mt-[68px] px-6 py-20 text-center">
          <p className="text-xs uppercase tracking-[0.28em] text-[#364a3b]">
            The Venue
          </p>
          <h2 className="wedding-serif mt-2 text-4xl font-medium text-[#1f2e23]">
            The Barns at Hunsbury Hill
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#4f3f31]">
            Hunsbury Hill Road, Northampton NN4 9QX. Nestled in tranquil countryside with
            courtyard gardens, rustic oak beams, and plenty of on-site parking.
          </p>
          <div className="mt-8 grid gap-4 text-left sm:grid-cols-3">
            <div className="rounded-xl border border-[#243528]/15 bg-white/85 p-5 shadow-xs">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#7b698d]">
                Arrival
              </p>
              <p className="wedding-serif mt-1 text-2xl text-[#243528]">
                {activeInvite.tier === 'all-day' ? '12:30 PM' : '7:00 PM'}
              </p>
              <p className="mt-1 text-xs text-[#4f3f31]">
                {activeInvite.tier === 'all-day'
                  ? 'Welcome drinks & lawn games before the ceremony.'
                  : 'Evening reception, bar open & dancing.'}
              </p>
            </div>
            <div className="rounded-xl border border-[#243528]/15 bg-white/85 p-5 shadow-xs">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#7b698d]">
                Dress Code
              </p>
              <p className="wedding-serif mt-1 text-2xl text-[#243528]">
                Woodland Smart
              </p>
              <p className="mt-1 text-xs text-[#4f3f31]">
                Deep green, sage, lavender, earthy tones welcome—sensible shoes for the courtyard.
              </p>
            </div>
            <div className="rounded-xl border border-[#243528]/15 bg-white/85 p-5 shadow-xs">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#7b698d]">
                Carriages
              </p>
              <p className="wedding-serif mt-1 text-2xl text-[#243528]">
                12:00 AM
              </p>
              <p className="mt-1 text-xs text-[#4f3f31]">
                Local taxis recommended to be pre-booked for midnight.
              </p>
            </div>
          </div>
        </section>

        {/* Order of the Day (Deep Forest Band) */}
        <section id="schedule" className="scroll-mt-[68px] border-y border-[#1b281f] bg-[#243528] px-6 py-20 text-[#f8f5ef]">
          <div className="mx-auto max-w-3xl">
            <div className="mb-12 text-center">
              <p className="text-xs uppercase tracking-[0.28em] text-[#c2a878]">
                Schedule
              </p>
              <h2 className="wedding-serif mt-2 text-4xl font-medium text-[#f8f5ef]">
                Order of the Day
              </h2>
            </div>

            <div className="space-y-4">
              {visibleTimeline.map((item) => (
                <div
                  key={item.time}
                  className="flex flex-col gap-1 rounded-xl border border-[#c2a878]/25 bg-[#1b281f]/65 p-5 sm:flex-row sm:items-center sm:gap-6"
                >
                  <span className="wedding-serif w-24 shrink-0 text-xl font-medium text-[#c2a878]">
                    {item.time}
                  </span>
                  <div>
                    <h3 className="text-sm font-medium text-[#f8f5ef]">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#ece5d9]/80">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Wedding Menu Section */}
        <section id="menu" className="mx-auto max-w-3xl scroll-mt-[68px] px-6 py-20">
          <div className="rounded-2xl border border-[#243528]/20 bg-[#f8f5ef] p-8 text-center shadow-sm sm:p-12">
            <p className="text-xs uppercase tracking-[0.28em] text-[#364a3b]">
              {activeInvite.tier === 'all-day' ? 'The Wedding Breakfast' : 'Evening Food'}
            </p>
            <h2 className="wedding-serif mt-2 text-4xl font-medium text-[#1f2e23]">
              Menu
            </h2>
            <div className="mx-auto my-5 h-px w-16 bg-[#c2a878]" />

            {activeInvite.tier === 'all-day' ? (
              <div className="space-y-8 pt-2">
                {MENU_COURSES.map((section) => (
                  <div key={section.course}>
                    <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-[#7b698d]">
                      {section.course}
                    </p>
                    <div className="mt-3 space-y-4">
                      {section.items.map((item) => (
                        <div key={item.name} className="mx-auto max-w-md">
                          <h3 className="wedding-serif text-2xl font-medium text-[#243528]">
                            {item.name}
                          </h3>
                          {item.badge && (
                            <span className="mt-1 inline-block rounded-full border border-[#364a3b]/25 bg-[#e6efe7] px-3 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[#243528]">
                              {item.badge}
                            </span>
                          )}
                          <p className="mt-1 text-xs leading-relaxed text-[#4f3f31]">
                            {item.note}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
                <p className="pt-4 text-[11px] italic text-[#5c7060]">
                  Please let us know of any dietary requirements or allergies in your RSVP below.
                </p>
              </div>
            ) : (
              <div className="mx-auto max-w-md space-y-3 py-4">
                <h3 className="wedding-serif text-2xl font-medium text-[#243528]">
                  Late-Night Grazing
                </h3>
                <p className="text-sm leading-relaxed text-[#4f3f31]">
                  Evening food will be served from <strong>9:30 PM</strong>. Please let us know of
                  any dietary requirements or allergies in your RSVP below.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* RSVP Section */}
        <section id="rsvp" className="mx-auto max-w-2xl scroll-mt-[74px] px-6 pb-24 pt-4">
          <div className="rounded-2xl border border-[#243528]/20 bg-white/95 p-8 shadow-sm sm:p-10">
            <div className="mb-8 text-center">
              <p className="text-xs uppercase tracking-[0.28em] text-[#7b698d]">
                Kindly Reply
              </p>
              <h2 className="wedding-serif mt-2 text-4xl font-medium text-[#1f2e23]">
                RSVP
              </h2>
              <p className="mt-2 text-xs text-[#4f3f31]">
                Responding for <strong>{activeInvite.partyName}</strong>
              </p>
            </div>

            {rsvpSubmitted ? (
              <div className="rounded-xl border border-[#364a3b]/30 bg-[#eef3ef] p-6 text-center">
                <h3 className="wedding-serif text-2xl text-[#243528]">
                  Thank you for replying!
                </h3>
                <p className="mt-2 text-xs text-[#4f3f31]">
                  This is a demo preview—once connected to your database, your response will be saved automatically.
                </p>
                <button
                  type="button"
                  onClick={() => setRsvpSubmitted(false)}
                  className="mt-4 text-xs font-medium underline text-[#243528]"
                >
                  Edit response
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setRsvpSubmitted(true);
                }}
                className="space-y-6"
              >
                <div className="space-y-3">
                  <p className="text-xs font-medium uppercase tracking-wider text-[#4f3f31]">
                    Guests in your party
                  </p>
                  {activeInvite.guests.map((guest) => (
                    <div
                      key={guest}
                      className="space-y-3 rounded-lg border border-[#243528]/15 bg-[#f8f5ef] px-4 py-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-sm font-medium text-[#243528]">
                          {guest}
                        </span>
                        <div className="flex gap-2 text-xs">
                          <button
                            type="button"
                            onClick={() =>
                              setRsvpState((prev) => ({ ...prev, [guest]: 'yes' }))
                            }
                            className={`rounded-full px-3.5 py-1 transition ${
                              rsvpState[guest] === 'yes'
                                ? 'bg-[#243528] text-white'
                                : 'border border-[#d8cdbc] bg-white text-[#4f3f31]'
                            }`}
                          >
                            Joyfully Accepts
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setRsvpState((prev) => ({ ...prev, [guest]: 'no' }))
                            }
                            className={`rounded-full px-3.5 py-1 transition ${
                              rsvpState[guest] === 'no'
                                ? 'bg-[#6c5b7b] text-white'
                                : 'border border-[#d8cdbc] bg-white text-[#4f3f31]'
                            }`}
                          >
                            Regretfully Declines
                          </button>
                        </div>
                      </div>

                      {/* Main course selection for attending All-Day guests */}
                      {activeInvite.tier === 'all-day' && rsvpState[guest] === 'yes' && (
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#243528]/10 pt-2.5 text-xs">
                          <span className="text-[#4f3f31]">Main Course:</span>
                          <div className="flex gap-2">
                            {(['Beef', 'Vegetarian Wellington'] as const).map((choice) => (
                              <button
                                key={choice}
                                type="button"
                                onClick={() =>
                                  setMainChoice((prev) => ({ ...prev, [guest]: choice }))
                                }
                                className={`rounded-full px-3 py-1 transition ${
                                  mainChoice[guest] === choice
                                    ? 'bg-[#364a3b] text-white'
                                    : 'border border-[#d8cdbc] bg-white text-[#4f3f31]'
                                }`}
                              >
                                {choice}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#4f3f31]">
                    Dietary Requirements or Allergies
                  </label>
                  <textarea
                    rows={2}
                    value={dietary}
                    onChange={(e) => setDietary(e.target.value)}
                    placeholder="Vegetarian, gluten-free, nut allergy, etc."
                    className="w-full rounded-lg border border-[#243528]/20 bg-[#f8f5ef] px-4 py-2.5 text-sm outline-none focus:border-[#243528]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#4f3f31]">
                    Song Request
                  </label>
                  <input
                    type="text"
                    value={songRequest}
                    onChange={(e) => setSongRequest(e.target.value)}
                    placeholder="A song that will get you on the dance floor..."
                    className="w-full rounded-lg border border-[#243528]/20 bg-[#f8f5ef] px-4 py-2.5 text-sm outline-none focus:border-[#243528]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-full bg-[#243528] py-3 text-xs font-medium uppercase tracking-[0.2em] text-white transition hover:bg-[#364a3b]"
                >
                  Submit Demo RSVP
                </button>
              </form>
            )}
          </div>
        </section>

        <footer className="border-t border-[#1b281f] bg-[#1f2e23] py-10 text-center text-xs text-[#ece5d9]/80">
          Kris &amp; Lauren &bull; 5th June 2027 &bull; The Barns at Hunsbury Hill
        </footer>
      </main>

      {/* Floating Demo Switcher */}
      <div className="fixed right-4 bottom-4 z-50 flex flex-wrap items-center gap-2 rounded-full border border-[#243528]/20 bg-white/95 p-1.5 shadow-lg backdrop-blur">
        <button
          type="button"
          onClick={() => switchDemoTier('all-day')}
          className={`rounded-full px-3 py-1 text-[11px] font-medium transition ${
            activeInvite.tier === 'all-day'
              ? 'bg-[#243528] text-white'
              : 'text-[#4f3f31] hover:bg-[#ece5d9]'
          }`}
        >
          All-Day
        </button>
        <button
          type="button"
          onClick={() => switchDemoTier('evening')}
          className={`rounded-full px-3 py-1 text-[11px] font-medium transition ${
            activeInvite.tier === 'evening'
              ? 'bg-[#6c5b7b] text-white'
              : 'text-[#4f3f31] hover:bg-[#ece5d9]'
          }`}
        >
          Evening
        </button>
        <span className="h-4 w-px bg-[#e6dfd5]" />
        <button
          type="button"
          onClick={replayEnvelope}
          className="rounded-full px-3 py-1 text-[11px] font-medium text-[#243528] hover:bg-[#ece5d9]"
        >
          Replay Envelope
        </button>
      </div>
    </div>
  );
}
