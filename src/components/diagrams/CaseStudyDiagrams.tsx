"use client";

import * as React from "react";
import { AtlasPlate } from "@/components/ui/AtlasPlate";

export function OrderFlowDiagram() {
  return (
    <AtlasPlate
      fig="fig. 01"
      title="orderflow — transactional outbox, webhook & rabbitmq topology"
      meta="app/messaging/topology.py"
      bodyClassName="p-4 overflow-x-auto"
      footer="Dual deduplication: webhook_events guards external callbacks; processed_events guards internal RabbitMQ at-least-once consumer deliveries."
    >
      <svg
        viewBox="0 0 880 340"
        role="img"
        aria-label="OrderFlow architecture diagram showing HMAC webhook gate, PostgreSQL transaction wrapping payments and outbox_events, outbox worker, RabbitMQ orderflow.events exchange, retry queues with 5s TTL, DLQ queue, and payment consumer with processed_events table."
        className="h-auto w-full min-w-[680px]"
      >
        <defs>
          <marker id="of-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 1 L8 5 L0 9 Z" fill="var(--amber-bright)" />
          </marker>
          <marker id="of-lime" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 1 L8 5 L0 9 Z" fill="var(--emerald-bright)" />
          </marker>
          <marker id="of-coral" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 1 L8 5 L0 9 Z" fill="var(--vermilion-bright)" />
          </marker>
        </defs>

        {/* PostgreSQL ACID Box */}
        <rect
          x="198"
          y="24"
          width="212"
          height="220"
          fill="none"
          stroke="var(--emerald-bright)"
          strokeWidth="1"
          strokeDasharray="5 4"
        rx="2" />
        <text x="208" y="42" fill="var(--emerald-bright)" fontSize="9.5" fontFamily="var(--font-mono)">
          PostgreSQL atomic TX
        </text>

        {/* External Webhook / Client */}
        <rect x="20" y="64" width="140" height="62" fill="var(--obsidian-elev)" stroke="var(--amber-bright)" strokeWidth="1.2" rx="2" />
        <text x="32" y="86" fill="var(--obsidian-ink)" fontSize="10.5" fontFamily="var(--font-mono)" fontWeight="500">
          FastAPI Routes
        </text>
        <text x="32" y="102" fill="var(--obsidian-muted)" fontSize="8.8" fontFamily="var(--font-mono)">
          POST /payments
        </text>
        <text x="32" y="115" fill="var(--obsidian-muted)" fontSize="8.8" fontFamily="var(--font-mono)">
          HMAC raw body check
        </text>

        {/* Redis cache (non-authoritative) */}
        <rect x="20" y="168" width="140" height="54" fill="var(--obsidian-stage)" stroke="var(--obsidian-line-strong)" strokeWidth="1" strokeDasharray="3 3" rx="2" />
        <text x="32" y="191" fill="var(--obsidian-ink)" fontSize="10" fontFamily="var(--font-mono)">
          Redis Cache
        </text>
        <text x="32" y="207" fill="var(--obsidian-muted)" fontSize="8.5" fontFamily="var(--font-mono)">
          optional · readiness
        </text>

        {/* Tables inside TX */}
        <rect x="214" y="56" width="180" height="48" fill="var(--obsidian-elev)" stroke="var(--amber-bright)" strokeWidth="1" rx="2" />
        <text x="226" y="76" fill="var(--obsidian-ink)" fontSize="10" fontFamily="var(--font-mono)">
          orders &amp; payments
        </text>
        <text x="226" y="92" fill="var(--obsidian-muted)" fontSize="8.3" fontFamily="var(--font-mono)">
          UNIQUE(idempotency_key)
        </text>

        <rect x="214" y="118" width="180" height="48" fill="var(--obsidian-elev)" stroke="var(--emerald-bright)" strokeWidth="1" rx="2" />
        <text x="226" y="138" fill="var(--emerald-bright)" fontSize="10" fontFamily="var(--font-mono)">
          outbox_events
        </text>
        <text x="226" y="154" fill="var(--obsidian-muted)" fontSize="8.3" fontFamily="var(--font-mono)">
          published_at IS NULL
        </text>

        <rect x="214" y="180" width="180" height="48" fill="var(--obsidian-elev)" stroke="var(--vermilion-bright)" strokeWidth="1" rx="2" />
        <text x="226" y="200" fill="var(--vermilion-bright)" fontSize="10" fontFamily="var(--font-mono)">
          webhook_events
        </text>
        <text x="226" y="216" fill="var(--obsidian-muted)" fontSize="8.3" fontFamily="var(--font-mono)">
          UNIQUE(provider, event_id)
        </text>

        {/* Outbox Worker */}
        <rect x="448" y="110" width="118" height="64" fill="var(--obsidian-elev)" stroke="var(--emerald-bright)" strokeWidth="1.2" rx="2" />
        <text x="458" y="134" fill="var(--obsidian-ink)" fontSize="10" fontFamily="var(--font-mono)" fontWeight="500">
          outbox_worker
        </text>
        <text x="458" y="150" fill="var(--obsidian-muted)" fontSize="8.3" fontFamily="var(--font-mono)">
          polls pending rows
        </text>
        <text x="458" y="163" fill="var(--obsidian-muted)" fontSize="8.3" fontFamily="var(--font-mono)">
          marks published_at
        </text>

        {/* RabbitMQ Exchange */}
        <rect x="602" y="42" width="126" height="60" fill="var(--obsidian-elev)" stroke="var(--amber-bright)" strokeWidth="1.2" rx="2" />
        <text x="612" y="64" fill="var(--amber-bright)" fontSize="9.2" fontFamily="var(--font-mono)" fontWeight="500">
          orderflow.events
        </text>
        <text x="612" y="80" fill="var(--obsidian-muted)" fontSize="8.2" fontFamily="var(--font-mono)">
          durable direct exchange
        </text>
        <text x="612" y="92" fill="var(--obsidian-muted)" fontSize="8" fontFamily="var(--font-mono)">
          Succeeded | Failed
        </text>

        {/* Consumer + processed_events */}
        <rect x="752" y="42" width="112" height="60" fill="var(--obsidian-elev)" stroke="var(--emerald-bright)" strokeWidth="1.2" rx="2" />
        <text x="762" y="64" fill="var(--obsidian-ink)" fontSize="9.2" fontFamily="var(--font-mono)" fontWeight="500">
          payment_consumer
        </text>
        <text x="762" y="80" fill="var(--obsidian-muted)" fontSize="8" fontFamily="var(--font-mono)">
          ack after commit
        </text>
        <text x="762" y="92" fill="var(--emerald-bright)" fontSize="8" fontFamily="var(--font-mono)">
          processed_events
        </text>

        {/* Retry Queue */}
        <rect x="602" y="156" width="126" height="62" fill="var(--obsidian-elev)" stroke="var(--amber-bright)" strokeWidth="1.2" rx="2" />
        <text x="612" y="178" fill="var(--amber-bright)" fontSize="9" fontFamily="var(--font-mono)" fontWeight="500">
          orderflow.payment
        </text>
        <text x="612" y="191" fill="var(--amber-bright)" fontSize="9" fontFamily="var(--font-mono)">
          .retry
        </text>
        <text x="612" y="207" fill="var(--obsidian-muted)" fontSize="8.2" fontFamily="var(--font-mono)">
          x-message-ttl: 5000ms
        </text>

        {/* DLQ */}
        <rect x="752" y="156" width="112" height="62" fill="var(--obsidian-elev)" stroke="var(--vermilion-bright)" strokeWidth="1.2" rx="2" />
        <text x="762" y="178" fill="var(--vermilion-bright)" fontSize="9" fontFamily="var(--font-mono)" fontWeight="500">
          orderflow.payment
        </text>
        <text x="762" y="191" fill="var(--vermilion-bright)" fontSize="9" fontFamily="var(--font-mono)">
          .dlq.queue
        </text>
        <text x="762" y="207" fill="var(--obsidian-muted)" fontSize="8" fontFamily="var(--font-mono)">
          key: payment-event
        </text>

        {/* Edges */}
        <line x1="160" y1="84" x2="212" y2="84" stroke="var(--amber-bright)" strokeWidth="1.4" markerEnd="url(#of-blue)" />
        <line x1="160" y1="106" x2="184" y2="106" stroke="var(--vermilion-bright)" strokeWidth="1.2" />
        <line x1="184" y1="106" x2="184" y2="204" stroke="var(--vermilion-bright)" strokeWidth="1.2" />
        <line x1="184" y1="204" x2="212" y2="204" stroke="var(--vermilion-bright)" strokeWidth="1.2" markerEnd="url(#of-coral)" />
        <line x1="90" y1="126" x2="90" y2="166" stroke="var(--obsidian-line-strong)" strokeWidth="1.1" strokeDasharray="3 3" />

        <line x1="394" y1="142" x2="446" y2="142" stroke="var(--emerald-bright)" strokeWidth="1.4" className="atlas-dash-animated" markerEnd="url(#of-lime)" />

        <line x1="566" y1="126" x2="584" y2="126" stroke="var(--amber-bright)" strokeWidth="1.4" />
        <line x1="584" y1="126" x2="584" y2="72" stroke="var(--amber-bright)" strokeWidth="1.4" />
        <line x1="584" y1="72" x2="600" y2="72" stroke="var(--amber-bright)" strokeWidth="1.4" markerEnd="url(#of-blue)" />

        <line x1="728" y1="72" x2="750" y2="72" stroke="var(--emerald-bright)" strokeWidth="1.4" markerEnd="url(#of-lime)" />

        {/* Fail -> Retry */}
        <path d="M808 102 L808 134 L665 134 L665 154" fill="none" stroke="var(--vermilion-bright)" strokeWidth="1.2" strokeDasharray="4 3" markerEnd="url(#of-coral)" />
        <text x="735" y="129" textAnchor="middle" fill="var(--amber-bright)" fontSize="8" fontFamily="var(--font-mono)">
          transient fail
        </text>

        {/* Retry TTL dead-letter back to exchange */}
        <line x1="665" y1="156" x2="665" y2="104" stroke="var(--amber-bright)" strokeWidth="1.2" markerEnd="url(#of-blue)" />
        <text x="659" y="133" textAnchor="end" fill="var(--obsidian-muted)" fontSize="7.8" fontFamily="var(--font-mono)">
          TTL DLX
        </text>

        {/* Exhausted -> DLQ */}
        <line x1="728" y1="187" x2="750" y2="187" stroke="var(--vermilion-bright)" strokeWidth="1.3" markerEnd="url(#of-coral)" />
        <text x="739" y="232" textAnchor="middle" fill="var(--vermilion-bright)" fontSize="8.2" fontFamily="var(--font-mono)">
          retries exhausted
        </text>

        {/* Bottom bar note */}
        <rect x="20" y="268" width="844" height="52" fill="var(--obsidian-stage)" stroke="var(--obsidian-line)" strokeWidth="1" rx="2" />
        <text x="36" y="290" fill="var(--emerald-bright)" fontSize="9.2" fontFamily="var(--font-mono)">
          Local Locust &amp; messaging tests (4 API workers, mock_gateway.py):
        </text>
        <text x="36" y="308" fill="var(--obsidian-muted)" fontSize="9" fontFamily="var(--font-mono)">
          1,718 same-key reqs -&gt; 1 payment row   ·   1,000 outbox rows @ ~244.69/s   ·   2,000 deliveries -&gt; 1,000 effects   ·   broker drain remaining_unpublished=0
        </text>
      </svg>
    </AtlasPlate>
  );
}

export function FlowForgeDiagram() {
  const states = [
    { id: "PENDING", x: 34, tone: "var(--obsidian-muted)" },
    { id: "QUEUED", x: 170, tone: "var(--amber-bright)" },
    { id: "RUNNING", x: 306, tone: "var(--emerald-bright)" },
    { id: "SUCCESS", x: 462, tone: "var(--emerald-bright)" },
    { id: "FAILED", x: 604, tone: "var(--vermilion-bright)" },
    { id: "CANCELLED", x: 734, tone: "var(--obsidian-muted)" },
  ];

  return (
    <AtlasPlate
      fig="fig. 02"
      title="flowforge — dual-plane queue & JOB_STATUS lifecycle"
      meta="app/models/enum.py · recovery_service.py"
      bodyClassName="p-4 overflow-x-auto"
      footer="PostgreSQL owns durable job metadata, worker UUID foreign keys, and lease_expires_at; Redis handles transient queue dispatch."
    >
      <svg
        viewBox="0 0 880 300"
        role="img"
        aria-label="FlowForge architecture showing FastAPI endpoints writing to PostgreSQL jobs and workers tables, dispatching transient signals to Redis, workers heartbeating, RecoveryWorker sweeping expired 60s leases every 15s, and six JOB_STATUS states."
        className="h-auto w-full min-w-[680px]"
      >
        <defs>
          <marker id="ff-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 1 L8 5 L0 9 Z" fill="var(--amber-bright)" />
          </marker>
          <marker id="ff-lime" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 1 L8 5 L0 9 Z" fill="var(--emerald-bright)" />
          </marker>
          <marker id="ff-coral" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 1 L8 5 L0 9 Z" fill="var(--vermilion-bright)" />
          </marker>
        </defs>

        {/* Top architecture row */}
        <rect x="28" y="34" width="166" height="68" fill="var(--obsidian-elev)" stroke="var(--amber-bright)" strokeWidth="1.2" rx="2" />
        <text x="42" y="58" fill="var(--obsidian-ink)" fontSize="10.5" fontFamily="var(--font-mono)" fontWeight="500">
          FastAPI /jobs
        </text>
        <text x="42" y="75" fill="var(--obsidian-muted)" fontSize="8.5" fontFamily="var(--font-mono)">
          POST / · GET / · /cancel
        </text>
        <text x="42" y="89" fill="var(--obsidian-muted)" fontSize="8.5" fontFamily="var(--font-mono)">
          JobService + Scheduler
        </text>

        <rect x="242" y="24" width="212" height="88" fill="var(--obsidian-elev)" stroke="var(--emerald-bright)" strokeWidth="1.2" rx="2" />
        <text x="256" y="46" fill="var(--emerald-bright)" fontSize="10.5" fontFamily="var(--font-mono)" fontWeight="500">
          PostgreSQL (Source of Truth)
        </text>
        <text x="256" y="65" fill="var(--obsidian-ink)" fontSize="8.8" fontFamily="var(--font-mono)">
          jobs: status, priority, payload
        </text>
        <text x="256" y="80" fill="var(--obsidian-muted)" fontSize="8.4" fontFamily="var(--font-mono)">
          attempt_count / max_retries=5
        </text>
        <text x="256" y="95" fill="var(--obsidian-muted)" fontSize="8.4" fontFamily="var(--font-mono)">
          lease_expires_at · worker_id FK
        </text>

        <rect x="498" y="34" width="164" height="68" fill="var(--obsidian-stage)" stroke="var(--amber-bright)" strokeWidth="1" strokeDasharray="4 3" rx="2" />
        <text x="512" y="58" fill="var(--amber-bright)" fontSize="10.5" fontFamily="var(--font-mono)" fontWeight="500">
          Redis Dispatch Queue
        </text>
        <text x="512" y="75" fill="var(--obsidian-muted)" fontSize="8.4" fontFamily="var(--font-mono)">
          transient signal layer
        </text>
        <text x="512" y="89" fill="var(--obsidian-muted)" fontSize="8.4" fontFamily="var(--font-mono)">
          priority-aware pickup
        </text>

        <rect x="706" y="34" width="146" height="68" fill="var(--obsidian-elev)" stroke="var(--emerald-bright)" strokeWidth="1.2" rx="2" />
        <text x="720" y="58" fill="var(--obsidian-ink)" fontSize="10" fontFamily="var(--font-mono)" fontWeight="500">
          Worker Pool
        </text>
        <text x="720" y="75" fill="var(--obsidian-muted)" fontSize="8.4" fontFamily="var(--font-mono)">
          heartbeat -&gt; workers
        </text>
        <text x="720" y="89" fill="var(--obsidian-muted)" fontSize="8.4" fontFamily="var(--font-mono)">
          executor + handlers
        </text>

        <line x1="194" y1="68" x2="240" y2="68" stroke="var(--amber-bright)" strokeWidth="1.4" markerEnd="url(#ff-blue)" />
        <line x1="454" y1="68" x2="496" y2="68" stroke="var(--amber-bright)" strokeWidth="1.4" className="atlas-dash-animated" markerEnd="url(#ff-blue)" />
        <line x1="662" y1="68" x2="704" y2="68" stroke="var(--emerald-bright)" strokeWidth="1.4" markerEnd="url(#ff-lime)" />

        {/* RecoveryWorker bar */}
        <rect x="242" y="132" width="380" height="44" fill="var(--obsidian-stage)" stroke="var(--vermilion-bright)" strokeWidth="1.1" rx="2" />
        <text x="256" y="152" fill="var(--vermilion-bright)" fontSize="9.6" fontFamily="var(--font-mono)" fontWeight="500">
          flowforge-recovery daemon thread (RecoveryWorker)
        </text>
        <text x="256" y="167" fill="var(--obsidian-muted)" fontSize="8.4" fontFamily="var(--font-mono)">
          lease_seconds=60 · interval_seconds=15 · reclaims stale leases
        </text>
        <line x1="348" y1="132" x2="348" y2="114" stroke="var(--vermilion-bright)" strokeWidth="1.2" markerEnd="url(#ff-coral)" />
        <path d="M778 102 L778 154 L624 154" fill="none" stroke="var(--obsidian-line-strong)" strokeWidth="1" strokeDasharray="3 3" />
        <text x="706" y="148" textAnchor="middle" fill="var(--obsidian-muted)" fontSize="8" fontFamily="var(--font-mono)">
          crash / missed heartbeat
        </text>

        {/* Bottom JOB_STATUS strip */}
        <text x="34" y="208" fill="var(--obsidian-muted)" fontSize="9.2" fontFamily="var(--font-mono)">
          JOB_STATUS state machine (app/models/enum.py)
        </text>

        {states.map((st, idx) => (
          <g key={st.id}>
            <rect
              x={st.x}
              y="222"
              width={idx === 5 ? 116 : 112}
              height="40"
              fill="var(--obsidian-elev)"
              stroke={st.tone}
              strokeWidth="1.2"
            rx="2" />
            <text
              x={st.x + (idx === 5 ? 58 : 56)}
              y="246"
              textAnchor="middle"
              fill={st.tone}
              fontSize="9.8"
              fontFamily="var(--font-mono)"
              fontWeight="500"
            >
              {st.id}
            </text>
            {idx < 3 ? (
              <line
                x1={st.x + 112}
                y1="242"
                x2={states[idx + 1].x - 2}
                y2="242"
                stroke="var(--amber-bright)"
                strokeWidth="1.3"
                markerEnd="url(#ff-blue)"
              />
            ) : null}
          </g>
        ))}

        {/* Retry loop from RUNNING back to QUEUED */}
        <path
          d="M362 262 L362 282 L226 282 L226 264"
          fill="none"
          stroke="var(--vermilion-bright)"
          strokeWidth="1.2"
          strokeDasharray="4 3"
          markerEnd="url(#ff-coral)"
        />
        <text x="294" y="295" textAnchor="middle" fill="var(--vermilion-bright)" fontSize="8.2" fontFamily="var(--font-mono)">
          retry / expired lease (attempt &lt; max_retries)
        </text>
      </svg>
    </AtlasPlate>
  );
}

export function KageDiagram() {
  return (
    <AtlasPlate
      fig="fig. 03"
      title="kage — cloud run deployment & security boundary"
      meta="deploy/gcp/ · 30 pytest tests"
      bodyClassName="p-4 overflow-x-auto"
      footer="Identity comes solely from SHA-256 hashed HttpOnly session cookies; every query enforces WHERE user_id = :authenticated_user_id."
    >
      <svg
        viewBox="0 0 880 300"
        role="img"
        aria-label="KAGE Google Cloud Run architecture showing Browser over HTTPS, Next.js frontend kage-web, FastAPI backend kage-api with Argon2id, IDOR 404, and SSRF guard, Cloud SQL PostgreSQL 16, Secret Manager, Kitsu JSON:API, and Cloud Scheduler every 6 hours."
        className="h-auto w-full min-w-[680px]"
      >
        <defs>
          <marker id="kg-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 1 L8 5 L0 9 Z" fill="var(--amber-bright)" />
          </marker>
          <marker id="kg-lime" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 1 L8 5 L0 9 Z" fill="var(--emerald-bright)" />
          </marker>
          <marker id="kg-coral" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 1 L8 5 L0 9 Z" fill="var(--vermilion-bright)" />
          </marker>
        </defs>

        {/* Browser */}
        <rect x="24" y="64" width="128" height="72" fill="var(--obsidian-elev)" stroke="var(--amber-bright)" strokeWidth="1.2" rx="2" />
        <text x="36" y="88" fill="var(--obsidian-ink)" fontSize="10.2" fontFamily="var(--font-mono)" fontWeight="500">
          Browser
        </text>
        <text x="36" y="105" fill="var(--obsidian-muted)" fontSize="8.3" fontFamily="var(--font-mono)">
          HTTPS · HttpOnly
        </text>
        <text x="36" y="119" fill="var(--obsidian-muted)" fontSize="8.3" fontFamily="var(--font-mono)">
          SameSite=Lax · Secure
        </text>

        {/* Cloud Run boundary */}
        <rect x="190" y="24" width="430" height="176" fill="none" stroke="var(--obsidian-line-strong)" strokeWidth="1" strokeDasharray="5 4" rx="2" />
        <text x="204" y="42" fill="var(--obsidian-muted)" fontSize="9" fontFamily="var(--font-mono)">
          Google Cloud Run (scale to zero · Artifact Registry containers)
        </text>

        {/* Frontend */}
        <rect x="210" y="64" width="150" height="72" fill="var(--obsidian-elev)" stroke="var(--amber-bright)" strokeWidth="1.2" rx="2" />
        <text x="224" y="88" fill="var(--amber-bright)" fontSize="10" fontFamily="var(--font-mono)" fontWeight="500">
          kage-web (:3000)
        </text>
        <text x="224" y="105" fill="var(--obsidian-muted)" fontSize="8.4" fontFamily="var(--font-mono)">
          Next.js 15+ · React 19
        </text>
        <text x="224" y="119" fill="var(--obsidian-muted)" fontSize="8.4" fontFamily="var(--font-mono)">
          TypeScript · CSP headers
        </text>

        {/* Backend + Security wall */}
        <rect x="400" y="58" width="208" height="122" fill="var(--obsidian-elev)" stroke="var(--emerald-bright)" strokeWidth="1.3" rx="2" />
        <text x="414" y="80" fill="var(--emerald-bright)" fontSize="10" fontFamily="var(--font-mono)" fontWeight="500">
          kage-api (:8000)
        </text>
        <text x="414" y="98" fill="var(--obsidian-ink)" fontSize="8.4" fontFamily="var(--font-mono)">
          FastAPI · Pydantic V2
        </text>
        <line x1="414" y1="108" x2="594" y2="108" stroke="var(--obsidian-line)" strokeWidth="1" />
        <text x="414" y="124" fill="var(--vermilion-bright)" fontSize="8" fontFamily="var(--font-mono)">
          • Argon2id (m=65536, t=3, p=4)
        </text>
        <text x="414" y="139" fill="var(--vermilion-bright)" fontSize="8" fontFamily="var(--font-mono)">
          • IDOR scope -&gt; 404 Not Found
        </text>
        <text x="414" y="154" fill="var(--vermilion-bright)" fontSize="7.7" fontFamily="var(--font-mono)">
          • SSRF block (127./169.254./RFC1918)
        </text>
        <text x="414" y="169" fill="var(--obsidian-muted)" fontSize="7.9" fontFamily="var(--font-mono)">
          • CONFLICT_EPISODES guard
        </text>

        {/* Cloud SQL */}
        <rect x="668" y="42" width="184" height="84" fill="var(--obsidian-elev)" stroke="var(--emerald-bright)" strokeWidth="1.2" rx="2" />
        <text x="682" y="65" fill="var(--emerald-bright)" fontSize="10" fontFamily="var(--font-mono)" fontWeight="500">
          Cloud SQL (PG 16)
        </text>
        <text x="682" y="83" fill="var(--obsidian-muted)" fontSize="8.4" fontFamily="var(--font-mono)">
          users · sessions (SHA-256)
        </text>
        <text x="682" y="97" fill="var(--obsidian-muted)" fontSize="8.4" fontFamily="var(--font-mono)">
          password_resets
        </text>
        <text x="682" y="111" fill="var(--obsidian-muted)" fontSize="8.4" fontFamily="var(--font-mono)">
          anime_entries (CHECK bounds)
        </text>

        {/* Kitsu API */}
        <rect x="668" y="152" width="184" height="58" fill="var(--obsidian-stage)" stroke="var(--amber-bright)" strokeWidth="1" rx="2" />
        <text x="682" y="175" fill="var(--amber-bright)" fontSize="9.8" fontFamily="var(--font-mono)" fontWeight="500">
          Kitsu JSON:API
        </text>
        <text x="682" y="192" fill="var(--obsidian-muted)" fontSize="8.3" fontFamily="var(--font-mono)">
          NFKD season disambiguation
        </text>

        {/* Scheduler + Secrets + WIF */}
        <rect x="24" y="224" width="268" height="52" fill="var(--obsidian-stage)" stroke="var(--amber-bright)" strokeWidth="1" rx="2" />
        <text x="38" y="246" fill="var(--amber-bright)" fontSize="9.2" fontFamily="var(--font-mono)" fontWeight="500">
          Cloud Scheduler (0 */6 * * *)
        </text>
        <text x="38" y="262" fill="var(--obsidian-muted)" fontSize="8.2" fontFamily="var(--font-mono)">
          X-Scheduler-Token -&gt; batch refresh
        </text>

        <rect x="314" y="224" width="266" height="52" fill="var(--obsidian-stage)" stroke="var(--obsidian-line-strong)" strokeWidth="1" rx="2" />
        <text x="328" y="246" fill="var(--obsidian-ink)" fontSize="9.2" fontFamily="var(--font-mono)" fontWeight="500">
          Secret Manager &amp; kage-db-migrate
        </text>
        <text x="328" y="262" fill="var(--obsidian-muted)" fontSize="8.2" fontFamily="var(--font-mono)">
          Least-privilege SA · alembic upgrade head
        </text>

        <rect x="602" y="224" width="250" height="52" fill="var(--obsidian-stage)" stroke="var(--obsidian-line-strong)" strokeWidth="1" rx="2" />
        <text x="616" y="246" fill="var(--obsidian-ink)" fontSize="9.2" fontFamily="var(--font-mono)" fontWeight="500">
          GitHub Actions CI/CD
        </text>
        <text x="616" y="262" fill="var(--obsidian-muted)" fontSize="8.2" fontFamily="var(--font-mono)">
          Keyless Workload Identity Federation
        </text>

        {/* Connectors */}
        <line x1="152" y1="100" x2="208" y2="100" stroke="var(--amber-bright)" strokeWidth="1.4" markerEnd="url(#kg-blue)" />
        <line x1="360" y1="100" x2="402" y2="100" stroke="var(--amber-bright)" strokeWidth="1.4" markerEnd="url(#kg-blue)" />
        <line x1="600" y1="88" x2="666" y2="88" stroke="var(--emerald-bright)" strokeWidth="1.4" markerEnd="url(#kg-lime)" />
        <line x1="600" y1="168" x2="666" y2="168" stroke="var(--vermilion-bright)" strokeWidth="1.2" strokeDasharray="4 3" markerEnd="url(#kg-coral)" />
        <path d="M292 246 L300 246 L300 182 L450 182" fill="none" stroke="var(--amber-bright)" strokeWidth="1" strokeDasharray="3 3" />
      </svg>
    </AtlasPlate>
  );
}

export function IncidentHubDiagram() {
  const nodes = [
    { id: "OPEN", x: 38, y: 66 },
    { id: "ACKNOWLEDGED", x: 224, y: 66 },
    { id: "INVESTIGATING", x: 448, y: 66 },
    { id: "RESOLVED", x: 678, y: 66 },
  ];

  return (
    <AtlasPlate
      fig="fig. 04"
      title="incidenthub — explicit lifecycle & @Version optimistic lock"
      meta="Incident.java · Flyway V1–V5"
      bodyClassName="p-4 overflow-x-auto"
      footer="IncidentResponse omits the internal JPA version column; concurrent stale writes trigger 409 Conflict via GlobalExceptionHandler."
    >
      <svg
        viewBox="0 0 880 286"
        role="img"
        aria-label="IncidentHub explicit status cycle OPEN to ACKNOWLEDGED to INVESTIGATING to RESOLVED back to OPEN, illegal jump rejected with 400 Bad Request, and dual-operator @Version race producing 200 OK and 409 Conflict."
        className="h-auto w-full min-w-[680px]"
      >
        <defs>
          <marker id="ih-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 1 L8 5 L0 9 Z" fill="var(--amber-bright)" />
          </marker>
          <marker id="ih-lime" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 1 L8 5 L0 9 Z" fill="var(--emerald-bright)" />
          </marker>
          <marker id="ih-coral" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 1 L8 5 L0 9 Z" fill="var(--vermilion-bright)" />
          </marker>
        </defs>

        <text x="38" y="34" fill="var(--obsidian-muted)" fontSize="9.2" fontFamily="var(--font-mono)">
          Explicit PATCH /api/incidents/&#123;id&#125;/status cycle
        </text>

        {nodes.map((n, i) => {
          const w = i === 0 ? 126 : i === 3 ? 148 : 168;
          return (
            <g key={n.id}>
              <rect
                x={n.x}
                y={n.y - 20}
                width={w}
                height="44"
                fill="var(--obsidian-elev)"
                stroke={i === 0 ? "var(--emerald-bright)" : "var(--amber-bright)"}
                strokeWidth="1.2"
              rx="2" />
              <text
                x={n.x + w / 2}
                y={n.y + 6}
                textAnchor="middle"
                fill={i === 0 ? "var(--emerald-bright)" : "var(--obsidian-ink)"}
                fontSize="10"
                fontFamily="var(--font-mono)"
                fontWeight="500"
              >
                {n.id}
              </text>
              {i < nodes.length - 1 ? (
                <line
                  x1={n.x + w}
                  y1={n.y + 2}
                  x2={nodes[i + 1].x - 2}
                  y2={n.y + 2}
                  stroke="var(--amber-bright)"
                  strokeWidth="1.4"
                  markerEnd="url(#ih-blue)"
                />
              ) : null}
            </g>
          );
        })}

        {/* Valid reopen loop */}
        <path
          d="M752 90 L752 118 L101 118 L101 92"
          fill="none"
          stroke="var(--amber-bright)"
          strokeWidth="1.2"
          markerEnd="url(#ih-blue)"
        />
        <text x="428" y="113" textAnchor="middle" fill="var(--amber-bright)" fontSize="8.3" fontFamily="var(--font-mono)">
          allowed reopen transition (RESOLVED -&gt; OPEN)
        </text>

        {/* Disallowed jump */}
        <path
          d="M101 46 C 260 12, 580 12, 752 46"
          fill="none"
          stroke="var(--vermilion-bright)"
          strokeWidth="1.1"
          strokeDasharray="4 4"
        />
        <text x="428" y="25" textAnchor="middle" fill="var(--vermilion-bright)" fontSize="8.3" fontFamily="var(--font-mono)">
          OPEN -&gt; RESOLVED blocked -&gt; 400 Bad Request
        </text>

        {/* Lower Optimistic Locking Race */}
        <rect x="38" y="152" width="788" height="110" fill="var(--obsidian-stage)" stroke="var(--obsidian-line)" strokeWidth="1" rx="2" />
        <text x="54" y="175" fill="var(--obsidian-ink)" fontSize="9.8" fontFamily="var(--font-mono)" fontWeight="500">
          Optimistic locking race (@Version on Incident.java · Flyway V2)
        </text>

        <rect x="54" y="190" width="212" height="54" fill="var(--obsidian-elev)" stroke="var(--emerald-bright)" strokeWidth="1.1" rx="2" />
        <text x="66" y="210" fill="var(--emerald-bright)" fontSize="9" fontFamily="var(--font-mono)">
          Tx A (reads version=0)
        </text>
        <text x="66" y="226" fill="var(--obsidian-muted)" fontSize="8.2" fontFamily="var(--font-mono)">
          UPDATE ... WHERE version=0 -&gt; 200 OK
        </text>
        <text x="66" y="238" fill="var(--emerald-bright)" fontSize="8" fontFamily="var(--font-mono)">
          commits version=1
        </text>

        <rect x="316" y="190" width="222" height="54" fill="var(--obsidian-elev)" stroke="var(--amber-bright)" strokeWidth="1.1" rx="2" />
        <text x="328" y="210" fill="var(--obsidian-ink)" fontSize="9" fontFamily="var(--font-mono)">
          PostgreSQL incidents row
        </text>
        <text x="328" y="226" fill="var(--obsidian-muted)" fontSize="8.2" fontFamily="var(--font-mono)">
          status: ACKNOWLEDGED · version: 1
        </text>
        <text x="328" y="238" fill="var(--amber-bright)" fontSize="8" fontFamily="var(--font-mono)">
          public DTO omits version field
        </text>

        <rect x="588" y="190" width="220" height="54" fill="var(--obsidian-elev)" stroke="var(--vermilion-bright)" strokeWidth="1.1" rx="2" />
        <text x="600" y="210" fill="var(--vermilion-bright)" fontSize="9" fontFamily="var(--font-mono)">
          Tx B (stale version=0)
        </text>
        <text x="600" y="226" fill="var(--obsidian-muted)" fontSize="8.2" fontFamily="var(--font-mono)">
          UPDATE ... WHERE version=0 -&gt; 0 rows
        </text>
        <text x="600" y="238" fill="var(--vermilion-bright)" fontSize="8" fontFamily="var(--font-mono)">
          mapped to 409 Conflict
        </text>

        <line x1="266" y1="217" x2="314" y2="217" stroke="var(--emerald-bright)" strokeWidth="1.3" markerEnd="url(#ih-lime)" />
        <line x1="588" y1="217" x2="540" y2="217" stroke="var(--vermilion-bright)" strokeWidth="1.3" markerEnd="url(#ih-coral)" />
      </svg>
    </AtlasPlate>
  );
}

export function CaseStudyDiagram({ id }: { id: "flowforge" | "orderflow" | "kage" | "incidenthub" }) {
  switch (id) {
    case "orderflow":
      return <OrderFlowDiagram />;
    case "flowforge":
      return <FlowForgeDiagram />;
    case "kage":
      return <KageDiagram />;
    case "incidenthub":
      return <IncidentHubDiagram />;
  }
}
