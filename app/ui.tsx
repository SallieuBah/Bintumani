import type { Startup } from "@/lib/types";
import { PIPELINE_LABEL } from "@/lib/types";
import { usd } from "@/lib/brand";
import Link from "next/link";
import { Icon, SECTOR_COLOR } from "./components/Icon";

export type SP = Promise<Record<string, string | string[] | undefined>>;
export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export function Msg({ error, ok }: { error?: string; ok?: string }) {
  if (error) return <p className="msg err" role="alert">{error}</p>;
  if (ok) return <p className="msg ok" role="status">{ok}</p>;
  return null;
}

export const sectorStyle = (sector: string) => ({ "--c": SECTOR_COLOR[sector] ?? SECTOR_COLOR.Other }) as React.CSSProperties;

export function StartupCard({ s }: { s: Startup }) {
  return (
    <article className="card scard reveal" style={sectorStyle(s.sector)}>
      <div className="scard-top">
        <span className="scard-i"><Icon name={s.sector} size={26} /></span>
        <div>
          <h3 style={{ margin: 0 }}>{s.name}</h3>
          <span className="note">{s.city} · {s.founderName}</span>
        </div>
      </div>
      <div className="tags" style={{ marginTop: 8 }}>
        <span className="tag">{s.sector}</span>
        <span className="tag b">{s.stage}</span>
        <span className="tag y">{PIPELINE_LABEL[s.pipeline]}</span>
      </div>
      <p style={{ margin: "8px 0" }}>{s.pitch}</p>
      <span className="note">Raising</span>
      <span className="ask">{usd(s.askUsd)}</span>
      <Link className="btn blue" href={`/startups/${s.id}`} style={{ marginTop: 12 }}>
        View startup <Icon name="arrow" size={18} />
      </Link>
    </article>
  );
}
