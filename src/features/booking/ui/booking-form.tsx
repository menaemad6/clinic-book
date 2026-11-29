"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import type { BookingRequest, Slot } from "@/features/booking/core/types";

type BookingFormProps = {
  doctorId: string;
  doctorName: string;
  serviceId: string;
  locations: Array<{ id: string; name: string; address: string }>;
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

  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));

  return `${values.year}-${values.month}-${values.day}`;
}

function addDays(value: string, days: number) {
  const date = new Date(`${value}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function formatAppointmentTime(value: string) {
  return new Intl.DateTimeFormat("en", {
    timeZone: "Africa/Cairo",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function isValidEgyptianMobile(value: string) {
  const compact = value.replace(/[^\d+]/g, "");
  return /^(?:(?:\+20|0020|20)1[0125]\d{8}|01[0125]\d{8})$/.test(compact);
}

export default function BookingForm({
  doctorId,
  doctorName,
  serviceId,
  locations,
}: BookingFormProps) {
  const defaultLocation = locations[0];
  const [locationId, setLocationId] = useState(defaultLocation?.id ?? "");
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [age, setAge] = useState("");
  const [message, setMessage] = useState("");
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [loadingBooking, setLoadingBooking] = useState(false);
  const [manageUrl, setManageUrl] = useState("");
  const [confirmation, setConfirmation] = useState<{
    startAt: string;
    location: (typeof locations)[number];
  } | null>(null);

  const availableSlots = slots.filter((slot) => slot.locationId === locationId);

  async function loadSlots(selectedDate: string) {
    setDate(selectedDate);
    setSlots([]);
    setSelectedSlot("");
    setMessage("");
    setManageUrl("");
    setConfirmation(null);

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

      const receivedSlots: Slot[] = Array.isArray(result.slots) ? result.slots : [];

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

    if (name.trim().length < 2 || name.trim().length > 80) {
      setMessage("Enter your name using 2 to 80 characters.");
      return;
    }

    if (!isValidEgyptianMobile(phone)) {
      setMessage("Enter a valid Egyptian mobile number.");
      return;
    }

    if (!Number.isInteger(Number(age)) || Number(age) < 0 || Number(age) > 120) {
      setMessage("Enter an age between 0 and 120.");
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
        ...(email.trim() ? { email: email.trim() } : {}),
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
        setMessage("This time was just taken. Please choose another time.");
        return;
      }

      if (!response.ok) {
        setMessage(result.message || "Booking failed. Please try again.");
        return;
      }

      if (!result.manageToken) {
        setMessage("The booking response was incomplete. Please contact the clinic.");
        return;
      }

      setManageUrl(`/booking/${encodeURIComponent(result.manageToken)}`);
      setConfirmation({
        startAt: result.booking?.startAt ?? selectedSlot,
        location: locations.find((location) => location.id === locationId) ?? defaultLocation!,
      });
      setMessage("Your booking was submitted successfully.");
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setLoadingBooking(false);
    }
  }

  return (
    <section className="cb-booking cb-card" id={`booking-${doctorId}`}>
      <div className="cb-booking-header">
        <span className="cb-eyebrow">APPOINTMENTS</span>
        <h2 className="cb-booking-title">Book an appointment</h2>
        <p className="cb-booking-description">
          Choose a date and a convenient time for your visit.
        </p>
      </div>

      {manageUrl && confirmation ? (
        <div className="cb-booking-success" role="status">
          <span className="cb-status cb-status-success">Appointment confirmed</span>
          <h3>Your appointment is confirmed.</h3>
          <p>{doctorName}</p>
          <p>
            {new Intl.DateTimeFormat("en", {
              timeZone: "Africa/Cairo",
              dateStyle: "full",
              timeStyle: "short",
            }).format(new Date(confirmation.startAt))}
          </p>
          <p>
            {confirmation.location.name}: {confirmation.location.address}
          </p>
          <p>Keep this private link to view or manage your appointment.</p>
          <a className="cb-booking-manage-link" href={manageUrl}>
            Manage your booking
          </a>
        </div>
      ) : (
        <form className="cb-booking-form" onSubmit={submitBooking}>
          {locations.length > 1 && (
            <fieldset className="cb-booking-field cb-booking-location-picker">
              <legend>Choose a clinic location</legend>
              {locations.map((location) => (
                <label className="cb-booking-location" key={location.id}>
                  <input
                    type="radio"
                    name={`booking-location-${doctorId}`}
                    value={location.id}
                    checked={locationId === location.id}
                    onChange={() => {
                      setLocationId(location.id);
                      setSelectedSlot("");
                    }}
                    disabled={loadingBooking}
                  />
                  <span>
                    <strong>{location.name}</strong>
                    <br />
                    {location.address}
                  </span>
                </label>
              ))}
            </fieldset>
          )}
          <div className="cb-booking-field">
            <label htmlFor="booking-date">Appointment date</label>
            <input
              id="booking-date"
              type="date"
              value={date}
              min={getCairoDate()}
              max={addDays(getCairoDate(), 30)}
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

          <div className="cb-booking-field">
            <label htmlFor="patient-email">Email (optional)</label>
            <input
              id="patient-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              maxLength={254}
              autoComplete="email"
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
