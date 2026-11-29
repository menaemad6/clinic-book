
"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import type { BookingRequest, Slot } from "@/features/booking/core/types";

type BookingFormProps = {
  doctorId: string;
  serviceId: string;
  locationId: string;
};

type BookingResult = {
  booking?: {
    id: string;
    startAt: string;
    endAt: string;
    status: string;
    locationId: string;
  };
  manageToken?: string;
  message?: string;
};

function getCairoDate() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );

  return `${values.year}-${values.month}-${values.day}`;
}

function formatAppointmentTime(value: string) {
  return new Intl.DateTimeFormat("en", {
    timeZone: "Africa/Cairo",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export default function BookingForm({
  doctorId,
  serviceId,
  locationId,
}: BookingFormProps) {
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [age, setAge] = useState("");
  const [message, setMessage] = useState("");
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [loadingBooking, setLoadingBooking] = useState(false);
  const [manageUrl, setManageUrl] = useState("");

  const availableSlots = slots.filter(
    (slot) => slot.locationId === locationId,
  );

  async function loadSlots(selectedDate: string) {
    setDate(selectedDate);
    setSlots([]);
    setSelectedSlot("");
    setMessage("");
    setManageUrl("");

    if (!selectedDate) return;

    setLoadingSlots(true);

    try {
      const params = new URLSearchParams({
        doctorId,
        date: selectedDate,
      });

      const response = await fetch(`/api/availability?${params}`);
      const result = await response.json();

      if (!response.ok) {
        setMessage(result.message || "Unable to load available times.");
        return;
      }

      const receivedSlots: Slot[] = Array.isArray(result.slots)
        ? result.slots
        : [];

      setSlots(receivedSlots);

      if (!receivedSlots.some((slot) => slot.locationId === locationId)) {
        setMessage("No available appointments at this location for this date.");
      }
    } catch {
      setMessage("Unable to connect. Please try again.");
    } finally {
      setLoadingSlots(false);
    }
  }

  async function submitBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedSlot) {
      setMessage("Please select an appointment time.");
      return;
    }

    setLoadingBooking(true);
    setMessage("");
    setManageUrl("");

    const requestBody: BookingRequest = {
      doctorId,
      serviceId,
      locationId,
      startAt: selectedSlot,
      patient: {
        name: name.trim(),
        phone: phone.trim(),
        age: Number(age),
      },
    };

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      const result: BookingResult = await response.json();

      if (response.status === 409) {
        await loadSlots(date);
        setSelectedSlot("");
        setMessage(
          "This appointment is no longer available. Please choose another time.",
        );
        return;
      }

      if (!response.ok) {
        setMessage(result.message || "Booking failed. Please try again.");
        return;
      }

      if (!result.manageToken) {
        setMessage(
          "The booking response was incomplete. Please contact the clinic.",
        );
        return;
      }

      setManageUrl(`/booking/${encodeURIComponent(result.manageToken)}`);
      setMessage("Your booking was submitted successfully.");
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoadingBooking(false);
    }
  }

  return (
    <section className="cb-booking cb-card" id="booking">
      <div className="cb-booking-header">
        <span className="cb-eyebrow">APPOINTMENTS</span>
        <h2 className="cb-booking-title">Book an appointment</h2>
        <p className="cb-booking-description">
          Choose a date and a convenient time for your visit.
        </p>
      </div>

      {manageUrl ? (
        <div className="cb-booking-success" role="status">
          <span className="cb-status cb-status-success">
            Booking submitted
          </span>
          <h3>Your request was submitted successfully.</h3>
          <p>
            Keep this private link to view or manage your appointment.
          </p>
          <a className="cb-booking-manage-link" href={manageUrl}>
            Manage your booking
          </a>
        </div>
      ) : (
        <form className="cb-booking-form" onSubmit={submitBooking}>
          <div className="cb-booking-field">
            <label htmlFor="booking-date">Appointment date</label>
            <input
              id="booking-date"
              type="date"
              value={date}
              min={getCairoDate()}
              onChange={(event) => loadSlots(event.target.value)}
              required
              disabled={loadingBooking}
            />
          </div>

          <div className="cb-booking-field">
            <div className="cb-booking-label-row">
              <label>Available times</label>
              {loadingSlots && <span>Loading times...</span>}
            </div>

            {availableSlots.length > 0 ? (
              <div className="cb-booking-slots">
                {availableSlots.map((slot) => (
                  <button
                    key={slot.startAt}
                    type="button"
                    className={`cb-slot cb-booking-slot ${
                      selectedSlot === slot.startAt ? "is-selected" : ""
                    }`}
                    aria-pressed={selectedSlot === slot.startAt}
                    onClick={() => {
                      setSelectedSlot(slot.startAt);
                      setMessage("");
                    }}
                    disabled={loadingSlots || loadingBooking}
                  >
                    {formatAppointmentTime(slot.startAt)}
                  </button>
                ))}
              </div>
            ) : (
              <p className="cb-booking-hint">
                {date && !loadingSlots
                  ? "No available times to display."
                  : "Select a date to see available appointment times."}
              </p>
            )}
          </div>

          <div className="cb-booking-divider" />

          <h3 className="cb-booking-subtitle">Your details</h3>

          <div className="cb-booking-field">
            <label htmlFor="patient-name">Full name</label>
            <input
              id="patient-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Enter your full name"
              minLength={2}
              maxLength={80}
              autoComplete="name"
              required
            />
          </div>

          <div className="cb-booking-field">
            <label htmlFor="patient-phone">Phone number</label>
            <input
              id="patient-phone"
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="Enter your phone number"
              minLength={8}
              maxLength={20}
              autoComplete="tel"
              required
            />
          </div>

          <div className="cb-booking-field">
            <label htmlFor="patient-age">Age</label>
            <input
              id="patient-age"
              type="number"
              min="0"
              max="120"
              value={age}
              onChange={(event) => setAge(event.target.value)}
              placeholder="Your age"
              required
            />
          </div>

          {message && (
            <p className="cb-booking-message" role="status">
              {message}
            </p>
          )}

          <button
            className="cb-booking-submit"
            type="submit"
            disabled={loadingBooking || loadingSlots || !selectedSlot}
          >
            {loadingBooking ? "Submitting..." : "Confirm booking"}
          </button>

          <p className="cb-booking-footnote">
            Your information will be used to arrange your appointment.
          </p>
        </form>
      )}
    </section>
  );
}
