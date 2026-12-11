import type {
  VoxelBlueprint,
  WorldCreation,
  WorldPath,
  WorldProp,
  WorldStateSnapshot,
  WorldTerrainZone,
  WorldVillager,
} from "./types";
import { OUTER_RING_ROAD_POINTS } from "./voxel_audit";
import { normalizeAndGroundBlueprint } from "./voxel_dsl";

/**
 * Al-Noor Grand Masjid — central emerald-domed mosque & sunlit courtyard landmark
 * grounded at Y = 0 facing +Z toward the central plaza, with twin arched entrances,
 * glowing amber mashrabiya windows, soaring minaret, crescent finial, and swaying fanoos lantern.
 */
export function buildAlNoorMasjidBlueprint(): VoxelBlueprint {
  return normalizeAndGroundBlueprint(
    {
      name: "Al-Noor Grand Masjid",
      description:
        "Central community mosque and prayer sanctuary with an emerald dome, soaring minaret, and live Salah timetable.",
      category: "building",
      scaleClass: "large",
      palette: {
        limestone: "#f2ead8",
        stoneShade: "#d9ccb4",
        marble: "#fbf8f0",
        emerald: "#197a63",
        emeraldBright: "#259b7e",
        turquoise: "#2db3a0",
        cedar: "#7b4e2d",
        gold: "#f4c242",
        lanternGlow: "#ffdf85",
        windowAmber: "#ffe8a6",
        archDark: "#4e3927",
      },
      ops: [
        // Main prayer hall sanctuary grounded flush at Y = 0
        { op: "hollowBox", x0: -10, y0: 0, z0: -7, x1: 10, y1: 13, z1: 6, wall: 1, color: "limestone", trim: "stoneShade" },
        // Decorative upper turquoise & gold frieze cornice band
        { op: "box", x0: -10, y0: 11, z0: -7, x1: 10, y1: 12, z1: 6, color: "emerald" },
        { op: "box", x0: -10, y0: 12, z0: -7, x1: 10, y1: 13, z1: 6, color: "gold" },
        // Flat marble roof terrace
        { op: "box", x0: -9, y0: 12, z0: -6, x1: 9, y1: 13, z1: 5, color: "marble" },
        // Front arched iwan portico (+Z colonnade porch)
        { op: "pillars", x0: -8, y0: 0, z0: 6, x1: 8, y1: 9, z1: 10, color: "marble" },
        { op: "arch", cx: 0, y0: 0, cz: 9, halfSpan: 3, height: 8, depth: 2, axis: "z", color: "emerald" },
        { op: "arch", cx: 6, y0: 0, cz: 9, halfSpan: 2, height: 6, depth: 2, axis: "z", color: "stoneShade" },
        { op: "arch", cx: -6, y0: 0, cz: 9, halfSpan: 2, height: 6, depth: 2, axis: "z", color: "stoneShade" },
        { op: "box", x0: -9, y0: 9, z0: 6, x1: 9, y1: 10, z1: 10, color: "emeraldBright" },
        // Recessed cedar sanctuary doorway on +Z facade
        { op: "box", x0: -2, y0: 0, z0: 5, x1: 2, y1: 7, z1: 6, color: "cedar" },
        { op: "box", x0: -1, y0: 6, z0: 5, x1: 1, y1: 7, z1: 6, color: "gold" },
        // Warm glowing arched mashrabiya windows
        { op: "box", x0: 4, y0: 3, z0: 5, x1: 7, y1: 8, z1: 6, color: "windowAmber", emit: 1.0, mirrorX: true },
        { op: "box", x0: 9, y0: 4, z0: -3, x1: 10, y1: 9, z1: 2, color: "windowAmber", emit: 0.9, mirrorX: true },
        // Grand central emerald dome rising cleanly above the roof drum
        { op: "cylinder", axis: "y", cx: 0, y0: 13, y1: 17, cz: -1, radius: 6.2, color: "marble" },
        { op: "ring", axis: "y", cx: 0, y0: 16, y1: 17, cz: -1, outerR: 6.5, innerR: 5.0, color: "gold" },
        { op: "dome", cx: 0, yBase: 17, cz: -1, radius: 6.0, color: "emeraldBright" },
        { op: "cylinder", axis: "y", cx: 0, y0: 23, y1: 25, cz: -1, radius: 0.6, color: "gold" },
        // Corner mini domes framing the courtyard parapet
        { op: "dome", cx: 7, yBase: 13, cz: 3, radius: 2.2, color: "turquoise", mirrorX: true },
        // Soaring northeast corner minaret (x = -8, z = -5) with balcony gallery and glowing lantern level
        { op: "hollowBox", x0: -11, y0: 0, z0: -8, x1: -5, y1: 26, z1: -2, wall: 1, color: "limestone", trim: "stoneShade" },
        { op: "box", x0: -12, y0: 21, z0: -9, x1: -4, y1: 22, z1: -1, color: "emerald" },
        { op: "box", x0: -12, y0: 22, z0: -9, x1: -4, y1: 23, z1: -1, color: "gold" },
        { op: "cylinder", axis: "y", cx: -8, y0: 26, y1: 31, cz: -5, radius: 2.3, color: "marble" },
        { op: "box", x0: -9, y0: 27, z0: -6, x1: -7, y1: 30, z1: -4, color: "lanternGlow", emit: 1.3 },
        { op: "cone", cx: -8, y0: 31, y1: 35, cz: -5, rBottom: 2.5, rTop: 0.4, color: "emeraldBright" },
        // Static golden crescent stem atop minaret
        { op: "box", x0: -8, y0: 35, z0: -5, x1: -7, y1: 37, z1: -4, color: "gold" },
      ],
      parts: [
        {
          name: "dome-crescent-finial",
          kind: "spinY",
          speed: 0.55,
          pivot: [0, 27, -1],
          ops: [
            { op: "box", x0: 0, y0: 0, z0: 0, x1: 1, y1: 3, z1: 1, color: "gold", emit: 0.5 },
            { op: "box", x0: -2, y0: 2, z0: 0, x1: 2, y1: 3, z1: 1, color: "gold", emit: 0.5 },
            { op: "box", x0: -2, y0: 3, z0: 0, x1: -1, y1: 5, z1: 1, color: "gold", emit: 0.5 },
            { op: "box", x0: 1, y0: 3, z0: 0, x1: 2, y1: 5, z1: 1, color: "gold", emit: 0.5 },
          ],
        },
        {
          name: "portico-fanoos",
          kind: "swingZ",
          speed: 1.4,
          amp: 0.18,
          pivot: [0, 7.5, 8],
          ops: [
            { op: "box", x0: 0, y0: -1, z0: 0, x1: 1, y1: 0, z1: 1, color: "gold" },
            { op: "box", x0: -1, y0: -3, z0: -1, x1: 1, y1: -1, z1: 1, color: "lanternGlow", emit: 1.4 },
          ],
        },
      ],
    },
    "Al-Noor Grand Masjid",
  );
}

/**
 * Qahwa & Chai Majlis — warm hospitality teahouse with arched doorway, copper dallah sign,
 * brass hanging fanoos lamps, and shaded courtyard awning.
 */
export function buildQahwaMajlisBlueprint(): VoxelBlueprint {
  return normalizeAndGroundBlueprint(
    {
      name: "Qahwa & Chai Majlis",
      description:
        "Warm courtyard teahouse serving cardamom Arabic coffee, mint tea, and dates beneath brass lanterns.",
      category: "building",
      scaleClass: "medium",
      palette: {
        sandstone: "#efe2c8",
        mudbrick: "#d5b88f",
        cedar: "#6e4425",
        emerald: "#1c7c61",
        crimson: "#a8363e",
        brass: "#e3b33e",
        lantern: "#ffdf80",
        ceramic: "#2d8ca0",
        terracotta: "#c86d44",
      },
      ops: [
        { op: "hollowBox", x0: -8, y0: 0, z0: -6, x1: 8, y1: 11, z1: 6, wall: 1, color: "sandstone", trim: "cedar" },
        { op: "box", x0: -9, y0: 11, z0: -7, x1: 9, y1: 12, z1: 7, color: "terracotta" },
        { op: "dome", cx: 0, yBase: 12, cz: 0, radius: 4.5, color: "emerald" },
        { op: "arch", cx: 0, y0: 0, cz: 6, halfSpan: 2, height: 6, depth: 2, axis: "z", color: "ceramic" },
        { op: "box", x0: -1, y0: 0, z0: 5, x1: 1, y1: 6, z1: 6, color: "cedar" },
        { op: "box", x0: 4, y0: 3, z0: 5, x1: 7, y1: 7, z1: 6, color: "lantern", emit: 1.0, mirrorX: true },
        // Crimson & gold majlis courtyard awning
        { op: "box", x0: -7, y0: 7, z0: 6, x1: 7, y1: 8, z1: 9, color: "crimson" },
        { op: "box", x0: -5, y0: 7, z0: 6, x1: -3, y1: 8, z1: 9, color: "brass", mirrorX: true },
        // Brass tea & dallah counter out front
        { op: "box", x0: 3, y0: 0, z0: 7, x1: 7, y1: 3, z1: 9, color: "cedar" },
        { op: "cylinder", axis: "y", cx: 5, y0: 3, y1: 5, cz: 8, radius: 0.9, color: "brass" },
      ],
      parts: [
        {
          name: "majlis-fanoos",
          kind: "swingZ",
          speed: 1.3,
          amp: 0.22,
          pivot: [-4.5, 6.2, 8.5],
          ops: [
            { op: "box", x0: 0, y0: -1, z0: 0, x1: 1, y1: 0, z1: 1, color: "brass" },
            { op: "box", x0: -1, y0: -3, z0: -1, x1: 1, y1: -1, z1: 1, color: "lantern", emit: 1.45 },
          ],
        },
      ],
    },
    "Qahwa & Chai Majlis",
  );
}

/**
 * Fanoos Chime Carillon — musical 3-drum Ramadan & Eid geometric brass-and-emerald lantern
 * pavilion replacing any non-halal slot machine with a joyful acoustic chime sculpture.
 */
export function buildFanoosChimeBlueprint(): VoxelBlueprint {
  return normalizeAndGroundBlueprint(
    {
      name: "Fanoos Chime Carillon",
      description:
        "Interactive emerald and brass lantern pavilion where visitors spin geometric drums to chime warm Hijaz melodies.",
      category: "prop",
      scaleClass: "medium",
      interaction: { kind: "lantern_chime" },
      palette: {
        marble: "#f4eee0",
        emerald: "#197a63",
        turquoise: "#2eb5a2",
        brass: "#ebb83d",
        cedar: "#6b4324",
        lantern: "#ffe48f",
        deepTeal: "#144d43",
      },
      ops: [
        { op: "roundedBox", x0: -7, y0: 0, z0: -5, x1: 7, y1: 2, z1: 5, radius: 1.0, color: "marble" },
        { op: "hollowBox", x0: -6, y0: 2, z0: -4, x1: 6, y1: 14, z1: 2, wall: 1, color: "emerald", trim: "brass" },
        { op: "box", x0: -5, y0: 4, z0: 1, x1: 5, y1: 12, z1: 2, color: "deepTeal" },
        { op: "roofPyramid", x0: -7, yBase: 14, z0: -5, x1: 7, z1: 3, color: "turquoise", trim: "brass" },
        { op: "dome", cx: 0, yBase: 17, cz: -1, radius: 2.5, color: "brass" },
        { op: "box", x0: -1, y0: 19, z0: -1, x1: 1, y1: 22, z1: 0, color: "brass", emit: 0.5 },
        { op: "box", x0: 5, y0: 2, z0: 2, x1: 6, y1: 11, z1: 3, color: "cedar", mirrorX: true },
        { op: "box", x0: 5, y0: 11, z0: 2, x1: 6, y1: 13, z1: 3, color: "lantern", emit: 1.3, mirrorX: true },
      ],
      parts: [
        {
          name: "top-crescent-finial",
          kind: "spinY",
          speed: 0.9,
          pivot: [0, 23, -1],
          ops: [
            { op: "box", x0: -2, y0: 0, z0: 0, x1: 2, y1: 1, z1: 1, color: "brass", emit: 0.6 },
            { op: "box", x0: -2, y0: 1, z0: 0, x1: -1, y1: 3, z1: 1, color: "brass", emit: 0.6 },
            { op: "box", x0: 1, y0: 1, z0: 0, x1: 2, y1: 3, z1: 1, color: "brass", emit: 0.6 },
          ],
        },
      ],
    },
    "Fanoos Chime Carillon",
  );
}

export function buildSeedWorld(): Omit<WorldStateSnapshot, "myCreationId"> {
  const now = Date.now();

  // 1. Al-Noor Medina Shuttle — emerald & cream community shuttle coach
  const busBlueprint = normalizeAndGroundBlueprint({
    name: "Al-Noor Medina Shuttle",
    description: "Community shuttle coach carrying neighbors smoothly between the masjid, souk, and bakery.",
    category: "vehicle",
    scaleClass: "medium",
    palette: {
      coachEmerald: "#208c6f",
      coachShade: "#166952",
      roofCream: "#fcf7e8",
      trimBlack: "#22252b",
      goldStripe: "#f2c144",
      bumper: "#e3e8ee",
      glass: "#b8e6f5",
      glassDark: "#7ab5cc",
      tire: "#1f2127",
      headlight: "#fff0b3",
      taillight: "#ff473d",
      amber: "#ffb838",
    },
    ops: [
      { op: "box", x0: -6, y0: 2, z0: -13, x1: 6, y1: 5, z1: 13, color: "coachShade" },
      { op: "roundedBox", x0: -6, y0: 4, z0: -13, x1: 6, y1: 12, z1: 9, radius: 1.8, color: "coachEmerald" },
      { op: "roundedBox", x0: -5, y0: 11, z0: -12, x1: 5, y1: 13, z1: 8, radius: 1.4, color: "roofCream" },
      { op: "roundedBox", x0: -5, y0: 3, z0: 8, x1: 5, y1: 8, z1: 14, radius: 1.5, color: "coachEmerald" },
      { op: "box", x0: -4, y0: 4, z0: 13, x1: 4, y1: 7, z1: 14, color: "trimBlack" },
      { op: "box", x0: -3, y0: 5, z0: 13, x1: 3, y1: 6, z1: 14, color: "goldStripe" },
      { op: "box", x0: -6, y0: 2, z0: 13, x1: 6, y1: 3, z1: 15, color: "bumper" },
      { op: "box", x0: -6, y0: 2, z0: -14, x1: 6, y1: 3, z1: -13, color: "bumper" },
      { op: "box", x0: 6, y0: 6, z0: -13, x1: 7, y1: 7, z1: 8, color: "goldStripe", mirrorX: true },
      { op: "box", x0: -5, y0: 7, z0: 8, x1: 5, y1: 11, z1: 9, color: "glass" },
      { op: "box", x0: 0, y0: 7, z0: 8, x1: 1, y1: 11, z1: 9, color: "trimBlack" },
      { op: "box", x0: -4, y0: 7, z0: -13, x1: 4, y1: 10, z1: -12, color: "glassDark" },
      { op: "box", x0: -6, y0: 7, z0: -10, x1: 6, y1: 10, z1: -8, color: "glass" },
      { op: "box", x0: -6, y0: 7, z0: -6, x1: 6, y1: 10, z1: -4, color: "glass" },
      { op: "box", x0: -6, y0: 7, z0: -2, x1: 6, y1: 10, z1: 0, color: "glass" },
      { op: "box", x0: -6, y0: 7, z0: 2, x1: 6, y1: 10, z1: 4, color: "glass" },
      { op: "box", x0: -6, y0: 7, z0: 5, x1: 6, y1: 10, z1: 7, color: "glass" },
      { op: "box", x0: 5, y0: 3, z0: 5, x1: 6, y1: 10, z1: 8, color: "trimBlack" },
      { op: "box", x0: 5, y0: 4, z0: 6, x1: 6, y1: 9, z1: 7, color: "glass" },
      { op: "clear", x0: 4, y0: 0, z0: 6, x1: 8, y1: 6, z1: 13, mirrorX: true },
      { op: "clear", x0: 4, y0: 0, z0: -12, x1: 8, y1: 6, z1: -5, mirrorX: true },
      { op: "box", x0: 6, y0: 8, z0: 9, x1: 8, y1: 10, z1: 10, color: "trimBlack", mirrorX: true },
      { op: "box", x0: 4, y0: 4, z0: 13, x1: 5, y1: 6, z1: 14, color: "headlight", emit: 1.4, mirrorX: true },
      { op: "box", x0: 4, y0: 4, z0: -13, x1: 5, y1: 6, z1: -12, color: "taillight", emit: 1.2, mirrorX: true },
      { op: "box", x0: 3, y0: 12, z0: 7, x1: 4, y1: 13, z1: 8, color: "amber", emit: 1.1, mirrorX: true },
      { op: "box", x0: 3, y0: 12, z0: -12, x1: 4, y1: 13, z1: -11, color: "amber", emit: 1.0, mirrorX: true },
      { op: "box", x0: -2, y0: 13, z0: -3, x1: 2, y1: 14, z1: 1, color: "roofCream" },
    ],
    parts: [
      {
        name: "front-axle",
        kind: "wheel",
        speed: 1.0,
        pivot: [0, 3, 9.5],
        ops: [
          { op: "cylinder", axis: "x", x0: 5, x1: 7, cy: 0, cz: 0, radius: 2.6, color: "tire", mirrorX: true },
          { op: "cylinder", axis: "x", x0: 6, x1: 7, cy: 0, cz: 0, radius: 1.3, color: "goldStripe", mirrorX: true },
        ],
      },
      {
        name: "rear-axle",
        kind: "wheel",
        speed: 1.0,
        pivot: [0, 3, -8.5],
        ops: [
          { op: "cylinder", axis: "x", x0: 5, x1: 7, cy: 0, cz: 0, radius: 2.6, color: "tire", mirrorX: true },
          { op: "cylinder", axis: "x", x0: 6, x1: 7, cy: 0, cz: 0, radius: 1.3, color: "goldStripe", mirrorX: true },
        ],
      },
    ],
  });

  // 2. Barakah Dates & Baklava Bakery
  const bakeryBlueprint = normalizeAndGroundBlueprint({
    name: "Barakah Windmill Bakery",
    description:
      "Halal neighborhood windmill bakery crafting honey baklava, date pastries, and warm flatbread.",
    category: "building",
    scaleClass: "large",
    palette: {
      stone: "#dcd4c4",
      stoneDark: "#b5ad9e",
      plaster: "#f7efe0",
      timber: "#7d5130",
      sailCloth: "#fcf8ee",
      terracotta: "#cc6c47",
      brick: "#b85c40",
      awningEmerald: "#1d8567",
      hearth: "#ff9b3d",
      windowGlow: "#ffe49e",
      gold: "#f0c24c",
      leaf: "#62b558",
    },
    ops: [
      { op: "hollowBox", x0: -9, y0: 2, z0: -8, x1: 9, y1: 12, z1: 6, wall: 1, color: "plaster", trim: "timber" },
      { op: "roofGable", x0: -10, yBase: 12, z0: -9, x1: 10, z1: 7, rise: 4, axis: "x", color: "terracotta", trim: "timber" },
      { op: "cylinder", axis: "y", cx: 0, y0: 12, y1: 28, cz: 0, radius: 5.0, color: "plaster" },
      { op: "ring", axis: "y", cx: 0, y0: 20, y1: 21, cz: 0, outerR: 5.4, innerR: 4.0, color: "timber" },
      { op: "dome", cx: 0, yBase: 28, cz: 0, radius: 5.2, color: "awningEmerald" },
      { op: "sphere", cx: 0, cy: 34, cz: 0, rx: 1.2, ry: 1.2, rz: 1.2, color: "gold" },
      { op: "cylinder", axis: "z", cx: 0, cy: 25, z0: 3, z1: 7, radius: 1.2, color: "timber" },
      { op: "box", x0: -11, y0: 2, z0: -5, x1: -8, y1: 10, z1: 2, color: "brick" },
      { op: "box", x0: -10, y0: 10, z0: -3, x1: -8, y1: 21, z1: 0, color: "brick" },
      { op: "box", x0: -11, y0: 3, z0: -2, x1: -10, y1: 6, z1: 0, color: "hearth", emit: 1.45 },
      { op: "arch", cx: 0, y0: 2, cz: 5, halfSpan: 2, height: 6, depth: 2, axis: "z", color: "timber" },
      { op: "box", x0: -1, y0: 2, z0: 5, x1: 1, y1: 7, z1: 6, color: "timber" },
      { op: "box", x0: 4, y0: 5, z0: 5, x1: 7, y1: 9, z1: 6, color: "windowGlow", emit: 1.05, mirrorX: true },
      { op: "box", x0: 4, y0: 4, z0: 6, x1: 7, y1: 5, z1: 7, color: "timber", mirrorX: true },
      { op: "box", x0: 4, y0: 5, z0: 6, x1: 7, y1: 6, z1: 7, color: "leaf", mirrorX: true },
      { op: "box", x0: -8, y0: 9, z0: 6, x1: 8, y1: 10, z1: 9, color: "awningEmerald" },
      { op: "box", x0: -6, y0: 9, z0: 6, x1: -4, y1: 10, z1: 9, color: "sailCloth", mirrorX: true },
      { op: "box", x0: -1, y0: 9, z0: 6, x1: 1, y1: 10, z1: 9, color: "sailCloth" },
    ],
    parts: [
      {
        name: "windmill-sails",
        kind: "spinZ",
        speed: 0.65,
        pivot: [0, 25, 8],
        ops: [
          { op: "cylinder", axis: "z", cx: 0, cy: 0, z0: 0, z1: 2, radius: 1.5, color: "timber" },
          { op: "box", x0: -1, y0: -11, z0: 0, x1: 1, y1: 11, z1: 1, color: "timber" },
          { op: "box", x0: -11, y0: -1, z0: 0, x1: 11, y1: 1, z1: 1, color: "timber" },
          { op: "box", x0: 1, y0: 3, z0: 1, x1: 4, y1: 10, z1: 2, color: "sailCloth" },
          { op: "box", x0: -4, y0: -10, z0: 1, x1: -1, y1: -3, z1: 2, color: "sailCloth" },
          { op: "box", x0: 3, y0: -4, z0: 1, x1: 10, y1: -1, z1: 2, color: "sailCloth" },
          { op: "box", x0: -10, y0: 1, z0: 1, x1: -3, y1: 4, z1: 2, color: "sailCloth" },
        ],
      },
    ],
  });

  // 3. Al-Noor Grand Masjid
  const masjidBlueprint = buildAlNoorMasjidBlueprint();

  // 4. Dar Al-Hikmah Library & Qahwa Room
  const bookshopBlueprint = normalizeAndGroundBlueprint({
    name: "Dar Al-Hikmah Bookshop",
    description: "House of wisdom library, calligraphy studio, and mint-tea reading room for neighbors.",
    category: "building",
    scaleClass: "medium",
    palette: {
      sage: "#2b826d",
      sageDark: "#1d5d4e",
      cream: "#f8f1e1",
      oak: "#9c6b3e",
      woodDark: "#694324",
      slate: "#3c505e",
      warmGlass: "#ffe59e",
      terracotta: "#cf704c",
      gold: "#f2c14e",
      blossom: "#f095b4",
    },
    ops: [
      { op: "hollowBox", x0: -8, y0: 2, z0: -6, x1: 8, y1: 15, z1: 6, wall: 1, color: "cream", trim: "oak" },
      { op: "box", x0: -9, y0: 8, z0: -7, x1: 9, y1: 9, z1: 7, color: "sage" },
      { op: "roofGable", x0: -9, yBase: 15, z0: -7, x1: 3, z1: 7, rise: 5, axis: "z", color: "sageDark", trim: "gold" },
      { op: "box", x0: 3, y0: 15, z0: -5, x1: 8, y1: 16, z1: 5, color: "terracotta" },
      { op: "dome", cx: 5.5, yBase: 16, cz: 0, radius: 2.3, color: "gold" },
      { op: "roundedBox", x0: -7, y0: 3, z0: 5, x1: -2, y1: 8, z1: 8, radius: 1.0, color: "warmGlass", emit: 1.1 },
      { op: "box", x0: 0, y0: 2, z0: 5, x1: 3, y1: 8, z1: 6, color: "woodDark" },
      { op: "box", x0: 4, y0: 4, z0: 5, x1: 7, y1: 7, z1: 6, color: "warmGlass", emit: 1.0 },
      { op: "box", x0: -6, y0: 10, z0: 5, x1: -2, y1: 13, z1: 6, color: "warmGlass", emit: 0.9, mirrorX: true },
      { op: "box", x0: 4, y0: 2, z0: 7, x1: 8, y1: 4, z1: 9, color: "oak" },
      { op: "box", x0: 4, y0: 4, z0: 7, x1: 8, y1: 5, z1: 9, color: "gold" },
    ],
    parts: [
      {
        name: "book-sign",
        kind: "swingZ",
        speed: 1.4,
        amp: 0.25,
        pivot: [2, 11.5, 7.5],
        ops: [
          { op: "box", x0: 0, y0: 0, z0: 0, x1: 1, y1: 1, z1: 3, color: "woodDark" },
          { op: "box", x0: -1, y0: -3, z0: 1, x1: 2, y1: 0, z1: 3, color: "gold" },
        ],
      },
    ],
  });

  // 5. Qamar the Oasis Gazelle (peaceful gazelle greeting visitors on the central green)
  const gazelleBlueprint = normalizeAndGroundBlueprint({
    name: "Qamar the Oasis Gazelle",
    description: "Gentle sand-gazelle trotting around the sunlit green to greet visitors.",
    category: "creature",
    scaleClass: "small",
    palette: {
      coat: "#dfa967",
      coatLight: "#faf0dc",
      coatDark: "#b37c42",
      horn: "#322a24",
      collarTeal: "#1d8567",
      brass: "#f2c144",
      nose: "#22242a",
      eye: "#181a20",
    },
    ops: [
      { op: "roundedBox", x0: -2.5, y0: 5, z0: -5, x1: 2.5, y1: 9, z1: 4, radius: 1.3, color: "coat" },
      { op: "box", x0: -2, y0: 5, z0: -4, x1: 2, y1: 6, z1: 3, color: "coatLight" },
      { op: "cylinder", axis: "y", cx: 0, y0: 8, y1: 12, cz: 4, radius: 1.5, color: "coat" },
      { op: "ring", axis: "y", cx: 0, y0: 9, y1: 10, cz: 4, outerR: 1.8, innerR: 1.2, color: "collarTeal" },
      { op: "roundedBox", x0: -2.2, y0: 11, z0: 2.5, x1: 2.2, y1: 15, z1: 7.5, radius: 1.1, color: "coat" },
      { op: "roundedBox", x0: -1.3, y0: 11, z0: 6.5, x1: 1.3, y1: 13.5, z1: 9.5, radius: 0.7, color: "coatLight" },
      { op: "box", x0: -1, y0: 12, z0: 9, x1: 1, y1: 13, z1: 10, color: "nose" },
      // Graceful swept-back horns + ears
      { op: "line", x0: 1.2, y0: 15, z0: 4, x1: 1.6, y1: 19, z1: 2, radius: 0.5, color: "horn", mirrorX: true },
      { op: "box", x0: 2.2, y0: 13, z0: 3, x1: 3.5, y1: 15, z1: 4.5, color: "coatDark", mirrorX: true },
      { op: "voxels", list: [[2, 13, 6, "eye"]], mirrorX: true },
    ],
    parts: [
      {
        name: "front-left-leg",
        kind: "swingX",
        speed: 2.6,
        amp: 0.45,
        phase: 0,
        pivot: [1.8, 5, 2.5],
        ops: [
          { op: "box", x0: -1, y0: -5, z0: -1, x1: 1, y1: 0, z1: 1, color: "coat" },
          { op: "box", x0: -1, y0: -5, z0: -1, x1: 1, y1: -4, z1: 1, color: "horn" },
        ],
      },
      {
        name: "front-right-leg",
        kind: "swingX",
        speed: 2.6,
        amp: 0.45,
        phase: 3.14,
        pivot: [-1.8, 5, 2.5],
        ops: [
          { op: "box", x0: -1, y0: -5, z0: -1, x1: 1, y1: 0, z1: 1, color: "coat" },
          { op: "box", x0: -1, y0: -5, z0: -1, x1: 1, y1: -4, z1: 1, color: "horn" },
        ],
      },
      {
        name: "back-left-leg",
        kind: "swingX",
        speed: 2.6,
        amp: 0.45,
        phase: 3.14,
        pivot: [1.8, 5, -3.5],
        ops: [{ op: "box", x0: -1, y0: -5, z0: -1, x1: 1, y1: 0, z1: 1, color: "coatDark" }],
      },
      {
        name: "back-right-leg",
        kind: "swingX",
        speed: 2.6,
        amp: 0.45,
        phase: 0,
        pivot: [-1.8, 5, -3.5],
        ops: [{ op: "box", x0: -1, y0: -5, z0: -1, x1: 1, y1: 0, z1: 1, color: "coatDark" }],
      },
      {
        name: "wagging-tail",
        kind: "swingY",
        speed: 3.0,
        amp: 0.4,
        pivot: [0, 7.5, -5.8],
        ops: [{ op: "line", x0: 0, y0: 0, z0: 0, x1: 0, y1: 2, z1: -2, radius: 0.7, color: "coatLight" }],
      },
    ],
  });

  // 6. Al-Kawthar Pond Mallard
  const duckBlueprint = normalizeAndGroundBlueprint({
    name: "Oasis Pond Mallard",
    description: "Resident mallard gliding gently across Al-Kawthar Pond in the town square.",
    category: "watercraft",
    scaleClass: "small",
    palette: {
      feather: "#e5ded2",
      wing: "#a8825c",
      emerald: "#2d8f6f",
      collarWhite: "#fcfaf5",
      bill: "#f59b32",
      eye: "#181a20",
    },
    ops: [
      { op: "sphere", cx: 0, cy: 3.5, cz: -0.5, rx: 3.4, ry: 2.8, rz: 5.0, color: "feather" },
      { op: "cone", cx: 0, y0: 3, y1: 6, cz: -5, rBottom: 2.0, rTop: 0.6, color: "feather" },
      { op: "cylinder", axis: "y", cx: 0, y0: 5, y1: 8, cz: 3, radius: 1.8, color: "collarWhite" },
      { op: "sphere", cx: 0, cy: 9, cz: 3.2, rx: 2.4, ry: 2.3, rz: 2.5, color: "emerald" },
      { op: "roundedBox", x0: -1.5, y0: 8, z0: 5, x1: 1.5, y1: 9.5, z1: 8, radius: 0.7, color: "bill" },
      { op: "voxels", list: [[2, 9, 4, "eye"]], mirrorX: true },
    ],
    parts: [
      {
        name: "left-wing",
        kind: "swingZ",
        speed: 1.6,
        amp: 0.14,
        pivot: [4.2, 4.5, -0.5],
        ops: [{ op: "box", x0: 0, y0: -1, z0: -2, x1: 1, y1: 1, z1: 2, color: "wing" }],
      },
      {
        name: "right-wing",
        kind: "swingZ",
        speed: 1.6,
        amp: 0.14,
        phase: 3.14,
        pivot: [-4.2, 4.5, -0.5],
        ops: [{ op: "box", x0: -1, y0: -1, z0: -2, x1: 0, y1: 1, z1: 2, color: "wing" }],
      },
    ],
  });

  const mainLoopPoints: [number, number][] = [
    [-18, -20],
    [0, -20],
    [18, -20],
    [24, -14],
    [24, 0],
    [24, 14],
    [18, 20],
    [0, 20],
    [-18, 20],
    [-24, 14],
    [-24, 0],
    [-24, -14],
  ];

  const creations: WorldCreation[] = [
    {
      id: "seed-school-bus",
      name: busBlueprint.name,
      description: busBlueprint.description,
      category: "vehicle",
      scaleClass: "medium",
      x: 0,
      z: -20,
      yaw: Math.PI / 2,
      blueprint: busBlueprint,
      behavior: {
        type: "vehicle_route",
        speed: 6.2,
        waypoints: mainLoopPoints,
        stops: [
          {
            id: "stop-clocktower",
            name: "Al-Noor Masjid",
            x: 0,
            z: -20,
            dwellSec: 2.0,
            nearCreationId: "seed-clocktower-station",
          },
          {
            id: "stop-bookshop",
            name: "Dar Al-Hikmah",
            x: 24,
            z: 8,
            dwellSec: 2.0,
            nearCreationId: "seed-matcha-bookshop",
          },
          {
            id: "stop-bakery",
            name: "Barakah Bakery",
            x: -24,
            z: -2,
            dwellSec: 2.0,
            nearCreationId: "seed-windmill-bakery",
          },
        ],
        statusLine: "Community shuttle circling the masjid and town loop",
      },
      integratedLevel: 2,
      createdAt: now - 300_000,
      isSeed: true,
    },
    {
      id: "seed-windmill-bakery",
      name: bakeryBlueprint.name,
      description: bakeryBlueprint.description,
      category: "building",
      scaleClass: "large",
      x: -38,
      z: -2,
      yaw: Math.PI / 2,
      blueprint: bakeryBlueprint,
      liveFeed: { kind: "wind", place: "SalamIsland", lat: -33.87, lon: 151.21 },
      behavior: {
        type: "landmark",
        facingYaw: Math.PI / 2,
        activity: "halal windmill bakery",
        statusLine: "Neighborhood halal bakery crafting fresh honey baklava and date pastries",
      },
      integratedLevel: 2,
      createdAt: now - 280_000,
      isSeed: true,
    },
    {
      id: "seed-clocktower-station",
      name: masjidBlueprint.name,
      description: masjidBlueprint.description,
      category: "building",
      scaleClass: "large",
      x: 0,
      z: -33,
      yaw: 0,
      blueprint: masjidBlueprint,
      liveFeed: { kind: "prayer", place: "SalamIsland", lat: -33.8688, lon: 151.2093, timezone: "Australia/Sydney" },
      behavior: {
        type: "landmark",
        facingYaw: 0,
        activity: "central community masjid",
        statusLine: "Grand emerald-domed masjid welcoming visitors for daily Salah",
      },
      integratedLevel: 2,
      createdAt: now - 260_000,
      isSeed: true,
    },
    {
      id: "seed-matcha-bookshop",
      name: bookshopBlueprint.name,
      description: bookshopBlueprint.description,
      category: "building",
      scaleClass: "medium",
      x: 34.5,
      z: 8,
      yaw: -Math.PI / 2,
      blueprint: bookshopBlueprint,
      behavior: {
        type: "landmark",
        facingYaw: -Math.PI / 2,
        activity: "bookshop and mint-tea reading room",
        statusLine: "Dar Al-Hikmah library and mint-tea room for neighborhood readers",
      },
      integratedLevel: 2,
      createdAt: now - 240_000,
      isSeed: true,
    },
    {
      id: "seed-meadow-pup",
      name: gazelleBlueprint.name,
      description: gazelleBlueprint.description,
      category: "creature",
      scaleClass: "small",
      x: 8,
      z: 2,
      yaw: 0.4,
      blueprint: gazelleBlueprint,
      behavior: {
        type: "wander",
        style: "trot",
        speed: 2.8,
        homeX: 8,
        homeZ: 2,
        radius: 8,
        targets: [
          [11, 5],
          [5, 11],
          [13, -5],
          [4, -8],
        ],
        statusLine: "Gentle sand-gazelle trotting around the central green",
      },
      integratedLevel: 2,
      createdAt: now - 220_000,
      isSeed: true,
    },
    {
      id: "seed-pond-duck",
      name: duckBlueprint.name,
      description: duckBlueprint.description,
      category: "watercraft",
      scaleClass: "small",
      x: -7,
      z: 3,
      yaw: 1.1,
      blueprint: duckBlueprint,
      behavior: {
        type: "water_float",
        speed: 1.35,
        pondX: -7,
        pondZ: 3,
        radius: 4.2,
        statusLine: "Resident mallard swimming laps on Al-Kawthar Pond",
      },
      integratedLevel: 2,
      createdAt: now - 200_000,
      isSeed: true,
    },
  ];

  const paths: WorldPath[] = [
    {
      id: "path-main-loop",
      kind: "road",
      points: mainLoopPoints,
      closed: true,
    },
    {
      id: "path-outer-ring",
      kind: "road",
      points: OUTER_RING_ROAD_POINTS.map(([x, z]) => [x, z] as [number, number]),
      closed: true,
    },
    {
      id: "path-clocktower-spur",
      kind: "cobblestone",
      points: [
        [0, -27.5],
        [0, -22.55],
      ],
    },
    {
      id: "path-bakery-spur",
      kind: "cottage_road",
      points: [
        [-31.6, -2],
        [-26.55, -2],
      ],
    },
    {
      id: "path-bookshop-spur",
      kind: "cottage_road",
      points: [
        [30.6, 8],
        [26.55, 8],
      ],
    },
    {
      id: "path-green-walk",
      kind: "footpath",
      points: [
        [0, -16.8],
        [0, 0],
        [0, 16.8],
      ],
    },
  ];

  const props: WorldProp[] = [
    {
      id: "prop-central-pond",
      kind: "pond",
      x: -7,
      z: 3,
      yaw: 0,
      radius: 6.6,
      label: "Al-Kawthar Pond",
    },
    {
      id: "prop-stop-clocktower",
      kind: "bus_stop",
      x: 3.5,
      z: -22.8,
      yaw: 0,
      label: "Masjid Stop",
    },
    {
      id: "prop-stop-bookshop",
      kind: "bus_stop",
      x: 26.8,
      z: 4.2,
      yaw: -Math.PI / 2,
      label: "Dar Al-Hikmah Stop",
    },
    {
      id: "prop-stop-bakery",
      kind: "bus_stop",
      x: -26.8,
      z: 2.0,
      yaw: Math.PI / 2,
      label: "Barakah Bakery Stop",
    },
    {
      id: "prop-lamp-1",
      kind: "lamp_post",
      x: -3.2,
      z: -22.8,
      yaw: 0,
    },
    {
      id: "prop-lamp-2",
      kind: "lamp_post",
      x: -26.8,
      z: -5.4,
      yaw: Math.PI / 2,
    },
    {
      id: "prop-lamp-3",
      kind: "lamp_post",
      x: 26.8,
      z: 11.4,
      yaw: -Math.PI / 2,
    },
    {
      id: "prop-bench-pond",
      kind: "bench",
      x: -1,
      z: 4,
      yaw: -1.57,
    },
    {
      id: "prop-flowers-1",
      kind: "flower_patch",
      x: 8.5,
      z: -7,
      yaw: 0,
    },
    {
      id: "prop-flowers-2",
      kind: "flower_patch",
      x: -13,
      z: -8,
      yaw: 0,
    },
  ];

  const villagers: WorldVillager[] = [
    {
      id: "villager-milo",
      name: "Bilal",
      role: "student",
      hatColor: "#fcfaf5",
      shirtColor: "#1d7a62",
      homeX: 3.5,
      homeZ: -23.2,
      stops: [
        [3.5, -22.8],
        [26.8, 4.2],
        [30.5, 8],
      ],
      usesTransit: true,
    },
    {
      id: "villager-clara",
      name: "Amina",
      role: "baker",
      hatColor: "#f7efe0",
      shirtColor: "#d65a4f",
      homeX: -32,
      homeZ: -2,
      stops: [
        [-26.8, 2.0],
        [3.5, -22.8],
        [-31.6, -2],
      ],
      usesTransit: true,
    },
    {
      id: "villager-theo",
      name: "Tariq",
      role: "commuter",
      hatColor: "#197a63",
      shirtColor: "#f2be38",
      homeX: 27.0,
      homeZ: 4.5,
      stops: [
        [26.8, 4.2],
        [-26.8, 2.0],
        [30.6, 8],
      ],
      usesTransit: true,
    },
    {
      id: "villager-hana",
      name: "Maryam",
      role: "artist",
      hatColor: "#ec8db0",
      shirtColor: "#6955a8",
      homeX: -26.8,
      homeZ: 2.4,
      stops: [
        [-26.8, 2.0],
        [26.8, 4.2],
        [-1.5, 4.2],
      ],
      usesTransit: true,
    },
    {
      id: "villager-pip",
      name: "Zayd",
      role: "student",
      hatColor: "#2f6cb0",
      shirtColor: "#ec8438",
      homeX: 2.8,
      homeZ: -23.0,
      stops: [
        [3.5, -22.8],
        [-26.8, 2.0],
        [0, -27.5],
      ],
      usesTransit: true,
    },
    {
      id: "villager-iris",
      name: "Khadijah",
      role: "gardener",
      hatColor: "#e8bf54",
      shirtColor: "#238d74",
      homeX: -1,
      homeZ: 5,
      stops: [
        [-1, 4.5],
        [8.5, -6],
        [0, -14],
        [-12, -7],
      ],
      usesTransit: false,
    },
  ];

  const terrainZones: WorldTerrainZone[] = [
    {
      id: "zone-clover-pond-moss",
      biome: "misty_moss",
      x: -7,
      z: 3,
      radius: 12.5,
      intensity: 0.9,
    },
    {
      id: "zone-clocktower-plaza",
      biome: "stone_plaza",
      x: 0,
      z: -33,
      radius: 9.2,
      intensity: 0.85,
    },
    {
      id: "zone-bakery-autumn",
      biome: "autumn_grove",
      x: -38,
      z: -2,
      radius: 10.5,
      intensity: 0.8,
    },
  ];

  return {
    version: 1,
    creations,
    paths,
    props,
    terrainZones,
    villagers,
    contributorCount: 0,
    contributionCount: 0,
    lastWeaveNote: "Al-Noor Medina Shuttle circling between the Grand Masjid, Dar Al-Hikmah, and Barakah Bakery.",
  };
}
