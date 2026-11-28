"use client";

import { AlertTriangle, Code2, Monitor, ShieldCheck, Smartphone } from "lucide-react";
import { Badge, EmptyState, ErrorState } from "@/components/ui";
import {
  MAX_PLAYGROUND_CODE_LENGTH,
  type SandboxAnalysisResult,
} from "@/lib/sandbox";
import { cn } from "@/lib/cn";

export type PreviewViewportMode = "desktop" | "mobile";

export interface LivePreviewFrameProps {
  questTitle: string;
  analysis: SandboxAnalysisResult;
  viewportMode: PreviewViewportMode;
  onViewportModeChange: (mode: PreviewViewportMode) => void;
  onResetRequest: () => void;
}

/**
 * Panel pratinjau langsung yang merender HTML+CSS ke iframe sandbox terisolasi
 * dengan pilihan lebar Desktop vs Mobile 375px serta penanganan empty dan error state.
 */
export function LivePreviewFrame({
  questTitle,
  analysis,
  viewportMode,
  onViewportModeChange,
  onResetRequest,
}: LivePreviewFrameProps) {
  return (
    <section
      aria-label="Panel Live Preview"
      className="flex min-w-0 flex-col rounded-[var(--radius-md)] border border-border bg-surface"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-elevated/80 px-3 py-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-text">
            Live Preview
          </span>
          <Badge variant="primary" icon={<ShieldCheck className="h-3 w-3" />}>
            Sandbox Terisolasi
          </Badge>
        </div>

        <div
          role="group"
          aria-label="Pilih ukuran layar pratinjau"
          className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-border bg-bg p-0.5"
        >
          <button
            type="button"
            onClick={() => onViewportModeChange("desktop")}
            aria-pressed={viewportMode === "desktop"}
            className={cn(
              "inline-flex min-h-8 items-center gap-1.5 rounded-[var(--radius-sm)] px-2.5 py-1 text-xs font-medium transition-colors",
              viewportMode === "desktop"
                ? "bg-primary text-primary-ink font-semibold"
                : "text-muted hover:text-text",
            )}
          >
            <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Desktop</span>
          </button>

          <button
            type="button"
            onClick={() => onViewportModeChange("mobile")}
            aria-pressed={viewportMode === "mobile"}
            className={cn(
              "inline-flex min-h-8 items-center gap-1.5 rounded-[var(--radius-sm)] px-2.5 py-1 text-xs font-medium transition-colors",
              viewportMode === "mobile"
                ? "bg-secondary text-primary-ink font-semibold"
                : "text-muted hover:text-text",
            )}
          >
            <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Mobile 375px</span>
          </button>
        </div>
      </div>

      {(analysis.hasBlockedScriptTag || analysis.hasBlockedUnsafeMarkup) && (
        <div
          role="alert"
          className="flex items-start gap-2 border-b border-gold/40 bg-gold/10 px-3 py-2 text-xs text-gold"
          data-testid="sandbox-script-warning"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0"
            aria-hidden="true"
          />
          <span>
            Markup atau skrip tidak aman (<code className="font-mono font-semibold">&lt;script&gt;</code>,{" "}
            <code className="font-mono font-semibold">on*=</code>, atau{" "}
            <code className="font-mono font-semibold">javascript:</code>) diblokir otomatis oleh sandbox.
          </span>
        </div>
      )}

      <div className="flex min-h-[380px] flex-1 flex-col items-center justify-start overflow-x-auto bg-[#0B1120] p-3 lg:min-h-[540px]">
        {analysis.exceedsLimit ? (
          <div className="my-auto w-full max-w-md">
            <ErrorState
              title="Panjang kode melebihi batas aman"
              message={`Batas maksimal tiap editor adalah ${MAX_PLAYGROUND_CODE_LENGTH.toLocaleString("id-ID")} karakter. Ringkas kode HTML/CSS atau reset ke kode awal.`}
              onRetry={onResetRequest}
              retryLabel="Reset Kode"
            />
          </div>
        ) : analysis.isEmptyHtml ? (
          <div className="my-auto w-full max-w-md">
            <EmptyState
              icon={<Code2 className="h-6 w-6" aria-hidden="true" />}
              title="Pratinjau HTML masih kosong"
              description="Tulis elemen HTML pada editor index.html atau klik tombol Reset Kode untuk mengembalikan starter code."
            />
          </div>
        ) : (
          <div
            className={cn(
              viewportMode === "mobile"
                ? "w-[375px] max-w-full rounded-[var(--radius-md)] border-2 border-secondary/70 bg-bg p-1 shadow-lg"
                : "w-full",
            )}
            data-testid="preview-viewport-frame"
            data-viewport-mode={viewportMode}
          >
            {viewportMode === "mobile" && (
              <div className="mb-1 flex items-center justify-between px-2 py-0.5 font-mono text-[10px] text-secondary">
                <span>Simulasi Ponsel</span>
                <span>375px</span>
              </div>
            )}
            <iframe
              title={`Pratinjau langsung: ${questTitle}`}
              sandbox=""
              srcDoc={analysis.srcDoc}
              className="min-h-[340px] w-full rounded-[var(--radius-sm)] border border-border bg-[#0F172A] lg:min-h-[500px]"
              data-testid="playground-preview-iframe"
            />
          </div>
        )}
      </div>
    </section>
  );
}
