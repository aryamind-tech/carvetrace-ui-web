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
  status: "VALID" | "EXPIRED" | "UNVERIFIED";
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

export interface TsaSchedulerStatusDto {
  consecutiveFailures: number;
  lastSuccessfulAnchorAt: string | null;
  gapSeconds: number;
  maxConsecutiveFailures: number;
  gapAlertThresholdSeconds: number;
  onEscalation: "WARN" | "HALT" | "PUBLISH";
}

export interface ReconcileResultDto {
  verdict: string;
  exitCode: number;
  ctpRecordsCount: number;
  sourceRecordsCount: number;
  matchedCount: number;
  anomaliesCount: number;
  anomalies: Array<{
    type: string;
    description: string;
    eventHash?: string;
    txId?: string;
    details: Record<string, string>;
  }>;
  article12Coverage: Record<string, string>;
}

export interface ReconcileJobDto {
  jobId: string;
  status: "QUEUED" | "RUNNING" | "COMPLETED" | "FAILED";
  message?: string;
  submittedAtEpochMs: number;
  startedAtEpochMs?: number;
  completedAtEpochMs?: number;
  progressPercent?: number;
  result?: ReconcileResultDto;
}
