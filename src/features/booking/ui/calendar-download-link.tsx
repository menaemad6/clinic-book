"use client";

import { useState } from "react";
import type { MouseEvent } from "react";

type CalendarDownloadLinkProps = {
  href: string;
  className: string;
};

export default function CalendarDownloadLink({ href, className }: CalendarDownloadLinkProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function downloadCalendar(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(href);
      if (!response.ok || !response.headers.get("content-type")?.toLowerCase().startsWith("text/calendar")) {
        throw new Error("Calendar download unavailable.");
      }

      const objectUrl = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = "appointment.ics";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch {
      setError("Unable to download the calendar. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <a className={className} href={href} download onClick={downloadCalendar} aria-busy={loading}>
        Add to calendar
      </a>
      {error ? (
        <span className="cb-booking-message cb-booking-message-error" role="alert">
          {error}
        </span>
      ) : null}
    </>
  );
}
