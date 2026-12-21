"use client";

import { useSearchParams } from "next/navigation";

export default function EnquiryStatusBanner() {
  const searchParams = useSearchParams();
  const submitted = searchParams.get("submitted") === "1";
  const error = searchParams.get("error");
  const ref = searchParams.get("ref");

  if (submitted) {
    return (
      <div className="mt-5 rounded-xl border border-teal-400/40 bg-teal-500/10 px-4 py-3 text-sm text-teal-200">
        Enquiry logged{ref ? ` (ref: ${ref})` : ""}. We&apos;ll follow up with a tailored pilot
        scope.
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-5 rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
        {error === "invalid"
          ? "Please check your name, work email, and company name and try again."
          : "Could not save your enquiry right now. Please try again in a moment."}
      </div>
    );
  }

  return null;
}
