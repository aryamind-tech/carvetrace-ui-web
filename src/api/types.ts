// Backend DTO contracts. Keep these in sync with the Java DTOs in
// io.carvetrace.cli.server.dto.*.

export interface ChainStatusDto {
  producerId: string;
  shardId: number;
  currentHead: string; // hex
  currentSeq: number; // -1 = genesis
  lastEventHlc: number; // epoch millis
  keyFingerprint: string;
  chainSizeBytes: number;
}

export interface ChainStatsDto {
  totalEvents: number;
  eventsByType: Record<string, number>;
  oldestEventHlc?: number;
  newestEventHlc?: number;
}

export interface EventSummaryDto {
  hash: string; // hex
  parentHash: string;
  seq: number;
  hlc: number;
  eventType?: string;
  schemaHash: string;
  payloadPreview?: string; // first ~80 chars
}

export interface EventDetailDto extends EventSummaryDto {
  producerKeyFingerprint: string;
  signature: string; // hex
  payloadBytes?: string; // base64 or hex
  payloadHex?: string;
  intendedAfter: string[]; // hashes
  // CARVETRACE.UI.PROD_GRADE_ESSENTIAL F1 — crypto-visible fields
  nextHash?: string;
  preAnchorHlc?: number;
  preAnchorUtc?: string;
  postAnchorHlc?: number;
  postAnchorUtc?: string;
  signatureValid?: boolean | null;
  chainPositionValid?: boolean | null;
}

// F2 + F3 types
export interface ArticleVerdictDto {
  articleReference: string;
  verdict: "COVERED" | "PARTIAL" | "GAP" | "NOT_APPLICABLE";
  mechanism: string;
  eventsCount: number;
  recommendation: string;
  evidenceEventHashes: string[];
}

export interface Article12AuditResultDto {
  canonicalHash: string;
  reportType: string;
  overallStatus: "COVERED" | "PARTIAL" | "GAP";
  articlesCovered: number;
  articlesTotal: number;
  articleVerdicts: ArticleVerdictDto[];
  downloadUrl: string;
}

export interface Article12AuditRequestDto {
  fromHlc: number;
  toHlc: number;
  articles: string[]; // ["all"] or specific
  format: "pdf" | "html" | "md" | "json" | "xml";
  tsaAnchorNow: boolean;
}

export interface ReportJobDto {
  jobId: string;
  status: "QUEUED" | "RUNNING" | "COMPLETED" | "FAILED";
  format: string;
  sizeBytes?: number;
  downloadUrl: string;
  submittedAtEpochMs: number;
  completedAtEpochMs?: number;
  message?: string;
}

export interface PageResultDto<T> {
  items: T[];
  nextCursor?: string;
  hasMore: boolean;
}

export interface VerifyResultDto {
  filename: string;
  fileSha256: string;
  format: string;
  result: "VERIFIED" | "VERIFIED_WITH_WARNINGS" | "FAILED" | "ERROR";
  checks: Record<string, "PASS" | "FAIL" | "SKIP">;
  failure?: { check: string; reason: string; attribution: string };
  subject?: Record<string, string | number>;
  warnings?: string[];
}

export interface AnchorDto {
  anchorTimeHlc: number;
  chainHeadAtAnchor: string;
  tsaProvider: string;
  ageSeconds: number;
  status: "VALID" | "EXPIRED" | "UNVERIFIED" | "JUST_ANCHORED";
  // v0.3 CARVETRACE.OTS.COMPLETE_ROUNDTRIP — populated only for OpenTimestamps anchors
  // whose partial proof has been upgraded into a Bitcoin block. 0 / "" for RFC 3161
  // anchors and for OTS anchors still PENDING. See docs/opentimestamps-guide.md.
  btcBlockHeight: number;
  btcBlockHash: string;
  btcBlockTimeUnix: number;
  otsUpgradeStatus: string;
}

export interface IntegrityResultDto {
  status: "PASS" | "FAIL" | "ERROR" | "PENDING";
  lastCheckedAt: string | null;
  eventsChecked: number;
  durationMillis: number;
  firstDivergenceSeq: number;
  divergenceReason: string | null;
}

export type OutboxStatus =
  | "PENDING"
  | "PUBLISHING"
  | "PUBLISHED"
  | "FAILED"
  | "TAMPERED";

export interface OutboxIntegrityStatsDto {
  countsByStatus: Record<OutboxStatus, number>;
  total: number;
  tamperedLast24h: number;
  lastTamperedAt: string | null;
}

export interface PublisherStatusDto {
  publisherId: string;
  successTotal: number;
  failureTotal: number;
  timeoutTotal: number;
  lastSuccessAt: string | null;
  lastFailureAt: string | null;
}

// CARVETRACE.V04.BUSINESS_DASHBOARD Phase 3b — dashboard DTO contracts. Keep in sync
// with the Java DTOs in com.carvetrace.cli.server.dto.Dashboard*.

export interface DashboardEventsOverTimeDto {
  bucketSpec: "hour" | "day";
  fromHlc: number;
  toHlc: number;
  buckets: Array<{
    bucketStartHlc: number;
    totalCount: number;
    countsByEventType: Record<string, number>;
  }>;
}

export interface DashboardTypeDistributionDto {
  fromHlc: number;
  toHlc: number;
  eventTypes: Array<{ eventType: string; count: number }>;
  outcomes: Array<{ outcome: string; count: number }>;
}

export interface DashboardModelDistributionDto {
  fromHlc: number;
  toHlc: number;
  sampleSize: number;
  models: Array<{ modelId: string; modelVersion: string; count: number }>;
}

export interface DashboardOversightStatsDto {
  fromHlc: number;
  toHlc: number;
  coverageRate: number; // 0.0 - 1.0
  inferenceCount: number;
  oversightCount: number;
  decisionsWithoutOversight: number;
}

export interface DashboardRiskIndicatorsDto {
  fromHlc: number;
  toHlc: number;
  indicators: Array<{
    type: string;
    count: number;
    sampleEventHashes: string[];
  }>;
}

export interface DashboardRecentActivityDto {
  events: Array<{ hash: string; seq: number; hlc: number; eventType: string }>;
}

// CARVETRACE.LAW_INDEPENDENCE Phase A2 (UI) — bound inference↔oversight pair feed.
// One row pairs an AI inference event with the human-oversight event cryptographically
// bound to it (oversight is null when no oversight event references this inference).
export interface RecentDecisionsDto {
  decisions: Array<{
    inferenceEventHash: string;
    inferenceChainSeq: number;
    inferenceTimestampUtc: string;
    modelId: string;
    modelVersion: string | null;
    modelArtifactHash: string | null;
    inputBlobHash: string | null;
    governingPolicyHash: string | null;
    decisionOption: string | null;
    confidence: number | null;
    subjectPseudonym: string | null;
    oversight: {
      oversightEventHash: string;
      oversightTimestampUtc: string;
      reviewerId: string;
      action: string;
      rationale: string;
    } | null;
  }>;
  totalInferences: number;
}

export interface DashboardCryptoStateDto {
  chainHead: {
    eventCount: number;
    lastHlc: number;
    lastHash: string;
  } | null;
  latestAnchor: {
    anchorTimeHlc: number;
    btcBlockHeight: number;
    tsaProvider: string;
    ageSeconds: number;
  } | null;
  integrity: {
    status: string;
    eventsChecked: number;
    lastCheckEpochMillis: number;
  } | null;
}
