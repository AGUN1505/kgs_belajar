"use client";

import Link from "next/link";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Code2,
  Info,
  Loader2,
  MonitorSmartphone,
  Paintbrush,
  RotateCw,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { usePlayerPreview } from "@/components/hud";
import { Badge, Button, Card, StatusBadge } from "@/components/ui";
import type {
  QuestEvaluationReport,
  QuestTestCategory,
} from "@/types/evaluator";

export interface FeedbackPanelProps {
  report: QuestEvaluationReport | null;
  isEvaluating: boolean;
  isStaleAfterEdit: boolean;
  submitError?: string | null;
  onRetrySubmit?: () => void;
  onRetryEvaluate: () => void;
  onOpenResultDialog: () => void;
}

function getCategoryLabel(category: QuestTestCategory, viewportWidth: number) {
  switch (category) {
    case "dom":
      return {
        label: "DOM",
        icon: <Code2 className="h-3 w-3" aria-hidden="true" />,
      };
    case "style":
      return {
        label: "Computed CSS",
        icon: <Paintbrush className="h-3 w-3" aria-hidden="true" />,
      };
    case "responsive":
      return {
        label: `Viewport ${viewportWidth}px`,
        icon: <MonitorSmartphone className="h-3 w-3" aria-hidden="true" />,
      };
  }
}

/**
 * Panel umpan balik hasil pemeriksaan test case per kriteria (DOM, Computed Style, & Viewport).
 */
export function FeedbackPanel({
  report,
  isEvaluating,
  isStaleAfterEdit,
  submitError,
  onRetrySubmit,
  onRetryEvaluate,
  onOpenResultDialog,
}: FeedbackPanelProps) {
  const { mode } = usePlayerPreview();

  if (isEvaluating) {
    return (
      <Card
        variant="default"
        padding="md"
        className="border-secondary/50 bg-secondary/10"
        data-testid="quest-feedback-panel"
      >
        <div className="flex items-start gap-2.5" role="status" aria-live="polite">
          <Loader2
            className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-secondary"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-text">
              Memeriksa &amp; Menyimpan Quest...
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Menjalankan inspeksi struktur DOM serta computed style di iframe
              terisolasi lalu memverifikasi penyimpanan hasil.
            </p>
          </div>
        </div>
      </Card>
    );
  }

  if (!report) {
    return (
      <Card
        variant="default"
        padding="md"
        data-testid="quest-feedback-panel"
      >
        <div className="flex items-start gap-2.5">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-secondary"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-text">
              Evaluasi &amp; Umpan Balik Quest
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Klik tombol <strong className="text-text">Periksa Quest</strong>{" "}
              untuk menilai hasil halamanmu secara otomatis berdasarkan DOM,
              atribut, computed style, dan responsivitas di dalam sandbox.
            </p>
          </div>
        </div>
      </Card>
    );
  }

  if (report.status === "error") {
    return (
      <Card
        variant="default"
        padding="md"
        className="border-danger/60 bg-danger/10"
        data-testid="quest-feedback-panel"
      >
        <div className="flex items-start gap-2.5" role="alert">
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-danger"
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-text">
                Test Tidak Dapat Dijalankan
              </h2>
              <Badge variant="danger">Error Evaluator</Badge>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-text">
              {report.errorMessage ||
                "Pemeriksaan gagal dijalankan pada dokumen HTML/CSS saat ini."}
            </p>
            <div className="mt-3">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                leftIcon={<RotateCw className="h-3.5 w-3.5" />}
                onClick={onRetryEvaluate}
              >
                Coba Periksa Lagi
              </Button>
            </div>
          </div>
        </div>
      </Card>
    );
  }

  const isPassed = report.status === "passed";

  return (
    <Card
      variant="default"
      padding="md"
      className={
        isPassed
          ? "border-primary/60 bg-primary/10"
          : "border-border-strong bg-surface"
      }
      data-testid="quest-feedback-panel"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={isPassed ? "passed" : "failed"} />
            <span className="font-mono text-xs font-semibold text-text">
              {report.passedCount}/{report.totalCount} Test Lolos
            </span>
          </div>
          <p className="mt-1 text-[11px] text-muted">
            Selesai dalam {report.durationMs} ms · Evaluasi DOM &amp; Computed
            Style
          </p>
        </div>

        {isPassed && !submitError && (
          <Button
            type="button"
            variant="primary"
            size="sm"
            leftIcon={<Award className="h-3.5 w-3.5" />}
            onClick={onOpenResultDialog}
          >
            Lihat Hasil Quest
          </Button>
        )}
      </div>

      {submitError && (
        <div
          role="alert"
          data-testid="quest-submit-error-alert"
          className="mt-3 space-y-2 rounded-[var(--radius-sm)] border border-danger/55 bg-danger-surface/75 p-3 text-xs text-text"
        >
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="font-bold">Gagal Menyimpan Hasil ke Server</p>
              <p className="mt-0.5 text-muted">{submitError}</p>
            </div>
          </div>
          {onRetrySubmit && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              leftIcon={<RotateCw className="h-3.5 w-3.5" />}
              onClick={onRetrySubmit}
            >
              Kirim Ulang Hasil Quest
            </Button>
          )}
        </div>
      )}

      {isStaleAfterEdit && (
        <div className="mt-2.5 flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-gold/40 bg-gold/10 px-2.5 py-1.5 text-[11px] text-gold">
          <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            Kode telah diubah sejak pemeriksaan terakhir. Klik{" "}
            <strong>Periksa Quest</strong> untuk memperbarui status.
          </span>
        </div>
      )}

      {report.blockedScriptDetected && (
        <div
          role="alert"
          className="mt-2.5 flex items-start gap-2 rounded-[var(--radius-sm)] border border-gold/50 bg-gold/10 px-2.5 py-2 text-xs text-gold"
          data-testid="evaluator-security-warning"
        >
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Markup atau skrip tidak aman (<code className="font-mono">&lt;script&gt;</code>,{" "}
            <code className="font-mono">on*=</code>, atau{" "}
            <code className="font-mono">javascript:</code>) otomatis disanitasi
            oleh evaluator sandbox.
          </span>
        </div>
      )}

      <ul className="mt-3 space-y-2">
        {report.results.map((item) => {
          const cat = getCategoryLabel(item.category, item.viewportWidth);
          const itemPassed = item.status === "passed";

          return (
            <li
              key={item.testCaseId}
              data-testid={`test-result-${item.testCaseId}`}
              data-status={item.status}
              className={
                itemPassed
                  ? "rounded-[var(--radius-sm)] border border-primary/35 bg-bg/55 p-2.5"
                  : "rounded-[var(--radius-sm)] border border-danger/45 bg-danger/5 p-2.5"
              }
            >
              <div className="flex items-start gap-2">
                {itemPassed ? (
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                ) : (
                  <XCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-danger"
                    aria-hidden="true"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <p className="text-xs font-semibold text-text">
                      {item.title}
                    </p>
                    <Badge variant="neutral" icon={cat.icon}>
                      {cat.label}
                    </Badge>
                  </div>

                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {item.reason}
                  </p>

                  {!itemPassed && item.hint && (
                    <p className="mt-1.5 rounded-[var(--radius-sm)] border border-gold/30 bg-gold/10 px-2 py-1 text-[11px] leading-relaxed text-gold">
                      <span className="font-semibold">Hint: </span>
                      {item.hint}
                    </p>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <p className="mt-3 rounded-[var(--radius-sm)] border border-border/70 bg-bg/60 px-2.5 py-2 text-[11px] leading-relaxed text-muted">
        {mode === "authenticated" ? (
          <>
            Penyelesaian quest, snapshot solusi, XP, dan lencana{" "}
            <strong className="text-text">tersimpan permanen di akunmu</strong>{" "}
            dengan validasi idempotent di server.
          </>
        ) : (
          <>
            Mode Tamu: Hasil &amp; draft kode tersimpan sementara di browser lokal.{" "}
            <Link href="/register" className="font-semibold text-secondary hover:underline">
              Daftar atau masuk akun
            </Link>{" "}
            untuk menyimpannya secara permanen.
          </>
        )}
      </p>
    </Card>
  );
}
