"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const TOOLS = [
  {
    href: "/route-estimator",
    title: "Route & Towing Planner",
    description: "UK postcode trips, caravan range & rapid chargers",
  },
  {
    href: "/towing-matcher",
    title: "Caravan Outfit Matcher",
    description: "Free 85% kerbweight ratio, plated tow limit & range check",
  },
  {
    href: "/calculator",
    title: "Running Cost Calculator",
    description: "Home smart tariffs vs public rapid charging costs",
  },
  {
    href: "/company-car-bik",
    title: "Company Car & BiK Calculator",
    description: "2026/27–2029/30 BiK tax, salary sacrifice & 4-yr TCO",
  },
];

export default function ToolsMenu() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex cursor-pointer items-center gap-1 whitespace-nowrap text-slate-300 transition hover:text-cyan-400"
      >
        <span>Tools</span>
        <span
          className={`text-xs transition-transform ${open ? "rotate-180 text-cyan-400" : ""}`}
        >
          ▾
        </span>
      </button>

      {open && (
        <div className="absolute left-0 z-50 mt-3 w-72 rounded-2xl border border-slate-800 bg-slate-900/95 p-2 shadow-2xl shadow-black/80 backdrop-blur-md">
          {TOOLS.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              onClick={() => setOpen(false)}
              className="block rounded-xl px-3.5 py-2.5 transition hover:bg-slate-800/90"
            >
              <div className="text-sm font-semibold text-white">
                {tool.title}
              </div>
              <div className="mt-0.5 text-xs text-slate-400">
                {tool.description}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
