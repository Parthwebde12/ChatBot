import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ZodError } from "zod";
import { getFaq } from "./get-faq.ts";
import { getMedia } from "./get-media.ts";
import { getPackage } from "./get-package.ts";
import { getPolicy } from "./get-policy.ts";
import { listPackages } from "./list-packages.ts";
import { proposeBooking, verifyBookingProposal } from "./propose-booking.ts";
import { requestHuman } from "./request-human.ts";

describe("grounded data tools", () => {
  it("returns locally sourced packages and exact prices", () => {
    const result = listPackages({});

    assert.equal(result.found, true);
    if (result.found) {
      assert.equal(result.packages.length, 4);
      assert.equal(result.packages[0].price, "฿9,500 per person");
      assert.equal(
        result.packages[0].photoUrl,
        "https://v2studio.greedyadventures.com/api/public/media/975b6d6d-e8dc-4dee-bb67-88a48500c9a8",
      );
    }
  });

  it("returns not-found for an unknown package", () => {
    assert.deepEqual(getPackage({ id: "unknown-package" }), { found: false });
  });

  it("rejects malformed or unexpected package tool input", () => {
    assert.throws(() => getPackage({ id: "" }), ZodError);
    assert.throws(() => listPackages({ unsupported: true }), ZodError);
  });

  it("returns matching FAQ and policy records only", () => {
    const faqResult = getFaq({ experienceId: "pattaya-sea-view-tandem" });
    const policyResult = getPolicy({
      experienceId: "pattaya-sea-view-tandem",
    });

    assert.equal(faqResult.found, true);
    if (faqResult.found) {
      assert.equal(faqResult.faqs.length, 3);
    }
    assert.equal(policyResult.found, true);
    assert.deepEqual(getFaq({ experienceId: "unknown" }), { found: false });
    assert.deepEqual(getPolicy({ experienceId: "unknown" }), { found: false });
  });

  it("returns only sourced Pattaya photos and video from the local gallery", () => {
    const result = getMedia({ experienceId: "pattaya-sea-view-tandem" });

    assert.equal(result.found, true);
    if (result.found) {
      assert.equal(result.media.length, 1);
      assert.equal(result.media[0].items.length, 4);
      assert.equal(result.media[0].items[0].type, "image");
      assert.equal(result.media[0].items[3].type, "video");
      assert.match(result.media[0].sourceUrl, /^https:\/\/greedyadventures\.com\//);
    }

    assert.deepEqual(getMedia({ experienceId: "unknown" }), { found: false });
  });

  it("returns only the locally sourced human contact options", () => {
    const result = requestHuman({});

    assert.equal(result.found, true);
    if (result.found) {
      assert.equal(result.channels.length, 2);
      assert.equal(result.channels[0].label, "Request a call back");
    }
    assert.throws(() => requestHuman({ message: "please call me" }), ZodError);
  });
});

describe("signed booking proposals", () => {
  const originalSecret = process.env.BOOKING_PROPOSAL_SECRET;

  function restoreSecret() {
    if (originalSecret === undefined) {
      delete process.env.BOOKING_PROPOSAL_SECRET;
    } else {
      process.env.BOOKING_PROPOSAL_SECRET = originalSecret;
    }
  }

  it("signs a sourced package and date without saving a booking", () => {
    process.env.BOOKING_PROPOSAL_SECRET = "a-secure-test-secret-with-at-least-32-characters";
    const now = new Date("2026-12-07T12:00:00.000Z");
    const result = proposeBooking(
      { packageId: "pattaya-eco", date: "2026-12-12" },
      now,
    );

    assert.equal(result.found, true);
    if (result.found) {
      assert.equal(result.proposal.payload.price, "฿9,500 per person");
      assert.equal(result.proposal.payload.expiresAt, "2026-12-07T12:15:00.000Z");
      assert.deepEqual(verifyBookingProposal(result.proposal, now), {
        valid: true,
        proposal: result.proposal,
      });
    }
    restoreSecret();
  });

  it("refuses unknown, past, expired, and tampered proposals", () => {
    process.env.BOOKING_PROPOSAL_SECRET = "a-secure-test-secret-with-at-least-32-characters";
    const now = new Date("2026-12-07T12:00:00.000Z");
    assert.deepEqual(
      proposeBooking({ packageId: "unknown", date: "2026-12-12" }, now),
      { found: false },
    );
    assert.deepEqual(
      proposeBooking({ packageId: "pattaya-eco", date: "2026-12-06" }, now),
      { found: false, reason: "date-unavailable" },
    );

    const result = proposeBooking(
      { packageId: "pattaya-eco", date: "2026-12-12" },
      now,
    );
    assert.equal(result.found, true);
    if (result.found) {
      assert.deepEqual(
        verifyBookingProposal(result.proposal, new Date("2026-12-07T12:15:00.000Z")),
        { valid: false },
      );
      assert.deepEqual(
        verifyBookingProposal(
          { ...result.proposal, signature: `${result.proposal.signature.slice(0, -1)}x` },
          now,
        ),
        { valid: false },
      );
    }
    restoreSecret();
  });
});
