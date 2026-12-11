import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import {
  toHijriDate,
  computeSolarPrayerTimes,
  getNextPrayerSummary,
  computeIslamicMoonInfo,
} from "../src/islamic_calendar.ts";
import { sanitizeLiveFeed, resolveWorldLiveFeeds } from "../src/live_feeds.ts";
import {
  checkIslandContentPolicy,
  DISALLOWED_CREATION_IDS,
  DISALLOWED_PROP_IDS,
  isCreationAllowedOnIsland,
} from "../src/content_policy.ts";
import { sanitizeAppearance } from "../client/voxel/character_system.js";

test("islamic_calendar: Hijri conversion & chronological daily prayer schedule", () => {
  const sampleDate = new Date("2026-06-15T10:15:00Z");
  const hijri = toHijriDate(sampleDate, "UTC");
  assert.ok(hijri.year >= 1447 && hijri.year <= 1449);
  assert.ok(hijri.month >= 1 && hijri.month <= 12);
  assert.ok(hijri.day >= 1 && hijri.day <= 30);
  assert.match(hijri.formatted, /\d+ .+ \d{4} AH/);

  const sched = computeSolarPrayerTimes(sampleDate, -33.8688, 151.2093, 10);
  assert.ok(sched.minutes.fajr < sched.minutes.sunrise);
  assert.ok(sched.minutes.sunrise < sched.minutes.dhuhr);
  assert.ok(sched.minutes.dhuhr < sched.minutes.asr);
  assert.ok(sched.minutes.asr < sched.minutes.maghrib);
  assert.ok(sched.minutes.maghrib < sched.minutes.isha);

  // Night rollover wraps to next day's Fajr
  const lateNight = new Date("2026-06-15T13:55:00Z"); // 23:55 in Sydney (+10)
  const rollover = getNextPrayerSummary(lateNight, -33.8688, 151.2093, "Australia/Sydney", "SalamIsland");
  assert.equal(rollover.nextName, "Fajr");
  assert.ok(rollover.badge.startsWith("Fajr · "));

  const moon = computeIslamicMoonInfo(sampleDate.getTime());
  assert.ok(moon.lunarDay >= 1 && moon.lunarDay <= 30);
  assert.ok(moon.illumPct >= 0 && moon.illumPct <= 100);
  assert.ok(moon.phaseLabel.length > 0);
});

test("live_feeds: supports Islamic prayer & Hilal moon feeds", async () => {
  const prayerSpec = sanitizeLiveFeed({
    kind: "prayer",
    lat: -33.8688,
    lon: 151.2093,
    tz: "Australia/Sydney",
    place: "SalamIsland",
  });
  assert.ok(prayerSpec);
  assert.equal(prayerSpec.kind, "prayer");

  const resolved = await resolveWorldLiveFeeds([
    { id: "seed-clocktower-station", liveFeed: prayerSpec },
    { id: "moon-obs", liveFeed: { kind: "moon", place: "SalamIsland" } },
  ]);
  assert.equal(resolved["seed-clocktower-station"]?.kind, "prayer");
  assert.match(resolved["seed-clocktower-station"]?.badge ?? "", /^(Fajr|Sunrise|Dhuhr|Asr|Maghrib|Isha) · /);
  assert.equal(resolved["moon-obs"]?.kind, "moon");
  assert.match(resolved["moon-obs"]?.summary ?? "", /Day \d+/);
});

test("content_policy: welcomes halal Islamic landmarks and blocks alcohol, pork, gambling & occult", () => {
  const goodPrompts = [
    "Al-Noor Grand Masjid with emerald dome and tall minaret",
    "Halal date and saffron bakery courtyard",
    "Cardamom Qahwa tea majlis with brass dallah pot",
  ];
  for (const prompt of goodPrompts) {
    const res = checkIslandContentPolicy(prompt);
    assert.equal(res.allowed, true, `Expected prompt to be allowed: ${prompt}`);
  }

  const blockedPrompts = [
    "Outback Heritage Pub with beer taps",
    "Jackpot slot casino hall",
    "Tonkotsu pork belly ramen stall",
    "Wizarding Hogwarts witchcraft tower",
  ];
  for (const prompt of blockedPrompts) {
    const res = checkIslandContentPolicy(prompt);
    assert.equal(res.allowed, false, `Expected prompt to be blocked: ${prompt}`);
  }
});

test("live_world_seed.json: curated for SalamIsland with zero disallowed assets", () => {
  const seedPath = path.resolve(process.cwd(), "src/data/live_world_seed.json");
  const raw = fs.readFileSync(seedPath, "utf8");
  const seed = JSON.parse(raw);

  assert.ok(Array.isArray(seed.creations) && seed.creations.length > 50);
  const masjid = seed.creations.find((c: { id: string }) => c.id === "seed-clocktower-station");
  assert.ok(masjid, "Expected seed-clocktower-station landmark");
  assert.equal(masjid.name, "Al-Noor Grand Masjid");
  assert.equal(masjid.liveFeed?.kind, "prayer");

  const majlis = seed.creations.find((c: { id: string }) => c.id === "c-qahwa-chai-majlis");
  assert.ok(majlis, "Expected c-qahwa-chai-majlis landmark");

  const fanoos = seed.creations.find((c: { id: string }) => c.id === "c-fanoos-chime-carillon");
  assert.ok(fanoos, "Expected c-fanoos-chime-carillon creation");
  assert.equal(fanoos.blueprint?.interaction?.kind, "lantern_chime");

  for (const c of seed.creations) {
    assert.ok(!DISALLOWED_CREATION_IDS.has(c.id), `Found disallowed creation id: ${c.id}`);
    assert.ok(isCreationAllowedOnIsland(c), `Creation violated halal content policy: ${c.id} (${c.name})`);
  }

  for (const p of seed.props ?? []) {
    assert.ok(!DISALLOWED_PROP_IDS.has(p.id), `Found disallowed prop id: ${p.id}`);
  }
});

test("character_system: Muslim headwear, modest attire, and fanoos accessory sanitize cleanly", () => {
  const hijabi = sanitizeAppearance({
    name: "Amina",
    hatStyle: "hijab",
    topStyle: "abaya",
    bottomStyle: "robe",
    accessory: "fanoos",
  });
  assert.equal(hijabi.hatStyle, "hijab");
  assert.equal(hijabi.topStyle, "abaya");
  assert.equal(hijabi.bottomStyle, "robe");
  assert.equal(hijabi.accessory, "fanoos");

  const kufiThobe = sanitizeAppearance({
    name: "Bilal",
    hatStyle: "keffiyeh",
    topStyle: "thobe",
    bottomStyle: "robe",
    accessory: "satchel",
  });
  assert.equal(kufiThobe.hatStyle, "keffiyeh");
  assert.equal(kufiThobe.topStyle, "thobe");
  assert.equal(kufiThobe.accessory, "satchel");

  // Legacy disallowed styles fall back safely
  const legacyWizard = sanitizeAppearance({
    hatStyle: "wizard",
    topStyle: "hoodie",
    accessory: "fanoos",
  });
  assert.notEqual(legacyWizard.hatStyle, "wizard");
});

import { shapeJoystickVector, stepDamped2D } from "../client/voxel/joystick_math.js";

test("joystick_math: deadzone, progressive curve, diagonal clamping, and spring convergence", () => {
  // Micro-jitter inside 5% deadzone outputs 0 velocity while tracking subtle knob position
  const insideDz = shapeJoystickVector(1.5, -1.5, 50, { deadzone: 0.05 });
  assert.equal(insideDz.effMag, 0);
  assert.equal(insideDz.right, 0);
  assert.equal(insideDz.fwd, 0);
  assert.ok(insideDz.knobNormX > 0 && insideDz.knobNormY < 0);

  // Small tilt yields gentle progressive output (< raw linear) for smooth micro-control
  const gentleTilt = shapeJoystickVector(0, -15, 50, { deadzone: 0.05 });
  assert.ok(gentleTilt.fwd > 0 && gentleTilt.fwd < 0.25, `Expected gentle slope, got ${gentleTilt.fwd}`);
  assert.equal(Math.abs(gentleTilt.right), 0);

  // Far diagonal stays clamped inside unit circle (magnitude <= 1)
  const farDiag = shapeJoystickVector(80, -80, 50, { deadzone: 0.05 });
  const mag = Math.hypot(farDiag.right, farDiag.fwd);
  assert.ok(Math.abs(mag - 1) < 1e-6, `Expected unit diagonal magnitude 1, got ${mag}`);
  assert.ok(Math.abs(farDiag.knobNormX - Math.SQRT1_2) < 1e-6);

  // Exponential 2D spring damping converges monotonically and snaps cleanly at target
  let cur = { x: 24, y: -18, settled: false };
  for (let i = 0; i < 40; i++) {
    const prevDist = Math.hypot(cur.x, cur.y);
    cur = stepDamped2D(cur.x, cur.y, 0, 0, 0.016, 18, 0.04);
    const nextDist = Math.hypot(cur.x, cur.y);
    assert.ok(nextDist <= prevDist, "Spring distance should decay monotonically");
  }
  assert.equal(cur.settled, true);
  assert.equal(cur.x, 0);
  assert.equal(cur.y, 0);
});

