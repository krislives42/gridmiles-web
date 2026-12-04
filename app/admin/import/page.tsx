"use client";

import { useState } from "react";
import { supabase } from "@/app/lib/supabase/client";
import { useRouter } from "next/navigation";

import SiteLayout from "@/app/components/layouts/SiteLayout";
import SiteFooter from "@/app/components/layouts/SiteFooter";
import { revalidateVehicleCache } from "@/app/admin/actions";

const exampleTemplate = `[
  {
    "slug": "volkswagen-id-polo-pro",
    "make": "Volkswagen",
    "model": "ID.Polo",
    "variant": "Pro",
    "body_type": "Hatchback",
    "year": 2027,

    "price": 32995,
    "estimated_used_price": 21995,

    "battery_size": 56,

    "range_wltp": 265,
    "range_real": 225,

    "efficiency": 4.0,

    "ac_charge": 11,
    "dc_charge": 135,

    "power_bhp": 204,
    "torque_nm": 310,

    "drive_type": "FWD",

    "tow_limit": null,

    "boot_space": 350,

    "seats": 5,

    "acceleration_062": 7.4,

    "vehicle_length": 4100,
    "vehicle_width": 1800,
    "vehicle_height": 1500
  }
]`;

export default function VehicleImportPage() {
  const router = useRouter();
  const [jsonText, setJsonText] = useState("");
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [validationResult, setValidationResult] = useState("");
  const [importResult, setImportResult] = useState("");
  const [valid, setValid] = useState(false);
  const [importing, setImporting] = useState(false);
  const [copied, setCopied] = useState(false);

  function clearJson() {
    if (!confirm("Clear all JSON and results?")) {
      return;
    }

    setJsonText("");
    setVehicles([]);
    setValidationResult("");
    setImportResult("");
    setValid(false);
  }

  function validateJson() {
    setImportResult("");
    setValidationResult("");
    setValid(false);
    setVehicles([]);

    try {
      const parsed = JSON.parse(jsonText);

      if (!Array.isArray(parsed)) {
        setValidationResult("❌ JSON must contain an array of vehicles.");
        return;
      }

      if (parsed.length === 0) {
        setValidationResult("❌ JSON array is empty.");
        return;
      }

      const normalised = parsed.map((v) => ({
        ...v,
        slug: typeof v.slug === "string" ? v.slug.trim().toLowerCase() : "",
        make: typeof v.make === "string" ? v.make.trim() : "",
        model: typeof v.model === "string" ? v.model.trim() : "",
        variant: typeof v.variant === "string" ? v.variant.trim() : "",
      }));

      const missing = normalised.filter(
        (v) => !v.slug || !v.make || !v.model || !v.variant
      );

      if (missing.length > 0) {
        setValidationResult(
          `❌ ${missing.length} vehicle(s) missing required fields (slug, make, model, variant).`
        );
        return;
      }

      const seenSlugs = new Set<string>();
      const duplicateSlugs = new Set<string>();

      for (const v of normalised) {
        if (seenSlugs.has(v.slug)) {
          duplicateSlugs.add(v.slug);
        }
        seenSlugs.add(v.slug);
      }

      if (duplicateSlugs.size > 0) {
        setValidationResult(
          `❌ Duplicate slug(s) found in JSON: ${[...duplicateSlugs].join(", ")}`
        );
        return;
      }

      setVehicles(normalised);
      setValidationResult(
        `✅ Validation Passed - ${normalised.length} vehicle(s) found`
      );
      setValid(true);
    } catch {
      setValidationResult("❌ Invalid JSON");
    }
  }

  async function importVehicles() {
    try {
      setImporting(true);
      setImportResult("");

      const slugs = vehicles.map((v) => v.slug);
      const { data: existingVehicles, error: lookupError } = await supabase
        .from("vehicles")
        .select("slug")
        .in("slug", slugs);

      if (lookupError) {
        setImportResult(
          `❌ Failed to check existing vehicles: ${lookupError.message}`
        );
        return;
      }

      const existingSlugs = new Set(
        existingVehicles?.map((v) => v.slug) ?? []
      );

      const newCount = vehicles.filter((v) => !existingSlugs.has(v.slug)).length;
      const updateCount = vehicles.filter((v) =>
        existingSlugs.has(v.slug)
      ).length;

      const { error } = await supabase.from("vehicles").upsert(vehicles, {
        onConflict: "slug",
      });

      if (error) {
        setImportResult(`❌ Import failed: ${error.message}`);
        return;
      }

      await revalidateVehicleCache(slugs);

      setImportResult(
        `✅ ${newCount} new vehicle(s) added, ${updateCount} vehicle(s) updated (cache refreshed)`
      );
    } finally {
      setImporting(false);
    }
  }

  async function copyTemplate() {
    await navigator.clipboard.writeText(exampleTemplate);

    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 3000);
  }

  return (
    <SiteLayout>
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold">Vehicle JSON Import</h1>

            <p className="text-slate-400">
              Import one or many vehicles into GridMiles.
            </p>
          </div>

          <button
            onClick={() => router.push("/admin/vehicles")}
            className="rounded-xl border border-slate-700 px-4 py-2 hover:bg-slate-800"
          >
            Back
          </button>
        </div>

        <div className="mb-4 flex gap-4">
          <button
            onClick={copyTemplate}
            className="cursor-pointer rounded-xl bg-slate-700 px-4 py-2 font-medium transition-colors hover:bg-slate-600"
          >
            Copy Template
          </button>
          {copied && (
            <p className="mt-2 text-sm text-emerald-400">
              ✅ Template copied to clipboard
            </p>
          )}
        </div>

        <p className="mb-4 text-sm text-slate-400">
          Copy the GridMiles template and paste it into ChatGPT, Gemini, Claude
          or Copilot. Ask the AI to create additional EVs using the same format.
        </p>

        <div className="rounded-2xl border border-slate-800 p-6">
          <textarea
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            placeholder="Paste vehicle JSON here..."
            className="h-[500px] w-full rounded-xl border border-slate-700 bg-slate-900 p-4 font-mono text-sm"
          />

          <div className="mt-4 flex gap-4">
            <button
              onClick={validateJson}
              className="cursor-pointer rounded-xl bg-cyan-600 px-6 py-3 font-medium hover:bg-cyan-700"
            >
              Validate
            </button>

            <button
              onClick={importVehicles}
              disabled={!valid || importing}
              className="cursor-pointer rounded-xl bg-emerald-600 px-6 py-3 font-medium hover:bg-emerald-700 disabled:opacity-50"
            >
              {importing ? "Importing..." : "Import"}
            </button>

            <button
              onClick={clearJson}
              className="cursor-pointer rounded-xl bg-red-600 px-6 py-3 font-medium hover:bg-red-700"
            >
              Clear
            </button>
          </div>

          {validationResult && (
            <div className="mt-6 rounded-xl border border-slate-800 p-4">
              {validationResult}
            </div>
          )}

          {importResult && (
            <div className="mt-4 rounded-xl border border-slate-800 p-4">
              {importResult}
            </div>
          )}
        </div>

        {vehicles.length > 0 && (
          <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-800">
            <table className="w-full">
              <thead className="bg-slate-900">
                <tr>
                  <th className="p-4 text-left">Make</th>
                  <th className="p-4 text-left">Model</th>
                  <th className="p-4 text-left">Variant</th>
                  <th className="p-4 text-left">Price</th>
                </tr>
              </thead>

              <tbody>
                {vehicles.map((vehicle) => (
                  <tr
                    key={vehicle.slug}
                    className="border-t border-slate-800"
                  >
                    <td className="p-4">{vehicle.make}</td>
                    <td className="p-4">{vehicle.model}</td>
                    <td className="p-4">{vehicle.variant}</td>
                    <td className="p-4">
                      £{vehicle.price?.toLocaleString() ?? "N/A"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <SiteFooter />
    </SiteLayout>
  );
}
