export const STATUSES = ["Running", "Completed", "Scheduled", "Failed", "Stopped"] as const;
export const SORTS = ["newest", "oldest", "severity", "name", "host"] as const;
export const TYPES = ["Greybox", "Blackbox"] as const;
export type Status = (typeof STATUSES)[number];
export type ScanType = (typeof TYPES)[number];

export interface Vulnerabilities {
  critical: number;
  high: number;
  medium: number;
  low: number;
}

export interface Scan {
  id: string;
  name: string;
  target: string;
  type: ScanType;
  status: Status;
  progress: number;
  vulnerabilities: Vulnerabilities;
  startedAt: string;
}

export interface View {
  search: string;
  status: string;
  type: string;
  sort: (typeof SORTS)[number];
}

const NONE: Vulnerabilities = { critical: 0, high: 0, medium: 0, low: 0 };
const DEMO_RESULT: Vulnerabilities = { critical: 1, high: 1, medium: 1, low: 0 };
export const SCAN_SECONDS = 40; // how long a demo scan runs

/** Works out the progress of a running demo scan from its start time, so a reload does not reset it. */
export function atTime(scan: Scan, now: number): Scan {
  if (scan.status !== "Running") return scan;
  const progress = Math.min(100, Math.max(0, Math.floor((now - Date.parse(scan.startedAt)) / (SCAN_SECONDS * 10))));
  return progress === 100
    ? { ...scan, progress, status: "Completed", vulnerabilities: DEMO_RESULT }
    : { ...scan, progress };
}

export function createScan(form: { name: string; target: string; type: ScanType }, now = new Date()): Scan {
  const name = form.name.trim();
  const target = form.target.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  if (!name) throw new Error("Enter a name for the scan");
  if (!/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(target)) throw new Error("Enter a host such as app.example.com");
  return { id: crypto.randomUUID(), name, target, type: form.type, status: "Running", progress: 0, vulnerabilities: NONE, startedAt: now.toISOString() };
}

const weight = ({ critical, high, medium, low }: Vulnerabilities) => critical * 1e9 + high * 1e6 + medium * 1e3 + low;

export function selectScans(scans: Scan[], view: View): Scan[] {
  const words = view.search.toLowerCase().split(/\s+/).filter(Boolean);
  return scans
    .filter(
      (scan) =>
        words.every((word) => `${scan.name} ${scan.target} ${scan.type}`.toLowerCase().includes(word)) &&
        (!view.status || scan.status === view.status) &&
        (!view.type || scan.type === view.type)
    )
    .sort((a, b) => {
      if (view.sort === "name") return a.name.localeCompare(b.name);
      if (view.sort === "host") return a.target.localeCompare(b.target) || Date.parse(b.startedAt) - Date.parse(a.startedAt);
      if (view.sort === "oldest") return Date.parse(a.startedAt) - Date.parse(b.startedAt);
      if (view.sort === "severity") return weight(b.vulnerabilities) - weight(a.vulnerabilities);
      return Date.parse(b.startedAt) - Date.parse(a.startedAt);
    });
}

export function totals(scans: Scan[]): Vulnerabilities {
  return scans.reduce(
    (sum, { vulnerabilities: v }) => ({ critical: sum.critical + v.critical, high: sum.high + v.high, medium: sum.medium + v.medium, low: sum.low + v.low }),
    NONE
  );
}

// A leading = + - or @ would run as a formula when the file is opened in Excel
const cell = (value: string | number) => {
  const text = String(value);
  return `"${(typeof value === "string" && /^[=+\-@\t]/.test(text) ? `'${text}` : text).replaceAll('"', '""')}"`;
};

export function toCsv(scans: Scan[]): string {
  const rows = scans.map((s) => [s.name, s.target, s.type, s.status, s.progress, s.vulnerabilities.critical, s.vulnerabilities.high, s.vulnerabilities.medium, s.vulnerabilities.low, s.startedAt]);
  return [["Name", "Target", "Type", "Status", "Progress", "Critical", "High", "Medium", "Low", "Started"], ...rows].map((row) => row.map(cell).join(",")).join("\r\n");
}

export function toJson(scans: Scan[]): string {
  return JSON.stringify(scans.map(({ id: _id, ...scan }) => ({ ...scan, risk: risk(scan.vulnerabilities) })), null, 2);
}

export function download(name: string, text: string) {
  const link = document.createElement("a");
  const csv = name.endsWith(".csv");
  // Excel needs the mark at the start to read UTF-8, JSON must not have it
  link.href = URL.createObjectURL(new Blob([csv ? `\ufeff${text}` : text], { type: csv ? "text/csv" : "application/json" }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export function ago(date: string, now = Date.now()): string {
  const minutes = Math.floor((now - Date.parse(date)) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)}h ago`;
  return `${Math.floor(minutes / 60 / 24)}d ago`;
}

/** One word for the whole scan. Many medium findings count as much as a high one. */
export function risk({ critical, high, medium, low }: Vulnerabilities): "Critical" | "High" | "Medium" | "Low" | "None" {
  if (critical > 0) return "Critical";
  if (high > 0 || medium >= 10) return "High";
  if (medium > 0) return "Medium";
  return low > 0 ? "Low" : "None";
}

export function checkFree(scans: Scan[], target: string) {
  if (scans.some((scan) => scan.target === target && scan.status === "Running")) throw new Error(`${target} is already being scanned`);
}

export interface Host {
  target: string;
  scans: number;
  latest: Scan;
}

/** Only the latest finished scan of a host counts, because older findings may be fixed. */
export function riskyHosts(scans: Scan[], most = 5): Host[] {
  const hosts = new Map<string, Host>();
  for (const scan of scans) {
    if (scan.status !== "Completed") continue;
    const known = hosts.get(scan.target);
    const newer = !known || Date.parse(scan.startedAt) > Date.parse(known.latest.startedAt);
    hosts.set(scan.target, { target: scan.target, scans: (known?.scans ?? 0) + 1, latest: newer ? scan : known.latest });
  }
  return [...hosts.values()]
    .filter((host) => weight(host.latest.vulnerabilities) > 0)
    .sort((a, b) => weight(b.latest.vulnerabilities) - weight(a.latest.vulnerabilities))
    .slice(0, most);
}

/** Percent of the finished scans without critical or high findings. Null before the first one is finished. */
export function passRate(scans: Scan[]): number | null {
  const finished = scans.filter((scan) => scan.status === "Completed");
  if (finished.length === 0) return null;
  const passed = finished.filter(({ vulnerabilities: v }) => v.critical + v.high === 0).length;
  return Math.round((passed / finished.length) * 100);
}

export const START: View = { search: "", status: "", type: "", sort: "newest" };

/** Unknown values, for example from an older version, are replaced by the normal ones. */
export function readView(saved: string | null): View {
  try {
    const value = JSON.parse(saved ?? "") as Partial<View>;
    const known = <T extends string>(list: readonly T[], item: unknown) => list.includes(item as T);
    return {
      search: typeof value.search === "string" ? value.search : "",
      status: known(STATUSES, value.status) ? value.status! : "",
      type: known(TYPES, value.type) ? value.type! : "",
      sort: known(SORTS, value.sort) ? value.sort! : "newest",
    };
  } catch {
    return START;
  }
}
