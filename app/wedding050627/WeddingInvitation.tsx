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
        stroke="#758a79"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M74 166C52 156 38 158 26 164C44 172 60 172 74 166Z"
        fill="#758a79"
        fillOpacity="0.65"
      />
      <path
        d="M96 138C104 114 118 102 134 96C126 116 114 130 96 138Z"
        fill="#758a79"
        fillOpacity="0.65"
      />
      <path
        d="M126 106C106 98 94 100 84 106C98 112 112 112 126 106Z"
        fill="#758a79"
        fillOpacity="0.55"
      />
      <ellipse cx="148" cy="78" rx="9" ry="15" transform="rotate(-38 148 78)" fill="#8c7a9e" fillOpacity="0.52" />
      <ellipse cx="168" cy="60" rx="8" ry="14" transform="rotate(-38 168 60)" fill="#8c7a9e" fillOpacity="0.62" />
      <ellipse cx="186" cy="45" rx="7" ry="12" transform="rotate(-38 186 45)" fill="#8c7a9e" fillOpacity="0.72" />
      <ellipse cx="134" cy="96" rx="7" ry="12" transform="rotate(-24 134 96)" fill="#dcd3e6" fillOpacity="0.85" />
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
        stroke="#4a5d4e"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M148 168L178 158M136 148L162 132M118 124L142 106M98 100L116 78M76 78L88 54"
        stroke="#4a5d4e"
        strokeWidth="2"
        strokeLinecap="round"
        strokeOpacity="0.55"
      />
      <path
        d="M138 154L112 152M120 128L92 122M96 98L68 92M72 72L48 64"
        stroke="#758a79"
        strokeWidth="2"
        strokeLinecap="round"
        strokeOpacity="0.6"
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

  const triggerOpenSequence = (invite: GuestInvite) => {
    clearTimers();
    setOverlayMounted(true);
    setActiveInvite(invite);
    setError('');
    setRsvpSubmitted(false);

    const defaults: Record<string, 'yes' | 'no'> = {};
    invite.guests.forEach((g) => {
      defaults[g] = 'yes';
    });
    setRsvpState(defaults);

    // Choreographed open -> rise -> expand/dissolve -> settle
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
    const defaults: Record<string, 'yes' | 'no'> = {};
    invite.guests.forEach((g) => {
      defaults[g] = 'yes';
    });
    setRsvpState(defaults);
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
    <div className="wedding-root relative overflow-x-hidden selection:bg-[#dcd3e6] selection:text-[#2c2825]">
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

      {/* ================= STAGE 1–4: SEALED ENVELOPE & FLUID ZOOM ================= */}
      {overlayMounted && (
        <div
          className={`envelope-overlay fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#f4f0e8] px-4 ${
            stage === 'revealed' ? 'fading-out' : ''
          }`}
        >
          <LavenderSprig className="pointer-events-none absolute -top-6 -left-8 h-56 w-48 opacity-70 sm:h-72 sm:w-60" />
          <RosemarySprig className="pointer-events-none absolute -right-8 -bottom-6 h-56 w-48 opacity-65 sm:h-72 sm:w-60" />

          <div
            className={`relative z-10 mb-10 text-center transition-opacity duration-500 ${
              stage === 'card-expanding' || stage === 'revealed' ? 'opacity-0' : 'opacity-100'
            }`}
          >
            <p className="text-xs uppercase tracking-[0.3em] text-[#758a79]">
              You are warmly invited
            </p>
            <h1 className="wedding-serif mt-2 text-4xl font-medium tracking-wide text-[#2c2825] sm:text-5xl">
              Kris <span className="italic text-[#c2a878]">&amp;</span> Lauren
            </h1>
            <p className="mt-1 text-sm text-[#5c4b3c]/80">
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

              {/* Inner card now mirrors the hero's exact botanicals & texture */}
              <div
                className={`invite-card-inner ${
                  stage === 'card-rising' ? 'rising' : ''
                } ${stage === 'card-expanding' || stage === 'revealed' ? 'expanding' : ''}`}
              >
                <LavenderSprig className="pointer-events-none absolute -top-3 -left-4 h-28 w-24 opacity-80" />
                <RosemarySprig className="pointer-events-none absolute -right-4 -bottom-3 h-28 w-24 opacity-60" />

                <p className="relative z-10 text-[9px] uppercase tracking-[0.26em] text-[#8c7a9e]">
                  {activeInvite.tableNote}
                </p>
                <h2 className="wedding-serif relative z-10 mt-2 text-3xl font-normal tracking-tight text-[#2f3e33]">
                  Kris <span className="italic text-[#c2a878]">&amp;</span> Lauren
                </h2>
                <div className="relative z-10 my-2.5 h-px w-12 bg-[#c2a878]" />
                <p className="relative z-10 text-[11px] leading-relaxed text-[#5c4b3c]">
                  Together with their families, request the pleasure of{' '}
                  <span className="font-medium text-[#2c2825]">
                    {activeInvite.partyName}
                  </span>
                </p>
                <p className="relative z-10 mt-1.5 text-[10px] uppercase tracking-[0.2em] text-[#4a5d4e]">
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
                className={`wax-seal flex items-center justify-center text-[#faf8f5] ${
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
              <div className="flex overflow-hidden rounded-full border border-[#d8cdbc] bg-white/95 p-1 shadow-sm focus-within:border-[#4a5d4e]">
                <input
                  type="text"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder="Enter your invite code..."
                  className="flex-1 bg-transparent px-4 py-2 text-sm text-[#2c2825] outline-none placeholder:text-[#9b9084]"
                />
                <button
                  type="submit"
                  className="rounded-full bg-[#4a5d4e] px-5 py-2 text-xs font-medium uppercase tracking-wider text-white transition hover:bg-[#3a4a3e]"
                >
                  Open
                </button>
              </div>
              {error && (
                <p className="text-center text-xs text-rose-700">{error}</p>
              )}
            </form>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="text-[#7d7268]">Try demo:</span>
              <button
                type="button"
                onClick={() => triggerOpenSequence(DEMO_INVITES.WOODLAND26)}
                className="rounded-full border border-[#758a79]/40 bg-white/80 px-3 py-1 text-[#4a5d4e] transition hover:bg-[#4a5d4e] hover:text-white"
              >
                WOODLAND26 (All-Day)
              </button>
              <button
                type="button"
                onClick={() => triggerOpenSequence(DEMO_INVITES.EVENING26)}
                className="rounded-full border border-[#8c7a9e]/40 bg-white/80 px-3 py-1 text-[#6c5b7b] transition hover:bg-[#6c5b7b] hover:text-white"
              >
                EVENING26 (Evening)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= STAGE 5: REVEALED FULL WEBSITE ================= */}
      <main
        className={`hero-reveal-stage relative z-10 ${
          stage === 'revealed' || stage === 'card-expanding' ? 'ready' : 'waiting'
        }`}
      >
        {/* Sticky Editorial Top Nav */}
        <nav className="sticky top-0 z-40 border-b border-[#e6dfd5]/90 bg-[#faf8f5]/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <a
              href="#"
              className="wedding-serif text-2xl tracking-[0.18em] text-[#2f3e33]"
            >
              K <span className="italic text-[#c2a878]">&amp;</span> L
            </a>

            <div className="flex items-center gap-6 sm:gap-8">
              <a
                href="#venue"
                className="hidden text-[11px] font-medium uppercase tracking-[0.22em] text-[#5c4b3c] transition hover:text-[#2f3e33] sm:inline-block"
              >
                The Venue
              </a>
              <a
                href="#schedule"
                className="hidden text-[11px] font-medium uppercase tracking-[0.22em] text-[#5c4b3c] transition hover:text-[#2f3e33] sm:inline-block"
              >
                Order of Day
              </a>
              <a
                href="#rsvp"
                className="rounded-full bg-[#2f3e33] px-5 py-2 text-[11px] font-medium uppercase tracking-[0.22em] text-[#faf8f5] transition hover:bg-[#4a5d4e]"
              >
                RSVP
              </a>
            </div>
          </div>
        </nav>

        {/* Hero with Botanical Framing */}
        <header className="relative overflow-hidden border-b border-[#e6dfd5] px-6 py-24 text-center sm:py-28">
          <LavenderSprig className="pointer-events-none absolute top-4 -left-10 h-64 w-52 opacity-80 sm:h-80 sm:w-64" />
          <RosemarySprig className="pointer-events-none absolute right-0 bottom-0 h-56 w-48 opacity-55 sm:h-72 sm:w-60" />

          <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#dfd5c5] bg-white/85 px-5 py-2 text-[11px] font-medium uppercase tracking-[0.2em] text-[#5c4b3c] shadow-xs">
              <span className="text-[#8c7a9e]">✦</span>
              <span>{guestBadgeText}</span>
            </div>

            <p className="mt-8 text-xs font-medium uppercase tracking-[0.34em] text-[#758a79]">
              We&apos;re Getting Married
            </p>

            <h1 className="wedding-serif mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-6xl font-normal tracking-tight text-[#2f3e33] sm:text-8xl">
              <span>Kris</span>
              <span className="wedding-serif italic text-[#c2a878]">&amp;</span>
              <span>Lauren</span>
            </h1>

            <div className="mt-8 flex w-full max-w-xs items-center gap-4">
              <span className="h-px flex-1 bg-[#c2a878]/60" />
              <a
                href="#venue"
                aria-label="Scroll to venue details"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e6dfd5] bg-white text-[#2f3e33] shadow-xs transition hover:border-[#c2a878] hover:translate-y-0.5"
              >
                ↓
              </a>
              <span className="h-px flex-1 bg-[#c2a878]/60" />
            </div>

            <p className="wedding-serif mt-6 text-2xl italic text-[#4a5d4e]">
              5th June 2027
            </p>

            <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#5c4b3c] sm:text-base">
              We&apos;re getting married at{' '}
              <strong className="font-medium text-[#2c2825]">
                The Barns at Hunsbury Hill
              </strong>
              , surrounded by woodland greenery, wild lavender, rosemary, and the
              people we love most.
            </p>

            <a
              href="#rsvp"
              className="mt-8 rounded-full bg-[#4a5d4e] px-8 py-3 text-xs font-medium uppercase tracking-[0.2em] text-white shadow-sm transition hover:bg-[#3a4a3e]"
            >
              RSVP Now
            </a>
          </div>
        </header>

        {/* Venue Details */}
        <section id="venue" className="mx-auto max-w-4xl px-6 py-20 text-center">
          <p className="text-xs uppercase tracking-[0.28em] text-[#758a79]">
            The Venue
          </p>
          <h2 className="wedding-serif mt-2 text-4xl font-medium text-[#2c2825]">
            The Barns at Hunsbury Hill
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#5c4b3c]">
            Hunsbury Hill Road, Northampton NN4 9QX. Nestled in tranquil countryside with
            courtyard gardens, rustic oak beams, and plenty of on-site parking.
          </p>
          <div className="mt-8 grid gap-4 text-left sm:grid-cols-3">
            <div className="rounded-xl border border-[#e6dfd5] bg-white/85 p-5">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#8c7a9e]">
                Arrival
              </p>
              <p className="wedding-serif mt-1 text-2xl text-[#2c2825]">
                {activeInvite.tier === 'all-day' ? '12:30 PM' : '7:00 PM'}
              </p>
              <p className="mt-1 text-xs text-[#5c4b3c]">
                {activeInvite.tier === 'all-day'
                  ? 'Welcome drinks & lawn games before the ceremony.'
                  : 'Evening reception, bar open & dancing.'}
              </p>
            </div>
            <div className="rounded-xl border border-[#e6dfd5] bg-white/85 p-5">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#8c7a9e]">
                Dress Code
              </p>
              <p className="wedding-serif mt-1 text-2xl text-[#2c2825]">
                Woodland Smart
              </p>
              <p className="mt-1 text-xs text-[#5c4b3c]">
                Sage, lavender, earthy tones welcome—sensible shoes for the courtyard.
              </p>
            </div>
            <div className="rounded-xl border border-[#e6dfd5] bg-white/85 p-5">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#8c7a9e]">
                Carriages
              </p>
              <p className="wedding-serif mt-1 text-2xl text-[#2c2825]">
                12:00 AM
              </p>
              <p className="mt-1 text-xs text-[#5c4b3c]">
                Local taxis recommended to be pre-booked for midnight.
              </p>
            </div>
          </div>
        </section>

        {/* Order of the Day */}
        <section id="schedule" className="border-y border-[#e6dfd5] bg-[#f4f0e8]/75 px-6 py-20">
          <div className="mx-auto max-w-3xl">
            <div className="mb-12 text-center">
              <p className="text-xs uppercase tracking-[0.28em] text-[#758a79]">
                Schedule
              </p>
              <h2 className="wedding-serif mt-2 text-4xl font-medium text-[#2c2825]">
                Order of the Day
              </h2>
            </div>

            <div className="space-y-6">
              {visibleTimeline.map((item) => (
                <div
                  key={item.time}
                  className="flex flex-col gap-1 rounded-xl border border-[#e6dfd5] bg-white/85 p-5 sm:flex-row sm:items-center sm:gap-6"
                >
                  <span className="wedding-serif w-24 shrink-0 text-xl font-medium text-[#4a5d4e]">
                    {item.time}
                  </span>
                  <div>
                    <h3 className="text-sm font-medium text-[#2c2825]">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#5c4b3c]">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* RSVP Section */}
        <section id="rsvp" className="mx-auto max-w-2xl px-6 py-24">
          <div className="rounded-2xl border border-[#e6dfd5] bg-white/95 p-8 shadow-sm sm:p-10">
            <div className="mb-8 text-center">
              <p className="text-xs uppercase tracking-[0.28em] text-[#8c7a9e]">
                Kindly Reply
              </p>
              <h2 className="wedding-serif mt-2 text-4xl font-medium text-[#2c2825]">
                RSVP
              </h2>
              <p className="mt-2 text-xs text-[#5c4b3c]">
                Responding for <strong>{activeInvite.partyName}</strong>
              </p>
            </div>

            {rsvpSubmitted ? (
              <div className="rounded-xl border border-[#758a79]/30 bg-[#f4f7f4] p-6 text-center">
                <h3 className="wedding-serif text-2xl text-[#4a5d4e]">
                  Thank you for replying!
                </h3>
                <p className="mt-2 text-xs text-[#5c4b3c]">
                  This is a demo preview—once connected to your database, your response will be saved automatically.
                </p>
                <button
                  type="button"
                  onClick={() => setRsvpSubmitted(false)}
                  className="mt-4 text-xs font-medium underline text-[#4a5d4e]"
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
                  <p className="text-xs font-medium uppercase tracking-wider text-[#5c4b3c]">
                    Guests in your party
                  </p>
                  {activeInvite.guests.map((guest) => (
                    <div
                      key={guest}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#e6dfd5] bg-[#faf8f5] px-4 py-3"
                    >
                      <span className="text-sm font-medium text-[#2c2825]">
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
                              ? 'bg-[#4a5d4e] text-white'
                              : 'border border-[#d8cdbc] bg-white text-[#5c4b3c]'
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
                              : 'border border-[#d8cdbc] bg-white text-[#5c4b3c]'
                          }`}
                        >
                          Regretfully Declines
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#5c4b3c]">
                    Dietary Requirements or Allergies
                  </label>
                  <textarea
                    rows={2}
                    value={dietary}
                    onChange={(e) => setDietary(e.target.value)}
                    placeholder="Vegetarian, gluten-free, nut allergy, etc."
                    className="w-full rounded-lg border border-[#e6dfd5] bg-[#faf8f5] px-4 py-2.5 text-sm outline-none focus:border-[#4a5d4e]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#5c4b3c]">
                    Song Request
                  </label>
                  <input
                    type="text"
                    value={songRequest}
                    onChange={(e) => setSongRequest(e.target.value)}
                    placeholder="A song that will get you on the dance floor..."
                    className="w-full rounded-lg border border-[#e6dfd5] bg-[#faf8f5] px-4 py-2.5 text-sm outline-none focus:border-[#4a5d4e]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-full bg-[#4a5d4e] py-3 text-xs font-medium uppercase tracking-[0.2em] text-white transition hover:bg-[#3a4a3e]"
                >
                  Submit Demo RSVP
                </button>
              </form>
            )}
          </div>
        </section>

        <footer className="border-t border-[#e6dfd5] py-10 text-center text-xs text-[#7d7268]">
          Kris &amp; Lauren &bull; 5th June 2027 &bull; The Barns at Hunsbury Hill
        </footer>
      </main>

      {/* Floating Demo Switcher */}
      <div className="fixed right-4 bottom-4 z-50 flex flex-wrap items-center gap-2 rounded-full border border-[#d8cdbc] bg-white/95 p-1.5 shadow-lg backdrop-blur">
        <button
          type="button"
          onClick={() => switchDemoTier('all-day')}
          className={`rounded-full px-3 py-1 text-[11px] font-medium transition ${
            activeInvite.tier === 'all-day'
              ? 'bg-[#4a5d4e] text-white'
              : 'text-[#5c4b3c] hover:bg-[#f4f0e8]'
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
              : 'text-[#5c4b3c] hover:bg-[#f4f0e8]'
          }`}
        >
          Evening
        </button>
        <span className="h-4 w-px bg-[#e6dfd5]" />
        <button
          type="button"
          onClick={replayEnvelope}
          className="rounded-full px-3 py-1 text-[11px] font-medium text-[#4a5d4e] hover:bg-[#f4f0e8]"
        >
          Replay Envelope
        </button>
      </div>
    </div>
  );
}
