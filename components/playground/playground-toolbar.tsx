"use client";

import { CheckCircle2, Cloud, Loader2, Play, RotateCcw } from "lucide-react";
import { Badge, Button, Dialog } from "@/components/ui";

export type DraftSyncStatus = "idle" | "pending" | "saving" | "saved" | "error";

export interface PlaygroundToolbarProps {
  questTitle: string;
  isDirty: boolean;
  exceedsLimit: boolean;
  isEvaluating: boolean;
  mode: "authenticated" | "guest";
  draftSyncStatus: DraftSyncStatus;
  draftSyncError?: string | null;
  onRetrySaveDraft?: () => void;
  statusAnnouncement: string;
  resetDialogOpen: boolean;
  onRun: () => void;
  onCheckQuest: () => void;
  onOpenResetConfirm: () => void;
  onCloseResetConfirm: () => void;
  onConfirmReset: () => void;
}

/**
 * Toolbar aksi utama Coding Playground (Jalankan, Reset Kode + konfirmasi, Periksa Quest, & status sinkronisasi draft).
 */
export function PlaygroundToolbar({
  questTitle,
  isDirty,
  exceedsLimit,
  isEvaluating,
  mode,
  draftSyncStatus,
  draftSyncError,
  onRetrySaveDraft,
  statusAnnouncement,
  resetDialogOpen,
  onRun,
  onCheckQuest,
  onOpenResetConfirm,
  onCloseResetConfirm,
  onConfirmReset,
}: PlaygroundToolbarProps) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-border bg-surface px-4 py-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-semibold uppercase tracking-wide text-secondary">
            Coding Playground
          </span>
          <span aria-hidden="true" className="text-border-strong">
            ·
          </span>
          <span className="truncate text-sm font-semibold text-text">
            {questTitle}
          </span>
          <Badge variant={isDirty ? "gold" : "neutral"}>
            {isDirty ? "Kode diubah" : "Starter awal"}
          </Badge>

          {draftSyncStatus === "pending" && (
            <Badge variant="neutral" data-testid="draft-sync-badge">
              Menunggu simpan...
            </Badge>
          )}
          {draftSyncStatus === "saving" && (
            <Badge
              variant="secondary"
              data-testid="draft-sync-badge"
              icon={<Loader2 className="h-3 w-3 animate-spin" />}
            >
              Menyimpan draft...
            </Badge>
          )}
          {draftSyncStatus === "saved" && (
            <Badge
              variant={mode === "authenticated" ? "primary" : "neutral"}
              data-testid="draft-sync-badge"
              icon={<Cloud className="h-3 w-3" />}
            >
              {mode === "authenticated" ? "Draft tersimpan" : "Draft lokal (Tamu)"}
            </Badge>
          )}
          {draftSyncStatus === "error" && (
            <div
              className="flex items-center gap-1.5"
              data-testid="draft-sync-badge"
              title={draftSyncError ?? undefined}
            >
              <Badge variant="danger">
                Gagal simpan draft
              </Badge>
              {onRetrySaveDraft && (
                <button
                  type="button"
                  onClick={onRetrySaveDraft}
                  className="cursor-pointer text-xs font-semibold text-secondary hover:underline"
                >
                  Simpan Ulang
                </button>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            leftIcon={<Play className="h-4 w-4" />}
            onClick={onRun}
            disabled={exceedsLimit || isEvaluating}
          >
            Jalankan
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            leftIcon={<RotateCcw className="h-4 w-4" />}
            onClick={onOpenResetConfirm}
            disabled={isEvaluating}
          >
            Reset Kode
          </Button>

          <Button
            type="button"
            variant="primary"
            size="sm"
            leftIcon={<CheckCircle2 className="h-4 w-4" />}
            onClick={onCheckQuest}
            isLoading={isEvaluating}
            loadingText="Memeriksa..."
          >
            Periksa Quest
          </Button>
        </div>
      </div>

      <p
        role="status"
        aria-live="polite"
        className="px-1 text-xs text-muted"
        data-testid="playground-status-live"
      >
        {statusAnnouncement}
      </p>

      <Dialog
        open={resetDialogOpen}
        onClose={onCloseResetConfirm}
        title="Kembalikan kode ke starter awal?"
        description="Perubahan pada editor index.html dan style.css akan diganti ulang ke template awal quest ini."
        size="sm"
        footer={
          <>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onCloseResetConfirm}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={onConfirmReset}
            >
              Ya, Reset Kode
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-muted">
          Tindakan ini mengganti isi editor ke template awal quest ini agar kamu
          bisa mengulang latihan dengan bersih.
        </p>
      </Dialog>
    </>
  );
}
