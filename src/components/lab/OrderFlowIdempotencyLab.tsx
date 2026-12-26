"use client";

import * as React from "react";
import Link from "next/link";
import { RotateCcw, Zap, ArrowUpRight, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

interface PaymentRow {
  id: number;
  orderId: string;
  amount: string;
  idempotencyKey: string;
  status: "SUCCEEDED";
}

interface ReqResult {
  reqId: number;
  worker: number;
  code: 201 | 200 | 409;
  note: string;
}

export function OrderFlowIdempotencyLab() {
  const [idempotencyKey, setIdempotencyKey] = React.useState("pay_ord401_retry");
  const [orderId, setOrderId] = React.useState("ORD-401");
  const [amount, setAmount] = React.useState("25.00");
  const [burstSize, setBurstSize] = React.useState<8 | 16 | 32 | 64>(32);
  const [guardEnabled, setGuardEnabled] = React.useState(true);

  const [rows, setRows] = React.useState<PaymentRow[]>([]);
  const [results, setResults] = React.useState<ReqResult[]>([]);
  const [sentTotal, setSentTotal] = React.useState(0);
  const [createdCount, setCreatedCount] = React.useState(0);
  const [replayedCount, setReplayedCount] = React.useState(0);
  const [conflictCount, setConflictCount] = React.useState(0);
  const [announcement, setAnnouncement] = React.useState("");

  function executeBatch(count: number, overrideAmount?: string, timeoutNote = false) {
    const reqAmount = overrideAmount ?? amount;
    let nextRows = [...rows];
    let created = 0;
    let replayed = 0;
    let conflicts = 0;
    const batchResults: ReqResult[] = [];

    for (let i = 1; i <= count; i++) {
      const worker = ((i - 1) % 4) + 1;
      const reqId = sentTotal + i;

      if (!guardEnabled) {
        // Unsafe naive simulation: race condition creates duplicate payment rows
        const shouldDup = i === 1 || i % 3 === 0;
        if (shouldDup) {
          nextRows.push({
            id: nextRows.length + 1,
            orderId,
            amount: reqAmount,
            idempotencyKey,
            status: "SUCCEEDED",
          });
          created += 1;
          batchResults.push({ reqId, worker, code: 201, note: "DUPLICATE INSERT (no UNIQUE guard)" });
        } else {
          replayed += 1;
          batchResults.push({ reqId, worker, code: 200, note: "ok" });
        }
        continue;
      }

      const existing = nextRows.find((r) => r.idempotencyKey === idempotencyKey);
      if (!existing) {
        nextRows.push({
          id: nextRows.length + 1,
          orderId,
          amount: reqAmount,
          idempotencyKey,
          status: "SUCCEEDED",
        });
        created += 1;
        batchResults.push({
          reqId,
          worker,
          code: 201,
          note: timeoutNote ? "INSERT winner (response dropped)" : "INSERT winner (UNIQUE key claimed)",
        });
      } else if (existing.amount !== reqAmount || existing.orderId !== orderId) {
        conflicts += 1;
        batchResults.push({
          reqId,
          worker,
          code: 409,
          note: `key reused with mismatched payload (${reqAmount} != ${existing.amount})`,
        });
      } else {
        replayed += 1;
        batchResults.push({
          reqId,
          worker,
          code: 200,
          note: timeoutNote ? "safe retry replay" : "existing payment replayed",
        });
      }
    }

    setRows(nextRows);
    setSentTotal((s) => s + count);
    setCreatedCount((c) => c + created);
    setReplayedCount((r) => r + replayed);
    setConflictCount((c) => c + conflicts);
    setResults((prev) => [...batchResults.reverse(), ...prev].slice(0, 32));

    const dupes = nextRows.length - new Set(nextRows.map((r) => r.idempotencyKey)).size;
    setAnnouncement(
      `Batch complete: ${count} requests sent. ${created} created, ${replayed} replayed, ${conflicts} conflicts. Duplicate rows: ${dupes}.`
    );
  }

  function resetAll() {
    setRows([]);
    setResults([]);
    setSentTotal(0);
    setCreatedCount(0);
    setReplayedCount(0);
    setConflictCount(0);
    setGuardEnabled(true);
    setAmount("25.00");
    setIdempotencyKey("pay_ord401_retry");
    setAnnouncement("Idempotency simulator reset with UNIQUE guard enabled.");
  }

  function runTimeoutRetry() {
    const existing = rows.find((r) => r.idempotencyKey === idempotencyKey);
    if (!existing) {
      executeBatch(1, undefined, true);
      window.setTimeout(() => {
        setAnnouncement("Client timed out waiting for response. Retrying same idempotency_key safely.");
      }, 50);
    } else {
      executeBatch(1, undefined, true);
    }
  }

  const duplicateCharges = rows.length - new Set(rows.map((r) => r.idempotencyKey)).size;

  return (
    <div className="plate-chamber rounded-none p-5 sm:p-7">
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      <div className="flex flex-col gap-4 border-b border-stage-line pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="font-mono text-[0.75rem] text-ok-bright">
            exp. 03 / orderflow — payment idempotency key &amp; concurrent burst
          </p>
          <p className="mt-1 text-[0.875rem] text-stage-muted">
            Local Locust benchmark: <strong className="text-stage-ink">4 workers · 1,718 same-key requests {"\u2192"} 1 payment row</strong>. Browser burst capped at 64.
          </p>
        </div>
        <button type="button" onClick={resetAll} className="touch-target rounded-[2px] inline-flex h-9 self-start items-center gap-1.5 border border-stage-line-strong px-3 font-mono text-[0.75rem] text-stage-muted hover:text-stage-ink">
          <RotateCcw className="h-3.5 w-3.5" aria-hidden={true} />
          <span>Reset</span>
        </button>
      </div>

      {/* Unsafe mode banner */}
      {!guardEnabled ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-none border border-signal-bright/60 bg-signal-bright/15 px-4 py-3 font-mono text-[0.75rem] text-signal-bright">
          <span className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden={true} />
            <span>UNSAFE COMPARISON MODE: UNIQUE(idempotency_key) disabled — race conditions double-charge.</span>
          </span>
          <button
            type="button"
            onClick={resetAll}
            className="rounded-[2px] border border-signal-bright bg-signal-bright px-3 py-1 text-obsidian font-medium"
          >
            Enable Guard &amp; Reset
          </button>
        </div>
      ) : null}

      {/* Invariants */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        {[
          { k: "Requests sent", v: sentTotal, c: "text-stage-ink" },
          { k: "Payments in DB", v: rows.length, c: duplicateCharges > 0 ? "text-signal-bright" : "text-ok-bright" },
          { k: "Safe replays (200)", v: replayedCount, c: "text-ok-bright" },
          { k: "Conflicts (409)", v: conflictCount, c: conflictCount > 0 ? "text-warn-bright" : "text-stage-muted" },
          { k: "Duplicate charges", v: duplicateCharges, c: duplicateCharges > 0 ? "text-signal-bright" : "text-ok-bright" },
        ].map((item) => (
          <div key={item.k} className="rounded-none border border-stage-line bg-stage px-3.5 py-3">
            <span className="block font-mono text-[0.68rem] text-stage-muted">{item.k}</span>
            <span className={cn("font-display text-[1.2rem] font-semibold tabular", item.c)}>{item.v}</span>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-none border border-stage-line bg-stage p-4 space-y-3 font-mono text-[0.72rem]">
            <label className="block text-stage-muted">
              idempotency_key (UNIQUE VARCHAR 255)
              <div className="mt-1 flex gap-2">
                <input
                  type="text"
                  value={idempotencyKey}
                  onChange={(e) => setIdempotencyKey(e.target.value)}
                  className="min-w-0 flex-1 rounded-[2px] border border-stage-line-strong bg-obsidian px-3 py-1.5 text-stage-ink"
                />
                <button
                  type="button"
                  onClick={() => setIdempotencyKey(`pay_${Math.random().toString(36).slice(2, 8)}`)}
                  className="rounded-[2px] border border-stage-line-strong px-2.5 text-stage-ink hover:border-signal-bright hover:text-signal-bright"
                >
                  New
                </button>
              </div>
            </label>

            <div className="grid grid-cols-2 gap-2">
              <label className="text-stage-muted">
                order_id
                <input type="text" value={orderId} onChange={(e) => setOrderId(e.target.value)} className="mt-1 w-full rounded-[2px] border border-stage-line-strong bg-obsidian px-3 py-1.5 text-stage-ink" />
              </label>
              <label className="text-stage-muted">
                amount (USD)
                <input type="text" value={amount} onChange={(e) => setAmount(e.target.value)} className="mt-1 w-full rounded-[2px] border border-stage-line-strong bg-obsidian px-3 py-1.5 text-stage-ink tabular" />
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-stage-muted">Burst:</span>
              {([8, 16, 32, 64] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  aria-pressed={burstSize === sz}
                  onClick={() => setBurstSize(sz)}
                  className={cn(
                    "touch-target rounded-[2px] border px-3 py-1 tabular",
                    burstSize === sz
                      ? "border-ok-bright bg-ok-bright text-obsidian font-medium"
                      : "border-stage-line-strong text-stage-ink hover:border-signal-bright"
                  )}
                >
                  {sz}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button type="button" onClick={() => executeBatch(burstSize)} className="touch-target border border-signal-bright bg-signal-bright py-2 font-medium text-obsidian hover:bg-stage-ink hover:border-stage-ink">
                Fire burst ({burstSize} reqs)
              </button>
              <button type="button" onClick={() => executeBatch(1)} className="touch-target rounded-none border border-stage-line-strong bg-stage-elev py-2 text-stage-ink hover:border-signal-bright hover:text-signal-bright">
                Send 1 request
              </button>
            </div>

            <label className="flex cursor-pointer items-center gap-2 border-t border-stage-line pt-3 text-stage-ink">
              <input
                type="checkbox"
                checked={guardEnabled}
                onChange={(e) => setGuardEnabled(e.target.checked)}
                className="h-4 w-4 accent-signal-bright"
              />
              <span>Enforce UNIQUE(idempotency_key) &amp; payload check</span>
            </label>
          </div>

          <div className="rounded-none border border-dashed border-signal-bright/50 bg-stage p-4 space-y-2 font-mono text-[0.7rem]">
            <p className="flex items-center gap-1.5 text-signal-bright">
              <Zap className="h-3.5 w-3.5" aria-hidden={true} />
              <span>Failure scenarios</span>
            </p>
            <button
              type="button"
              onClick={() => executeBatch(1, (Number(amount) + 10).toFixed(2))}
              className="touch-target rounded-[2px] w-full border border-warn-bright/50 bg-stage-elev px-3 py-1.5 text-left text-warn-bright hover:border-warn-bright hover:bg-warn-bright hover:text-obsidian"
            >
              Mutate amount (+$10) &amp; reuse key (409)
            </button>
            <button
              type="button"
              onClick={runTimeoutRetry}
              className="touch-target rounded-[2px] w-full border border-ok-bright/60 bg-stage-elev px-3 py-1.5 text-left text-ok-bright hover:bg-ok-bright hover:text-obsidian"
            >
              Simulate timeout &amp; safe client retry
            </button>
          </div>
        </div>

        {/* Right: 4 Worker Lanes + DB ledger */}
        <div className="space-y-4 lg:col-span-7">
          {/* Distribution bar */}
          <div className="rounded-none border border-stage-line bg-stage p-4 font-mono text-[0.72rem]">
            <div className="flex flex-wrap justify-between gap-2 text-stage-muted">
              <span>Outcome distribution across 4 API workers</span>
              <span className="tabular">
                201:{createdCount} · 200:{replayedCount} · 409:{conflictCount}
              </span>
            </div>
            <div className="mt-2.5 flex h-2.5 w-full overflow-hidden rounded-[2px] bg-obsidian">
              {sentTotal > 0 ? (
                <>
                  <div style={{ width: `${(createdCount / sentTotal) * 100}%` }} className={duplicateCharges > 0 ? "bg-signal-bright" : "bg-signal-bright"} />
                  <div style={{ width: `${(replayedCount / sentTotal) * 100}%` }} className="bg-ok-bright" />
                  <div style={{ width: `${(conflictCount / sentTotal) * 100}%` }} className="bg-signal-bright" />
                </>
              ) : null}
            </div>
          </div>

          {/* PostgreSQL payments ledger */}
          <div className="rounded-none border border-stage-line bg-stage overflow-hidden">
            <div className="flex items-center justify-between border-b border-stage-line px-3.5 py-2 font-mono text-[0.72rem]">
              <span className="text-ok-bright">PostgreSQL · payments table</span>
              <span className="tabular text-stage-muted">{rows.length} row(s)</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[440px] text-left font-mono text-[0.72rem]">
                <thead>
                  <tr className="border-b border-stage-line text-stage-muted">
                    <th className="px-3 py-2 font-normal">id</th>
                    <th className="px-3 py-2 font-normal">order_id</th>
                    <th className="px-3 py-2 font-normal">amount</th>
                    <th className="px-3 py-2 font-normal">idempotency_key</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stage-line">
                  {rows.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-3 py-4 text-stage-muted">
                        No payment rows yet. Fire a burst to test race resolution.
                      </td>
                    </tr>
                  ) : (
                    rows.map((r) => (
                      <tr key={r.id}>
                        <td className="px-3 py-2 tabular text-stage-ink">#{r.id}</td>
                        <td className="px-3 py-2 text-stage-ink">{r.orderId}</td>
                        <td className="px-3 py-2 tabular text-ok-bright">${r.amount}</td>
                        <td className="px-3 py-2 text-ok-bright">{r.idempotencyKey}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent worker trace */}
          <div className="rounded-none border border-stage-line bg-stage overflow-hidden">
            <div className="border-b border-stage-line px-3 py-2 font-mono text-[0.72rem] text-stage-muted">
              Latest worker responses (up to 32 shown)
            </div>
            <div role="log" aria-live="off" className="max-h-44 overflow-y-auto divide-y divide-stage-line px-3 py-1.5 font-mono text-[0.7rem]">
              {results.length === 0 ? (
                <p className="py-2 text-stage-muted">Waiting for burst...</p>
              ) : (
                results.map((r) => (
                  <p key={r.reqId} className="flex flex-wrap gap-2 py-1">
                    <span className="tabular text-stage-muted">req#{r.reqId} w{r.worker}</span>
                    <span className={r.code === 201 ? (duplicateCharges > 0 ? "text-signal-bright" : "text-ok-bright") : r.code === 409 ? "text-warn-bright" : "text-ok-bright"}>
                      HTTP {r.code}
                    </span>
                    <span className="text-stage-muted">{r.note}</span>
                  </p>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-stage-line pt-4 font-mono text-[0.72rem] text-stage-muted">
        <span>Based on payments.idempotency_key UNIQUE constraint in OrderFlow/app/models/payment.py</span>
        <div className="flex flex-wrap gap-4">
          <Link href="/work/orderflow#verification" className="text-ok-bright underline underline-offset-3 hover:text-stage-ink">
            View Locust report in case study
          </Link>
          <a href="https://github.com/Manohar005-PY/OrderFlow/blob/main/app/models/payment.py" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-stage-ink underline underline-offset-3 hover:text-signal-bright">
            <span>payment.py</span>
            <ArrowUpRight className="h-3 w-3" aria-hidden={true} />
          </a>
        </div>
      </div>
    </div>
  );
}
