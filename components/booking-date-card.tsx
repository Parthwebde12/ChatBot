"use client";

import { useState } from "react";
import type { PackageRecord } from "../lib/tools/list-packages.ts";

type BookingDateCardProps = {
  packageInfo: PackageRecord;
  onCancel: () => void;
  onSubmit: (date: string) => void;
};

function dateInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function BookingDateCard({
  packageInfo,
  onCancel,
  onSubmit,
}: BookingDateCardProps) {
  const [date, setDate] = useState("");
  const today = new Date();
  const latestDate = new Date(today);
  latestDate.setDate(latestDate.getDate() + 365);

  return (
    <section aria-labelledby="booking-date-title" className="chat-result-card chat-booking-card">
      <div>
        <p className="eyebrow">Your jump</p>
        <h3 id="booking-date-title">{packageInfo.name}</h3>
        <p className="chat-booking-price">{packageInfo.price}</p>
      </div>
      <p className="chat-package-description">
        Pick a preferred date. We&apos;ll prepare a summary for you to review.
      </p>
      <form
        className="chat-booking-date-form"
        onSubmit={(event) => {
          event.preventDefault();
          if (date) {
            onSubmit(date);
          }
        }}
      >
        <label htmlFor="booking-date">Preferred jump date</label>
        <input
          id="booking-date"
          max={dateInputValue(latestDate)}
          min={dateInputValue(today)}
          onChange={(event) => setDate(event.target.value)}
          required
          type="date"
          value={date}
        />
        <button className="button chat-card-action" type="submit">
          Review booking
        </button>
      </form>
      <button className="chat-secondary-action" onClick={onCancel} type="button">
        Choose a different jump
      </button>
    </section>
  );
}
