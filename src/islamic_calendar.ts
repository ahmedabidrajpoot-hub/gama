export interface HijriDateInfo {
  day: number;
  month: number;
  monthName: string;
  year: number;
  formatted: string;
}

export interface PrayerTimesSchedule {
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
  minutes: {
    fajr: number;
    sunrise: number;
    dhuhr: number;
    asr: number;
    maghrib: number;
    isha: number;
  };
}

export interface NextPrayerSummary {
  hijri: HijriDateInfo;
  schedule: PrayerTimesSchedule;
  nextName: "Fajr" | "Sunrise" | "Dhuhr" | "Asr" | "Maghrib" | "Isha";
  nextTime: string;
  countdownLabel: string;
  badge: string;
  summary: string;
}

export const HIJRI_MONTHS = [
  "Muharram",
  "Safar",
  "Rabi' al-Awwal",
  "Rabi' al-Thani",
  "Jumada al-Ula",
  "Jumada al-Akhirah",
  "Rajab",
  "Sha'ban",
  "Ramadan",
  "Shawwal",
  "Dhu al-Qi'dah",
  "Dhu al-Hijjah",
] as const;

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

function normalizeDeg(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

function julianDayFromYmd(year: number, month: number, day: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;
}

/**
 * Kuwaiti / arithmetic civil Hijri date conversion from a Gregorian Date (in UTC or local timezone).
 */
export function toHijriDate(date: Date, timeZone?: string): HijriDateInfo {
  let gYear = date.getUTCFullYear();
  let gMonth = date.getUTCMonth() + 1;
  let gDay = date.getUTCDate();

  if (timeZone) {
    try {
      const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).formatToParts(date);
      const yPart = Number(parts.find((p) => p.type === "year")?.value);
      const mPart = Number(parts.find((p) => p.type === "month")?.value);
      const dPart = Number(parts.find((p) => p.type === "day")?.value);
      if (Number.isFinite(yPart) && Number.isFinite(mPart) && Number.isFinite(dPart)) {
        gYear = yPart;
        gMonth = mPart;
        gDay = dPart;
      }
    } catch {
      // keep UTC components
    }
  }

  let m = gMonth;
  let y = gYear;
  if (m < 3) {
    y -= 1;
    m += 12;
  }
  let a = Math.floor(y / 100);
  let b = 2 - a + Math.floor(a / 4);
  if (y < 1583) b = 0;
  if (y === 1582) {
    if (m > 10) b = -10;
    if (m === 10) {
      b = 0;
      if (gDay > 4) b = -10;
    }
  }

  const jd = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + gDay + b - 1524;
  b = 0;
  if (jd > 2299160) {
    a = Math.floor((jd - 1867216.25) / 36524.25);
    b = 1 + a - Math.floor(a / 4);
  }
  const bb = jd + b + 1524;
  let cc = Math.floor((bb - 122.1) / 365.25);
  const dd = Math.floor(365.25 * cc);
  const ee = Math.floor((bb - dd) / 30.6001);
  const dayVal = bb - dd - Math.floor(30.6001 * ee);
  let monthVal = ee - 1;
  if (ee > 13) {
    cc += 1;
    monthVal = ee - 13;
  }

  const iyear = 10631 / 30;
  const epochAstro = 1948084;
  const shift1 = 8.01 / 60;
  let z = jd - epochAstro;
  const cyc = Math.floor(z / 10631);
  z -= 10631 * cyc;
  const j = Math.floor((z - shift1) / iyear);
  const hYear = 30 * cyc + j;
  z -= Math.floor(j * iyear + shift1);
  let hMonth = Math.floor((z + 28.5001) / 29.5);
  if (hMonth === 13) hMonth = 12;
  const hDay = Math.max(1, Math.min(30, z - Math.floor(29.5001 * hMonth - 29)));

  const safeMonthIdx = Math.max(0, Math.min(11, hMonth - 1));
  const monthName = HIJRI_MONTHS[safeMonthIdx];
  void dayVal;
  void monthVal;

  return {
    day: hDay,
    month: safeMonthIdx + 1,
    monthName,
    year: hYear,
    formatted: `${hDay} ${monthName} ${hYear} AH`,
  };
}

function getTzOffsetHours(date: Date, timeZone: string): number {
  try {
    const utcDate = new Date(date.toLocaleString("en-US", { timeZone: "UTC" }));
    const tzDate = new Date(date.toLocaleString("en-US", { timeZone }));
    return (tzDate.getTime() - utcDate.getTime()) / 3_600_000;
  } catch {
    return 0;
  }
}

function getLocalClockMinutes(date: Date, timeZone: string): number {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(date);
    const hh = Number(parts.find((p) => p.type === "hour")?.value ?? 0) % 24;
    const mm = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
    return hh * 60 + mm;
  } catch {
    return date.getUTCHours() * 60 + date.getUTCMinutes();
  }
}

function formatMinutesAsClock(totalMinutes: number): string {
  const mWrapped = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const hh = Math.floor(mWrapped / 60);
  const mm = mWrapped % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

/**
 * Pure astronomical solar-angle prayer time solver (Muslim World League standard: Fajr 18°, Isha 17°, Asr Shafi'i).
 */
export function computeSolarPrayerTimes(
  date: Date,
  lat: number,
  lon: number,
  tzOffsetHours: number,
): PrayerTimesSchedule {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + 1;
  const day = date.getUTCDate();
  const jd = julianDayFromYmd(year, month, day) - lon / 360;
  const d = jd - 2451545.0;

  const g = normalizeDeg(357.529 + 0.98560028 * d);
  const q = normalizeDeg(280.459 + 0.98564736 * d);
  const L = normalizeDeg(q + 1.915 * Math.sin(g * DEG_TO_RAD) + 0.02 * Math.sin(2 * g * DEG_TO_RAD));
  const e = 23.439 - 0.00000036 * d;

  const raRad = Math.atan2(Math.cos(e * DEG_TO_RAD) * Math.sin(L * DEG_TO_RAD), Math.cos(L * DEG_TO_RAD));
  const raHours = normalizeDeg(raRad * RAD_TO_DEG) / 15;
  const declRad = Math.asin(Math.sin(e * DEG_TO_RAD) * Math.sin(L * DEG_TO_RAD));
  const eqTimeHours = q / 15 - (raHours > 12 && q / 15 < 12 ? raHours - 24 : raHours < 12 && q / 15 > 12 ? raHours + 24 : raHours);

  const solarNoonHours = 12 + tzOffsetHours - lon / 15 - eqTimeHours;
  const dhuhrMin = Math.round(solarNoonHours * 60 + 1); // +1 min zenith safety margin

  const hourAngleForSunAltitude = (altDeg: number): number => {
    const latRad = lat * DEG_TO_RAD;
    const cosH =
      (Math.sin(altDeg * DEG_TO_RAD) - Math.sin(latRad) * Math.sin(declRad)) /
      (Math.cos(latRad) * Math.cos(declRad));
    const clamped = Math.max(-0.999, Math.min(0.999, cosH));
    return (Math.acos(clamped) * RAD_TO_DEG) / 15;
  };

  const fajrHours = solarNoonHours - hourAngleForSunAltitude(-18.0);
  const sunriseHours = solarNoonHours - hourAngleForSunAltitude(-0.833);
  const maghribHours = solarNoonHours + hourAngleForSunAltitude(-0.833);
  const ishaHours = solarNoonHours + hourAngleForSunAltitude(-17.0);

  // Asr (Shafi'i / standard: shadow = 1 + tan(|lat - decl|))
  const latDeclDiffRad = Math.abs(lat * DEG_TO_RAD - declRad);
  const asrAltDeg = Math.atan(1 / (1 + Math.tan(latDeclDiffRad))) * RAD_TO_DEG;
  const asrHours = solarNoonHours + hourAngleForSunAltitude(asrAltDeg);

  const fajrMin = Math.round(fajrHours * 60);
  const sunriseMin = Math.round(sunriseHours * 60);
  const asrMin = Math.round(asrHours * 60);
  const maghribMin = Math.round(maghribHours * 60);
  const ishaMin = Math.round(ishaHours * 60);

  return {
    fajr: formatMinutesAsClock(fajrMin),
    sunrise: formatMinutesAsClock(sunriseMin),
    dhuhr: formatMinutesAsClock(dhuhrMin),
    asr: formatMinutesAsClock(asrMin),
    maghrib: formatMinutesAsClock(maghribMin),
    isha: formatMinutesAsClock(ishaMin),
    minutes: {
      fajr: fajrMin,
      sunrise: sunriseMin,
      dhuhr: dhuhrMin,
      asr: asrMin,
      maghrib: maghribMin,
      isha: ishaMin,
    },
  };
}

export function getNextPrayerSummary(
  now = new Date(),
  lat = -33.8688,
  lon = 151.2093,
  timeZone = "Australia/Sydney",
  place = "SalamIsland",
): NextPrayerSummary {
  const tzOffset = getTzOffsetHours(now, timeZone);
  const schedule = computeSolarPrayerTimes(now, lat, lon, tzOffset);
  const hijri = toHijriDate(now, timeZone);
  const nowMin = getLocalClockMinutes(now, timeZone);

  const entries: { name: NextPrayerSummary["nextName"]; min: number; clock: string }[] = [
    { name: "Fajr", min: schedule.minutes.fajr, clock: schedule.fajr },
    { name: "Sunrise", min: schedule.minutes.sunrise, clock: schedule.sunrise },
    { name: "Dhuhr", min: schedule.minutes.dhuhr, clock: schedule.dhuhr },
    { name: "Asr", min: schedule.minutes.asr, clock: schedule.asr },
    { name: "Maghrib", min: schedule.minutes.maghrib, clock: schedule.maghrib },
    { name: "Isha", min: schedule.minutes.isha, clock: schedule.isha },
  ];

  let next = entries.find((e) => e.min > nowMin);
  let diffMin = next ? next.min - nowMin : 0;

  if (!next) {
    // Wrap to tomorrow's Fajr
    const tomorrow = new Date(now.getTime() + 86_400_000);
    const tomorrowSchedule = computeSolarPrayerTimes(tomorrow, lat, lon, getTzOffsetHours(tomorrow, timeZone));
    next = { name: "Fajr", min: tomorrowSchedule.minutes.fajr, clock: tomorrowSchedule.fajr };
    diffMin = 1440 - nowMin + next.min;
  }

  const hrs = Math.floor(diffMin / 60);
  const mins = diffMin % 60;
  const countdownLabel = hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;

  return {
    hijri,
    schedule,
    nextName: next.name,
    nextTime: next.clock,
    countdownLabel,
    badge: `${next.name} · ${next.clock}`,
    summary: `${place} Salah · Next: ${next.name} at ${next.clock} (in ${countdownLabel}) · ${hijri.formatted}`,
  };
}

export function computeIslamicMoonInfo(nowMs: number): {
  phaseLabel: string;
  shortWord: string;
  illumPct: number;
  lunarDay: number;
  isHilal: boolean;
} {
  const synodicDays = 29.53058867;
  const knownNewMoonMs = Date.UTC(2000, 0, 6, 18, 14, 0);
  const daysSince = (nowMs - knownNewMoonMs) / 86_400_000;
  const cycleDays = ((daysSince % synodicDays) + synodicDays) % synodicDays;
  const phase = cycleDays / synodicDays;
  const illumPct = Math.round(0.5 * (1 - Math.cos(phase * Math.PI * 2)) * 100);
  const lunarDay = Math.max(1, Math.min(30, Math.floor(cycleDays) + 1));

  let phaseLabel = "Hilal Crescent";
  if (phase < 0.04 || phase > 0.96) phaseLabel = "New Moon";
  else if (phase < 0.22) phaseLabel = "Hilal Crescent";
  else if (phase < 0.28) phaseLabel = "First Quarter";
  else if (phase < 0.46) phaseLabel = "Waxing Gibbous";
  else if (phase < 0.54) phaseLabel = "Full Moon (Badr)";
  else if (phase < 0.72) phaseLabel = "Waning Gibbous";
  else if (phase < 0.78) phaseLabel = "Last Quarter";
  else phaseLabel = "Waning Crescent";

  const shortWord = phaseLabel.startsWith("Hilal")
    ? "Hilal"
    : phaseLabel.startsWith("Full Moon")
      ? "Badr"
      : phaseLabel.split(" ")[0];

  return {
    phaseLabel,
    shortWord,
    illumPct,
    lunarDay,
    isHilal: lunarDay <= 3 || phase < 0.16,
  };
}
