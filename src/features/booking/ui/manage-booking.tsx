"use client";

import { useState } from "react";

export default function ManageBooking() {
  const [showCancelConfirmation, setShowCancelConfirmation] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");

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

        <section className="cb-card cb-manage-card">
          <div className="cb-manage-card-header">
            <div>
              <span className="cb-eyebrow">BOOKING DETAILS</span>
              <h2 className="cb-manage-section-title">Your appointment</h2>
            </div>

            <span className="cb-status cb-status-info">
              Awaiting connection
            </span>
          </div>

          <div className="cb-manage-empty" role="status">
            <div className="cb-manage-empty-icon" aria-hidden="true">
              <span>i</span>
            </div>
            <h3>Appointment details are not available yet</h3>
            <p>
              Your booking information will appear here once the booking
              management service is connected.
            </p>
          </div>
        </section>

        <section className="cb-card cb-manage-card">
          <div className="cb-manage-card-header">
            <div>
              <span className="cb-eyebrow">RESCHEDULE</span>
              <h2 className="cb-manage-section-title">
                Change your appointment
              </h2>
            </div>
          </div>

          <p className="cb-manage-description">
            Choose a new date and an available time for your visit.
          </p>

          <div className="cb-manage-field">
            <label htmlFor="manage-date">New appointment date</label>
            <input
              id="manage-date"
              type="date"
              value={selectedDate}
              onChange={(event) => setSelectedDate(event.target.value)}
              disabled
            />
          </div>

          <div className="cb-manage-field">
            <label htmlFor="manage-time">Available times</label>
            <select id="manage-time" disabled defaultValue="">
              <option value="">Available times will appear here</option>
            </select>
          </div>

          <p className="cb-manage-hint">
            Appointment availability will be loaded after backend integration.
          </p>

          <button
            className="cb-manage-primary"
            type="button"
            disabled
          >
            Confirm new appointment
          </button>
        </section>

        <section className="cb-card cb-manage-card cb-manage-danger-card">
          <div>
            <span className="cb-eyebrow">CANCELLATION</span>
            <h2 className="cb-manage-section-title">Cancel appointment</h2>
            <p className="cb-manage-description">
              If you no longer need this appointment, you can request its
              cancellation.
            </p>
          </div>

          <button
            className="cb-manage-danger"
            type="button"
            onClick={() => setShowCancelConfirmation(true)}
          >
            Cancel appointment
          </button>
        </section>

        {showCancelConfirmation && (
          <div
            className="cb-manage-overlay"
            role="presentation"
            onClick={() => setShowCancelConfirmation(false)}
          >
            <section
              className="cb-manage-dialog cb-card"
              role="dialog"
              aria-modal="true"
              aria-labelledby="cancel-dialog-title"
              onClick={(event) => event.stopPropagation()}
            >
              <span className="cb-status cb-status-warning">
                Confirmation required
              </span>

              <h2 id="cancel-dialog-title" className="cb-manage-section-title">
                Cancel this appointment?
              </h2>

              <p className="cb-manage-description">
                Cancellation is not connected yet. No appointment will be
                cancelled from this preview.
              </p>

              <div className="cb-manage-dialog-actions">
                <button
                  className="cb-manage-secondary"
                  type="button"
                  onClick={() => setShowCancelConfirmation(false)}
                >
                  Go back
                </button>

                <button
                  className="cb-manage-danger"
                  type="button"
                  disabled
                >
                  Confirm cancellation
                </button>
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
