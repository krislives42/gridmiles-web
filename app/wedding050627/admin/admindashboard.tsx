'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  DEFAULT_ADMIN_DATA,
  loadAdminData,
  saveAdminData,
  type GuestTier,
  type QuestionType,
  type WeddingAdminData,
} from './admin-store';
import '../wedding.css';

type AdminTab = 'overview' | 'content' | 'rsvp' | 'seating';

export default function AdminDashboard() {
  const [data, setData] = useState<WeddingAdminData>(DEFAULT_ADMIN_DATA);
  const [tab, setTab] = useState<AdminTab>('overview');
  const [savedNotice, setSavedNotice] = useState(false);

  // New RSVP Question form state
  const [newQLabel, setNewQLabel] = useState('');
  const [newQType, setNewQType] = useState<QuestionType>('text');
  const [newQOptions, setNewQOptions] = useState('');
  const [newQAppliesTo, setNewQAppliesTo] = useState<'all' | GuestTier>('all');
  const [newQRequired, setNewQRequired] = useState(false);

  // New Table form state
  const [newTableName, setNewTableName] = useState('');
  const [newTableCapacity, setNewTableCapacity] = useState(8);
  const [newTableShape, setNewTableShape] = useState<'round' | 'long'>('round');

  // New Timeline item state
  const [newTime, setNewTime] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newTier, setNewTier] = useState<'all-day' | 'evening' | 'both'>('both');

  useEffect(() => {
    setData(loadAdminData());
  }, []);

  const persist = (next: WeddingAdminData) => {
    setData(next);
    saveAdminData(next);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  // KPI metrics
  const totalGuests = data.guests.length;
  const acceptedCount = data.guests.filter((g) => g.rsvpStatus === 'accepted').length;
  const pendingCount = data.guests.filter((g) => g.rsvpStatus === 'pending').length;
  const allDayAccepted = data.guests.filter(
    (g) => g.tier === 'all-day' && g.rsvpStatus === 'accepted'
  );
  const unassignedAllDay = allDayAccepted.filter((g) => !g.tableId);

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQLabel.trim()) return;
    const options =
      newQType === 'select'
        ? newQOptions
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : undefined;

    persist({
      ...data,
      questions: [
        ...data.questions,
        {
          id: `q-${Date.now()}`,
          label: newQLabel.trim(),
          type: newQType,
          options,
          required: newQRequired,
          appliesTo: newQAppliesTo,
        },
      ],
    });
    setNewQLabel('');
    setNewQOptions('');
    setNewQRequired(false);
  };

  const handleDeleteQuestion = (id: string) => {
    persist({
      ...data,
      questions: data.questions.filter((q) => q.id !== id),
    });
  };

  const handleAddTimelineItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTime.trim() || !newTitle.trim()) return;
    persist({
      ...data,
      content: {
        ...data.content,
        timeline: [
          ...data.content.timeline,
          {
            id: `t-${Date.now()}`,
            time: newTime.trim(),
            title: newTitle.trim(),
            description: newDesc.trim(),
            tier: newTier,
          },
        ],
      },
    });
    setNewTime('');
    setNewTitle('');
    setNewDesc('');
  };

  const handleDeleteTimelineItem = (id: string) => {
    persist({
      ...data,
      content: {
        ...data.content,
        timeline: data.content.timeline.filter((t) => t.id !== id),
      },
    });
  };

  const handleAddTable = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTableName.trim()) return;
    persist({
      ...data,
      tables: [
        ...data.tables,
        {
          id: `tbl-${Date.now()}`,
          name: newTableName.trim(),
          capacity: Number(newTableCapacity) || 8,
          shape: newTableShape,
        },
      ],
    });
    setNewTableName('');
  };

  const handleAssignSeat = (guestId: string, tableId: string) => {
    persist({
      ...data,
      guests: data.guests.map((g) =>
        g.id === guestId ? { ...g, tableId: tableId || null } : g
      ),
    });
  };

  return (
    <div className="wedding-root min-h-screen pb-20">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[#e6dfd5] bg-[#faf8f5]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#8c7a9e]">
              Couple Planning Console
            </p>
            <h1 className="wedding-serif text-2xl font-medium text-[#2f3e33]">
              Kris <span className="italic text-[#c2a878]">&amp;</span> Lauren — Admin
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {savedNotice && (
              <span className="rounded-full bg-[#e6efe7] px-3 py-1 text-[11px] font-medium text-[#4a5d4e]">
                Saved locally
              </span>
            )}
            <Link
              href="/wedding050627"
              className="rounded-full border border-[#d8cdbc] bg-white px-4 py-1.5 text-xs font-medium text-[#2f3e33] transition hover:bg-[#f4f0e8]"
            >
              View Live Invite ↗
            </Link>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-6 pb-3">
          {(
            [
              ['overview', 'Overview'],
              ['content', 'Site Details & Schedule'],
              ['rsvp', 'RSVP Questions'],
              ['seating', 'Seating Plan'],
            ] as [AdminTab, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-medium transition ${
                tab === key
                  ? 'bg-[#2f3e33] text-white'
                  : 'border border-[#e6dfd5] bg-white/80 text-[#5c4b3c] hover:bg-[#f4f0e8]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 pt-8">
        {/* ================= OVERVIEW TAB ================= */}
        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-4">
              {[
                { label: 'Total Guests', value: totalGuests },
                { label: 'Accepted', value: acceptedCount },
                { label: 'Awaiting Reply', value: pendingCount },
                { label: 'Unseated (All-Day)', value: unassignedAllDay.length },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-[#e6dfd5] bg-white/90 p-5"
                >
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#8c7a9e]">
                    {stat.label}
                  </p>
                  <p className="wedding-serif mt-2 text-4xl font-medium text-[#2f3e33]">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-[#e6dfd5] bg-white/90 p-6">
              <h2 className="wedding-serif text-2xl text-[#2f3e33]">Guest Snapshot</h2>
              <p className="mt-1 text-xs text-[#5c4b3c]">
                Demo records stored in your browser. Ready to wire to Supabase once you lock in your domain.
              </p>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#e6dfd5] text-[10px] uppercase tracking-wider text-[#8c7a9e]">
                      <th className="py-2 pr-4">Name</th>
                      <th className="py-2 pr-4">Party / Code</th>
                      <th className="py-2 pr-4">Tier</th>
                      <th className="py-2 pr-4">RSVP</th>
                      <th className="py-2">Dietary</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f1ece4]">
                    {data.guests.map((g) => (
                      <tr key={g.id}>
                        <td className="py-3 pr-4 font-medium text-[#2c2825]">{g.name}</td>
                        <td className="py-3 pr-4 text-[#5c4b3c]">
                          {g.partyName} <span className="text-[#8c7a9e]">({g.code})</span>
                        </td>
                        <td className="py-3 pr-4 uppercase text-[#4a5d4e]">{g.tier}</td>
                        <td className="py-3 pr-4">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium capitalize ${
                              g.rsvpStatus === 'accepted'
                                ? 'bg-[#e6efe7] text-[#4a5d4e]'
                                : g.rsvpStatus === 'declined'
                                  ? 'bg-rose-50 text-rose-700'
                                  : 'bg-[#f4f0e8] text-[#5c4b3c]'
                            }`}
                          >
                            {g.rsvpStatus}
                          </span>
                        </td>
                        <td className="py-3 text-[#5c4b3c]">{g.dietary || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================= SITE DETAILS & SCHEDULE TAB ================= */}
        {tab === 'content' && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-4 rounded-xl border border-[#e6dfd5] bg-white/90 p-6">
              <h2 className="wedding-serif text-2xl text-[#2f3e33]">Section Copy</h2>
              {(
                [
                  ['venueName', 'Venue Name'],
                  ['venueAddress', 'Venue Address'],
                  ['dateLabel', 'Wedding Date'],
                  ['dressCodeTitle', 'Dress Code Title'],
                  ['dressCodeNote', 'Dress Code Note'],
                  ['carriagesTime', 'Carriages Time'],
                  ['carriagesNote', 'Carriages Note'],
                ] as [keyof typeof data.content, string][]
              ).map(([field, label]) => (
                <div key={field}>
                  <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-[#5c4b3c]">
                    {label}
                  </label>
                  <input
                    type="text"
                    value={data.content[field] as string}
                    onChange={(e) =>
                      persist({
                        ...data,
                        content: { ...data.content, [field]: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-[#e6dfd5] bg-[#faf8f5] px-3 py-2 text-sm outline-none focus:border-[#4a5d4e]"
                  />
                </div>
              ))}
            </div>

            <div className="space-y-4 rounded-xl border border-[#e6dfd5] bg-white/90 p-6">
              <h2 className="wedding-serif text-2xl text-[#2f3e33]">Order of the Day</h2>
              <div className="space-y-2">
                {data.content.timeline.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-3 rounded-lg border border-[#e6dfd5] bg-[#faf8f5] p-3"
                  >
                    <div>
                      <p className="text-xs font-medium text-[#2f3e33]">
                        {item.time} — {item.title}{' '}
                        <span className="ml-1 rounded bg-white px-1.5 py-0.5 text-[10px] uppercase text-[#8c7a9e]">
                          {item.tier}
                        </span>
                      </p>
                      <p className="mt-0.5 text-xs text-[#5c4b3c]">{item.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteTimelineItem(item.id)}
                      className="text-xs text-rose-700 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddTimelineItem} className="space-y-2 border-t border-[#e6dfd5] pt-4">
                <p className="text-[11px] font-medium uppercase tracking-wider text-[#4a5d4e]">
                  Add Schedule Item
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    placeholder="Time (e.g. 5:30 PM)"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="rounded-lg border border-[#e6dfd5] bg-[#faf8f5] px-3 py-1.5 text-xs outline-none"
                  />
                  <input
                    placeholder="Title"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="col-span-2 rounded-lg border border-[#e6dfd5] bg-[#faf8f5] px-3 py-1.5 text-xs outline-none"
                  />
                </div>
                <input
                  placeholder="Short description..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full rounded-lg border border-[#e6dfd5] bg-[#faf8f5] px-3 py-1.5 text-xs outline-none"
                />
                <div className="flex items-center gap-2">
                  <select
                    value={newTier}
                    onChange={(e) =>
                      setNewTier(e.target.value as 'all-day' | 'evening' | 'both')
                    }
                    className="rounded-lg border border-[#e6dfd5] bg-[#faf8f5] px-3 py-1.5 text-xs"
                  >
                    <option value="all-day">All-Day Only</option>
                    <option value="evening">Evening Only</option>
                    <option value="both">Both Tiers</option>
                  </select>
                  <button
                    type="submit"
                    className="rounded-full bg-[#4a5d4e] px-4 py-1.5 text-xs font-medium text-white"
                  >
                    + Add Item
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ================= RSVP QUESTIONS BUILDER TAB ================= */}
        {tab === 'rsvp' && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-3 rounded-xl border border-[#e6dfd5] bg-white/90 p-6">
              <h2 className="wedding-serif text-2xl text-[#2f3e33]">Active RSVP Questions</h2>
              {data.questions.map((q) => (
                <div
                  key={q.id}
                  className="flex items-start justify-between gap-3 rounded-lg border border-[#e6dfd5] bg-[#faf8f5] p-4"
                >
                  <div>
                    <p className="text-sm font-medium text-[#2c2825]">
                      {q.label}{' '}
                      {q.required && <span className="text-rose-600">*</span>}
                    </p>
                    <p className="mt-0.5 text-[11px] uppercase tracking-wider text-[#8c7a9e]">
                      Type: {q.type} &bull; Shown to: {q.appliesTo}
                    </p>
                    {q.options && q.options.length > 0 && (
                      <p className="mt-1 text-xs text-[#5c4b3c]">
                        Options: {q.options.join(', ')}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteQuestion(q.id)}
                    className="text-xs text-rose-700 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleAddQuestion}
              className="space-y-4 rounded-xl border border-[#e6dfd5] bg-white/90 p-6"
            >
              <h2 className="wedding-serif text-2xl text-[#2f3e33]">Add Custom Question</h2>
              <div>
                <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-[#5c4b3c]">
                  Question Label
                </label>
                <input
                  type="text"
                  required
                  value={newQLabel}
                  onChange={(e) => setNewQLabel(e.target.value)}
                  placeholder="e.g. Do you need a highchair or kids meal?"
                  className="w-full rounded-lg border border-[#e6dfd5] bg-[#faf8f5] px-3 py-2 text-sm outline-none focus:border-[#4a5d4e]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-[#5c4b3c]">
                    Input Type
                  </label>
                  <select
                    value={newQType}
                    onChange={(e) => setNewQType(e.target.value as QuestionType)}
                    className="w-full rounded-lg border border-[#e6dfd5] bg-[#faf8f5] px-3 py-2 text-sm"
                  >
                    <option value="text">Short Text</option>
                    <option value="textarea">Long Text</option>
                    <option value="select">Dropdown Choice</option>
                    <option value="checkbox">Yes / No Checkbox</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-[#5c4b3c]">
                    Who sees this?
                  </label>
                  <select
                    value={newQAppliesTo}
                    onChange={(e) =>
                      setNewQAppliesTo(e.target.value as 'all' | GuestTier)
                    }
                    className="w-full rounded-lg border border-[#e6dfd5] bg-[#faf8f5] px-3 py-2 text-sm"
                  >
                    <option value="all">All Guests</option>
                    <option value="all-day">All-Day Only</option>
                    <option value="evening">Evening Only</option>
                  </select>
                </div>
              </div>

              {newQType === 'select' && (
                <div>
                  <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-[#5c4b3c]">
                    Dropdown Options (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={newQOptions}
                    onChange={(e) => setNewQOptions(e.target.value)}
                    placeholder="Beef, Chicken, Vegan Wellington"
                    className="w-full rounded-lg border border-[#e6dfd5] bg-[#faf8f5] px-3 py-2 text-sm outline-none"
                  />
                </div>
              )}

              <label className="flex items-center gap-2 text-xs text-[#5c4b3c]">
                <input
                  type="checkbox"
                  checked={newQRequired}
                  onChange={(e) => setNewQRequired(e.target.checked)}
                />
                Required question
              </label>

              <button
                type="submit"
                className="w-full rounded-full bg-[#4a5d4e] py-2.5 text-xs font-medium uppercase tracking-[0.2em] text-white"
              >
                + Add Question to RSVP
              </button>
            </form>
          </div>
        )}

        {/* ================= SEATING PLAN TAB ================= */}
        {tab === 'seating' && (
          <div className="space-y-6">
            {/* Add Table Bar */}
            <form
              onSubmit={handleAddTable}
              className="flex flex-wrap items-end gap-3 rounded-xl border border-[#e6dfd5] bg-white/90 p-5"
            >
              <div className="flex-1 min-w-[200px]">
                <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-[#5c4b3c]">
                  Table Name
                </label>
                <input
                  type="text"
                  required
                  value={newTableName}
                  onChange={(e) => setNewTableName(e.target.value)}
                  placeholder="e.g. Table 3 — Wild Thyme"
                  className="w-full rounded-lg border border-[#e6dfd5] bg-[#faf8f5] px-3 py-2 text-sm outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-[#5c4b3c]">
                  Seats
                </label>
                <input
                  type="number"
                  min={2}
                  max={24}
                  value={newTableCapacity}
                  onChange={(e) => setNewTableCapacity(Number(e.target.value))}
                  className="w-24 rounded-lg border border-[#e6dfd5] bg-[#faf8f5] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-[#5c4b3c]">
                  Shape
                </label>
                <select
                  value={newTableShape}
                  onChange={(e) => setNewTableShape(e.target.value as 'round' | 'long')}
                  className="rounded-lg border border-[#e6dfd5] bg-[#faf8f5] px-3 py-2 text-sm"
                >
                  <option value="round">Round</option>
                  <option value="long">Long / Trestle</option>
                </select>
              </div>
              <button
                type="submit"
                className="rounded-full bg-[#4a5d4e] px-5 py-2.5 text-xs font-medium text-white"
              >
                + Add Table
              </button>
            </form>

            {/* Tables Grid */}
            <div className="grid gap-4 md:grid-cols-3">
              {data.tables.map((tbl) => {
                const seated = data.guests.filter((g) => g.tableId === tbl.id);
                const overCapacity = seated.length > tbl.capacity;
                return (
                  <div
                    key={tbl.id}
                    className={`rounded-xl border p-5 ${
                      overCapacity
                        ? 'border-rose-300 bg-rose-50/40'
                        : 'border-[#e6dfd5] bg-white/90'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="wedding-serif text-xl font-medium text-[#2f3e33]">
                        {tbl.name}
                      </h3>
                      <span className="rounded-full bg-[#f4f0e8] px-2.5 py-0.5 text-[10px] font-medium text-[#5c4b3c]">
                        {seated.length} / {tbl.capacity}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[10px] uppercase tracking-wider text-[#8c7a9e]">
                      {tbl.shape} table
                    </p>

                    <ul className="mt-4 space-y-1.5 text-xs">
                      {seated.length === 0 ? (
                        <li className="italic text-[#9b9084]">No guests seated yet</li>
                      ) : (
                        seated.map((g) => (
                          <li
                            key={g.id}
                            className="flex items-center justify-between rounded-md bg-[#faf8f5] px-3 py-1.5"
                          >
                            <span>
                              {g.name}
                              {g.dietary && (
                                <span className="ml-1.5 text-[10px] text-[#8c7a9e]">
                                  ({g.dietary})
                                </span>
                              )}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleAssignSeat(g.id, '')}
                              className="text-[10px] text-rose-700 hover:underline"
                            >
                              Unseat
                            </button>
                          </li>
                        ))
                      )}
                    </ul>
                  </div>
                );
              })}
            </div>

            {/* Guest Seating Assignment Table */}
            <div className="rounded-xl border border-[#e6dfd5] bg-white/90 p-6">
              <h3 className="wedding-serif text-xl text-[#2f3e33]">
                Assign Accepted All-Day Guests
              </h3>
              <div className="mt-3 divide-y divide-[#f1ece4]">
                {allDayAccepted.map((g) => (
                  <div
                    key={g.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
                  >
                    <div>
                      <span className="font-medium text-[#2c2825]">{g.name}</span>
                      <span className="ml-2 text-[#8c7a9e]">{g.partyName}</span>
                    </div>
                    <select
                      value={g.tableId || ''}
                      onChange={(e) => handleAssignSeat(g.id, e.target.value)}
                      className="rounded-lg border border-[#e6dfd5] bg-[#faf8f5] px-3 py-1.5 text-xs"
                    >
                      <option value="">Unassigned</option>
                      {data.tables.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
