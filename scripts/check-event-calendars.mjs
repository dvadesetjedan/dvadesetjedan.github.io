import assert from "node:assert/strict"
import { calendarData, eventData, organizerData } from "./load-event-data.mjs"
import { calendarEvents } from "./event-calendars.mjs"

const now = new Date("2026-10-30T12:34:56.789Z")
const entries = calendarEvents(now)
const meetup = entries.find(
  (event) => event.slug === "bitcoin-only-meetup-belgrade",
)
assert.ok(meetup)
assert.equal(
  calendarData.makeIcsUrl(meetup),
  "/calendars/bitcoin-only-meetup-belgrade-2026-11-21.ics",
)
const unfold = (value) => value.replace(/\r\n[ \t]/g, "")
const ics = unfold(calendarData.makeIcsContent(meetup, now))
assert.ok(ics.includes("DTSTART:20261121T180000Z\r\n"))
assert.ok(ics.includes("DTEND:20261121T210000Z\r\n"))
assert.ok(ics.includes("DTSTAMP:20261030T123456Z\r\n"))
assert.ok(ics.includes("subotu\\, 21. 11. 2026."))
assert.ok(
  ics.includes(
    "URL:https://dvadesetjedan.com/dogadaji/bitcoin-only-meetup-belgrade/\r\n",
  ),
)

// The same page rolls over after November's exception without needing a deploy.
const definition = eventData.eventDefinitions.find(
  (event) => event.slug === meetup.slug,
)
const next = eventData.resolveRecurringEvent(
  definition,
  new Date("2026-11-21T21:00:01Z"),
)
assert.ok(
  entries.some(
    (event) => calendarData.makeIcsUrl(event) === calendarData.makeIcsUrl(next),
  ),
)
const nextIcs = unfold(calendarData.makeIcsContent(next, now))
assert.ok(nextIcs.includes("DTSTART:20261216T180000Z\r\n"))
assert.notEqual(ics.match(/UID:(.+)/)[1], nextIcs.match(/UID:(.+)/)[1])
const summer = entries.find(
  (event) => event.slug === meetup.slug && event.start.startsWith("2027-04"),
)
assert.ok(
  unfold(calendarData.makeIcsContent(summer, now)).includes(
    "DTSTART:20270421T170000Z\r\n",
  ),
)

// Exercise punctuation, CR/LF injection, UTF-8 boundaries and exclusive all-day end.
const sample = {
  ...meetup,
  title: "Susret, štednja; Bitcoin \\ novac\nDrugi red",
  description: ["Ž😀".repeat(90), "Prvi\r\nDrugi\rTreći\nČetvrti"],
  allDay: true,
  start: "2026-11-21",
  end: "2026-11-23",
  status: "cancelled",
}
const content = calendarData.makeIcsContent(sample, now)
const unfolded = unfold(content)
assert.ok(
  unfolded.includes(
    "SUMMARY:Susret\\, štednja\\; Bitcoin \\\\ novac\\nDrugi red\r\n",
  ),
)
assert.ok(
  unfolded.includes(
    `DESCRIPTION:${sample.description[0]}\\n\\nPrvi\\nDrugi\\nTreći\\nČetvrti\r\n`,
  ),
)
assert.ok(
  unfolded.includes(
    "DTSTART;VALUE=DATE:20261121\r\nDTEND;VALUE=DATE:20261123\r\n",
  ),
)
assert.ok(unfolded.includes("STATUS:CANCELLED\r\n"))
assert.ok(content.endsWith("END:VCALENDAR\r\n"))
assert.ok(!content.replace(/\r\n/g, "").match(/[\r\n]/))
for (const line of content.split("\r\n"))
  assert.ok(Buffer.byteLength(line) <= 75)
assert.equal(entries.filter((event) => event.slug === meetup.slug).length, 24)
assert.ok(entries.every(eventData.isScheduledEvent))

// Exercise organizer timezone/DST resolver and RFC 5545 folding.
const testNow = new Date("2027-01-01T10:00:00Z").getTime()
const bgJan = organizerData.resolveMeetupInput({
  city: "Beograd",
  venue: "Docker Brewery, Žorža Klemansoa 27b; sala A\\B",
  dateIso: "2027-01-20",
  time: "19:00",
  timeZone: organizerData.lookupCityTimeZone("Beograd"),
  nowMs: testNow,
})
assert.ok(bgJan.ok)
const bgIcs = organizerData.buildOrganizerIcs(bgJan.meetup, new Date(testNow))
assert.ok(unfold(bgIcs).includes("DTSTART:20270120T180000Z\r\n"))
assert.ok(unfold(bgIcs).includes("DTEND:20270120T200000Z\r\n"))
assert.ok(unfold(bgIcs).includes("Docker Brewery\\, Žorža Klemansoa 27b\\; sala A\\\\B"))
assert.ok(bgIcs.endsWith("END:VCALENDAR\r\n"))
assert.ok(!bgIcs.replace(/\r\n/g, "").match(/[\r\n]/))
for (const line of bgIcs.split("\r\n")) {
  assert.ok(Buffer.byteLength(line) <= 75)
}

const zgJul = organizerData.resolveMeetupInput({
  city: "Zagreb",
  venue: "Kafić Čćžšđ ☕",
  dateIso: "2027-07-20",
  time: "19:00",
  timeZone: organizerData.lookupCityTimeZone("Zagreb"),
  nowMs: testNow,
})
assert.ok(zgJul.ok)
const zgIcs = organizerData.buildOrganizerIcs(zgJul.meetup, new Date(testNow))
assert.ok(unfold(zgIcs).includes("DTSTART:20270720T170000Z\r\n"))
for (const line of zgIcs.split("\r\n")) {
  assert.ok(Buffer.byteLength(line) <= 75)
}

const saGap = organizerData.resolveMeetupInput({
  city: "Sarajevo",
  venue: "Centar",
  dateIso: "2027-03-28",
  time: "02:30",
  timeZone: organizerData.lookupCityTimeZone("Sarajevo"),
  nowMs: testNow,
})
assert.equal(saGap.ok, false)
assert.equal(saGap.code, "dst_gap")

const ljAmbig = organizerData.resolveMeetupInput({
  city: "Ljubljana",
  venue: "Center",
  dateIso: "2027-10-31",
  time: "02:30",
  timeZone: organizerData.lookupCityTimeZone("Ljubljana"),
  nowMs: testNow,
})
assert.equal(ljAmbig.ok, false)
assert.equal(ljAmbig.code, "dst_ambiguous")

const ljFirst = organizerData.resolveMeetupInput({
  city: "Ljubljana",
  venue: "Center",
  dateIso: "2027-10-31",
  time: "02:30",
  timeZone: organizerData.lookupCityTimeZone("Ljubljana"),
  dstChoice: "first",
  nowMs: testNow,
})
const ljSecond = organizerData.resolveMeetupInput({
  city: "Ljubljana",
  venue: "Center",
  dateIso: "2027-10-31",
  time: "02:30",
  timeZone: organizerData.lookupCityTimeZone("Ljubljana"),
  dstChoice: "second",
  nowMs: testNow,
})
assert.ok(ljFirst.ok && ljSecond.ok)
assert.ok(unfold(organizerData.buildOrganizerIcs(ljFirst.meetup, new Date(testNow))).includes("DTSTART:20271031T003000Z\r\n"))
assert.ok(unfold(organizerData.buildOrganizerIcs(ljSecond.meetup, new Date(testNow))).includes("DTSTART:20271031T013000Z\r\n"))
assert.notEqual(
  organizerData.buildOrganizerIcs(ljFirst.meetup, new Date(testNow)).match(/UID:(.+)/)[1],
  organizerData.buildOrganizerIcs(ljSecond.meetup, new Date(testNow)).match(/UID:(.+)/)[1],
)

const todayPast = organizerData.resolveMeetupInput({
  city: "Beograd",
  venue: "Centar",
  dateIso: "2027-01-01",
  time: "00:01",
  timeZone: "Europe/Belgrade",
  nowMs: testNow,
})
assert.equal(todayPast.ok, false)
assert.equal(todayPast.code, "past_time")

const unknownNoZone = organizerData.resolveMeetupInput({
  city: "Zürich",
  venue: "Cafe",
  dateIso: "2027-05-01",
  time: "19:00",
  timeZone: "",
  nowMs: testNow,
})
assert.equal(unknownNoZone.ok, false)
assert.equal(unknownNoZone.code, "missing_fields")

console.log(
  `Event calendar checks passed (${entries.length} files, rollover, DST, organizer timezone/folding, UTF-8 and all-day dates).`,
)
