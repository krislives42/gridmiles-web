"use client";

import { useState } from "react";
import Link from "next/link";

import SiteLayout from "@/app/components/layouts/SiteLayout";
import SiteFooter from "@/app/components/layouts/SiteFooter";

export default function FeedbackPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [url, setUrl] = useState("");

  const [category, setCategory] =
    useState("General Feedback");

  const [message, setMessage] = useState("");

  const [loading, setLoading] =
    useState(false);

  const [submitted, setSubmitted] =
    useState(false);

  async function handleSubmit(
    e: React.FormEvent
  ) {
    e.preventDefault();

    if (!message.trim()) return;

    setLoading(true);

    try {
      const response = await fetch(
        "/api/feedback",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            name,
            email,
            url,
            category,
            message,
          }),
        }
      );

      if (response.ok) {
        setSubmitted(true);

        setName("");
        setEmail("");
        setUrl("");
        setMessage("");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <SiteLayout>
      <div className="mx-auto max-w-4xl">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-cyan-400"
        >
          ← Back to Home
        </Link>

        <div className="mb-10">
          <div className="mb-3 text-sm font-semibold tracking-widest text-cyan-400">
            GRIDMILES
          </div>

          <h1 className="mb-4 text-5xl font-bold">
            Help Shape GridMiles
          </h1>

          <p className="max-w-3xl text-slate-400">
            GridMiles is actively evolving. If you've
            found a bug, noticed incorrect vehicle
            data, have an idea for a new feature, or
            simply want to share feedback, we'd love
            to hear from you.
          </p>
        </div>
        <div className="mb-8 rounded-2xl border border-cyan-500/25 bg-cyan-500/10 p-6">
  <p className="text-slate-300">
    Recently added:
    <span className="font-medium text-cyan-400">
      Vehicle Hub, advanced filtering, towing search,
      budget filtering and 60+ vehicle profiles. 
    </span>
     Many GridMiles features start as community suggestions.
  </p>
</div>

        {submitted ? (
          <div className="rounded-2xl border border-cyan-500/25 bg-cyan-500/10 p-8">
            <h2 className="mb-3 text-2xl font-bold">
              Thank you for your feedback
            </h2>

            <p className="text-slate-300">
              Your submission has been received and
              will be reviewed as part of future
              GridMiles updates.
            </p>

            <button
              onClick={() =>
                setSubmitted(false)
              }
              className="mt-6 rounded-xl bg-cyan-600 px-5 py-3 font-medium hover:bg-cyan-700"
            >
              Submit Another Response
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-800 bg-slate-900 p-8"
          >
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm text-slate-400">
                  Name (Optional)
                </label>

                <input
                  type="text"
                  value={name}
                  onChange={(e) =>
                    setName(e.target.value)
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-400">
                  Email (Optional)
                </label>

                <input
                  type="email"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3"
                />
              </div>
            </div>

            <div className="mt-6">
              <label className="mb-2 block text-sm text-slate-400">
                Related Page URL (Optional)
              </label>

              <input
                type="text"
                placeholder="/vehicles/bmw-ix-xdrive60"
                value={url}
                onChange={(e) =>
                  setUrl(e.target.value)
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3"
              />
            </div>

            <div className="mt-6">
              <label className="mb-2 block text-sm text-slate-400">
                Category
              </label>

              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value)
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3"
              >
                <option>
                  General Feedback
                </option>

                <option>
                  Vehicle Hub
                </option>

                <option>
                  Vehicle Data
                </option>

                <option>
                  Compare Tool
                </option>

                <option>
                  Recommendation Tool
                </option>

                <option>
                  Running Cost Calculator
                </option>

                <option>
                  Towing & Caravanning
                </option>

                <option>
                  Feature Request
                </option>

                <option>
                  Bug Report
                </option>
              </select>
            </div>

            <div className="mt-6">
              <label className="mb-2 block text-sm text-slate-400">
                Feedback
              </label>

              <textarea
                rows={10}
                required
                value={message}
                onChange={(e) =>
                  setMessage(e.target.value)
                }
                placeholder="Tell us what's working, what isn't, or what you'd like to see added..."
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3"
              />
            </div>

            <div className="mt-8 flex items-center justify-between gap-4">
              <p className="text-sm text-slate-400">
                Every submission is reviewed and
                helps guide future development.
              </p>

              <button
                type="submit"
                disabled={loading}
                className="rounded-xl bg-cyan-600 px-6 py-3 font-medium transition hover:bg-cyan-700 disabled:opacity-50"
              >
                {loading
                  ? "Submitting..."
                  : "Submit Feedback"}
              </button>
            </div>
          </form>
        )}
      </div>

      <SiteFooter />
    </SiteLayout>
  );
}