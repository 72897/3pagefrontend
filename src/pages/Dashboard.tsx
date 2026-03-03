import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  Columns3,
  Plus,
  ArrowUp,
  ArrowDown,
  Home,
  ShieldAlert,
  AlertTriangle,
  Clock,
} from "lucide-react";
import { motion } from "framer-motion";
import { ThemeToggle } from "../components/ThemeToggle";
import { SeverityBadge } from "../components/SeverityBadge";
import { StatusChip } from "../components/StatusChip";
import { orgStats, severityStats, scans } from "../data/mockData";
import { toast } from "sonner";

export default function Dashboard() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const filteredScans = useMemo(() => {
    if (!search) return scans;
    return scans.filter(
      (s) =>
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.type.toLowerCase().includes(search.toLowerCase())
    );
  }, [search]);

  const severityIcons = [ShieldAlert, AlertTriangle, AlertTriangle, AlertTriangle];

  return (
    <div className="flex flex-col h-full">
      {/* Header bar */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
        <div className="flex items-center gap-2 text-sm">
          <span className="font-semibold text-foreground">Scan</span>
          <span className="text-muted-foreground">/</span>
          <Home className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-muted-foreground">/</span>
          <span className="text-muted-foreground">Private Assets</span>
          <span className="text-muted-foreground">/</span>
          <span className="text-muted-foreground">New Scan</span>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            onClick={() => toast.info("Generating report...")}
            className="px-4 py-2 text-sm font-medium rounded-lg border border-border bg-background text-foreground hover:bg-accent transition-colors"
          >
            Export Report
          </button>
          <button
            onClick={() => toast.info("Scan stopped")}
            className="px-4 py-2 text-sm font-medium rounded-lg border border-border bg-background text-foreground hover:bg-accent transition-colors"
          >
            Stop Scan
          </button>
        </div>
      </div>

      {/* Org stats bar */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-6 py-3 border-b border-border text-sm shrink-0">
        <span>
          <span className="text-muted-foreground">Org:</span>{" "}
          <span className="font-medium text-foreground">{orgStats.org}</span>
        </span>
        <span className="text-border">|</span>
        <span>
          <span className="text-muted-foreground">Owner:</span>{" "}
          <span className="font-medium text-foreground">{orgStats.owner}</span>
        </span>
        <span className="text-border">|</span>
        <span>
          <span className="text-muted-foreground">Total Scans:</span>{" "}
          <span className="font-medium text-foreground">{orgStats.totalScans}</span>
        </span>
        <span className="text-border">|</span>
        <span>
          <span className="text-muted-foreground">Scheduled:</span>{" "}
          <span className="font-medium text-foreground">{orgStats.scheduled}</span>
        </span>
        <span className="text-border">|</span>
        <span>
          <span className="text-muted-foreground">Rescans:</span>{" "}
          <span className="font-medium text-foreground">{orgStats.rescans}</span>
        </span>
        <span className="text-border">|</span>
        <span>
          <span className="text-muted-foreground">Failed Scans:</span>{" "}
          <span className="font-medium text-foreground">{orgStats.failedScans}</span>
        </span>
        <div className="ml-auto flex items-center gap-1 text-muted-foreground">
          <Clock className="h-3.5 w-3.5" />
          <span>{orgStats.lastRefresh}</span>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 space-y-6">
        {/* Severity cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {severityStats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="rounded-xl border border-border bg-card p-4"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-muted-foreground">{stat.label}</span>
                {React.createElement(severityIcons[i], { className: "h-4 w-4 text-muted-foreground" })}
              </div>
              <div className="flex items-end gap-3">
                <span className="text-3xl font-bold text-foreground">{stat.count}</span>
                <span
                  className={`flex items-center gap-0.5 text-xs ${
                    stat.direction === "up" ? "text-severity-critical" : "text-severity-low"
                  }`}
                >
                  {stat.direction === "up" ? (
                    <ArrowUp className="h-3 w-3" />
                  ) : (
                    <ArrowDown className="h-3 w-3" />
                  )}
                  {stat.change} {stat.description}
                </span>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search scans by name or type..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-input bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
            />
          </div>
          <button
            onClick={() => toast.info("Filter panel opened")}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-input bg-background text-sm text-foreground hover:bg-accent transition-colors"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filter
          </button>
          <button
            onClick={() => toast.info("Column settings opened")}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-input bg-background text-sm text-foreground hover:bg-accent transition-colors"
          >
            <Columns3 className="h-4 w-4" />
            Column
          </button>
          <button
            onClick={() => toast.success("New scan initiated!")}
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
                {filteredScans.map((scan, i) => (
                  <motion.tr
                    key={scan.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    onClick={() => navigate(`/scans/${scan.id}`)}
                    className="border-b border-border last:border-0 hover:bg-accent/50 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3.5 font-medium text-foreground">{scan.name}</td>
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
                    <td className="px-4 py-3.5 text-right text-muted-foreground">{scan.lastScan}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>Showing {filteredScans.length} of 100 Scans</span>
          <div className="flex items-center gap-1">
            <button className="p-2 rounded hover:bg-accent transition-colors">&lt;</button>
            <button className="p-2 rounded hover:bg-accent transition-colors">&gt;</button>
          </div>
        </div>
      </div>
    </div>
  );
}
