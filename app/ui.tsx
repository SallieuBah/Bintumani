import type { Startup } from "@/lib/types";
import { PIPELINE_LABEL } from "@/lib/types";
import { usd } from "@/lib/brand";
import Link from "next/link";

export type SP = Promise<Record<string, string | string[] | undefined>>;
export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export function Msg({ error, ok }: { error?: string; ok?: string }) {
  if (error) return <p className="msg err" role="alert">{error}</p>;
  if (ok) return <p className="msg ok" role="status">{ok}</p>;
  return null;
}

export function StartupCard({ s }: { s: Startup }) {
  return (
    <div className="card">
      <div className="tags">
        <span className="tag">{s.sector}</span>
        <span className="tag b">{s.stage}</span>
        <span className="tag y">{PIPELINE_LABEL[s.pipeline]}</span>
      </div>
      <h3>{s.name}</h3>
      <span className="note">{s.city} · {s.founderName}</span>
      <p>{s.pitch}</p>
      <span className="ask">{usd(s.askUsd)}</span>
      <Link className="btn blue" href={`/startups/${s.id}`}>View startup</Link>
    </div>
  );
}
