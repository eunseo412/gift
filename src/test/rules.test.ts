import { describe, expect, it } from "vitest";
import { parseSensorCsv } from "@/lib/sensors";
import { computeBadges, computeChallenges } from "@/lib/badges";
import { computeLevel } from "@/lib/level";
import { pageOf } from "@/lib/paging";

describe("sensor sheet", () => {
  it("maps sheet columns to outdoor/indoor temp and humidity, latest last", () => {
    const csv = "시간,환기온도,내부온도,내부습도\n12/7/26 0:00,16,15.2,98.6\n12/7/26 0:01,17,15.5,99.4\n";
    const rows = parseSensorCsv(csv);
    expect(rows).toHaveLength(2);
    expect(rows[1]).toEqual({ time: "12/7/26 0:01", outdoorTemp: 17, indoorTemp: 15.5, humidity: 99.4, lux: null });
  });
  it("reads a 조도 column when present", () => {
    const rows = parseSensorCsv("시간,실외온도,실내온도,습도,조도\nt,1,2,3,12000");
    expect(rows[0]?.lux).toBe(12000);
  });
});

describe("badges", () => {
  it("prune master needs all four pruning kinds", () => {
    const three = computeBadges({ leaf_removal: 1, sucker_removal: 1, topping: 1 });
    expect(three.find((b) => b.id === "prune_master")?.earned).toBe(false);
    const four = computeBadges({ leaf_removal: 1, sucker_removal: 1, topping: 1, fruit_thinning: 1 });
    expect(four.find((b) => b.id === "prune_master")?.earned).toBe(true);
  });
  it("challenge progress caps at target", () => {
    expect(computeChallenges({ water: 25 }).find((c) => c.id === "w")?.current).toBe(10);
  });
});

describe("farmer level", () => {
  it("starts at level 1 and gains a level every 100 experience", () => {
    expect(computeLevel({ actions: 0, diary: 0, worms: 0 }).level).toBe(1);
    // 5 care actions (50) + 2 diary entries (40) + 1 worm (5) = 95
    expect(computeLevel({ actions: 5, diary: 2, worms: 1 })).toMatchObject({ level: 1, xp: 95, toNext: 5 });
    expect(computeLevel({ actions: 5, diary: 2, worms: 2 })).toMatchObject({ level: 2, xp: 100, current: 0 });
  });
});

describe("growth diary pages", () => {
  it("shows 5 entries per page, newest page first", () => {
    const entries = Array.from({ length: 12 }, (_, i) => i);
    expect(pageOf(entries, 0)).toMatchObject({ items: [0, 1, 2, 3, 4], pages: 3 });
    expect(pageOf(entries, 2).items).toEqual([10, 11]);
    expect(pageOf(entries, 9).page).toBe(2);
    expect(pageOf([], 0)).toMatchObject({ items: [], pages: 1 });
  });
});
