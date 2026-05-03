/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { sampleScans } from "./data/mockData";
import { atTime, checkFree, createScan, type Scan, type ScanType } from "./lib/scans";

const KEY = "aps-scans";

function load(): Scan[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return Array.isArray(saved) ? saved : sampleScans;
  } catch {
    return sampleScans;
  }
}

interface Value {
  scans: Scan[];
  add: (form: { name: string; target: string; type: ScanType }) => Scan;
  stop: (id: string) => void;
  remove: (id: string) => void;
}

const ScansContext = createContext<Value | null>(null);

export function useScans() {
  const value = useContext(ScansContext);
  if (!value) throw new Error("useScans needs a ScansProvider");
  return value;
}

export function ScansProvider({ children }: { children: ReactNode }) {
  const [scans, setScans] = useState(() => load().map((scan) => atTime(scan, Date.now())));
  const running = scans.some((scan) => scan.status === "Running");

  useEffect(() => localStorage.setItem(KEY, JSON.stringify(scans)), [scans]);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setScans((list) => list.map((scan) => atTime(scan, Date.now()))), 500);
    return () => clearInterval(timer);
  }, [running]);

  const value: Value = {
    scans,
    add: (form) => {
      const scan = createScan(form);
      checkFree(scans, scan.target);
      setScans((list) => [scan, ...list]);
      return scan;
    },
    stop: (id) => setScans((list) => list.map((scan) => (scan.id === id && scan.status === "Running" ? { ...scan, status: "Stopped" } : scan))),
    remove: (id) => setScans((list) => list.filter((scan) => scan.id !== id)),
  };
  return <ScansContext.Provider value={value}>{children}</ScansContext.Provider>;
}
