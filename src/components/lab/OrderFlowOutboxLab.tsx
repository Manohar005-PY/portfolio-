"use client";

import * as React from "react";
import Link from "next/link";
import { RotateCcw, Zap, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface OutboxRow {
  id: number;
  eventId: string;
  eventType: "PaymentSucceeded" | "PaymentFailed";
  publishedAt: number | null;
}

interface BrokerMsg {
  eventId: string;
  eventType: "PaymentSucceeded" | "PaymentFailed";
  attempts: number;
  location: "main" | "retry" | "dlq";
  ttlRemaining: number;
}

interface LogEntry {
  t: number;
  text: string;
  tone: "blue" | "lime" | "coral" | "amber" | "muted";
}

export function OrderFlowOutboxLab() {
  const [tick, setTick] = React.useState(0);
  const [eventType, setEventType] = React.useState<"PaymentSucceeded" | "PaymentFailed">("PaymentSucceeded");
  const [eventIdInput, setEventIdInput] = React.useState("evt_101");
  const [maxAttempts, setMaxAttempts] = React.useState(3);
  const [brokerUp, setBrokerUp] = React.useState(true);
  const [nextFailMode, setNextFailMode] = React.useState<"none" | "transient" | "poison">("none");

  const [webhookEvents, setWebhookEvents] = React.useState<string[]>([]);
  const [outbox, setOutbox] = React.useState<OutboxRow[]>([]);
  const [brokerMsgs, setBrokerMsgs] = React.useState<BrokerMsg[]>([]);
  const [processedEvents, setProcessedEvents] = React.useState<string[]>([]);
  const [effectsCount, setEffectsCount] = React.useState(0);
  const [deliveriesCount, setDeliveriesCount] = React.useState(0);
  const [dupesBlocked, setDupesBlocked] = React.useState(0);
  const [hmacRejected, setHmacRejected] = React.useState(0);
  const [lastHmacPreview, setLastHmacPreview] = React.useState("Waiting for webhook...");
  const [logs, setLogs] = React.useState<LogEntry[]>([
    { t: 0, text: "Topology ready: orderflow.events -> orderflow.payment.events (retry TTL 5s -> DLQ).", tone: "blue" },
  ]);
  const [announcement, setAnnouncement] = React.useState("");

  function log(text: string, tone: LogEntry["tone"], announce = false, tVal = tick) {
    setLogs((prev) => [{ t: tVal, text, tone }, ...prev].slice(0, 40));
    if (announce) setAnnouncement(text);
  }

  function nextEvtId(cur: string) {
    const m = cur.match(/(\d+)$/);
    if (!m) return `evt_${Math.floor(Math.random() * 900 + 100)}`;
    return cur.replace(/(\d+)$/, String(Number(m[1]) + 1));
  }

  function sendWebhook(opts?: { badHmac?: boolean; staleTs?: boolean; idOverride?: string; typeOverride?: "PaymentSucceeded" | "PaymentFailed" }) {
    const eid = (opts?.idOverride ?? eventIdInput).trim() || "evt_101";
    const etype = opts?.typeOverride ?? eventType;
    const tNow = tick + 1;
    setTick(tNow);

    if (opts?.badHmac) {
      setHmacRejected((n) => n + 1);
      setLastHmacPreview(`sha256=deadbeef... != computed(ts.${eid}) [401 rejected]`);
      log(`StripeStyleWebhookVerifier rejected ${eid}: HMAC-SHA256 mismatch on raw body. No DB write performed.`, "coral", true, tNow);
      return;
    }
    if (opts?.staleTs) {
      setHmacRejected((n) => n + 1);
      setLastHmacPreview(`timestamp delta > tolerance [401 replay rejected]`);
      log(`StripeStyleWebhookVerifier rejected ${eid}: stale timestamp outside tolerance window.`, "coral", true, tNow);
      return;
    }

    setLastHmacPreview(`HMAC-SHA256 verified over "${tNow}.${eid}" [OK]`);

    if (webhookEvents.includes(eid)) {
      setDupesBlocked((n) => n + 1);
      log(`External boundary blocked duplicate webhook ("stripe", "${eid}") via webhook_events UNIQUE constraint.`, "amber", true, tNow);
      return;
    }

    setWebhookEvents((prev) => [eid, ...prev]);
    const row: OutboxRow = {
      id: outbox.length + 1,
      eventId: eid,
      eventType: etype,
      publishedAt: null,
    };
    setOutbox((prev) => [row, ...prev]);
    log(`Atomic PG TX committed payment + webhook_events("${eid}") + outbox_events(published_at=NULL).`, "lime", true, tNow);
    if (!opts?.idOverride) setEventIdInput(nextEvtId(eid));
  }

  function pollOutbox() {
    const tNow = tick + 1;
    setTick(tNow);
    const pending = outbox.filter((r) => r.publishedAt === null);
    if (pending.length === 0) {
      log("outbox_worker polled: 0 unpublished rows.", "muted", false, tNow);
      return;
    }
    if (!brokerUp) {
      log(`RabbitMQ unavailable! ${pending.length} row(s) safely remain unpublished inside outbox_events.`, "coral", true, tNow);
      return;
    }
    setOutbox((prev) =>
      prev.map((r) => (r.publishedAt === null ? { ...r, publishedAt: tNow } : r))
    );
    setBrokerMsgs((prev) => [
      ...prev,
      ...pending.map((r) => ({
        eventId: r.eventId,
        eventType: r.eventType,
        attempts: 0,
        location: "main" as const,
        ttlRemaining: 0,
      })),
    ]);
    log(`outbox_worker published ${pending.length} event(s) to orderflow.events & set published_at=t${tNow}s.`, "blue", true, tNow);
  }

  function deliverNextMessage() {
    const tNow = tick + 1;
    setTick(tNow);
    const idx = brokerMsgs.findIndex((m) => m.location === "main");
    if (idx === -1) {
      log("No messages waiting on orderflow.payment.events.", "muted", false, tNow);
      return;
    }
    const msg = brokerMsgs[idx];
    setDeliveriesCount((n) => n + 1);
    const nextAttempt = msg.attempts + 1;

    // Duplicate delivery check at processed_events boundary
    if (processedEvents.includes(msg.eventId)) {
      setDupesBlocked((n) => n + 1);
      setBrokerMsgs((prev) => prev.filter((_, i) => i !== idx));
      log(`Internal boundary blocked duplicate delivery "${msg.eventId}" via processed_events UNIQUE(event_id, consumer_name). Side effect skipped.`, "amber", true, tNow);
      return;
    }

    const shouldFail = nextFailMode === "poison" || (nextFailMode === "transient" && nextAttempt === 1);
    if (shouldFail) {
      if (nextFailMode === "transient") setNextFailMode("none");
      if (nextAttempt >= maxAttempts) {
        setBrokerMsgs((prev) =>
          prev.map((m, i) => (i === idx ? { ...m, attempts: nextAttempt, location: "dlq", ttlRemaining: 0 } : m))
        );
        log(`Consumer failed ${msg.eventId} (attempt ${nextAttempt}/${maxAttempts}) -> routed to orderflow.payment.dlq.queue.`, "coral", true, tNow);
      } else {
        setBrokerMsgs((prev) =>
          prev.map((m, i) => (i === idx ? { ...m, attempts: nextAttempt, location: "retry", ttlRemaining: 5 } : m))
        );
        log(`Transient failure on ${msg.eventId} (attempt ${nextAttempt}/${maxAttempts}) -> orderflow.payment.retry (x-message-ttl: 5000ms).`, "amber", true, tNow);
      }
      return;
    }

    setProcessedEvents((prev) => [msg.eventId, ...prev]);
    setEffectsCount((n) => n + 1);
    setBrokerMsgs((prev) => prev.filter((_, i) => i !== idx));
    log(`payment_consumer committed effect + processed_events("${msg.eventId}", "payment_consumer") and ACKed.`, "lime", true, tNow);
  }

  function advanceRetryTtl() {
    const tNow = tick + 5;
    setTick(tNow);
    let requeued = 0;
    setBrokerMsgs((prev) =>
      prev.map((m) => {
        if (m.location === "retry") {
          requeued += 1;
          return { ...m, location: "main", ttlRemaining: 0 };
        }
        return m;
      })
    );
    log(
      requeued > 0
        ? `5s retry TTL expired: ${requeued} message(s) dead-lettered back to orderflow.events.`
        : "No messages currently waiting in retry queues.",
      requeued > 0 ? "blue" : "muted",
      requeued > 0,
      tNow
    );
  }

  function duplicateBrokerDelivery() {
    if (processedEvents.length === 0) {
      log("Process at least one event first before replaying a duplicate broker delivery.", "amber", true);
      return;
    }
    const target = processedEvents[0];
    setBrokerMsgs((prev) => [
      ...prev,
      { eventId: target, eventType: "PaymentSucceeded", attempts: 0, location: "main", ttlRemaining: 0 },
    ]);
    log(`Injected duplicate RabbitMQ delivery for "${target}" into orderflow.payment.events.`, "amber", true);
  }

  function redriveDlq() {
    let moved = 0;
    setBrokerMsgs((prev) =>
      prev.map((m) => {
        if (m.location === "dlq") {
          moved += 1;
          return { ...m, location: "main", attempts: 0, ttlRemaining: 0 };
        }
        return m;
      })
    );
    setNextFailMode("none");
    if (moved > 0) log(`Redrove ${moved} message(s) from DLQ back to orderflow.payment.events (poison mode cleared).`, "blue", true);
  }

  function resetAll() {
    setTick(0);
    setEventIdInput("evt_101");
    setBrokerUp(true);
    setNextFailMode("none");
    setWebhookEvents([]);
    setOutbox([]);
    setBrokerMsgs([]);
    setProcessedEvents([]);
    setEffectsCount(0);
    setDeliveriesCount(0);
    setDupesBlocked(0);
    setHmacRejected(0);
    setLastHmacPreview("Waiting for webhook...");
    setLogs([{ t: 0, text: "Reset complete. Ready for signed webhooks.", tone: "blue" }]);
    setAnnouncement("OrderFlow Outbox & DLQ simulator reset.");
  }

  function applyPreset(p: "clean" | "outage" | "dual-dedupe" | "dlq") {
    resetAll();
    if (p === "outage") {
      setBrokerUp(false);
      setWebhookEvents(["evt_201", "evt_202"]);
      setOutbox([
        { id: 2, eventId: "evt_202", eventType: "PaymentSucceeded", publishedAt: null },
        { id: 1, eventId: "evt_201", eventType: "PaymentSucceeded", publishedAt: null },
      ]);
      setLogs([{ t: 1, text: "Preset: RabbitMQ stopped. 2 events safely committed in outbox_events (published_at=NULL). Restart RabbitMQ & click Poll Outbox.", tone: "coral" }]);
      setAnnouncement("Preset loaded: RabbitMQ outage and drain.");
    } else if (p === "dual-dedupe") {
      setWebhookEvents(["evt_301"]);
      setProcessedEvents(["evt_301"]);
      setEffectsCount(1);
      setDeliveriesCount(1);
      setOutbox([{ id: 1, eventId: "evt_301", eventType: "PaymentSucceeded", publishedAt: 1 }]);
      setEventIdInput("evt_301");
      setLogs([{ t: 1, text: "Preset: evt_301 already committed & processed. Click Replay Same Webhook ID or Duplicate Broker Delivery to test both boundaries.", tone: "amber" }]);
      setAnnouncement("Preset loaded: Dual deduplication test.");
    } else if (p === "dlq") {
      setWebhookEvents(["evt_401"]);
      setOutbox([{ id: 1, eventId: "evt_401", eventType: "PaymentFailed", publishedAt: 1 }]);
      setBrokerMsgs([{ eventId: "evt_401", eventType: "PaymentFailed", attempts: 0, location: "main", ttlRemaining: 0 }]);
      setNextFailMode("poison");
      setLogs([{ t: 1, text: "Preset: Poison message armed in orderflow.payment.events. Click Deliver Next repeatedly to traverse retry (5s TTL) -> DLQ.", tone: "coral" }]);
      setAnnouncement("Preset loaded: Retry TTL and DLQ routing.");
    } else {
      setLogs([{ t: 0, text: "Preset: Clean PaymentSucceeded flow. Send Webhook -> Poll Outbox -> Deliver Next.", tone: "blue" }]);
      setAnnouncement("Preset loaded: Clean payment event flow.");
    }
  }

  const pendingOutbox = outbox.filter((r) => r.publishedAt === null).length;
  const retryCount = brokerMsgs.filter((m) => m.location === "retry").length;
  const dlqCount = brokerMsgs.filter((m) => m.location === "dlq").length;
  const mainCount = brokerMsgs.filter((m) => m.location === "main").length;

  return (
    <div className="plate-chamber rounded-none p-5 sm:p-7">
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      <div className="flex flex-col gap-4 border-b border-stage-line pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="font-mono text-[0.75rem] text-ok-bright">
            exp. 02 / orderflow — transactional outbox, webhook hmac &amp; retry/dlq
          </p>
          <p className="mt-1 text-[0.875rem] text-stage-muted">
            Exact topology: <code className="text-stage-ink">orderflow.events</code> · <code className="text-stage-ink">orderflow.payment.retry</code> (5s TTL) · <code className="text-stage-ink">orderflow.payment.dlq.queue</code>.
          </p>
        </div>
        <button type="button" onClick={resetAll} className="touch-target rounded-[2px] inline-flex h-9 self-start items-center gap-1.5 border border-stage-line-strong px-3 font-mono text-[0.75rem] text-stage-muted hover:text-stage-ink">
          <RotateCcw className="h-3.5 w-3.5" aria-hidden={true} />
          <span>Reset</span>
        </button>
      </div>

      {/* Presets */}
      <div className="mt-4 flex flex-wrap items-center gap-2 font-mono text-[0.72rem]">
        <span className="text-stage-muted">Presets:</span>
        <button type="button" onClick={() => applyPreset("clean")} className="touch-target rounded-none border border-stage-line rounded-[2px] bg-stage px-3 py-1 text-stage-ink hover:border-ok-bright">Clean flow</button>
        <button type="button" onClick={() => applyPreset("outage")} className="touch-target rounded-none border border-stage-line rounded-[2px] bg-stage px-3 py-1 text-signal-bright hover:border-signal-bright">Broker outage &amp; drain</button>
        <button type="button" onClick={() => applyPreset("dual-dedupe")} className="touch-target rounded-none border border-stage-line rounded-[2px] bg-stage px-3 py-1 text-warn-bright hover:border-signal-bright">Dual deduplication</button>
        <button type="button" onClick={() => applyPreset("dlq")} className="touch-target rounded-none border border-stage-line rounded-[2px] bg-stage px-3 py-1 text-signal-bright hover:border-signal-bright">Retry TTL -&gt; DLQ</button>
        <span className={cn("ml-auto rounded-[2px] border px-2.5 py-0.5", brokerUp ? "border-warn-bright/60 text-ok-bright" : "border-signal-bright text-signal-bright")}>
          RabbitMQ: {brokerUp ? "UP" : "STOPPED"}
        </span>
      </div>

      {/* Invariants */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        {[
          { k: "HMAC rejected", v: hmacRejected, c: hmacRejected > 0 ? "text-signal-bright" : "text-stage-muted" },
          { k: "Dupes blocked", v: dupesBlocked, c: dupesBlocked > 0 ? "text-warn-bright" : "text-stage-muted" },
          { k: "Unpublished outbox", v: pendingOutbox, c: pendingOutbox > 0 ? "text-warn-bright" : "text-ok-bright" },
          { k: "Retry (5s) / DLQ", v: `${retryCount} / ${dlqCount}`, c: dlqCount > 0 ? "text-signal-bright" : "text-stage-ink" },
          { k: "Effects / deliveries", v: `${effectsCount} / ${deliveriesCount}`, c: "text-ok-bright" },
        ].map((item) => (
          <div key={item.k} className="rounded-none border border-stage-line bg-stage px-3.5 py-3">
            <span className="block font-mono text-[0.68rem] text-stage-muted">{item.k}</span>
            <span className={cn("font-display text-[1.15rem] font-semibold tabular", item.c)}>{item.v}</span>
          </div>
        ))}
      </div>

      {/* 5-stage horizontal pipeline */}
      <div className="mt-5 overflow-x-auto pb-2" role="region" aria-label="Outbox and RabbitMQ pipeline stage" tabIndex={0}>
        <div className="grid min-w-[780px] grid-cols-5 gap-3 font-mono text-[0.72rem]">
          {/* Stage 1: Webhook */}
          <div className="rounded-none border border-ok-bright/60 bg-stage p-3.5">
            <p className="text-ok-bright font-medium">1. Webhook Gate</p>
            <p className="mt-1 text-[0.66rem] text-stage-muted">webhook_events ({webhookEvents.length})</p>
            <div className="mt-2 space-y-1 text-[0.68rem]">
              {webhookEvents.slice(0, 4).map((e) => (
                <div key={e} className="rounded-[2px] border border-stage-line px-2 py-0.5 text-stage-ink">{e}</div>
              ))}
            </div>
          </div>

          {/* Stage 2: Outbox TX */}
          <div className="rounded-none border border-dashed border-warn-bright/50 bg-stage p-3.5">
            <p className="text-ok-bright font-medium">2. PG outbox_events</p>
            <p className="mt-1 text-[0.66rem] text-stage-muted">atomic TX · pending: {pendingOutbox}</p>
            <div className="mt-2 space-y-1 text-[0.68rem]">
              {outbox.slice(0, 4).map((r) => (
                <div key={r.id} className={cn("rounded-[2px] border px-2 py-0.5", r.publishedAt === null ? "border-signal-bright text-warn-bright" : "border-stage-line text-stage-muted")}>
                  {r.eventId} · {r.publishedAt === null ? "NULL" : `pub@${r.publishedAt}s`}
                </div>
              ))}
            </div>
          </div>

          {/* Stage 3: Main Exchange/Queue */}
          <div className={cn("border p-3", brokerUp ? "border-ok-bright bg-stage" : "border-signal-bright bg-stage-elev")}>
            <p className="text-ok-bright font-medium">3. payment.events</p>
            <p className="mt-1 text-[0.66rem] text-stage-muted">main queue ({mainCount})</p>
            <div className="mt-2 space-y-1 text-[0.68rem]">
              {brokerMsgs.filter((m) => m.location === "main").slice(0, 4).map((m, i) => (
                <div key={`${m.eventId}-${i}`} className="rounded-[2px] border border-ok-bright/50 px-2 py-0.5 text-stage-ink">
                  {m.eventId} (try {m.attempts + 1})
                </div>
              ))}
            </div>
          </div>

          {/* Stage 4: Retry & DLQ */}
          <div className="space-y-2">
            <div className="rounded-none border border-warn-bright/50 bg-stage p-3">
              <p className="text-warn-bright font-medium">4a. Retry (5s TTL)</p>
              <div className="mt-1.5 space-y-1 text-[0.66rem]">
                {brokerMsgs.filter((m) => m.location === "retry").map((m, i) => (
                  <div key={`${m.eventId}-${i}`} className="rounded-[2px] border border-warn-bright/50 px-2 py-0.5 text-warn-bright">
                    {m.eventId} (try {m.attempts})
                  </div>
                ))}
                {retryCount === 0 ? <span className="text-stage-muted">[empty]</span> : null}
              </div>
            </div>
            <div className="rounded-none border border-signal-bright/50 bg-stage p-3">
              <p className="text-signal-bright font-medium">4b. payment.dlq.queue</p>
              <div className="mt-1.5 space-y-1 text-[0.66rem]">
                {brokerMsgs.filter((m) => m.location === "dlq").map((m, i) => (
                  <div key={`${m.eventId}-${i}`} className="rounded-[2px] border border-signal-bright px-2 py-0.5 text-signal-bright">
                    {m.eventId}
                  </div>
                ))}
                {dlqCount === 0 ? <span className="text-stage-muted">[empty]</span> : null}
              </div>
            </div>
          </div>

          {/* Stage 5: Consumer + processed_events */}
          <div className="border border-warn-bright/70 bg-stage p-3">
            <p className="text-ok-bright font-medium">5. processed_events</p>
            <p className="mt-1 text-[0.66rem] text-stage-muted">UNIQUE(event_id, consumer)</p>
            <div className="mt-2 space-y-1 text-[0.68rem]">
              {processedEvents.slice(0, 4).map((e) => (
                <div key={e} className="rounded-[2px] border border-ok-bright/40 px-2 py-0.5 text-ok-bright">{e}</div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Controls & Log */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          <div className="rounded-none border border-stage-line bg-stage p-4 space-y-3 font-mono text-[0.72rem]">
            <div className="grid grid-cols-2 gap-2">
              <label className="text-stage-muted">
                event_id
                <input
                  type="text"
                  value={eventIdInput}
                  onChange={(e) => setEventIdInput(e.target.value)}
                  className="mt-1 w-full rounded-[2px] border border-stage-line-strong bg-obsidian px-2.5 py-1.5 text-stage-ink"
                />
              </label>
              <label className="text-stage-muted">
                event_type
                <select
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value as "PaymentSucceeded" | "PaymentFailed")}
                  className="mt-1 w-full rounded-[2px] border border-stage-line-strong bg-obsidian px-2.5 py-1.5 text-stage-ink"
                >
                  <option value="PaymentSucceeded">PaymentSucceeded</option>
                  <option value="PaymentFailed">PaymentFailed</option>
                </select>
              </label>
            </div>
            <label className="block text-stage-muted">
              Max consumer attempts (sim cap)
              <select
                value={maxAttempts}
                onChange={(e) => setMaxAttempts(Number(e.target.value))}
                className="mt-1 w-full rounded-[2px] border border-stage-line-strong bg-obsidian px-2.5 py-1.5 text-stage-ink"
              >
                <option value={1}>1</option>
                <option value={2}>2</option>
                <option value={3}>3</option>
              </select>
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => sendWebhook()} className="touch-target border border-signal-bright bg-signal-bright py-2 font-medium text-obsidian hover:bg-stage-ink hover:border-stage-ink">
                1. Send Webhook
              </button>
              <button type="button" onClick={pollOutbox} className="touch-target rounded-none border border-ok-bright/70 bg-stage-elev py-2 text-ok-bright hover:bg-ok-bright hover:text-obsidian">
                2. Poll Outbox
              </button>
              <button type="button" onClick={deliverNextMessage} className="touch-target border border-warn-bright/70 bg-stage-elev py-2 text-ok-bright hover:bg-signal-bright hover:text-obsidian">
                3. Deliver Next
              </button>
              <button type="button" onClick={advanceRetryTtl} className="touch-target border border-warn-bright/60 bg-stage-elev py-2 text-warn-bright hover:border-warn-bright hover:bg-warn-bright hover:text-obsidian">
                Expire 5s TTL
              </button>
            </div>
            <p className="border-t border-stage-line pt-2 text-[0.68rem] text-stage-muted">
              HMAC check: <span className="text-stage-ink">{lastHmacPreview}</span>
            </p>
          </div>
        </div>

        <div className="space-y-3 lg:col-span-3">
          <div className="rounded-none border border-dashed border-signal-bright/50 bg-stage p-4 space-y-2 font-mono text-[0.7rem]">
            <p className="flex items-center gap-1.5 text-signal-bright">
              <Zap className="h-3.5 w-3.5" aria-hidden={true} />
              <span>Failure injection</span>
            </p>
            <button type="button" onClick={() => sendWebhook({ badHmac: true })} className="touch-target rounded-[2px] w-full border border-signal-bright/50 bg-stage-elev px-2.5 py-1.5 text-left text-signal-bright hover:bg-signal-bright hover:text-obsidian">Tamper payload (bad HMAC)</button>
            <button type="button" onClick={() => sendWebhook({ staleTs: true })} className="touch-target rounded-[2px] w-full border border-signal-bright/50 bg-stage-elev px-2.5 py-1.5 text-left text-signal-bright hover:bg-signal-bright hover:text-obsidian">Expire timestamp</button>
            <button type="button" onClick={() => sendWebhook({ idOverride: webhookEvents[0] ?? eventIdInput })} className="touch-target rounded-[2px] w-full border border-warn-bright/50 bg-stage-elev px-2.5 py-1.5 text-left text-warn-bright hover:border-warn-bright hover:bg-warn-bright hover:text-obsidian">Replay same webhook ID</button>
            <button type="button" onClick={() => { setBrokerUp((u) => !u); log(brokerUp ? "RabbitMQ stopped. Outbox keeps commits durable." : "RabbitMQ started. Click Poll Outbox to drain.", brokerUp ? "coral" : "lime", true); }} className="touch-target rounded-[2px] w-full border border-signal-bright/50 bg-stage-elev px-2.5 py-1.5 text-left text-signal-bright hover:bg-signal-bright hover:text-obsidian">
              {brokerUp ? "Stop RabbitMQ" : "Start RabbitMQ"}
            </button>
            <button type="button" onClick={duplicateBrokerDelivery} className="touch-target rounded-[2px] w-full border border-warn-bright/50 bg-stage-elev px-2.5 py-1.5 text-left text-warn-bright hover:border-warn-bright hover:bg-warn-bright hover:text-obsidian">Duplicate broker delivery</button>
            <button type="button" onClick={() => { setNextFailMode("transient"); log("Armed transient consumer failure (1x retry via 5s TTL).", "amber", true); }} className="touch-target rounded-[2px] w-full border border-warn-bright/50 bg-stage-elev px-2.5 py-1.5 text-left text-warn-bright hover:border-warn-bright hover:bg-warn-bright hover:text-obsidian">Inject transient fail</button>
            <button type="button" onClick={() => { setNextFailMode("poison"); log("Armed poison message (will hit DLQ after max attempts).", "coral", true); }} className="touch-target rounded-[2px] w-full border border-signal-bright/50 bg-stage-elev px-2.5 py-1.5 text-left text-signal-bright hover:bg-signal-bright hover:text-obsidian">Inject poison message</button>
            {dlqCount > 0 ? (
              <button type="button" onClick={redriveDlq} className="touch-target w-full rounded-none border border-ok-bright/70 bg-stage-elev px-2.5 py-1.5 text-left text-ok-bright hover:bg-ok-bright hover:text-obsidian">Redrive from DLQ</button>
            ) : null}
          </div>
        </div>

        <div className="lg:col-span-4">
          <div className="h-full rounded-none border border-stage-line bg-stage overflow-hidden">
            <div className="border-b border-stage-line px-3 py-2 font-mono text-[0.72rem] text-stage-muted">
              Event trace
            </div>
            <div role="log" aria-live="off" className="max-h-72 overflow-y-auto divide-y divide-stage-line px-3 py-2 font-mono text-[0.7rem]">
              {logs.map((l, i) => (
                <p
                  key={`${l.t}-${i}`}
                  className={cn(
                    "py-1.5 leading-snug",
                    l.tone === "lime" ? "text-ok-bright" : l.tone === "coral" ? "text-signal-bright" : l.tone === "amber" ? "text-warn-bright" : l.tone === "blue" ? "text-ok-bright" : "text-stage-muted"
                  )}
                >
                  <span className="mr-1.5 tabular opacity-70">[t={l.t}]</span>
                  {l.text}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-stage-line pt-4 font-mono text-[0.72rem] text-stage-muted">
        <span>Model caps retries for clarity; repo uses x-message-ttl: 5000ms DLX loop.</span>
        <div className="flex flex-wrap gap-4">
          <Link href="/work/orderflow#architecture" className="text-ok-bright underline underline-offset-3 hover:text-stage-ink">
            Read OrderFlow case study
          </Link>
          <a href="https://github.com/Manohar005-PY/OrderFlow/blob/main/app/messaging/topology.py" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-stage-ink underline underline-offset-3 hover:text-signal-bright">
            <span>topology.py</span>
            <ArrowUpRight className="h-3 w-3" aria-hidden={true} />
          </a>
        </div>
      </div>
    </div>
  );
}
