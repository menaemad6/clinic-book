"use client";

import { useState } from "react";

import type { Slot } from "@/features/booking/core/types";
import CalendarDownloadLink from "@/features/booking/ui/calendar-download-link";

type BookingDetails = {
  status: "confirmed" | "cancelled" | "blocked";
  startAt: string;
  endAt: string;
  doctorName: string;
  doctorPhone: string | null;
  locationName: string;
  locationAddress: string;
  locationMapUrl: string | null;
  serviceName: string;
  durationMin: number;
};

type ManageBookingProps = {
  token: string;
  doctorId: string;
  locationId: string;
  initialAction?: "confirm" | "cancel" | null;
  initialDetails: BookingDetails;
};

type MessageTone = "info" | "error" | "success";

function cairoDate(value: string) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(value));
}

function addDays(value: string, days: number) {
  const date = new Date(`${value}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    timeZone: "Africa/Cairo",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(value));
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat("en", {
    timeZone: "Africa/Cairo",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function formatAppointment(value: string) {
  return new Intl.DateTimeFormat("en", {
    timeZone: "Africa/Cairo",
    dateStyle: "full",
    timeStyle: "short",
  }).format(new Date(value));
}

function chipWeekday(value: string, offset: number) {
  if (offset === 0) return "Today";
  if (offset === 1) return "Tomorrow";
  return new Intl.DateTimeFormat("en", { weekday: "short" }).format(
    new Date(`${value}T12:00:00.000Z`),
  );
}

function chipDay(value: string) {
  return new Intl.DateTimeFormat("en", { day: "numeric", month: "short" }).format(
    new Date(`${value}T12:00:00.000Z`),
  );
}

function slotPeriod(value: string) {
  const hour = Number(
    new Intl.DateTimeFormat("en", {
      timeZone: "Africa/Cairo",
      hour: "2-digit",
      hour12: false,
    }).format(new Date(value)),
  );

  if (hour < 12) return "Morning";
  if (hour < 17) return "Afternoon";
  return "Evening";
}

export default function ManageBooking({
  token,
  doctorId,
  locationId,
  initialAction = null,
  initialDetails,
}: ManageBookingProps) {
  const actionable = initialDetails.status === "confirmed";
  const [details, setDetails] = useState(initialDetails);
  const [selectedDate, setSelectedDate] = useState("");
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [busy, setBusy] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [message, setMessage] = useState(
    initialAction === "confirm" && actionable ? "Your appointment is confirmed." : "",
  );
  const [messageTone, setMessageTone] = useState<MessageTone>(
    initialAction === "confirm" && actionable ? "success" : "info",
  );
  const [confirmCancel, setConfirmCancel] = useState(
    initialAction === "cancel" && actionable,
  );
  const canChange = details.status === "confirmed";
  const today = cairoDate(new Date().toISOString());

  const quickDates = Array.from({ length: 7 }, (_, offset) => {
    const value = addDays(today, offset);
    return { value, offset };
  });
  const slotGroups = ["Morning", "Afternoon", "Evening"]
    .map((label) => ({
      label,
      slots: slots.filter((slot) => slotPeriod(slot.startAt) === label),
    }))
    .filter((group) => group.slots.length > 0);

  function showMessage(text: string, tone: MessageTone = "info") {
    setMessage(text);
    setMessageTone(tone);
  }

  async function loadSlots(date: string) {
    setSelectedDate(date);
    setSlots([]);
    setSelectedSlot("");
    showMessage("");
    if (!date) return;

    setLoadingSlots(true);
    try {
      const query = new URLSearchParams({ doctorId, date });
      const response = await fetch(`/api/availability?${query}`);
      const result = await response.json();
      if (!response.ok) {
        showMessage(result.message || "Unable to load available times.", "error");
        return;
      }
      const nextSlots = Array.isArray(result.slots) ? (result.slots as Slot[]) : [];
      const locationSlots = nextSlots.filter((slot) => slot.locationId === locationId);
      setSlots(locationSlots);
      if (locationSlots.length === 0) {
        showMessage("No available times at this location for this date.");
      }
    } catch {
      showMessage("Unable to connect. Please try again.", "error");
    } finally {
      setLoadingSlots(false);
    }
  }

  async function reschedule() {
    if (!selectedSlot) return;
    setBusy(true);
    showMessage("");
    try {
      const response = await fetch(`/api/bookings/${encodeURIComponent(token)}/reschedule`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ startAt: selectedSlot }),
      });
      const result = await response.json();
      if (!response.ok) {
        if (response.status === 409) await loadSlots(selectedDate);
        showMessage(
          result.message || "That time could not be booked. Choose another time.",
          "error",
        );
        return;
      }
      setDetails((current) => ({
        ...current,
        startAt: result.booking.startAt,
        endAt: result.booking.endAt,
      }));
      setSlots([]);
      setSelectedSlot("");
      setSelectedDate("");
      showMessage("Your appointment has been rescheduled.", "success");
    } catch {
      showMessage("Unable to reschedule. Please try again.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function cancelBooking() {
    setBusy(true);
    showMessage("");
    try {
      const response = await fetch(`/api/bookings/${encodeURIComponent(token)}/cancel`, {
        method: "POST",
      });
      const result = await response.json();
      if (!response.ok) {
        showMessage(result.message || "Unable to cancel this appointment.", "error");
        return;
      }
      setDetails((current) => ({ ...current, status: result.booking.status }));
      setConfirmCancel(false);
      showMessage("Your appointment has been cancelled.", "success");
    } catch {
      showMessage("Unable to cancel. Please try again.", "error");
    } finally {
      setBusy(false);
    }
  }

  const statusLabel =
    details.status === "cancelled"
      ? "Cancelled"
      : details.status === "blocked"
        ? "Unavailable"
        : "Confirmed";
  const statusTone =
    details.status === "cancelled"
      ? "danger"
      : details.status === "blocked"
        ? "neutral"
        : "success";

  return (
    <main className="cb-manage-page">
      <div className="cb-manage-container">
        <header className="cb-manage-header">
          <span className="cb-eyebrow">APPOINTMENT</span>
          <h1 className="cb-manage-title">Manage your booking</h1>
          <p className="cb-manage-description">
            View your appointment details, move it to a new time, or cancel it.
          </p>
        </header>

        <div className="cb-manage-layout">
          <section className="cb-card cb-manage-card" aria-labelledby="booking-details-title">
            <div className="cb-manage-card-header">
              <div>
                <span className="cb-eyebrow">BOOKING DETAILS</span>
                <h2 id="booking-details-title" className="cb-manage-section-title">
                  {details.serviceName}
                </h2>
              </div>
              <span className={`cb-status cb-manage-status cb-status-${statusTone}`}>
                {statusLabel}
              </span>
            </div>

            <div className="cb-manage-when">
              <span className="cb-manage-when-time">{formatTime(details.startAt)}</span>
              <span className="cb-manage-when-date">{formatDate(details.startAt)}</span>
            </div>

            <dl className="cb-manage-details">
              <div>
                <dt>Doctor</dt>
                <dd>{details.doctorName}</dd>
              </div>
              <div>
                <dt>Duration</dt>
                <dd>{details.durationMin} minutes</dd>
              </div>
              <div className="cb-manage-details-full">
                <dt>Location</dt>
                <dd>
                  {details.locationName} · {details.locationAddress}
                </dd>
              </div>
            </dl>

            <div className="cb-manage-actions">
              {canChange ? (
                <CalendarDownloadLink
                  className="cb-manage-secondary"
                  href={`/api/bookings/${encodeURIComponent(token)}/calendar`}
                />
              ) : null}
              {details.locationMapUrl ? (
                <a
                  className="cb-manage-secondary"
                  href={details.locationMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Directions
                </a>
              ) : null}
              {details.doctorPhone ? (
                <a className="cb-manage-secondary" href={`tel:${details.doctorPhone}`}>
                  Call clinic
                </a>
              ) : null}
            </div>
          </section>

          {canChange ? (
            <section className="cb-card cb-manage-card" aria-labelledby="reschedule-title">
              <span className="cb-eyebrow">RESCHEDULE</span>
              <h2 id="reschedule-title" className="cb-manage-section-title">
                Change your appointment
              </h2>
              <p className="cb-manage-description">
                Pick a new date and an available time at the same location.
              </p>

              <div className="cb-manage-field">
                <div className="cb-manage-field-head">
                  <label htmlFor="manage-date">New appointment date</label>
                  <span>Africa/Cairo</span>
                </div>
                <div className="cb-date-chips" role="group" aria-label="Quick dates">
                  {quickDates.map(({ value, offset }) => (
                    <button
                      key={value}
                      type="button"
                      className={`cb-date-chip${selectedDate === value ? " is-selected" : ""}`}
                      aria-pressed={selectedDate === value}
                      onClick={() => loadSlots(value)}
                      disabled={busy || loadingSlots}
                    >
                      <span>{chipWeekday(value, offset)}</span>
                      <strong>{chipDay(value)}</strong>
                    </button>
                  ))}
                </div>
                <input
                  id="manage-date"
                  type="date"
                  min={today}
                  max={addDays(today, 30)}
                  value={selectedDate}
                  onChange={(event) => loadSlots(event.target.value)}
                  disabled={busy || loadingSlots}
                />
              </div>

              {loadingSlots ? (
                <div className="cb-slot-skeleton" aria-hidden="true">
                  {[0, 1, 2, 3, 4, 5].map((item) => (
                    <span key={item} />
                  ))}
                </div>
              ) : null}

              {!loadingSlots && slotGroups.length > 0 ? (
                <div className="cb-slot-groups">
                  {slotGroups.map((group) => (
                    <div className="cb-slot-group" key={group.label}>
                      <span className="cb-slot-group-title">{group.label}</span>
                      <div className="cb-booking-slots cb-manage-slots">
                        {group.slots.map((slot) => (
                          <button
                            className={`cb-booking-slot${
                              selectedSlot === slot.startAt ? " is-selected" : ""
                            }`}
                            key={slot.startAt}
                            type="button"
                            aria-pressed={selectedSlot === slot.startAt}
                            onClick={() => setSelectedSlot(slot.startAt)}
                            disabled={busy}
                          >
                            {formatTime(slot.startAt)}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}

              {!loadingSlots && selectedDate && slotGroups.length === 0 ? (
                <div className="cb-slot-empty">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
                    <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.5" />
                    <path
                      d="M12 8v4.5l3 1.8"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <p>No times left on this date. Try another day.</p>
                </div>
              ) : null}

              {selectedSlot ? (
                <div className="cb-manage-summary">
                  <span>New appointment</span>
                  <strong>
                    {formatDate(selectedSlot)} · {formatTime(selectedSlot)}
                  </strong>
                </div>
              ) : null}

              <button
                className="cb-manage-primary"
                type="button"
                onClick={reschedule}
                disabled={busy || loadingSlots || !selectedSlot}
              >
                {busy ? "Saving..." : "Confirm new appointment"}
              </button>
            </section>
          ) : (
            <section className="cb-card cb-manage-card cb-manage-closed">
              <span className="cb-eyebrow">APPOINTMENT CLOSED</span>
              <h2 className="cb-manage-section-title">This booking can no longer be changed</h2>
              <p className="cb-manage-description">
                The appointment is cancelled. Contact the clinic if you need a new appointment.
              </p>
              {details.doctorPhone ? (
                <a className="cb-manage-secondary" href={`tel:${details.doctorPhone}`}>
                  Call clinic
                </a>
              ) : null}
            </section>
          )}
        </div>

        {canChange ? (
          <section className="cb-card cb-manage-card cb-manage-danger-card">
            <div>
              <span className="cb-eyebrow">CANCELLATION</span>
              <h2 className="cb-manage-section-title">Cancel appointment</h2>
              <p className="cb-manage-description">
                Cancel this appointment if you no longer need it. This frees the time for another
                patient.
              </p>
            </div>
            <button
              className="cb-manage-danger"
              type="button"
              onClick={() => setConfirmCancel(true)}
              disabled={busy}
            >
              Cancel appointment
            </button>
          </section>
        ) : null}

        {message ? (
          <p
            className={`cb-booking-message cb-booking-message-${messageTone}`}
            role={messageTone === "error" ? "alert" : "status"}
          >
            {message}
          </p>
        ) : null}

        {confirmCancel ? (
          <div
            className="cb-manage-overlay"
            role="presentation"
            onMouseDown={() => setConfirmCancel(false)}
          >
            <section
              className="cb-manage-dialog cb-card"
              role="dialog"
              aria-modal="true"
              aria-labelledby="cancel-dialog-title"
              onMouseDown={(event) => event.stopPropagation()}
            >
              <span className="cb-status cb-status-warning">Confirmation required</span>
              <h2 id="cancel-dialog-title" className="cb-manage-section-title">
                Cancel this appointment?
              </h2>
              <p className="cb-manage-description">
                This will release{" "}
                <strong>{formatAppointment(details.startAt)}</strong> so another patient can book
                it.
              </p>
              <div className="cb-manage-dialog-actions">
                <button
                  className="cb-manage-secondary"
                  type="button"
                  onClick={() => setConfirmCancel(false)}
                  disabled={busy}
                >
                  Go back
                </button>
                <button
                  className="cb-manage-danger"
                  type="button"
                  onClick={cancelBooking}
                  disabled={busy}
                >
                  {busy ? "Cancelling..." : "Confirm cancellation"}
                </button>
              </div>
            </section>
          </div>
        ) : null}
      </div>
    </main>
  );
}
