"use client";

import * as React from "react";
import Link from "next/link";
import { Play, Pause, RotateCcw, StepForward, Zap, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

type JobStatus = "PENDING" | "QUEUED" | "RUNNING" | "SUCCESS" | "FAILED" | "CANCELLED";

interface SimJob {
  id: number;
  type: string;
  priority: number; // 1 High, 2 Normal, 3 Low
  status: JobStatus;
  attemptCount: number;
  maxRetries: number;
  workerId: "worker-A" | "worker-B" | null;
  leaseExpiresAt: number | null;
  remainingTicks: number;
  idempotencyKey: string | null;
  cancellationReason: string | null;
}

interface WorkerState {
  id: "worker-A" | "worker-B";
  crashed: boolean;
  lastHeartbeat: number;
  activeJobId: number | null;
}

interface LabLog {
  t: number;
  text: string;
  tone: "blue" | "lime" | "coral" | "muted";
}

function initialWorkers(): WorkerState[] {
  return [
    { id: "worker-A", crashed: false, lastHeartbeat: 0, activeJobId: null },
    { id: "worker-B", crashed: false, lastHeartbeat: 0, activeJobId: null },
  ];
}

export function FlowForgeLeaseLab() {
  const [tick, setTick] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [leaseSeconds, setLeaseSeconds] = React.useState<30 | 60>(60);
  const [forceNextFail, setForceNextFail] = React.useState(false);
  const [nextId, setNextId] = React.useState(1);
  const [jobs, setJobs] = React.useState<SimJob[]>([
    {
      id: 1,
      type: "generate_report",
      priority: 3,
      status: "QUEUED",
      attemptCount: 0,
      maxRetries: 5,
      workerId: null,
      leaseExpiresAt: null,
      remainingTicks: 3,
      idempotencyKey: "rep-daily-01",
      cancellationReason: null,
    },
    {
      id: 2,
      type: "send_email",
      priority: 1,
      status: "QUEUED",
      attemptCount: 0,
      maxRetries: 5,
      workerId: null,
      leaseExpiresAt: null,
      remainingTicks: 2,
      idempotencyKey: null,
      cancellationReason: null,
    },
  ]);
  const [redisQueue, setRedisQueue] = React.useState<number[]>([2, 1]);
  const [workers, setWorkers] = React.useState<WorkerState[]>(initialWorkers);
  const [recoveredCount, setRecoveredCount] = React.useState(0);
  const [logs, setLogs] = React.useState<LabLog[]>([
    { t: 0, text: "Initialized 2 queued jobs (P1 id=2 ahead of P3 id=1). Recovery interval = 15s.", tone: "blue" },
  ]);
  const [announcement, setAnnouncement] = React.useState("");

  // Enqueue form state
  const [jobType, setJobType] = React.useState("send_email");
  const [priority, setPriority] = React.useState(2);
  const [maxRetries, setMaxRetries] = React.useState(5);
  const [idemInput, setIdemInput] = React.useState("");

  const jobsRef = React.useRef(jobs);
  const redisRef = React.useRef(redisQueue);
  const workersRef = React.useRef(workers);
  const tickRef = React.useRef(tick);
  const failRef = React.useRef(forceNextFail);
  const leaseRef = React.useRef(leaseSeconds);

  jobsRef.current = jobs;
  redisRef.current = redisQueue;
  workersRef.current = workers;
  tickRef.current = tick;
  failRef.current = forceNextFail;
  leaseRef.current = leaseSeconds;

  const pushLog = React.useCallback((t: number, text: string, tone: LabLog["tone"], announce = false) => {
    setLogs((prev) => [{ t, text, tone }, ...prev].slice(0, 40));
    if (announce) setAnnouncement(text);
  }, []);

  const stepBy = React.useCallback(
    (delta: number) => {
      const nextT = tickRef.current + delta;
      const leaseWin = leaseRef.current;
      let curJobs = jobsRef.current.map((j) => ({ ...j }));
      let curRedis = [...redisRef.current];
      let curWorkers = workersRef.current.map((w) => ({ ...w }));
      let failFlag = failRef.current;
      let newlyRecovered = 0;

      // 1. Update healthy worker heartbeats & progress running jobs
      for (const w of curWorkers) {
        if (w.crashed) continue;
        w.lastHeartbeat = nextT;
        if (w.activeJobId !== null) {
          const job = curJobs.find((j) => j.id === w.activeJobId);
          if (!job || job.status !== "RUNNING") {
            w.activeJobId = null;
            continue;
          }
          if (failFlag) {
            failFlag = false;
            setForceNextFail(false);
            if (job.attemptCount >= job.maxRetries) {
              job.status = "FAILED";
              job.workerId = null;
              job.leaseExpiresAt = null;
              w.activeJobId = null;
              pushLog(nextT, `job-${job.id} failed and exhausted max_retries (${job.maxRetries}) -> FAILED.`, "coral", true);
            } else {
              job.status = "QUEUED";
              job.workerId = null;
              job.leaseExpiresAt = null;
              job.remainingTicks = 2;
              w.activeJobId = null;
              curRedis.push(job.id);
              pushLog(nextT, `job-${job.id} execution failed (attempt ${job.attemptCount}/${job.maxRetries}) -> requeued to Redis.`, "coral", true);
            }
          } else {
            job.remainingTicks -= 1;
            job.leaseExpiresAt = nextT + leaseWin; // renew lease while healthy
            if (job.remainingTicks <= 0) {
              job.status = "SUCCESS";
              job.leaseExpiresAt = null;
              w.activeJobId = null;
              pushLog(nextT, `${w.id} completed job-${job.id} -> SUCCESS.`, "lime", true);
            }
          }
        }
      }

      // 2. RecoveryWorker sweep every 15s simulated interval (or whenever delta >= 15)
      if (nextT % 15 === 0 || delta >= 15) {
        let swept = 0;
        for (const job of curJobs) {
          if (job.status === "RUNNING" && job.leaseExpiresAt !== null && nextT >= job.leaseExpiresAt) {
            swept += 1;
            newlyRecovered += 1;
            const prevWorker = job.workerId;
            if (prevWorker) {
              const w = curWorkers.find((wk) => wk.id === prevWorker);
              if (w && w.activeJobId === job.id) w.activeJobId = null;
            }
            if (job.attemptCount >= job.maxRetries) {
              job.status = "FAILED";
              job.workerId = null;
              job.leaseExpiresAt = null;
              pushLog(nextT, `flowforge-recovery reclaimed expired job-${job.id}; max_retries exhausted -> FAILED.`, "coral", true);
            } else {
              job.status = "QUEUED";
              job.workerId = null;
              job.leaseExpiresAt = null;
              job.remainingTicks = 2;
              if (!curRedis.includes(job.id)) curRedis.push(job.id);
              pushLog(nextT, `flowforge-recovery reclaimed stale lease on job-${job.id} (from ${prevWorker}) -> QUEUED.`, "coral", true);
            }
          }
        }
        // Re-dispatch durable PENDING/QUEUED rows missing from transient Redis queue
        for (const job of curJobs) {
          if (job.status === "QUEUED" && !curRedis.includes(job.id)) {
            curRedis.push(job.id);
            pushLog(nextT, `Recovery re-dispatched durable job-${job.id} from PostgreSQL back into Redis queue.`, "blue", true);
          }
        }
        if (swept === 0 && delta >= 15) {
          pushLog(nextT, `flowforge-recovery sweep ran at t=${nextT}s: 0 expired leases.`, "muted");
        }
      }

      // 3. Priority-sort transient Redis queue & let idle healthy workers claim
      curRedis.sort((a, b) => {
        const ja = curJobs.find((j) => j.id === a);
        const jb = curJobs.find((j) => j.id === b);
        if (!ja || !jb) return 0;
        if (ja.priority !== jb.priority) return ja.priority - jb.priority;
        return ja.id - jb.id;
      });

      for (const w of curWorkers) {
        if (w.crashed || w.activeJobId !== null) continue;
        while (curRedis.length > 0) {
          const cid = curRedis.shift()!;
          const job = curJobs.find((j) => j.id === cid);
          if (!job || job.status !== "QUEUED") continue;
          job.status = "RUNNING";
          job.workerId = w.id;
          job.attemptCount += 1;
          job.leaseExpiresAt = nextT + leaseWin;
          w.activeJobId = job.id;
          pushLog(nextT, `${w.id} claimed P${job.priority} job-${job.id} (attempt ${job.attemptCount}/${job.maxRetries}, lease until t=${job.leaseExpiresAt}s).`, "blue");
          break;
        }
      }

      setTick(nextT);
      setJobs(curJobs);
      setRedisQueue(curRedis);
      setWorkers(curWorkers);
      if (newlyRecovered > 0) setRecoveredCount((c) => c + newlyRecovered);
    },
    [pushLog]
  );

  React.useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => stepBy(5), 950);
    return () => window.clearInterval(id);
  }, [playing, stepBy]);

  function resetAll() {
    setPlaying(false);
    setTick(0);
    setForceNextFail(false);
    setRecoveredCount(0);
    setNextId(3);
    setWorkers(initialWorkers());
    setJobs([
      {
        id: 1,
        type: "generate_report",
        priority: 3,
        status: "QUEUED",
        attemptCount: 0,
        maxRetries: 5,
        workerId: null,
        leaseExpiresAt: null,
        remainingTicks: 3,
        idempotencyKey: "rep-daily-01",
        cancellationReason: null,
      },
      {
        id: 2,
        type: "send_email",
        priority: 1,
        status: "QUEUED",
        attemptCount: 0,
        maxRetries: 5,
        workerId: null,
        leaseExpiresAt: null,
        remainingTicks: 2,
        idempotencyKey: null,
        cancellationReason: null,
      },
    ]);
    setRedisQueue([2, 1]);
    setLogs([{ t: 0, text: "Reset complete. P1 job-2 prioritized ahead of P3 job-1.", tone: "blue" }]);
    setAnnouncement("FlowForge simulator reset.");
  }

  function applyPreset(preset: "happy" | "crash" | "exhaust" | "idem") {
    setPlaying(false);
    setTick(0);
    setForceNextFail(false);
    setRecoveredCount(0);

    if (preset === "happy") {
      setNextId(4);
      setWorkers(initialWorkers());
      setJobs([
        { id: 1, type: "generate_report", priority: 3, status: "QUEUED", attemptCount: 0, maxRetries: 5, workerId: null, leaseExpiresAt: null, remainingTicks: 2, idempotencyKey: null, cancellationReason: null },
        { id: 2, type: "send_email", priority: 1, status: "QUEUED", attemptCount: 0, maxRetries: 5, workerId: null, leaseExpiresAt: null, remainingTicks: 2, idempotencyKey: null, cancellationReason: null },
        { id: 3, type: "sync_index", priority: 2, status: "QUEUED", attemptCount: 0, maxRetries: 5, workerId: null, leaseExpiresAt: null, remainingTicks: 2, idempotencyKey: null, cancellationReason: null },
      ]);
      setRedisQueue([2, 3, 1]);
      setLogs([{ t: 0, text: "Preset loaded: Happy path — workers claim P1 -> P2 -> P3.", tone: "blue" }]);
      setAnnouncement("Loaded preset: Happy path priority order.");
    } else if (preset === "crash") {
      setNextId(2);
      setLeaseSeconds(60);
      setWorkers([
        { id: "worker-A", crashed: true, lastHeartbeat: 0, activeJobId: 1 },
        { id: "worker-B", crashed: false, lastHeartbeat: 0, activeJobId: null },
      ]);
      setJobs([
        { id: 1, type: "generate_report", priority: 1, status: "RUNNING", attemptCount: 1, maxRetries: 5, workerId: "worker-A", leaseExpiresAt: 60, remainingTicks: 2, idempotencyKey: "job-crash-1", cancellationReason: null },
      ]);
      setRedisQueue([]);
      setLogs([{ t: 0, text: "Preset loaded: worker-A stalled holding job-1 (lease expires at t=60s). Click Advance +15s until sweep reclaims it.", tone: "coral" }]);
      setAnnouncement("Loaded preset: Worker crash and lease recovery.");
    } else if (preset === "exhaust") {
      setNextId(2);
      setWorkers([
        { id: "worker-A", crashed: true, lastHeartbeat: 0, activeJobId: 1 },
        { id: "worker-B", crashed: false, lastHeartbeat: 0, activeJobId: null },
      ]);
      setJobs([
        { id: 1, type: "sync_index", priority: 1, status: "RUNNING", attemptCount: 2, maxRetries: 2, workerId: "worker-A", leaseExpiresAt: 15, remainingTicks: 2, idempotencyKey: null, cancellationReason: null },
      ]);
      setRedisQueue([]);
      setLogs([{ t: 0, text: "Preset loaded: job-1 is already on attempt 2/2 with a stalled lease expiring at t=15s. Advance +15s to observe terminal FAILED.", tone: "coral" }]);
      setAnnouncement("Loaded preset: Max retries exhausted.");
    } else {
      setNextId(3);
      setIdemInput("idem-invoice-42");
      setWorkers(initialWorkers());
      setJobs([
        { id: 1, type: "send_email", priority: 1, status: "QUEUED", attemptCount: 0, maxRetries: 5, workerId: null, leaseExpiresAt: null, remainingTicks: 2, idempotencyKey: "idem-invoice-42", cancellationReason: null },
      ]);
      setRedisQueue([1]);
      setLogs([{ t: 0, text: "Preset loaded: idem-invoice-42 already exists on job-1. Submit again to verify duplicate suppression, or Cancel job-1.", tone: "blue" }]);
      setAnnouncement("Loaded preset: Idempotent enqueue and cancel.");
    }
  }

  function handleEnqueue(e: React.FormEvent) {
    e.preventDefault();
    const key = idemInput.trim() || null;
    if (key) {
      const existing = jobs.find((j) => j.idempotencyKey === key);
      if (existing) {
        pushLog(tick, `Idempotency hit on "${key}": returned existing job-${existing.id} (${existing.status}). No duplicate row created.`, "lime", true);
        return;
      }
    }
    const id = nextId;
    setNextId((n) => n + 1);
    const created: SimJob = {
      id,
      type: jobType,
      priority,
      status: "QUEUED",
      attemptCount: 0,
      maxRetries,
      workerId: null,
      leaseExpiresAt: null,
      remainingTicks: 2,
      idempotencyKey: key,
      cancellationReason: null,
    };
    setJobs((prev) => [created, ...prev]);
    setRedisQueue((prev) => [...prev, id]);
    pushLog(tick, `POST /jobs/ created job-${id} (${jobType}, P${priority}, max_retries=${maxRetries}). Dispatched to Redis.`, "blue", true);
  }

  function handleCancel(id: number) {
    setJobs((prev) =>
      prev.map((j) =>
        j.id === id && (j.status === "PENDING" || j.status === "QUEUED" || j.status === "RUNNING")
          ? { ...j, status: "CANCELLED", workerId: null, leaseExpiresAt: null, cancellationReason: "Cancelled via API" }
          : j
      )
    );
    setRedisQueue((prev) => prev.filter((x) => x !== id));
    setWorkers((prev) =>
      prev.map((w) => (w.activeJobId === id ? { ...w, activeJobId: null } : w))
    );
    pushLog(tick, `POST /jobs/${id}/cancel -> CANCELLED ("Cancelled via API").`, "muted", true);
  }

  function toggleCrashWorkerA() {
    setWorkers((prev) =>
      prev.map((w) => (w.id === "worker-A" ? { ...w, crashed: !w.crashed } : w))
    );
    const isNowCrashed = !workers.find((w) => w.id === "worker-A")?.crashed;
    pushLog(
      tick,
      isNowCrashed
        ? "Fault injected: worker-A stalled (heartbeat stopped; active lease remains held in PostgreSQL)."
        : "worker-A restarted and resumed heartbeats.",
      isNowCrashed ? "coral" : "lime",
      true
    );
  }

  function dropRedisQueue() {
    const dropped = redisQueue.length;
    setRedisQueue([]);
    pushLog(
      tick,
      `Fault injected: Redis dispatch queue flushed (${dropped} signals dropped). Durable PostgreSQL rows remain intact — Advance +15s to re-dispatch.`,
      "coral",
      true
    );
  }

  const activeCount = jobs.filter((j) => j.status === "RUNNING" || j.status === "QUEUED" || j.status === "PENDING").length;
  const terminalCount = jobs.filter((j) => j.status === "SUCCESS" || j.status === "FAILED" || j.status === "CANCELLED").length;
  const exhaustedCount = jobs.filter((j) => j.status === "FAILED").length;

  const badgeTone = (status: JobStatus) => {
    if (status === "SUCCESS") return "border-warn-bright/60 text-ok-bright";
    if (status === "RUNNING") return "border-signal-bright bg-ok-bright/15 text-ok-bright";
    if (status === "FAILED") return "border-signal-bright text-signal-bright";
    if (status === "QUEUED") return "border-ok-bright text-ok-bright";
    return "border-stage-line-strong text-stage-muted";
  };

  return (
    <div className="plate-chamber rounded-none p-5 sm:p-7">
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      {/* Header & Presets */}
      <div className="flex flex-col gap-4 border-b border-stage-line pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="font-mono text-[0.75rem] text-ok-bright tabular">
            exp. 01 / flowforge — job lifecycle, priority &amp; lease recovery
          </p>
          <p className="mt-1 text-[0.875rem] text-stage-muted">
            Uses <code className="text-stage-ink">JOB_STATUS</code>, <code className="text-stage-ink">lease_seconds={leaseSeconds}</code>, and <code className="text-stage-ink">flowforge-recovery</code> (<code className="text-stage-ink">interval=15s</code>).
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-1.5 xl:flex-nowrap">
          <button type="button" onClick={() => setPlaying((p) => !p)} aria-pressed={playing} className="touch-target rounded-[2px] inline-flex h-8 items-center gap-1.5 border border-signal-bright bg-signal-bright px-2.5 font-mono text-[0.72rem] font-semibold text-obsidian whitespace-nowrap hover:bg-stage-ink hover:border-stage-ink">
            {playing ? <Pause className="h-3 w-3" aria-hidden={true} /> : <Play className="h-3 w-3" aria-hidden={true} />}
            <span>{playing ? "Pause" : "Play"}</span>
          </button>
          <button type="button" onClick={() => stepBy(5)} className="touch-target rounded-[2px] inline-flex h-8 items-center gap-1 border border-stage-line-strong px-2.5 font-mono text-[0.72rem] text-stage-ink whitespace-nowrap hover:border-signal-bright hover:text-signal-bright">
            <StepForward className="h-3 w-3" aria-hidden={true} />
            <span>+5s</span>
          </button>
          <button type="button" onClick={() => stepBy(15)} className="touch-target rounded-[2px] inline-flex h-8 items-center gap-1 border border-warn-bright/60 px-2.5 font-mono text-[0.72rem] text-warn-bright whitespace-nowrap hover:border-warn-bright hover:bg-warn-bright hover:text-obsidian">
            <span>+15s</span>
          </button>
          <button type="button" onClick={resetAll} className="touch-target rounded-[2px] inline-flex h-8 items-center gap-1 border border-stage-line-strong px-2.5 font-mono text-[0.72rem] text-stage-muted whitespace-nowrap hover:text-stage-ink">
            <RotateCcw className="h-3 w-3" aria-hidden={true} />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Presets strip */}
      <div className="mt-3.5 flex flex-wrap items-center gap-1.5 font-mono text-[0.69rem]">
        <span className="text-stage-muted">Presets:</span>
        <button type="button" onClick={() => applyPreset("happy")} className="touch-target rounded-[2px] border border-stage-line bg-stage px-2.5 py-1 text-stage-ink hover:border-ok-bright">Happy path</button>
        <button type="button" onClick={() => applyPreset("crash")} className="touch-target rounded-[2px] border border-stage-line bg-stage px-2.5 py-1 text-signal-bright hover:border-signal-bright">Crash &amp; lease</button>
        <button type="button" onClick={() => applyPreset("exhaust")} className="touch-target rounded-[2px] border border-stage-line bg-stage px-2.5 py-1 text-warn-bright hover:border-signal-bright">Max retries</button>
        <button type="button" onClick={() => applyPreset("idem")} className="touch-target rounded-[2px] border border-stage-line bg-stage px-2.5 py-1 text-ok-bright hover:border-signal-bright">Idempotent key</button>
        <span className="ml-auto font-semibold text-ok-bright tabular whitespace-nowrap">t = {tick}s</span>
      </div>

      {/* Invariant Bar */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        {[
          { k: "Active jobs", v: activeCount, c: "text-stage-ink" },
          { k: "In Redis queue", v: redisQueue.length, c: "text-ok-bright" },
          { k: "Recovered leases", v: recoveredCount, c: "text-ok-bright" },
          { k: "Terminal jobs", v: terminalCount, c: "text-stage-ink" },
          { k: "Retries exhausted", v: exhaustedCount, c: exhaustedCount > 0 ? "text-signal-bright" : "text-stage-muted" },
        ].map((item) => (
          <div key={item.k} className="rounded-none border border-stage-line bg-stage px-3.5 py-3">
            <span className="block font-mono text-[0.68rem] text-stage-muted">{item.k}</span>
            <span className={cn("font-display text-[1.2rem] font-semibold tabular", item.c)}>{item.v}</span>
          </div>
        ))}
      </div>

      {/* Durable PG Table — full width so no columns clip on desktop */}
      <div className="mt-5 space-y-4">
        <div className="rounded-none border border-stage-line bg-stage overflow-hidden">
          <div className="flex items-center justify-between border-b border-stage-line px-4 py-2.5 font-mono text-[0.72rem]">
            <span className="text-ok-bright">PostgreSQL · jobs (durable source of truth)</span>
            <span className="text-stage-muted tabular">
              {jobs.length} {jobs.length === 1 ? "row" : "rows"}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left font-mono text-[0.74rem]">
              <thead>
                <tr className="border-b border-stage-line text-stage-muted">
                  <th className="px-3.5 py-2 font-normal">id</th>
                  <th className="px-3.5 py-2 font-normal">type / prio</th>
                  <th className="px-3.5 py-2 font-normal">status</th>
                  <th className="px-3.5 py-2 font-normal">attempt</th>
                  <th className="px-3.5 py-2 font-normal">worker</th>
                  <th className="px-3.5 py-2 font-normal">lease_exp</th>
                  <th className="px-3.5 py-2 font-normal">action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stage-line">
                {jobs.map((j) => (
                  <tr key={j.id}>
                    <td className="px-3.5 py-2.5 tabular text-stage-ink">#{j.id}</td>
                    <td className="px-3.5 py-2.5 text-stage-ink">
                      {j.type} <span className="text-stage-muted">P{j.priority}</span>
                      {j.idempotencyKey ? (
                        <span className="block text-[0.68rem] text-ok-bright">key:{j.idempotencyKey}</span>
                      ) : null}
                    </td>
                    <td className="px-3.5 py-2.5">
                      <span className={cn("inline-block rounded-[2px] border px-2.5 py-0.5 text-[0.68rem]", badgeTone(j.status))}>
                        {j.status}
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5 tabular text-stage-muted">
                      {j.attemptCount}/{j.maxRetries}
                    </td>
                    <td className="px-3.5 py-2.5 text-stage-muted">{j.workerId ?? "—"}</td>
                    <td className="px-3.5 py-2.5 tabular">
                      {j.leaseExpiresAt !== null ? (
                        <span className={tick >= j.leaseExpiresAt ? "text-signal-bright" : "text-ok-bright"}>
                          t={j.leaseExpiresAt}s
                        </span>
                      ) : (
                        <span className="text-stage-muted">—</span>
                      )}
                    </td>
                    <td className="px-3.5 py-2.5">
                      {j.status === "QUEUED" || j.status === "PENDING" || j.status === "RUNNING" ? (
                        <button
                          type="button"
                          onClick={() => handleCancel(j.id)}
                          className="rounded-[2px] border border-stage-line-strong px-2.5 py-0.5 text-[0.68rem] text-stage-muted hover:border-signal-bright hover:text-signal-bright"
                        >
                          Cancel
                        </button>
                      ) : (
                        <span className="text-stage-muted">{j.cancellationReason ? "cancelled" : "done"}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Lower 2-column workbench */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">

          {/* Redis Transient Dispatch Queue */}
          <div className="rounded-none border border-dashed border-ok-bright/50 bg-stage px-4 py-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[0.72rem]">
              <span className="text-ok-bright">Redis dispatch queue (transient signal · rebuildable)</span>
              <span className="text-stage-muted tabular">depth: {redisQueue.length}</span>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {redisQueue.length === 0 ? (
                <span className="font-mono text-[0.72rem] text-stage-muted">[ empty ]</span>
              ) : (
                redisQueue.map((id) => {
                  const j = jobs.find((x) => x.id === id);
                  return (
                    <span key={id} className="rounded-none border border-ok-bright/70 bg-stage-elev px-2.5 py-1 font-mono text-[0.72rem] text-stage-ink tabular">
                      job-{id} (P{j?.priority ?? "?"})
                    </span>
                  );
                })
              )}
            </div>
          </div>

          {/* Workers Pool */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {workers.map((w) => (
              <div
                key={w.id}
                className={cn(
                  "rounded-none border px-4 py-3 font-mono text-[0.74rem]",
                  w.crashed
                    ? "border-signal-bright bg-stage-elev"
                    : "border-stage-line-strong bg-stage"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className={w.crashed ? "font-medium text-signal-bright" : "font-medium text-ok-bright"}>
                    {w.id}
                  </span>
                  <span className={cn("rounded-[2px] border px-2.5 py-0.5 text-[0.68rem]", w.crashed ? "border-signal-bright text-signal-bright" : "border-warn-bright/50 text-ok-bright")}>
                    {w.crashed ? "UNREACHABLE" : w.activeJobId ? "BUSY" : "IDLE"}
                  </span>
                </div>
                <p className="mt-2 text-stage-muted tabular">
                  last_heartbeat: t={w.lastHeartbeat}s · active: {w.activeJobId ? `job-${w.activeJobId}` : "none"}
                </p>
              </div>
            ))}
          </div>
          {/* Event Log */}
          <div className="rounded-none border border-stage-line bg-stage overflow-hidden">
            <div className="border-b border-stage-line px-3.5 py-2 font-mono text-[0.72rem] text-stage-muted">
              Event log
            </div>
            <div role="log" aria-live="off" className="max-h-52 overflow-y-auto divide-y divide-stage-line px-3.5 py-2 font-mono text-[0.7rem]">
              {logs.map((l, i) => (
                <p
                  key={`${l.t}-${i}`}
                  className={cn(
                    "py-1.5 leading-snug",
                    l.tone === "lime" ? "text-ok-bright" : l.tone === "coral" ? "text-signal-bright" : l.tone === "blue" ? "text-ok-bright" : "text-stage-muted"
                  )}
                >
                  <span className="mr-1.5 tabular opacity-70">[t={l.t}s]</span>
                  {l.text}
                </p>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Enqueue + Fault Injections */}
        <div className="space-y-4 lg:col-span-5">
          <form onSubmit={handleEnqueue} className="rounded-none border border-stage-line bg-stage p-4 space-y-3">
            <p className="font-mono text-[0.72rem] text-stage-ink">POST /jobs/ (Enqueue)</p>
            <div className="grid grid-cols-2 gap-2">
              <label className="block font-mono text-[0.68rem] text-stage-muted">
                Job type
                <select
                  value={jobType}
                  onChange={(e) => setJobType(e.target.value)}
                  className="mt-1 w-full rounded-[2px] border border-stage-line-strong bg-obsidian px-2.5 py-1.5 text-[0.74rem] text-stage-ink"
                >
                  <option value="send_email">send_email</option>
                  <option value="generate_report">generate_report</option>
                  <option value="sync_index">sync_index</option>
                </select>
              </label>
              <label className="block font-mono text-[0.68rem] text-stage-muted">
                Priority
                <select
                  value={priority}
                  onChange={(e) => setPriority(Number(e.target.value))}
                  className="mt-1 w-full rounded-[2px] border border-stage-line-strong bg-obsidian px-2.5 py-1.5 text-[0.74rem] text-stage-ink"
                >
                  <option value={1}>P1 High</option>
                  <option value={2}>P2 Normal</option>
                  <option value={3}>P3 Low</option>
                </select>
              </label>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <label className="block font-mono text-[0.68rem] text-stage-muted">
                max_retries
                <select
                  value={maxRetries}
                  onChange={(e) => setMaxRetries(Number(e.target.value))}
                  className="mt-1 w-full rounded-[2px] border border-stage-line-strong bg-obsidian px-2.5 py-1.5 text-[0.74rem] text-stage-ink"
                >
                  {[1, 2, 3, 5].map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </label>
              <label className="block font-mono text-[0.68rem] text-stage-muted">
                lease_seconds
                <select
                  value={leaseSeconds}
                  onChange={(e) => setLeaseSeconds(Number(e.target.value) as 30 | 60)}
                  className="mt-1 w-full rounded-[2px] border border-stage-line-strong bg-obsidian px-2.5 py-1.5 text-[0.74rem] text-stage-ink"
                >
                  <option value={30}>30s (fast demo)</option>
                  <option value={60}>60s (repo default)</option>
                </select>
              </label>
            </div>
            <label className="block font-mono text-[0.68rem] text-stage-muted">
              idempotency_key (optional)
              <input
                type="text"
                value={idemInput}
                onChange={(e) => setIdemInput(e.target.value)}
                placeholder="e.g. idem-invoice-42"
                className="mt-1 w-full rounded-[2px] border border-stage-line-strong bg-obsidian px-3 py-1.5 text-[0.74rem] text-stage-ink placeholder:text-stage-muted/60"
              />
            </label>
            <button
              type="submit"
              className="touch-target rounded-[2px] w-full border border-signal-bright bg-signal-bright py-2 font-mono text-[0.75rem] font-medium text-obsidian hover:bg-stage-ink hover:border-stage-ink"
            >
              Enqueue Job
            </button>
          </form>

          {/* Fault injections */}
          <div className="rounded-none border border-dashed border-signal-bright/50 bg-stage p-4 space-y-2">
            <p className="flex items-center gap-1.5 font-mono text-[0.72rem] text-signal-bright">
              <Zap className="h-3.5 w-3.5" aria-hidden={true} />
              <span>Fault injection</span>
            </p>
            <button type="button" onClick={toggleCrashWorkerA} className="touch-target rounded-[2px] w-full border border-signal-bright/60 bg-stage-elev px-3 py-1.5 text-left font-mono text-[0.72rem] text-signal-bright hover:bg-signal-bright hover:text-obsidian">
              {workers.find((w) => w.id === "worker-A")?.crashed ? "Restart Worker A" : "Crash Worker A (freeze heartbeat)"}
            </button>
            <button type="button" onClick={() => { setForceNextFail(true); pushLog(tick, "Armed: next active execution tick will fail.", "coral", true); }} className={cn("touch-target rounded-[2px] w-full border px-3 py-1.5 text-left font-mono text-[0.72rem]", forceNextFail ? "border-signal-bright bg-signal-bright text-obsidian" : "border-warn-bright/50 bg-stage-elev text-warn-bright hover:border-warn-bright hover:bg-warn-bright hover:text-obsidian")}>
              {forceNextFail ? "Next job failure armed" : "Force next job failure"}
            </button>
            <button type="button" onClick={dropRedisQueue} className="touch-target rounded-[2px] w-full border border-signal-bright/60 bg-stage-elev px-3 py-1.5 text-left font-mono text-[0.72rem] text-signal-bright hover:bg-signal-bright hover:text-obsidian">
              Drop Redis queue (keep PG intact)
            </button>
          </div>
        </div>
        </div>
      </div>

      {/* Reverse link to case study & source */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-stage-line pt-4 font-mono text-[0.72rem] text-stage-muted">
        <span>Defaults from FlowForge/app/service/recovery_service.py</span>
        <div className="flex flex-wrap gap-4">
          <Link href="/work/flowforge#recovery" className="text-ok-bright underline underline-offset-3 hover:text-stage-ink">
            Read FlowForge case study
          </Link>
          <a href="https://github.com/Manohar005-PY/FlowForge/blob/main/app/service/recovery_service.py" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-stage-ink underline underline-offset-3 hover:text-signal-bright">
            <span>recovery_service.py</span>
            <ArrowUpRight className="h-3 w-3" aria-hidden={true} />
          </a>
        </div>
      </div>
    </div>
  );
}
