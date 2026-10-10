import { useEffect, useRef, useState, type FormEvent } from "react";
import { useScans } from "../ScansContext";
import { TYPES, type Scan, type ScanType } from "../lib/scans";

const field = "mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-foreground";

export function NewScanDialog({ onClose, onCreated }: { onClose: () => void; onCreated: (scan: Scan) => void }) {
  const { add } = useScans();
  const ref = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      onCreated(add({ name: String(form.get("name")), target: String(form.get("target")), type: form.get("type") as ScanType }));
    } catch (problem) {
      setError((problem as Error).message);
    }
  }

  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="new-scan" className="m-auto w-[min(92vw,420px)] rounded-xl border border-border bg-card p-6 text-foreground backdrop:bg-black/60">
      <h2 id="new-scan" className="mb-4 text-lg font-semibold">New scan</h2>
      <form onSubmit={submit} className="space-y-4 text-sm">
        <label className="block">Name<input name="name" maxLength={60} required className={field} /></label>
        <label className="block">Target<input name="target" placeholder="app.example.com" required className={field} /></label>
        <label className="block">
          Type
          <select name="type" className={field}>{TYPES.map((type) => <option key={type}>{type}</option>)}</select>
        </label>
        <p className="text-muted-foreground">This is a demo. No request is sent to the target, and the result is sample data.</p>
        {error && <p role="alert" className="text-severity-critical">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-border px-4 py-2 hover:bg-accent">Cancel</button>
          <button className="rounded-lg bg-primary px-4 py-2 font-medium text-primary-foreground hover:opacity-90">Start scan</button>
        </div>
      </form>
    </dialog>
  );
}
