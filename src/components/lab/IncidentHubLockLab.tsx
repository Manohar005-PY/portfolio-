"use client";

import * as React from "react";
import Link from "next/link";
import { RotateCcw, Zap, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

type IncStatus = "OPEN" | "ACKNOWLEDGED" | "INVESTIGATING" | "RESOLVED";

const NEXT_ALLOWED: Record<IncStatus, IncStatus> = {
  OPEN: "ACKNOWLEDGED",
  ACKNOWLEDGED: "INVESTIGATING",
  INVESTIGATING: "RESOLVED",
  RESOLVED: "OPEN",
};

const ALL_STATUSES: IncStatus[] = ["OPEN", "ACKNOWLEDGED", "INVESTIGATING", "RESOLVED"];
const ALLOWLIST_SORT = new Set(["id", "title", "severity", "status", "version", "createdAt", "updatedAt"]);

interface OpState {
  snapshotStatus: IncStatus;
  snapshotVersion: number;
  target: IncStatus;
}

export function IncidentHubLockLab() {
  const [dbStatus, setDbStatus] = React.useState<IncStatus>("OPEN");
  const [dbVersion, setDbVersion] = React.useState(0);

  const [opA, setOpA] = React.useState<OpState>({ snapshotStatus: "OPEN", snapshotVersion: 0, target: "ACKNOWLEDGED" });
  const [opB, setOpB] = React.useState<OpState>({ snapshotStatus: "OPEN", snapshotVersion: 0, target: "ACKNOWLEDGED" });

  const [httpLog, setHttpLog] = React.useState<{ status: number; body: string; sql: string }>({
    status: 200,
    body: JSON.stringify({ id: 1, title: "Database connection failed", severity: "HIGH", status: "OPEN" }, null, 2),
    sql: "-- Waiting for PATCH /api/incidents/1/status",
  });
  const [announcement, setAnnouncement] = React.useState("");

  // Query guard tester
  const [qSort, setQSort] = React.useState("createdAt");
  const [qDir, setQDir] = React.useState("desc");
  const [qSize, setQSize] = React.useState("10");
  const [qResult, setQResult] = React.useState("200 OK · sorted by createdAt DESC, id DESC tie-breaker");

  function executePatch(who: "Operator A" | "Operator B", op: OpState, curStatus: IncStatus, curVersion: number) {
    // 1. Validate transition against the operator's own loaded snapshot first (catches obvious illegal jumps -> 400)
    if (NEXT_ALLOWED[op.snapshotStatus] !== op.target) {
      const msg = `Invalid status transition from ${op.snapshotStatus} to ${op.target}`;
      setHttpLog({
        status: 400,
        body: JSON.stringify({ message: msg }, null, 2),
        sql: `-- Rejected by IncidentService before UPDATE (allowed next from ${op.snapshotStatus}: ${NEXT_ALLOWED[op.snapshotStatus]})`,
      });
      setAnnouncement(`${who} rejected: 400 Bad Request, ${msg}.`);
      return { ok: false, nextStatus: curStatus, nextVersion: curVersion };
    }

    // 2. Optimistic locking @Version check (models WHERE id=1 AND version=snapshotVersion -> 0 rows => 409 Conflict)
    const sql = `UPDATE incidents SET status='${op.target}', version=${op.snapshotVersion + 1} WHERE id=1 AND version=${op.snapshotVersion};`;
    if (op.snapshotVersion !== curVersion) {
      const msg = `Optimistic lock conflict on incident 1 (stale version ${op.snapshotVersion}; current ${curVersion})`;
      setHttpLog({
        status: 409,
        body: JSON.stringify({ message: msg }, null, 2),
        sql: `${sql}\n-- 0 rows updated -> ObjectOptimisticLockingFailureException -> 409 Conflict`,
      });
      setAnnouncement(`${who} rejected: 409 Conflict, stale optimistic lock version ${op.snapshotVersion}.`);
      return { ok: false, nextStatus: curStatus, nextVersion: curVersion };
    }

    // 3. Extra defensive check against current DB state
    if (NEXT_ALLOWED[curStatus] !== op.target) {
      const msg = `Invalid status transition from ${curStatus} to ${op.target}`;
      setHttpLog({
        status: 400,
        body: JSON.stringify({ message: msg }, null, 2),
        sql: `-- Rejected by IncidentService (allowed next: ${NEXT_ALLOWED[curStatus]})`,
      });
      setAnnouncement(`${who} rejected: 400 Bad Request, ${msg}.`);
      return { ok: false, nextStatus: curStatus, nextVersion: curVersion };
    }

    const nv = curVersion + 1;
    setDbStatus(op.target);
    setDbVersion(nv);
    const dto = {
      id: 1,
      title: "Database connection failed",
      severity: "HIGH",
      status: op.target,
      note: "internal @Version excluded from API response",
    };
    setHttpLog({
      status: 200,
      body: JSON.stringify(dto, null, 2),
      sql: `${sql}\n-- 1 row updated -> committed version=${nv}`,
    });
    setAnnouncement(`${who} succeeded: ${curStatus} to ${op.target}, 200 OK. DB version is now ${nv}.`);
    return { ok: true, nextStatus: op.target, nextVersion: nv };
  }

  function handleSend(who: "Operator A" | "Operator B") {
    const op = who === "Operator A" ? opA : opB;
    const res = executePatch(who, op, dbStatus, dbVersion);
    if (res.ok) {
      const nextT = NEXT_ALLOWED[res.nextStatus];
      const updater = (prev: OpState): OpState => ({
        ...prev,
        snapshotStatus: res.nextStatus,
        snapshotVersion: res.nextVersion,
        target: nextT,
      });
      if (who === "Operator A") setOpA(updater);
      else setOpB(updater);
    }
  }

  function fireBothRace() {
    // Both operators hold the same snapshot version -> A wins, B collides with 409
    const resA = executePatch("Operator A", opA, dbStatus, dbVersion);
    if (resA.ok) {
      setOpA((p) => ({ ...p, snapshotStatus: resA.nextStatus, snapshotVersion: resA.nextVersion, target: NEXT_ALLOWED[resA.nextStatus] }));
      // B deliberately executes against its stale snapshot!
      window.setTimeout(() => {
        executePatch("Operator B", opB, resA.nextStatus, resA.nextVersion);
      }, 280);
    }
  }

  function refreshSnapshot(who: "Operator A" | "Operator B") {
    const next: OpState = { snapshotStatus: dbStatus, snapshotVersion: dbVersion, target: NEXT_ALLOWED[dbStatus] };
    if (who === "Operator A") setOpA(next);
    else setOpB(next);
    setAnnouncement(`${who} refreshed snapshot: ${dbStatus}, internal version ${dbVersion}.`);
  }

  function resetAll() {
    setDbStatus("OPEN");
    setDbVersion(0);
    setOpA({ snapshotStatus: "OPEN", snapshotVersion: 0, target: "ACKNOWLEDGED" });
    setOpB({ snapshotStatus: "OPEN", snapshotVersion: 0, target: "ACKNOWLEDGED" });
    setHttpLog({
      status: 200,
      body: JSON.stringify({ id: 1, title: "Database connection failed", severity: "HIGH", status: "OPEN" }, null, 2),
      sql: "-- Reset to OPEN, internal version=0",
    });
    setAnnouncement("IncidentHub simulator reset.");
  }

  function testQueryGuard() {
    const sz = Number(qSize);
    if (!Number.isInteger(sz) || sz < 1 || sz > 100) {
      setQResult(`400 Bad Request · {"message": "Page size must be between 1 and 100"}`);
      return;
    }
    if (!ALLOWLIST_SORT.has(qSort)) {
      setQResult(`400 Bad Request · {"message": "Invalid sort field: ${qSort}"}`);
      return;
    }
    if (qDir.toUpperCase() !== "ASC" && qDir.toUpperCase() !== "DESC") {
      setQResult(`400 Bad Request · {"message": "Direction must be ASC or DESC"}`);
      return;
    }
    const tie = qSort === "id" ? "" : ", id DESC tie-breaker";
    setQResult(`200 OK · sort=${qSort} ${qDir.toUpperCase()}${tie}, size=${sz}`);
  }

  return (
    <div className="plate-chamber rounded-none p-5 sm:p-7">
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      <div className="flex flex-col gap-4 border-b border-stage-line pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="font-mono text-[0.75rem] text-ok-bright">
            exp. 04 / incidenthub — @version optimistic locking &amp; transition guard
          </p>
          <p className="mt-1 text-[0.875rem] text-stage-muted">
            Current PostgreSQL row: <code className="text-ok-bright">{dbStatus}</code> · internal <code className="text-stage-ink">version={dbVersion}</code> (hidden from API response).
          </p>
        </div>
        <button type="button" onClick={resetAll} className="touch-target rounded-[2px] inline-flex h-9 self-start items-center gap-1.5 border border-stage-line-strong px-3 font-mono text-[0.75rem] text-stage-muted hover:text-stage-ink">
          <RotateCcw className="h-3.5 w-3.5" aria-hidden={true} />
          <span>Reset</span>
        </button>
      </div>

      {/* State cycle visual strip */}
      <div className="mt-4 grid grid-cols-2 gap-2 font-mono text-[0.74rem] sm:grid-cols-4">
        {ALL_STATUSES.map((st, idx) => {
          const isCurrent = dbStatus === st;
          const isAllowedNext = NEXT_ALLOWED[dbStatus] === st;
          return (
            <div
              key={st}
              className={cn(
                "rounded-none border px-3.5 py-2.5",
                isCurrent
                  ? "border-signal-bright bg-ok-bright/15 text-ok-bright font-medium"
                  : isAllowedNext
                  ? "border-ok-bright bg-stage text-ok-bright"
                  : "border-stage-line bg-stage text-stage-muted"
              )}
            >
              <span className="block text-[0.66rem] tabular opacity-75">
                {isCurrent ? "current" : isAllowedNext ? "allowed next" : `state 0${idx + 1}`}
              </span>
              <span>{st}</span>
            </div>
          );
        })}
      </div>

      {/* Quick race buttons */}
      <div className="mt-4 flex flex-wrap gap-2 font-mono text-[0.72rem]">
        <button type="button" onClick={fireBothRace} className="touch-target rounded-[2px] inline-flex items-center gap-1.5 border border-signal-bright bg-signal-bright/15 px-3 py-1.5 text-signal-bright hover:bg-signal-bright hover:text-obsidian">
          <Zap className="h-3.5 w-3.5" aria-hidden={true} />
          <span>Fire Both Simultaneously (A wins, B 409)</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setOpA((p) => ({ ...p, target: "RESOLVED" }));
            executePatch("Operator A", { ...opA, target: "RESOLVED" }, dbStatus, dbVersion);
          }}
          className="touch-target border border-warn-bright/60 bg-stage px-3 py-1.5 text-warn-bright hover:border-warn-bright hover:bg-warn-bright hover:text-obsidian"
        >
          Attempt illegal jump ({dbStatus} -&gt; RESOLVED)
        </button>
      </div>

      {/* Dual operators */}
      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        {([
          { label: "Operator A" as const, state: opA, set: setOpA },
          { label: "Operator B" as const, state: opB, set: setOpB },
        ]).map(({ label, state, set }) => {
          const isStale = state.snapshotVersion !== dbVersion;
          return (
            <div key={label} className={cn("border p-4 font-mono text-[0.74rem]", isStale ? "border-signal-bright bg-stage-elev" : "border-stage-line-strong bg-stage")}>
              <div className="flex items-center justify-between">
                <span className="font-medium text-stage-ink">{label}</span>
                <span className={cn("rounded-[2px] border px-2.5 py-0.5 text-[0.68rem]", isStale ? "border-signal-bright text-signal-bright" : "border-warn-bright/50 text-ok-bright")}>
                  {isStale ? "STALE SNAPSHOT" : "IN SYNC"}
                </span>
              </div>
              <p className="mt-2 text-[0.7rem] text-stage-muted tabular">
                loaded: {state.snapshotStatus} · internal v={state.snapshotVersion}
              </p>
              <label className="mt-3 block text-[0.68rem] text-stage-muted">
                Target status
                <select
                  value={state.target}
                  onChange={(e) => set((p) => ({ ...p, target: e.target.value as IncStatus }))}
                  className="mt-1 w-full rounded-[2px] border border-stage-line-strong bg-obsidian px-2.5 py-1.5 text-stage-ink"
                >
                  {ALL_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </label>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleSend(label)}
                  className="touch-target rounded-[2px] flex-1 border border-signal-bright bg-signal-bright py-1.5 font-medium text-obsidian hover:bg-stage-ink hover:border-stage-ink"
                >
                  Send PATCH
                </button>
                <button
                  type="button"
                  onClick={() => refreshSnapshot(label)}
                  className="touch-target border border-stage-line-strong px-3 py-1.5 text-stage-ink hover:border-ok-bright hover:text-ok-bright"
                >
                  Refresh
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* HTTP + SQL Inspector */}
      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2 font-mono text-[0.72rem]">
        <div className="rounded-none border border-stage-line bg-stage p-4">
          <p className="flex items-center justify-between text-stage-muted">
            <span>Public JSON Response DTO</span>
            <span className={httpLog.status === 200 ? "text-ok-bright" : httpLog.status === 409 ? "text-signal-bright" : "text-warn-bright"}>
              HTTP {httpLog.status}
            </span>
          </p>
          <pre className="mt-2 overflow-x-auto text-[0.72rem] leading-relaxed text-stage-ink">{httpLog.body}</pre>
        </div>
        <div className="rounded-none border border-stage-line bg-stage p-4">
          <p className="text-ok-bright">Simulated JPA SQL statement</p>
          <pre className="mt-2 whitespace-pre-wrap text-[0.72rem] leading-relaxed text-stage-muted">{httpLog.sql}</pre>
        </div>
      </div>

      {/* Query Guard Tester */}
      <details className="mt-5 rounded-none border border-stage-line bg-stage px-4 py-3 font-mono text-[0.72rem]">
        <summary className="cursor-pointer font-medium text-stage-ink">
          Query Guard Tester (GET /api/incidents allowlist &amp; direction=ASC|DESC)
        </summary>
        <div className="mt-3 grid grid-cols-1 gap-3 border-t border-stage-line pt-3 sm:grid-cols-4">
          <label className="text-stage-muted">
            sortBy
            <input type="text" value={qSort} onChange={(e) => setQSort(e.target.value)} className="mt-1 w-full rounded-[2px] border border-stage-line-strong bg-obsidian px-2.5 py-1.5 text-stage-ink" />
          </label>
          <label className="text-stage-muted">
            direction
            <select value={qDir} onChange={(e) => setQDir(e.target.value)} className="mt-1 w-full rounded-[2px] border border-stage-line-strong bg-obsidian px-2.5 py-1.5 text-stage-ink">
              <option value="desc">desc</option>
              <option value="asc">asc</option>
              <option value="sideways">sideways (invalid)</option>
            </select>
          </label>
          <label className="text-stage-muted">
            size (1–100)
            <input type="text" value={qSize} onChange={(e) => setQSize(e.target.value)} className="mt-1 w-full rounded-[2px] border border-stage-line-strong bg-obsidian px-2.5 py-1.5 text-stage-ink" />
          </label>
          <div className="flex items-end gap-2">
            <button type="button" onClick={testQueryGuard} className="touch-target flex-1 rounded-none border border-ok-bright/70 bg-stage-elev py-1.5 text-ok-bright hover:bg-ok-bright hover:text-obsidian">
              Validate
            </button>
            <button type="button" onClick={() => { setQSort("password"); setQResult(`400 Bad Request · {"message": "Invalid sort field: password"}`); }} className="touch-target border border-signal-bright/60 px-2 py-1.5 text-signal-bright hover:bg-signal-bright hover:text-obsidian">
              Try invalid
            </button>
          </div>
        </div>
        <p className={cn("mt-3", qResult.startsWith("200") ? "text-ok-bright" : "text-signal-bright")}>
          {qResult}
        </p>
      </details>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-stage-line pt-4 font-mono text-[0.72rem] text-stage-muted">
        <span>Based on Incident.java @Version and IncidentController.java direction sorting</span>
        <div className="flex flex-wrap gap-4">
          <Link href="/work/incidenthub#concurrency" className="text-ok-bright underline underline-offset-3 hover:text-stage-ink">
            Read IncidentHub case study
          </Link>
          <a href="https://github.com/Manohar005-PY/IncidentHub/blob/main/src/main/java/com/manohar/incidenthub/IncidentController.java" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-stage-ink underline underline-offset-3 hover:text-signal-bright">
            <span>IncidentController.java</span>
            <ArrowUpRight className="h-3 w-3" aria-hidden={true} />
          </a>
        </div>
      </div>
    </div>
  );
}
