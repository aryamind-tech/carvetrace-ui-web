import { useQuery } from "@tanstack/react-query";
import { get } from "@/api/client";
import Card from "@/components/ui/Card";
import PageHeader from "@/components/ui/PageHeader";
import HashDisplay from "@/components/ui/HashDisplay";

export interface TsaProvider {
  name: string;
  url: string;
}

export interface IndexableField {
  name: string;
  choices: string[];
}

export interface IndexableSchema {
  hashHex: string;
  label: string;
  fields: IndexableField[];
}

export interface SettingsDto {
  dataPath: string;
  producerId: string;
  shardId: number;
  publicKeyPath?: string | null;
  publicKeyFingerprint?: string | null;
  serverBind: string;
  serverPort: number;
  version: string;
  buildTimestamp?: string | null;
  buildCommit?: string | null;
  cliReportTsaDefaults?: TsaProvider[];
  indexableSchemas?: IndexableSchema[];
}

export default function Settings() {
  const settings = useQuery({
    queryKey: ["settings"],
    queryFn: () => get<SettingsDto>("/settings"),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        subtitle="System configuration + operator identity. Read-only view ; mutations land via the CLI."
      />

      <Card title="Server configuration (read-only)">
        {settings.isLoading && <p className="text-sm text-slate-500">Loading…</p>}
        {settings.data && (
          <dl className="space-y-2 text-sm">
            <Row label="Bind address">
              <code className="font-mono">
                {settings.data.serverBind}:{settings.data.serverPort}
              </code>
            </Row>
            <Row label="Data path">
              <code className="font-mono">{settings.data.dataPath}</code>
            </Row>
            <Row label="Producer ID">{settings.data.producerId}</Row>
            <Row label="Shard ID">{settings.data.shardId}</Row>
          </dl>
        )}
      </Card>

      <Card title="Cryptographic configuration">
        {settings.data && (
          <dl className="space-y-2 text-sm">
            <Row label="Public key path">
              {settings.data.publicKeyPath ? (
                <code className="font-mono">{settings.data.publicKeyPath}</code>
              ) : (
                <span className="text-slate-400">not configured (pass --public-key)</span>
              )}
            </Row>
            <Row label="Public key fingerprint">
              {settings.data.publicKeyFingerprint ? (
                <HashDisplay value={settings.data.publicKeyFingerprint} />
              ) : (
                <span className="text-slate-400">unavailable</span>
              )}
            </Row>
          </dl>
        )}
      </Card>

      <Card title="Version">
        {settings.data && (
          <dl className="space-y-2 text-sm">
            <Row label="CarveTrace">{settings.data.version}</Row>
            <Row label="Build timestamp">
              {settings.data.buildTimestamp ? (
                <code className="font-mono">{settings.data.buildTimestamp}</code>
              ) : (
                <span className="text-slate-400">unknown</span>
              )}
            </Row>
            <Row label="Build commit">
              {settings.data.buildCommit ? (
                <code className="font-mono">{settings.data.buildCommit.slice(0, 12)}</code>
              ) : (
                <span className="text-slate-400">unknown</span>
              )}
            </Row>
          </dl>
        )}
        <p className="mt-4 rounded-md bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-400">
          To change settings, stop the server, re-run{" "}
          <code className="font-mono">carvetrace serve</code> with different flags, and refresh.
        </p>
      </Card>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-2">
      <dt className="text-slate-500 dark:text-slate-400">{label}</dt>
      <dd className="text-right">{children}</dd>
    </div>
  );
}
