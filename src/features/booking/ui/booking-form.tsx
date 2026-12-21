"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import type { BookingRequest, Slot } from "@/features/booking/core/types";
import CalendarDownloadLink from "@/features/booking/ui/calendar-download-link";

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

type FieldErrors = {
  name?: string;
  phone?: string;
  age?: string;
};

type MessageTone = "info" | "error" | "success";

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

function formatLongDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    timeZone: "Africa/Cairo",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(`${value}T12:00:00.000Z`));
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
  const today = getCairoDate();
  const [locationId, setLocationId] = useState(defaultLocation?.id ?? "");
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [age, setAge] = useState("");
  const [message, setMessage] = useState("");
  const [messageTone, setMessageTone] = useState<MessageTone>("info");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [loadingBooking, setLoadingBooking] = useState(false);
  const [manageToken, setManageToken] = useState("");
  const [confirmation, setConfirmation] = useState<{
    startAt: string;
    location: (typeof locations)[number];
  } | null>(null);

  const availableSlots = slots.filter((slot) => slot.locationId === locationId);
  const selectedLocation = locations.find((location) => location.id === locationId);
  const quickDates = Array.from({ length: 7 }, (_, offset) => {
    const value = addDays(today, offset);
    return { value, offset };
  });
  const slotGroups = ["Morning", "Afternoon", "Evening"]
    .map((label) => ({
      label,
      slots: availableSlots.filter((slot) => slotPeriod(slot.startAt) === label),
    }))
    .filter((group) => group.slots.length > 0);

  function showMessage(text: string, tone: MessageTone = "info") {
    setMessage(text);
    setMessageTone(tone);
  }

  async function loadSlots(selectedDate: string) {
    setDate(selectedDate);
    setSlots([]);
    setSelectedSlot("");
    showMessage("");
    setManageToken("");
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
        showMessage(result.message || "Unable to load available times.", "error");
        return;
      }

      const receivedSlots: Slot[] = Array.isArray(result.slots) ? result.slots : [];

      setSlots(receivedSlots);

      if (!receivedSlots.some((slot) => slot.locationId === locationId)) {
        showMessage("No available appointments at this location for this date.");
      }
    } catch {
      showMessage("Unable to connect. Please try again.", "error");
    } finally {
      setLoadingSlots(false);
    }
  }

  async function submitBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedSlot) {
      showMessage("Please select an appointment time.", "error");
      return;
    }

    const nextErrors: FieldErrors = {};
    if (name.trim().length < 2 || name.trim().length > 80) {
      nextErrors.name = "Enter your name using 2 to 80 characters.";
    }
    if (!isValidEgyptianMobile(phone)) {
      nextErrors.phone = "Enter a valid Egyptian mobile number.";
    }
    if (!Number.isInteger(Number(age)) || Number(age) < 0 || Number(age) > 120) {
      nextErrors.age = "Enter an age between 0 and 120.";
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      showMessage("Check the highlighted fields.", "error");
      return;
    }

    setLoadingBooking(true);
    showMessage("");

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
        showMessage("This time was just taken. Please choose another time.", "error");
        return;
      }

      if (!response.ok) {
        showMessage(result.message || "Booking failed. Please try again.", "error");
        return;
      }

      if (!result.manageToken) {
        showMessage("The booking response was incomplete. Please contact the clinic.", "error");
        return;
      }

      setManageToken(result.manageToken);
      setConfirmation({
        startAt: result.booking?.startAt ?? selectedSlot,
        location: locations.find((location) => location.id === locationId) ?? defaultLocation!,
      });
      showMessage("Your booking was submitted successfully.", "success");
    } catch {
      showMessage("Something went wrong. Please try again.", "error");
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
          Choose a date and time. Confirmed instantly, no account needed.
        </p>
        <div className="cb-booking-trust">
          <span>Instant confirmation</span>
          <span aria-hidden="true">·</span>
          <span>Africa/Cairo time</span>
        </div>
      </div>

      {manageToken && confirmation ? (
        <div className="cb-booking-success" role="status">
          <span className="cb-success-mark" aria-hidden="true">
            ✓
          </span>
          <span className="cb-status cb-status-success">Confirmed</span>
          <h3>Your appointment is confirmed.</h3>
          <p className="cb-booking-success-lead">{doctorName}</p>
          <div className="cb-booking-success-details">
            <div>
              <span>When</span>
              <strong>
                {new Intl.DateTimeFormat("en", {
                  timeZone: "Africa/Cairo",
                  dateStyle: "full",
                  timeStyle: "short",
                }).format(new Date(confirmation.startAt))}
              </strong>
            </div>
            <div>
              <span>Where</span>
              <strong>{confirmation.location.name}</strong>
              <span>{confirmation.location.address}</span>
            </div>
          </div>
          <p className="cb-booking-hint">
            Keep this private link to view or manage your appointment.
          </p>
          <div className="cb-booking-success-actions">
            <a
              className="cb-booking-manage-link"
              href={`/booking/${encodeURIComponent(manageToken)}`}
            >
              Manage your booking
            </a>
            <CalendarDownloadLink
              className="cb-booking-manage-link"
              href={`/api/bookings/${encodeURIComponent(manageToken)}/calendar`}
            />
          </div>
        </div>
      ) : (
        <form className="cb-booking-form" onSubmit={submitBooking}>
          {locations.length > 1 ? (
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
          ) : null}

          <div className="cb-booking-field">
            <div className="cb-booking-label-row">
              <label htmlFor="booking-date">Appointment date</label>
              <span>Africa/Cairo</span>
            </div>
            <div className="cb-date-chips" role="group" aria-label="Quick dates">
              {quickDates.map(({ value, offset }) => (
                <button
                  key={value}
                  type="button"
                  className={`cb-date-chip${date === value ? " is-selected" : ""}`}
                  aria-pressed={date === value}
                  onClick={() => loadSlots(value)}
                  disabled={loadingBooking}
                >
                  <span>{chipWeekday(value, offset)}</span>
                  <strong>{chipDay(value)}</strong>
                </button>
              ))}
            </div>
            <input
              id="booking-date"
              type="date"
              value={date}
              min={today}
              max={addDays(today, 30)}
              onChange={(event) => loadSlots(event.target.value)}
              required
              disabled={loadingBooking}
            />
          </div>

          <div className="cb-booking-field">
            <div className="cb-booking-label-row">
              <label>Available times</label>
              {loadingSlots ? <span>Loading times…</span> : null}
            </div>

            {loadingSlots ? (
              <div className="cb-slot-skeleton" aria-hidden="true">
                {[0, 1, 2, 3, 4, 5].map((item) => (
                  <span key={item} />
                ))}
              </div>
            ) : availableSlots.length > 0 ? (
              <div className="cb-slot-groups">
                {slotGroups.map((group) => (
                  <div className="cb-slot-group" key={group.label}>
                    <span className="cb-slot-group-title">{group.label}</span>
                    <div className="cb-booking-slots">
                      {group.slots.map((slot) => (
                        <button
                          key={slot.startAt}
                          type="button"
                          className={`cb-slot cb-booking-slot${
                            selectedSlot === slot.startAt ? " is-selected" : ""
                          }`}
                          aria-pressed={selectedSlot === slot.startAt}
                          onClick={() => {
                            setSelectedSlot(slot.startAt);
                            showMessage("");
                          }}
                          disabled={loadingSlots || loadingBooking}
                        >
                          {formatAppointmentTime(slot.startAt)}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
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
                <p>
                  {date
                    ? "No times left on this date. Try another day."
                    : "Pick a date to see available times."}
                </p>
              </div>
            )}
          </div>

          <div className="cb-booking-divider" />

          <h3 className="cb-booking-subtitle">Your details</h3>

          <div className="cb-booking-grid">
            <div className="cb-booking-field cb-booking-field-full">
              <label htmlFor="patient-name">Full name</label>
              <input
                id="patient-name"
                type="text"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setFieldErrors((current) => ({ ...current, name: undefined }));
                }}
                placeholder="Enter your full name"
                minLength={2}
                maxLength={80}
                autoComplete="name"
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? "patient-name-error" : undefined}
                required
              />
              {fieldErrors.name ? (
                <p className="cb-booking-field-error" id="patient-name-error">
                  {fieldErrors.name}
                </p>
              ) : null}
            </div>

            <div className="cb-booking-field">
              <label htmlFor="patient-phone">Phone number</label>
              <input
                id="patient-phone"
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={(event) => {
                  setPhone(event.target.value);
                  setFieldErrors((current) => ({ ...current, phone: undefined }));
                }}
                placeholder="0100 000 0000"
                minLength={8}
                maxLength={20}
                autoComplete="tel"
                aria-invalid={Boolean(fieldErrors.phone)}
                aria-describedby={fieldErrors.phone ? "patient-phone-error" : undefined}
                required
              />
              {fieldErrors.phone ? (
                <p className="cb-booking-field-error" id="patient-phone-error">
                  {fieldErrors.phone}
                </p>
              ) : null}
            </div>

            <div className="cb-booking-field">
              <label htmlFor="patient-age">Age</label>
              <input
                id="patient-age"
                type="number"
                inputMode="numeric"
                min="0"
                max="120"
                value={age}
                onChange={(event) => {
                  setAge(event.target.value);
                  setFieldErrors((current) => ({ ...current, age: undefined }));
                }}
                placeholder="Your age"
                aria-invalid={Boolean(fieldErrors.age)}
                aria-describedby={fieldErrors.age ? "patient-age-error" : undefined}
                required
              />
              {fieldErrors.age ? (
                <p className="cb-booking-field-error" id="patient-age-error">
                  {fieldErrors.age}
                </p>
              ) : null}
            </div>

            <div className="cb-booking-field cb-booking-field-full">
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
          </div>

          {selectedSlot && selectedLocation ? (
            <div className="cb-booking-summary" aria-live="polite">
              <div className="cb-booking-summary-row">
                <span>Doctor</span>
                <strong>{doctorName}</strong>
              </div>
              <div className="cb-booking-summary-row">
                <span>When</span>
                <strong>
                  {formatLongDate(date)} · {formatAppointmentTime(selectedSlot)}
                </strong>
              </div>
              <div className="cb-booking-summary-row">
                <span>Where</span>
                <strong>{selectedLocation.name}</strong>
              </div>
            </div>
          ) : null}

          {message ? (
            <p
              className={`cb-booking-message cb-booking-message-${messageTone}`}
              role={messageTone === "error" ? "alert" : "status"}
            >
              {message}
            </p>
          ) : null}

          <button
            className="cb-booking-submit"
            type="submit"
            disabled={loadingBooking || loadingSlots || !selectedSlot}
          >
            {loadingBooking ? "Submitting..." : "Confirm booking"}
          </button>

          <div className="cb-booking-footnotes">
            <p className="cb-booking-footnote">
              Your information is used only to arrange this appointment.
            </p>
            <p className="cb-booking-footnote">Pay at the clinic. No online payment.</p>
          </div>
        </form>
      )}
    </section>
  );
}
