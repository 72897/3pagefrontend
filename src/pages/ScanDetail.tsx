import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Home,
  Bug,
  Network,
  FlaskConical,
  ShieldCheck,
  FileText,
  ChevronDown,
  X,
  Loader2,
} from "lucide-react";
import { motion } from "framer-motion";
import { ThemeToggle } from "../components/ThemeToggle";
import { SeverityBadge } from "../components/SeverityBadge";
import { activityLogs, findings, scanDetailMeta, scanSteps } from "../data/mockData";
import { toast } from "sonner";

const stepIcons = [Bug, Network, FlaskConical, ShieldCheck, FileText];

export default function ScanDetail() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"activity" | "verification">("activity");
  const activeStepIndex = 0;

  const renderLogMessage = (message: string) => {
    // Highlight URLs, code snippets, and keywords
    const parts = message.split(/(helpdesk\.democorp\.com|\/password\/test|\/api|test:test|X-UserId: 10032|\*\*IDOR vulnerability\*\*)/g);
    return parts.map((part, i) => {
      if (
        part === "helpdesk.democorp.com" ||
        part === "/password/test" ||
        part === "/api" ||
        part === "test:test"
      ) {
        return (
          <span key={i} className="bg-console-code-bg px-1.5 py-0.5 rounded text-console-text font-mono text-xs">
            {part}
          </span>
        );
      }
      if (part === "X-UserId: 10032") {
        return (
          <span key={i} className="bg-primary/20 text-primary px-1.5 py-0.5 rounded font-mono text-xs">
            '{part}'
          </span>
        );
      }
      if (part === "**IDOR vulnerability**") {
        return (
          <span key={i} className="font-bold text-foreground">
            IDOR vulnerability
          </span>
        );
      }
      return <span key={i}>{part}</span>;
    });
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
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
            className="px-4 py-2 text-sm font-medium rounded-lg border border-primary bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
          >
            Export Report
          </button>
          <button
            onClick={() => {
              toast.info("Scan stopped");
              navigate("/dashboard");
            }}
            className="px-4 py-2 text-sm font-medium rounded-lg border border-border bg-background text-foreground hover:bg-accent transition-colors"
          >
            Stop Scan
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 space-y-6">
        {/* Progress section */}
        <div className="rounded-xl border border-border bg-card p-6">
          <div className="flex flex-col lg:flex-row items-center gap-8">
            {/* Circular progress */}
            <div className="relative h-32 w-32 shrink-0">
              <svg className="h-32 w-32 -rotate-90" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="52" fill="none" stroke="hsl(var(--border))" strokeWidth="8" />
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke="hsl(var(--primary))"
                  strokeWidth="8"
                  strokeDasharray={`${0 * 3.27} 327`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-foreground">0%</span>
                <span className="text-xs text-muted-foreground">In Progress</span>
              </div>
            </div>

            {/* Step tracker */}
            <div className="flex-1 w-full">
              <div className="flex items-center justify-between">
                {scanSteps.map((step, i) => {
                  const Icon = stepIcons[i];
                  const isActive = i === activeStepIndex;
                  return (
                    <div key={step.label} className="flex flex-col items-center gap-2 flex-1">
                      <div
                        className={`h-12 w-12 rounded-xl flex items-center justify-center transition-colors ${
                          isActive
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <span
                        className={`text-xs font-medium ${
                          isActive ? "text-foreground" : "text-muted-foreground"
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Metadata row */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mt-6 pt-6 border-t border-border">
            {Object.entries(scanDetailMeta).map(([key, value]) => (
              <div key={key}>
                <p className="text-xs text-muted-foreground capitalize">
                  {key.replace(/([A-Z])/g, " $1").trim()}
                </p>
                <p className="text-sm font-medium text-foreground mt-0.5">{value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Console and Finding Log */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 min-h-[500px]">
          {/* Live Scan Console */}
          <div className="lg:col-span-3 rounded-xl border border-border bg-card flex flex-col overflow-hidden">
            {/* Console header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border shrink-0">
              <div className="flex items-center gap-3">
                <div className="h-2.5 w-2.5 rounded-full bg-primary animate-pulse-glow" />
                <span className="text-sm font-semibold text-foreground">Live Scan Console</span>
                <span className="flex items-center gap-1 text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Running...
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button className="p-1 rounded hover:bg-accent transition-colors">
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </button>
                <button className="p-1 rounded hover:bg-accent transition-colors">
                  <X className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-border shrink-0">
              <button
                onClick={() => setActiveTab("activity")}
                className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 ${
                  activeTab === "activity"
                    ? "border-foreground text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                Activity Log
              </button>
              <button
                onClick={() => setActiveTab("verification")}
                className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 ${
                  activeTab === "verification"
                    ? "border-foreground text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                Verification Loops
              </button>
            </div>

            {/* Log content */}
            <div className="flex-1 overflow-auto p-4 space-y-4 font-mono text-sm">
              {activeTab === "activity" ? (
                activityLogs.map((log, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="leading-relaxed"
                  >
                    <span className="text-console-timestamp">[{log.timestamp}]</span>{" "}
                    <span className="text-console-text">{renderLogMessage(log.message)}</span>
                  </motion.div>
                ))
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  No verification loops recorded yet.
                </div>
              )}
            </div>
          </div>

          {/* Finding Log */}
          <div className="lg:col-span-2 rounded-xl border border-border bg-card flex flex-col overflow-hidden">
            <div className="px-4 py-3 border-b border-border shrink-0">
              <h3 className="text-sm font-semibold text-foreground">Finding Log</h3>
            </div>
            <div className="flex-1 overflow-auto p-4 space-y-4">
              {findings.map((finding, i) => (
                <motion.div
                  key={finding.id}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="rounded-lg bg-finding-bg border border-border p-4 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <SeverityBadge severity={finding.severity} />
                    <span className="text-xs text-muted-foreground">{finding.timestamp}</span>
                  </div>
                  <h4 className="text-sm font-semibold text-foreground">{finding.title}</h4>
                  <p className="text-xs text-primary font-mono">{finding.endpoint}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">{finding.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Status bar */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 rounded-lg border border-border bg-card text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-muted-foreground" />
            Sub-Agents: 0
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-muted-foreground" />
            Parallel Executions: 2
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-muted-foreground" />
            Operations: 1
          </span>
          <div className="ml-auto flex items-center gap-4">
            <span>Critical: 0</span>
            <span>High: 0</span>
            <span>Medium: 0</span>
            <span>Low: 0</span>
          </div>
        </div>
      </div>
    </div>
  );
}
