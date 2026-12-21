import test from "node:test";
import assert from "node:assert/strict";
import { lookup, docs, check, matchesHeader } from "../docs/specs.mjs";
const cases = [
  ["300x250 jpg", "D01", "150 KB"],
  ["Half page png", "D02", "200 KB"],
  ["728 × 90 image", "D03", "120 KB"],
  ["billboard static", "D04", "250 KB"],
  ["320X50 JPEG", "D05", "80 KB"],
  ["Medium rectangle HTML5", "H01", "240 KB"],
  ["300×600 zip", "H02", "300 KB"],
  ["Leaderboard HTML", "H03", "200 KB"],
  ["970x250 html5", "H04", "350 KB"],
  ["Mobile banner HTML5", "H05", "150 KB"],
  ["What is the naming rule?", "O01", "campaign_market"],
  ["Check a landing page", "O02", "HTTPS"],
  ["Go-live checklist", "O03", "time zone"],
  ["under-delivery", "O04", "caps"],
  ["proof of activation", "O05", "timestamp"],
  ["creative filename", "O01", "version.ext"],
  ["destination URL", "O02", "tracking parameters"],
  ["preflight", "O03", "click tracking"],
  ["behind pace", "O04", "targeting"],
  ["screenshot", "O05", "device"],
];
for (const [q, id, part] of cases)
  test(q, () => {
    const rows = lookup(q);
    assert.deepEqual(
      rows.map((x) => x.id),
      [id],
    );
    assert.ok(rows[0].answer.includes(part));
  });
for (const q of [
  "",
  "728x90 video",
  "Invoice terms",
  "300x600 animation duration",
  "How much does a 300x250 cost?",
  "400x500 jpg",
  "What is HTML5?",
  "300x250 or 300x600",
  "price of a billboard",
  "Where is my report?",
])
  test("No match for " + q, () => assert.deepEqual(lookup(q), []));
test("ambiguous format displays both sources", () =>
  assert.deepEqual(
    lookup("300x250").map((d) => d.id),
    ["D01", "H01"],
  ));
test("file limit and dimensions", () => {
  const file = {
    name: "banner.png",
    size: 150000,
    type: "image/png",
    width: 300,
    height: 250,
  };
  assert.deepEqual(check(docs[0], file), []);
  assert.equal(check(docs[0], { ...file, size: 150001, width: 301 }).length, 2);
  assert.equal(check(docs[0], { ...file, size: 0, width: 0 }).length, 2);
});

test("Only accept matching image headers and extensions", () => {
  const jpeg = { name: "ad.jpg", type: "image/jpeg" };
  assert.ok(matchesHeader(jpeg, [255, 216, 255]));
  assert.ok(
    matchesHeader(
      { name: "ad.png", type: "image/png" },
      [137, 80, 78, 71, 13, 10, 26, 10],
    ),
  );
  assert.equal(matchesHeader(jpeg, [71, 73, 70, 56]), false);
  assert.equal(
    matchesHeader({ ...jpeg, name: "banner.png" }, [255, 216, 255]),
    false,
  );
});

import { samples, review, report } from "../docs/review.mjs";
test("Sample shows a pass, wrong dimensions and excess bytes", () => {
  assert.deepEqual(
    review(docs[0], samples()).map((r) => r.actions),
    [[], ["Resize to 300×250 px"], ["Reduce by 36,000 bytes"]],
  );
});
test("Rebooking changes which file passes", () => {
  assert.deepEqual(
    review(docs[2], samples()).map((r) => r.actions.length),
    [1, 0, 1],
  );
});
test("Handoff reflects placement and labels synthetic data", () => {
  const csv = report(docs[2], samples(), true);
  assert.equal(csv.split("\r\n").length, 4);
  assert.match(csv, /"Sample".*"Half page".*"300×600"/);
});
test("Quotes and formula-like filenames stay inside a text field", () => {
  const csv = report(
    docs[0],
    [{ ...samples()[0], name: '=1,"x"\n.png' }],
    false,
  );
  assert.ok(csv.includes(`"Local","'=1,""x"" .png"`));
});
