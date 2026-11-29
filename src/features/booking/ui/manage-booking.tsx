"use client";

import { useState } from "react";
import type { Slot } from "@/features/booking/core/types";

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
  initialDetails: BookingDetails;
};

function cairoDate(value: string) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(value));
}

function formatAppointment(value: string) {
  return new Intl.DateTimeFormat("en", {
    timeZone: "Africa/Cairo",
    dateStyle: "full",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function ManageBooking({
  token,
  doctorId,
  locationId,
  initialDetails,
}: ManageBookingProps) {
  const [details, setDetails] = useState(initialDetails);
  const [selectedDate, setSelectedDate] = useState("");
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [confirmCancel, setConfirmCancel] = useState(false);
  const canChange = details.status === "confirmed";

  async function loadSlots(date: string) {
    setSelectedDate(date);
    setSlots([]);
    setSelectedSlot("");
    setMessage("");
    if (!date) return;

    setBusy(true);
    try {
      const query = new URLSearchParams({ doctorId, date });
      const response = await fetch(`/api/availability?${query}`);
      const result = await response.json();
      if (!response.ok) {
        setMessage(result.message || "Unable to load available times.");
        return;
      }
      const nextSlots = Array.isArray(result.slots) ? (result.slots as Slot[]) : [];
      const locationSlots = nextSlots.filter((slot) => slot.locationId === locationId);
      setSlots(locationSlots);
      if (locationSlots.length === 0)
        setMessage("No available times at this location for this date.");
    } catch {
      setMessage("Unable to connect. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function reschedule() {
    if (!selectedSlot) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/bookings/${encodeURIComponent(token)}/reschedule`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ startAt: selectedSlot }),
      });
      const result = await response.json();
      if (!response.ok) {
        if (response.status === 409) await loadSlots(selectedDate);
        setMessage(result.message || "That time could not be booked. Choose another time.");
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
      setMessage("Your appointment has been rescheduled.");
    } catch {
      setMessage("Unable to reschedule. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function cancelBooking() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/bookings/${encodeURIComponent(token)}/cancel`, {
        method: "POST",
      });
      const result = await response.json();
      if (!response.ok) {
        setMessage(result.message || "Unable to cancel this appointment.");
        return;
      }
      setDetails((current) => ({ ...current, status: result.booking.status }));
      setConfirmCancel(false);
      setMessage("Your appointment has been cancelled.");
    } catch {
      setMessage("Unable to cancel. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="cb-manage-page">
      <div className="cb-manage-container">
        <header className="cb-manage-header">
          <span className="cb-eyebrow">APPOINTMENT MANAGEMENT</span>
          <h1 className="cb-manage-title">Manage your booking</h1>
          <p className="cb-manage-description">
            View your appointment details or make changes to your booking.
          </p>
        </header>

        <section className="cb-card cb-manage-card" aria-labelledby="booking-details-title">
          <div className="cb-manage-card-header">
            <div>
              <span className="cb-eyebrow">BOOKING DETAILS</span>
              <h2 id="booking-details-title" className="cb-manage-section-title">
                {details.serviceName}
              </h2>
            </div>
            <span
              className={`cb-status ${details.status === "cancelled" ? "cb-status-danger" : "cb-status-success"}`}
            >
              {details.status === "cancelled"
                ? "Cancelled"
                : details.status === "blocked"
                  ? "Unavailable"
                  : "Confirmed"}
            </span>
          </div>
          <dl className="cb-manage-details">
            <div>
              <dt>Doctor</dt>
              <dd>{details.doctorName}</dd>
            </div>
            <div>
              <dt>Date and time</dt>
              <dd>{formatAppointment(details.startAt)}</dd>
            </div>
            <div>
              <dt>Duration</dt>
              <dd>{details.durationMin} minutes</dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>
                {details.locationName} · {details.locationAddress}
              </dd>
            </div>
          </dl>
          {details.locationMapUrl && (
            <a href={details.locationMapUrl} target="_blank" rel="noopener noreferrer">
              View location map
            </a>
          )}
          {details.doctorPhone && (
            <p>
              Clinic phone: <a href={`tel:${details.doctorPhone}`}>{details.doctorPhone}</a>
            </p>
          )}
        </section>

        {canChange && (
          <section className="cb-card cb-manage-card" aria-labelledby="reschedule-title">
            <span className="cb-eyebrow">RESCHEDULE</span>
            <h2 id="reschedule-title" className="cb-manage-section-title">
              Change your appointment
            </h2>
            <p className="cb-manage-description">
              Choose a new date and an available time at the same location.
            </p>
            <div className="cb-manage-field">
              <label htmlFor="manage-date">New appointment date</label>
              <input
                id="manage-date"
                type="date"
                min={cairoDate(new Date().toISOString())}
                max={(() => {
                  const date = new Date(`${cairoDate(new Date().toISOString())}T00:00:00Z`);
                  date.setUTCDate(date.getUTCDate() + 30);
                  return date.toISOString().slice(0, 10);
                })()}
                value={selectedDate}
                onChange={(event) => loadSlots(event.target.value)}
                disabled={busy}
              />
            </div>
            {slots.length > 0 && (
              <div className="cb-booking-slots cb-manage-slots" aria-label="Available times">
                {slots.map((slot) => (
                  <button
                    className={`cb-booking-slot ${selectedSlot === slot.startAt ? "is-selected" : ""}`}
                    key={slot.startAt}
                    type="button"
                    aria-pressed={selectedSlot === slot.startAt}
                    onClick={() => setSelectedSlot(slot.startAt)}
                    disabled={busy}
                  >
                    {new Intl.DateTimeFormat("en", {
                      timeZone: "Africa/Cairo",
                      hour: "2-digit",
                      minute: "2-digit",
                    }).format(new Date(slot.startAt))}
                  </button>
                ))}
              </div>
            )}
            <button
              className="cb-manage-primary"
              type="button"
              onClick={reschedule}
              disabled={busy || !selectedSlot}
            >
              {busy ? "Saving..." : "Confirm new appointment"}
            </button>
          </section>
        )}

        {canChange && (
          <section className="cb-card cb-manage-card cb-manage-danger-card">
            <div>
              <span className="cb-eyebrow">CANCELLATION</span>
              <h2 className="cb-manage-section-title">Cancel appointment</h2>
              <p className="cb-manage-description">
                Cancel this appointment if you no longer need it.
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
        )}

        {message && (
          <p className="cb-booking-message" role="status">
            {message}
          </p>
        )}

        {confirmCancel && (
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
                This will release your appointment time so another patient can book it.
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
        )}
      </div>
    </main>
  );
}
