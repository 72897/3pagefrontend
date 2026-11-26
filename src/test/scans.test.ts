import { describe, expect, it } from "vitest";
import { sampleScans } from "../data/mockData";
import * as rules from "../lib/scans";
import { atTime, createScan, SCAN_SECONDS, selectScans, toCsv, totals, type View } from "../lib/scans";

const view: View = { search: "", status: "", type: "", sort: "newest" };
const form = { name: "Shop", target: "https://Shop.example.com/login", type: "Greybox" as const };

describe("scans", () => {
  it("keeps only the host of a target and refuses other text", () => {
    expect(createScan(form).target).toBe("shop.example.com");
    expect(() => createScan({ ...form, target: "not a host" })).toThrow("host");
    expect(() => createScan({ ...form, name: " " })).toThrow("name");
  });
  it("moves forward with time and then stays finished", () => {
    const scan = createScan(form, new Date(0));
    expect(atTime(scan, (SCAN_SECONDS * 1000) / 2).progress).toBe(50);
    const done = atTime(scan, SCAN_SECONDS * 1000);
    expect([done.progress, done.status]).toEqual([100, "Completed"]);
    expect(atTime({ ...scan, status: "Stopped", progress: 30 }, 1e12).progress).toBe(30);
  });
  it("filters and sorts together", () => {
    expect(selectScans(sampleScans, { ...view, status: "Failed", type: "Blackbox" }).every((s) => s.status === "Failed")).toBe(true);
    const counts = selectScans(sampleScans, { ...view, sort: "severity" }).map((s) => s.vulnerabilities.critical);
    expect(counts).toEqual([...counts].sort((a, b) => b - a));
    expect(selectScans(sampleScans, { ...view, search: "zzz" })).toEqual([]);
  });
  it("tells the age of a scan", () => {
    const now = Date.parse("2026-01-10T12:00:00Z");
    const age = (date: string) => rules.ago(date, now);
    expect(["2026-01-10T11:59:30Z", "2026-01-10T11:15:00Z", "2026-01-10T09:00:00Z", "2026-01-07T12:00:00Z"].map(age)).toEqual(["just now", "45m ago", "3h ago", "3d ago"]);
  });
  it("names the risk of a scan", () => {
    const none = { critical: 0, high: 0, medium: 0, low: 0 };
    expect([none, { ...none, low: 4 }, { ...none, medium: 9 }, { ...none, medium: 10 }, { ...none, critical: 1 }].map(rules.risk)).toEqual(["None", "Low", "Medium", "High", "Critical"]);
  });
  it("refuses a host that is being scanned", () => {
    const scan = createScan(form);
    expect(() => rules.checkFree([scan], scan.target)).toThrow("already being scanned");
    expect(() => rules.checkFree([{ ...scan, status: "Stopped" }], scan.target)).not.toThrow();
    expect(() => rules.checkFree([scan], "other.example.com")).not.toThrow();
  });
  it("writes JSON with the risk and without internal ids", () => {
    const [scan] = JSON.parse(rules.toJson([createScan(form)]));
    expect(scan).toMatchObject({ target: "shop.example.com", risk: "None" });
    expect(scan).not.toHaveProperty("id");
  });
  it("finds words in any order", () => {
    const scan = createScan(form);
    expect(selectScans([scan], { ...view, search: " greybox  SHOP " })).toHaveLength(1);
    expect(selectScans([scan], { ...view, search: "shop blackbox" })).toHaveLength(0);
  });
  it("sorts by host and by age", () => {
    const make = (target: string, day: number) => createScan({ ...form, target }, new Date(2026, 0, day));
    const list = [make("b.example.com", 1), make("a.example.com", 2), make("a.example.com", 3)];
    const days = (sort: View["sort"]) => selectScans(list, { ...view, sort }).map((scan) => new Date(scan.startedAt).getDate());
    expect([days("host"), days("oldest"), days("newest")]).toEqual([[3, 2, 1], [1, 2, 3], [3, 2, 1]]);
  });
  it("ranks hosts by their latest finished scan", () => {
    const none = { critical: 0, high: 0, medium: 0, low: 0 };
    const make = (target: string, day: number, found: object) => ({ ...createScan({ ...form, target }, new Date(2026, 0, day)), status: "Completed" as const, vulnerabilities: { ...none, ...found } });
    const list = [make("a.example.com", 2, { low: 1 }), make("a.example.com", 1, { critical: 9 }), make("b.example.com", 1, { high: 1 }), make("c.example.com", 1, {})];
    expect(rules.riskyHosts(list).map((host) => [host.target, host.scans])).toEqual([["b.example.com", 1], ["a.example.com", 2]]);
    expect(rules.riskyHosts(list, 1)).toHaveLength(1);
    expect(rules.riskyHosts([createScan(form)])).toEqual([]);
  });
  it("works out the pass rate of finished scans", () => {
    const done = (high: number) => ({ ...createScan(form), status: "Completed" as const, vulnerabilities: { critical: 0, high, medium: 3, low: 0 } });
    expect(rules.passRate([createScan(form)])).toBeNull();
    expect(rules.passRate([done(0), done(1), done(2), createScan(form)])).toBe(33);
  });
  it("reads saved filters and ignores what it does not know", () => {
    const saved: View = { search: "shop", status: "Failed", type: "Greybox", sort: "host" };
    expect(rules.readView(JSON.stringify(saved))).toEqual(saved);
    expect(rules.readView('{"status":"Gone","sort":"size","search":4}')).toEqual(rules.START);
    for (const text of [null, "", "{", "null"]) expect(rules.readView(text)).toEqual(rules.START);
  });
  it("adds up the findings", () => {
    expect(totals([])).toEqual({ critical: 0, high: 0, medium: 0, low: 0 });
    expect(totals(sampleScans).critical).toBe(sampleScans.reduce((sum, s) => sum + s.vulnerabilities.critical, 0));
  });
  it("writes a CSV that is safe to open in a spreadsheet", () => {
    const csv = toCsv([createScan({ ...form, name: '=HYPERLINK("x")' })]);
    expect(csv).toContain(`"'=HYPERLINK(""x"")"`);
  });
});
