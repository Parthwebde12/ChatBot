import type { BookingProposal } from "../lib/tools/propose-booking.ts";

type BookingConfirmationCardProps = {
  proposal: BookingProposal;
  onChange: () => void;
  onConfirm: () => void;
};

export default function BookingConfirmationCard({
  proposal,
  onChange,
  onConfirm,
}: BookingConfirmationCardProps) {
  const { payload } = proposal;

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
      <button className="button chat-card-action" onClick={onConfirm} type="button">
        Confirm booking
      </button>
      <button className="chat-secondary-action" onClick={onChange} type="button">
        Change date or jump
      </button>
    </section>
  );
}
