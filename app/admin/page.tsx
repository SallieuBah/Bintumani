import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { repo } from "@/lib/db";
import { usd } from "@/lib/brand";
import { PIPELINE_LABEL, type MessageLog, type Pipeline } from "@/lib/types";
import { kindForPipeline, MESSAGE_LABEL } from "@/lib/messages";
import { normalizePhone } from "@/lib/phone";
import { smsConfigured } from "@/lib/sms";
import { adminKycAction, adminStartupAction } from "../actions";
import { Msg, one, type SP } from "../ui";
import { PageHead } from "../components/PageHead";

export const metadata: Metadata = { title: "Admin" };

const ORDER: Pipeline[] = ["applied", "cohort", "demo_day", "funded", "rejected"];

export default async function Admin({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const r = repo();
  const me = await r.viewer();
  if (!me) redirect("/login?next=/admin");
  if (me.role !== "admin") redirect("/dashboard");
  const [startups, investors, log] = await Promise.all([r.adminStartups(), r.adminInvestors(), r.messages()]);
  const lastMsg = new Map<string, MessageLog>();
  for (const m of log) if (!lastMsg.has(m.startupId)) lastMsg.set(m.startupId, m);
  const sms = smsConfigured();
  const queue = startups.filter((s) => s.pipeline === "applied");
  const pending = investors.filter((i) => i.kyc === "pending").length;

  return (
    <>
    <PageHead title="Programme admin" sub="Review applications, move startups up the mountain and verify investors." />
    <section style={{ paddingBottom: "clamp(48px,7vw,96px)" }}>
      <div className="wrap">
        <Msg error={one(sp.error)} ok={one(sp.ok)} />
        <div className="stats" style={{ marginTop: 0, marginBottom: 24 }}>
          {[
            [queue.length, "applications to review"],
            [startups.filter((s) => s.isPublic).length, "startups listed"],
            [investors.length, "investors"],
            [pending, "investors awaiting KYC"],
          ].map(([n, t]) => (
            <div className="card" key={t}><b style={{ font: "800 30px var(--font-display)" }}>{n}</b>{t}</div>
          ))}
        </div>

        <div className="sec-head" style={{ marginBottom: 12 }}>
          <h2>Startups</h2>
          <p>{sms ? "Automatic SMS is on: founders are texted when you change their stage or publish them." : "Automatic SMS is off. Use the WhatsApp button to send each update from your phone."}</p>
        </div>
        <div className="scroll">
          <table className="stack-t">
            <thead><tr><th>Startup</th><th>Founder</th><th>Asking</th><th>Interest</th><th>Stage</th><th>Public</th><th>Founder updates</th></tr></thead>
            <tbody>
              {startups.map((s) => {
                const last = lastMsg.get(s.id);
                const waKind = kindForPipeline(s.pipeline) ?? (s.isPublic ? "listed" : "received");
                const canWa = !!normalizePhone(s.founderPhone);
                return (
                <tr key={s.id} id={`s-${s.id}`}>
                  <td data-l="Startup"><Link href={`/startups/${s.id}`}>{s.name}</Link><br /><span className="note">{s.sector} · {s.city}</span></td>
                  <td data-l="Founder">{s.founderName}<br /><span className="note">{s.founderPhone || "no phone"}</span></td>
                  <td data-l="Asking" className="num">{usd(s.askUsd)}</td>
                  <td data-l="Interest" className="num">{s.interestCount}</td>
                  <td data-l="Stage">
                    <form action={adminStartupAction}>
                      <input type="hidden" name="id" value={s.id} />
                      <select name="pipeline" defaultValue={s.pipeline} aria-label={`Stage for ${s.name}`}>
                        {ORDER.map((p) => <option key={p} value={p}>{PIPELINE_LABEL[p]}</option>)}
                      </select>
                      <button className="btn small blue">Save</button>
                      <label className="note" style={{ display: "flex", gap: 6, alignItems: "center", width: "100%" }}>
                        <input type="checkbox" name="notify" value="1" defaultChecked style={{ width: 18, height: 18, minHeight: 0 }} />
                        Text founder
                      </label>
                    </form>
                  </td>
                  <td data-l="Public">
                    <form action={adminStartupAction}>
                      <input type="hidden" name="id" value={s.id} />
                      <input type="hidden" name="isPublic" value={s.isPublic ? "0" : "1"} />
                      <input type="hidden" name="notify" value="1" />
                      <button className={s.isPublic ? "btn small red" : "btn small blue"} disabled={s.pipeline === "rejected"}>
                        {s.isPublic ? "Unlist" : "Publish"}
                      </button>
                    </form>
                  </td>
                  <td data-l="Updates">
                    {last ? (
                      <span className="note" style={{ display: "block", marginBottom: 6 }}>
                        {MESSAGE_LABEL[last.kind]}: {last.channel === "whatsapp" ? "WhatsApp opened" : last.status === "sent" ? "SMS sent" : `SMS not sent (${last.detail})`}
                        {" · "}{new Date(last.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                      </span>
                    ) : <span className="note" style={{ display: "block", marginBottom: 6 }}>Nothing sent yet</span>}
                    {canWa ? (
                      <form method="post" action="/admin/whatsapp" target="_blank">
                        <input type="hidden" name="id" value={s.id} />
                        <input type="hidden" name="kind" value={waKind} />
                        <button className="btn small wa" title={`Open WhatsApp with the "${MESSAGE_LABEL[waKind]}" message`}>WhatsApp: {MESSAGE_LABEL[waKind]}</button>
                      </form>
                    ) : <span className="note">No valid number</span>}
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <h2 id="investors" style={{ marginTop: 36 }}>Investors</h2>
        {investors.length ? (
          <div className="scroll">
            <table className="stack-t">
              <thead><tr><th>Investor</th><th>Type</th><th>Ticket</th><th>Interests</th><th>KYC</th></tr></thead>
              <tbody>
                {investors.map((i) => (
                  <tr key={i.id}>
                    <td data-l="Investor">{i.orgName}<br /><span className="note">{i.fullName} {i.email}</span></td>
                    <td data-l="Type">{i.investorType}</td>
                    <td data-l="Ticket">{i.ticket}</td>
                    <td data-l="Interests" className="num">{i.interestCount}</td>
                    <td data-l="KYC">
                      <form action={adminKycAction}>
                        <input type="hidden" name="id" value={i.id} />
                        <select name="kyc" defaultValue={i.kyc} aria-label={`KYC for ${i.orgName}`}>
                          <option value="pending">Pending</option>
                          <option value="verified">Verified</option>
                          <option value="rejected">Rejected</option>
                        </select>
                        <button className="btn small blue">Save</button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p>No investors yet.</p>}
      </div>
    </section>
    </>
  );
}
