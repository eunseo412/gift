import { describe, expect, it } from "vitest";
import { parseSensorCsv } from "@/lib/sensors";
import { computeBadges, computeChallenges } from "@/lib/badges";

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
