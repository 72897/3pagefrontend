import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertTriangle, Home, Plus, Search, ShieldAlert } from "lucide-react";
import { motion } from "framer-motion";
import { ThemeToggle } from "../components/ThemeToggle";
import { SeverityBadge } from "../components/SeverityBadge";
import { StatusChip } from "../components/StatusChip";
import { NewScanDialog } from "../components/NewScanDialog";
import { org } from "../data/mockData";
import { ago, download, passRate, readView, risk, riskyHosts, selectScans, STATUSES, toCsv, toJson, totals, TYPES, type Status, type View } from "../lib/scans";
import { useScans } from "../ScansContext";
import { START } from "../lib/scans";

const PAGE_SIZE = 8;

const select = "rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-foreground";

export default function Dashboard({ initialStatus = "" }: { initialStatus?: string }) {
  const navigate = useNavigate();
  const { scans } = useScans();
  // Pages that show one status only start fresh, the main list remembers its filters in this tab
  const [view, setView] = useState<View>(() => (initialStatus ? { ...START, status: initialStatus } : readView(sessionStorage.getItem("scan-view"))));
  useEffect(() => {
    if (!initialStatus) sessionStorage.setItem("scan-view", JSON.stringify(view));
  }, [view, initialStatus]);
  const [page, setPage] = useState(0);
  const [creating, setCreating] = useState(false);

  const change = (part: Partial<View>) => {
    setView((old) => ({ ...old, ...part }));
    setPage(0);
  };
  const filteredScans = selectScans(scans, view);
  const pages = Math.max(1, Math.ceil(filteredScans.length / PAGE_SIZE));
  const current = Math.min(page, pages - 1);
  const shown = filteredScans.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);
  const found = totals(scans);
  const severityStats = [
    ["Critical Severity", found.critical],
    ["High Severity", found.high],
    ["Medium Severity", found.medium],
    ["Low Severity", found.low],
  ] as const;
  const amount = (status: Status) => scans.filter((scan) => scan.status === status).length;
  const facts = [["Org", org.name], ["Owner", org.owner], ["Total Scans", scans.length], ["Running", amount("Running")], ["Scheduled", amount("Scheduled")], ["Failed Scans", amount("Failed")], ["Without high findings", passRate(scans) === null ? "-" : `${passRate(scans)}%`]];

  const hosts = riskyHosts(scans);
  const severityIcons = [ShieldAlert, AlertTriangle, AlertTriangle, AlertTriangle];

  return (
    <div className="flex flex-col h-full">
      {/* Header bar */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
        <div className="flex items-center gap-2 text-sm">
          <Home className="h-3.5 w-3.5 text-muted-foreground" />
          <h1 className="font-semibold text-foreground">Scans</h1>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            disabled={filteredScans.length === 0}
            onClick={() => download("scans.csv", toCsv(filteredScans))}
            className="px-4 py-2 text-sm font-medium rounded-lg border border-border bg-background text-foreground hover:bg-accent transition-colors disabled:opacity-50"
          >
            Export CSV
          </button>
          <button
            disabled={filteredScans.length === 0}
            onClick={() => download("scans.json", toJson(filteredScans))}
            className="px-4 py-2 text-sm font-medium rounded-lg border border-border bg-background text-foreground hover:bg-accent transition-colors disabled:opacity-50"
          >
            Export JSON
          </button>
        </div>
      </div>

      {/* Org stats bar */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-6 py-3 border-b border-border text-sm shrink-0">
        {facts.map(([label, value]) => (
          <span key={label}>
            <span className="text-muted-foreground">{label}:</span> <span className="font-medium text-foreground">{value}</span>
          </span>
        ))}
      </div>

      <div className="flex-1 overflow-auto p-6 space-y-6">
        {/* Severity cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {severityStats.map(([label, count], i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="rounded-xl border border-border bg-card p-4"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-muted-foreground">{label}</span>
                {React.createElement(severityIcons[i], { className: "h-4 w-4 text-muted-foreground" })}
              </div>
              <span className="text-3xl font-bold text-foreground">{count}</span>
            </motion.div>
          ))}
        </div>

        {hosts.length > 0 && (
          <section className="rounded-xl border border-border bg-card p-4">
            <h2 className="font-semibold text-foreground mb-2">Fix these first</h2>
            <ul className="space-y-1 text-sm">
              {hosts.map(({ target, scans: count, latest }) => (
                <li key={target} className="flex flex-wrap justify-between gap-x-4">
                  <Link to={`/scans/${latest.id}`} className="text-foreground hover:underline">{target}</Link>
                  <span className="text-muted-foreground">
                    {risk(latest.vulnerabilities)} risk, {count} {count === 1 ? "scan" : "scans"}, last {ago(latest.startedAt)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search name, target or type..."
              aria-label="Search scans"
              value={view.search}
              onChange={(e) => change({ search: e.target.value })}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-input bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-hidden focus:ring-2 focus:ring-ring transition"
            />
          </div>
          <select aria-label="Status" value={view.status} onChange={(e) => change({ status: e.target.value })} className={select}>
            <option value="">Any status</option>
            {STATUSES.map((status) => <option key={status}>{status}</option>)}
          </select>
          <select aria-label="Type" value={view.type} onChange={(e) => change({ type: e.target.value })} className={select}>
            <option value="">Any type</option>
            {TYPES.map((type) => <option key={type}>{type}</option>)}
          </select>
          <select aria-label="Sort" value={view.sort} onChange={(e) => change({ sort: e.target.value as View["sort"] })} className={select}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="severity">Most severe first</option>
            <option value="name">Name</option>
            <option value="host">Host</option>
          </select>
          <button
            onClick={() => setCreating(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity ml-auto"
          >
            <Plus className="h-4 w-4" />
            New scan
          </button>
        </div>

        {/* Scan table */}
        <div className="rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Scan Name</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Type</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Progress</th>
                  <th className="text-center px-4 py-3 font-medium text-muted-foreground">Vulnerability</th>
                  <th className="text-right px-4 py-3 font-medium text-muted-foreground">Last Scan</th>
                </tr>
              </thead>
              <tbody>
                {shown.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">
                      {scans.length === 0 ? "No scans yet. Start one with New scan." : "No scan matches. "}
                      {scans.length > 0 && (
                        <button className="underline" onClick={() => change({ search: "", status: "", type: "" })}>Clear filters</button>
                      )}
                    </td>
                  </tr>
                )}
                {shown.map((scan, i) => (
                  <motion.tr
                    key={scan.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    onClick={() => navigate(`/scans/${scan.id}`)}
                    className="border-b border-border last:border-0 hover:bg-accent/50 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3.5">
                      <Link to={`/scans/${scan.id}`} onClick={(e) => e.stopPropagation()} className="font-medium text-foreground hover:underline">{scan.name}</Link>
                      <span className="block text-xs text-muted-foreground">
                        {scan.target}
                        {scan.status === "Completed" && `, risk: ${risk(scan.vulnerabilities).toLowerCase()}`}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-muted-foreground">{scan.type}</td>
                    <td className="px-4 py-3.5">
                      <StatusChip status={scan.status} />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-muted-foreground/40 rounded-full transition-all"
                            style={{ width: `${scan.progress}%` }}
                          />
                        </div>
                        <span className="text-muted-foreground text-xs">{scan.progress}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-center gap-1.5">
                        {scan.vulnerabilities.critical > 0 && (
                          <SeverityBadge severity="Critical" count={scan.vulnerabilities.critical} />
                        )}
                        {scan.vulnerabilities.high > 0 && (
                          <SeverityBadge severity="High" count={scan.vulnerabilities.high} />
                        )}
                        {scan.vulnerabilities.medium > 0 && (
                          <SeverityBadge severity="Medium" count={scan.vulnerabilities.medium} />
                        )}
                        {scan.vulnerabilities.low > 0 && (
                          <SeverityBadge severity="Low" count={scan.vulnerabilities.low} />
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right text-muted-foreground">{scan.status === "Scheduled" ? "Not started" : ago(scan.startedAt)}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>{filteredScans.length} scans, page {current + 1} of {pages}</span>
          <div className="flex items-center gap-1">
            <button aria-label="Previous page" disabled={current === 0} onClick={() => setPage(current - 1)} className="p-2 rounded hover:bg-accent disabled:opacity-40">&lt;</button>
            <button aria-label="Next page" disabled={current === pages - 1} onClick={() => setPage(current + 1)} className="p-2 rounded hover:bg-accent disabled:opacity-40">&gt;</button>
          </div>
        </div>
      </div>
      {creating && <NewScanDialog onClose={() => setCreating(false)} onCreated={(scan) => navigate(`/scans/${scan.id}`)} />}
    </div>
  );
}
