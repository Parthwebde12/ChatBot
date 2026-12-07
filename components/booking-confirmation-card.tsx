"use client";

import { useState } from "react";
import type { BookingProposal } from "../lib/tools/propose-booking.ts";

type BookingConfirmationCardProps = {
  proposal: BookingProposal;
  onChange: () => void;
  onConfirm: () => Promise<void>;
};

export default function BookingConfirmationCard({
  proposal,
  onChange,
  onConfirm,
}: BookingConfirmationCardProps) {
  const { payload } = proposal;
  const [confirmationState, setConfirmationState] = useState<
    "idle" | "saving" | "confirmed" | "error"
  >("idle");

  async function handleConfirm() {
    setConfirmationState("saving");
    try {
      await onConfirm();
      setConfirmationState("confirmed");
    } catch {
      setConfirmationState("error");
    }
  }

  return (
    <section aria-labelledby={`booking-${payload.proposalId}`} className="chat-result-card chat-booking-card">
      <div>
        <p className="eyebrow">Review your booking</p>
        <h3 id={`booking-${payload.proposalId}`}>{payload.packageName}</h3>
      </div>
      <dl className="chat-booking-summary">
        <div>
          <dt>Date</dt>
          <dd>{payload.date}</dd>
        </div>
        <div>
          <dt>Price</dt>
          <dd>{payload.price}</dd>
        </div>
      </dl>
      <p className="chat-booking-note">
        This is a proposal only. Your booking is not saved until you confirm it.
      </p>
      <button
        className="button chat-card-action"
        disabled={confirmationState === "saving" || confirmationState === "confirmed"}
        onClick={() => void handleConfirm()}
        type="button"
      >
        {confirmationState === "saving" ? "Confirming..." : "Confirm booking"}
      </button>
      {confirmationState === "confirmed" && (
        <p className="chat-booking-confirmed" role="status">Booking confirmed and saved.</p>
      )}
      {confirmationState === "error" && (
        <p className="chat-error" role="alert">Something went wrong on our side. Try again, or reach the team directly.</p>
      )}
      <button className="chat-secondary-action" onClick={onChange} type="button">
        Change date or jump
      </button>
    </section>
  );
}
