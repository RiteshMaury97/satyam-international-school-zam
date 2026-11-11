import test from "node:test";
import assert from "node:assert/strict";
import {
  excelSerialToISODate,
  isDuplicateCalendarEvent,
  monthMatrix,
  normalizeCalendarEvent,
  parseStrictDDMMYYYY,
  rangeBarSegments,
  rangesOverlap,
} from "./calendar-utils.ts";

test("DD-MM-YYYY parser accepts only real, exactly padded dates", () => {
  for (const value of [
    "31-02-2026",
    "29-02-2027",
    "2026-08-15",
    "15/08/2026",
    "5-8-2026",
    "",
    "   ",
  ])
    assert.equal(parseStrictDDMMYYYY(value), null, value);
  assert.equal(parseStrictDDMMYYYY("29-02-2028"), "2028-02-29");
});

test("Excel serial conversion uses deterministic 1900 date system", () => {
  assert.equal(excelSerialToISODate(46249), "2026-08-15");
  assert.equal(excelSerialToISODate(0), null);
});

test("range overlap and duplicate checks include normalized legacy events", () => {
  assert.equal(
    rangesOverlap("2026-08-14", "2026-08-16", "2026-08-16", "2026-08-17"),
    true,
  );
  const session = [{ id: "s1", name: "2025-2026" }];
  const legacy = normalizeCalendarEvent(
    {
      id: "legacy",
      title: "Diwali",
      date: "2025-11-01",
      academicYear: "2025-26",
    },
    session,
  );
  assert.equal(legacy.sessionId, "s1");
  assert.equal(
    isDuplicateCalendarEvent(
      {
        title: " Diwali ",
        startDate: "2025-11-01",
        endDate: "2025-11-01",
        sessionId: "s1",
      },
      [legacy],
    ),
    true,
  );
});

test("unmatched legacy session remains unassigned and preserves its label", () => {
  const normalized = normalizeCalendarEvent(
    { title: "Old event", date: "2025-11-01", academicYear: "odd text" },
    [],
  );
  assert.equal(normalized.sessionName, "Legacy / unassigned session");
  assert.equal(normalized.legacySessionText, "odd text");
});

test("multi-day range segments split at week boundaries", () => {
  const weeks = monthMatrix(2026, 7);
  const segments = rangeBarSegments("2026-08-29", "2026-09-02", weeks);
  assert.equal(segments.length, 2);
  assert.deepEqual(
    segments.map((segment) => [segment.startColumn, segment.endColumn]),
    [
      [6, 6],
      [0, 2],
    ],
  );
});
