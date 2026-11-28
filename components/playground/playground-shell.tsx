"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Code2, Eye, Lock, RotateCcw } from "lucide-react";
import { usePlayerPreview } from "@/components/hud";
import {
  Button,
  ButtonLink,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  Tabs,
  type TabItem,
} from "@/components/ui";
import {
  getQuestDetailApi,
  isApiClientError,
  saveQuestDraftApi,
} from "@/lib/api-client";
import { evaluateQuestInSandbox } from "@/lib/evaluator";
import {
  getGuestQuestDraft,
  saveGuestQuestDraft,
} from "@/lib/progress-store";
import { preparePlaygroundPreview } from "@/lib/sandbox";
import type { QuestDefinition, WorldSlug } from "@/types/curriculum";
import type { QuestEvaluationReport } from "@/types/evaluator";
import type { ProgressMutationResult } from "@/types/gamification";
import { CodeEditorPanel } from "./code-editor-panel";
import {
  LivePreviewFrame,
  type PreviewViewportMode,
} from "./live-preview-frame";
import { PlaygroundToolbar, type DraftSyncStatus } from "./playground-toolbar";
import { QuestInstructionPanel } from "./quest-instruction-panel";
import { QuestResultDialog } from "./quest-result-dialog";

type PlaygroundMobileTab = "instructions" | "editors" | "preview";

export interface PlaygroundShellProps {
  questSlug: string;
  initialQuest?: QuestDefinition | null;
  prevQuest: QuestDefinition | null;
  nextQuest: QuestDefinition | null;
}

const PREVIEW_DEBOUNCE_MS = 260;
const DRAFT_AUTOSAVE_DEBOUNCE_MS = 1000;

function hydrateQuestFromServer(
  raw: Record<string, unknown>,
  fallback: QuestDefinition | null,
): QuestDefinition {
  return {
    slug: typeof raw.slug === "string" ? raw.slug : (fallback?.slug ?? ""),
    lessonSlug:
      typeof raw.lessonSlug === "string"
        ? raw.lessonSlug
        : (fallback?.lessonSlug ?? ""),
    worldSlug:
      (typeof raw.worldSlug === "string"
        ? raw.worldSlug
        : fallback?.worldSlug ?? "html-village") as WorldSlug,
    worldName:
      typeof raw.worldName === "string"
        ? raw.worldName
        : (fallback?.worldName ?? "HTML Village"),
    chapterOrder:
      typeof raw.chapterOrder === "number"
        ? raw.chapterOrder
        : (fallback?.chapterOrder ?? 1),
    title: typeof raw.title === "string" ? raw.title : (fallback?.title ?? ""),
    summary:
      typeof raw.summary === "string" ? raw.summary : (fallback?.summary ?? ""),
    xpReward:
      typeof raw.xpReward === "number"
        ? raw.xpReward
        : (fallback?.xpReward ?? 50),
    estimatedMinutes:
      typeof raw.estimatedMinutes === "number"
        ? raw.estimatedMinutes
        : (fallback?.estimatedMinutes ?? 8),
    previewTheme:
      raw.previewTheme === "light" ? "light" : (fallback?.previewTheme ?? "dark"),
    scenarioTag:
      typeof raw.scenarioTag === "string"
        ? raw.scenarioTag
        : (fallback?.scenarioTag ?? "Coding Quest"),
    brief: typeof raw.brief === "string" ? raw.brief : (fallback?.brief ?? ""),
    starterHtml:
      typeof raw.starterHtml === "string"
        ? raw.starterHtml
        : (fallback?.starterHtml ?? ""),
    starterCss:
      typeof raw.starterCss === "string"
        ? raw.starterCss
        : (fallback?.starterCss ?? ""),
    criteria:
      (raw.criteria as QuestDefinition["criteria"] | undefined) ??
      fallback?.criteria ??
      [],
    hints:
      (raw.hints as QuestDefinition["hints"] | undefined) ??
      fallback?.hints ??
      [],
    testCases:
      (raw.testCases as QuestDefinition["testCases"] | undefined) ??
      fallback?.testCases ??
      [],
  };
}

/**
 * Menjaga agar hanya satu pasangan editor CodeMirror yang ter-mount pada satu waktu
 * sesuai breakpoint lg (1024px): 3-kolom Split View vs Tabs Mobile/Tablet.
 */
function useIsDesktopSplit(): boolean {
  const [isDesktopSplit, setIsDesktopSplit] = useState(true);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1024px)");
    const syncBreakpoint = () => setIsDesktopSplit(mediaQuery.matches);
    syncBreakpoint();
    mediaQuery.addEventListener("change", syncBreakpoint);
    return () => mediaQuery.removeEventListener("change", syncBreakpoint);
  }, []);

  return isDesktopSplit;
}

/**
 * Orkestrator penuh workspace Coding Playground HTML & CSS dengan data quest live dari server.
 */
export function PlaygroundShell({
  questSlug,
  initialQuest = null,
  prevQuest,
  nextQuest,
}: PlaygroundShellProps) {
  const {
    authStatus,
    mode,
    user,
    submitQuestProgress,
    markQuestStarted,
    triggerSessionExpired,
  } = usePlayerPreview();

  const isDesktopSplit = useIsDesktopSplit();
  const previewTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const evalSeqRef = useRef(0);
  const hasHydratedDraftRef = useRef(false);
  const lastSavedDraftRef = useRef<{ html: string; css: string }>({
    html: initialQuest?.starterHtml ?? "",
    css: initialQuest?.starterCss ?? "",
  });

  const [activeQuest, setActiveQuest] = useState<QuestDefinition | null>(
    initialQuest,
  );
  const [loadState, setLoadState] = useState<
    "loading" | "ready" | "locked" | "not_found" | "error"
  >("loading");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const [draftHtml, setDraftHtml] = useState(initialQuest?.starterHtml ?? "");
  const [draftCss, setDraftCss] = useState(initialQuest?.starterCss ?? "");
  const [appliedHtml, setAppliedHtml] = useState(initialQuest?.starterHtml ?? "");
  const [appliedCss, setAppliedCss] = useState(initialQuest?.starterCss ?? "");
  const [passingSnapshot, setPassingSnapshot] = useState<{
    htmlCode: string;
    cssCode: string;
    submittedAt: string;
  } | null>(null);

  const [draftSyncStatus, setDraftSyncStatus] =
    useState<DraftSyncStatus>("idle");
  const [draftSyncError, setDraftSyncError] = useState<string | null>(null);

  const [previewViewport, setPreviewViewport] =
    useState<PreviewViewportMode>("desktop");
  const [mobileTab, setMobileTab] = useState<PlaygroundMobileTab>("editors");
  const [resetDialogOpen, setResetDialogOpen] = useState(false);

  const [report, setReport] = useState<QuestEvaluationReport | null>(null);
  const [rewardOutcome, setRewardOutcome] =
    useState<ProgressMutationResult | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [isSubmittingResult, setIsSubmittingResult] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [resultDialogOpen, setResultDialogOpen] = useState(false);
  const [lastEvaluatedSnapshot, setLastEvaluatedSnapshot] = useState<{
    html: string;
    css: string;
  } | null>(null);
  const [pendingSubmitContext, setPendingSubmitContext] = useState<{
    htmlCode: string;
    cssCode: string;
    report: QuestEvaluationReport;
  } | null>(null);

  const [statusAnnouncement, setStatusAnnouncement] = useState(
    "Editor siap digunakan. Ubah HTML atau CSS lalu klik Periksa Quest.",
  );

  // 1. Muat definisi quest terbaru + latestDraft / passingSnapshot dari server
  useEffect(() => {
    if (authStatus === "loading") {
      return;
    }

    let cancelled = false;
    hasHydratedDraftRef.current = false;

    async function hydrateQuestState() {
      setLoadState("loading");
      setLoadError(null);
      setReport(null);
      setRewardOutcome(null);
      setSubmitError(null);
      setPendingSubmitContext(null);

      try {
        const res = await getQuestDetailApi(questSlug);
        if (cancelled) return;

        const hydratedQuest = hydrateQuestFromServer(res.quest, initialQuest);
        setActiveQuest(hydratedQuest);

        if (mode === "authenticated") {
          const snapshot = res.submission.passingSnapshot;
          const draft = res.submission.latestDraft;
          setPassingSnapshot(snapshot);

          const initialSource = draft ?? snapshot;
          const nextHtml = initialSource?.htmlCode ?? hydratedQuest.starterHtml;
          const nextCss = initialSource?.cssCode ?? hydratedQuest.starterCss;

          setDraftHtml(nextHtml);
          setDraftCss(nextCss);
          setAppliedHtml(nextHtml);
          setAppliedCss(nextCss);
          lastSavedDraftRef.current = { html: nextHtml, css: nextCss };
          setDraftSyncStatus(draft ? "saved" : "idle");
          setDraftSyncError(null);
          if (draft) {
            setStatusAnnouncement(
              "Draft kode terakhir berhasil dimuat dari server akunmu.",
            );
          }
        } else {
          setPassingSnapshot(null);
          const localDraft = getGuestQuestDraft(questSlug);
          const nextHtml = localDraft?.htmlCode ?? hydratedQuest.starterHtml;
          const nextCss = localDraft?.cssCode ?? hydratedQuest.starterCss;

          setDraftHtml(nextHtml);
          setDraftCss(nextCss);
          setAppliedHtml(nextHtml);
          setAppliedCss(nextCss);
          lastSavedDraftRef.current = { html: nextHtml, css: nextCss };
          setDraftSyncStatus(localDraft ? "saved" : "idle");
          setDraftSyncError(null);
          if (localDraft) {
            setStatusAnnouncement(
              "Draft kode terakhir dimuat dari browser lokal (Mode Tamu).",
            );
          }
        }

        hasHydratedDraftRef.current = true;
        setLoadState("ready");
      } catch (err) {
        if (cancelled) return;
        if (isApiClientError(err) && err.status === 403) {
          setLoadState("locked");
          setLoadError(err.message);
          return;
        }
        if (isApiClientError(err) && err.status === 404) {
          setLoadState("not_found");
          setLoadError(err.message);
          return;
        }
        setLoadState("error");
        setLoadError(
          err instanceof Error
            ? err.message
            : "Gagal memuat data Coding Quest dari server.",
        );
      }
    }

    void hydrateQuestState();
    return () => {
      cancelled = true;
    };
  }, [authStatus, initialQuest, mode, questSlug, reloadTick, user?.id]);

  // 2. Debounce sinkronisasi preview iframe
  useEffect(() => {
    if (previewTimerRef.current) {
      clearTimeout(previewTimerRef.current);
    }
    previewTimerRef.current = setTimeout(() => {
      setAppliedHtml(draftHtml);
      setAppliedCss(draftCss);
      previewTimerRef.current = null;
    }, PREVIEW_DEBOUNCE_MS);

    return () => {
      if (previewTimerRef.current) {
        clearTimeout(previewTimerRef.current);
        previewTimerRef.current = null;
      }
    };
  }, [draftHtml, draftCss]);

  const previewTheme = activeQuest?.previewTheme ?? "dark";

  const analysis = useMemo(
    () =>
      preparePlaygroundPreview(appliedHtml, appliedCss, {
        theme: previewTheme,
      }),
    [appliedHtml, appliedCss, previewTheme],
  );

  const draftAnalysis = useMemo(
    () =>
      preparePlaygroundPreview(draftHtml, draftCss, {
        theme: previewTheme,
      }),
    [draftHtml, draftCss, previewTheme],
  );

  const persistDraftNow = useCallback(
    async (htmlCode: string, cssCode: string) => {
      if (mode === "guest") {
        saveGuestQuestDraft(questSlug, htmlCode, cssCode);
        lastSavedDraftRef.current = { html: htmlCode, css: cssCode };
        setDraftSyncStatus("saved");
        setDraftSyncError(null);
        return;
      }

      setDraftSyncStatus("saving");
      setDraftSyncError(null);
      try {
        await saveQuestDraftApi(questSlug, htmlCode, cssCode);
        lastSavedDraftRef.current = { html: htmlCode, css: cssCode };
        setDraftSyncStatus("saved");
        setDraftSyncError(null);
      } catch (err) {
        if (isApiClientError(err) && err.status === 401) {
          triggerSessionExpired();
        }
        setDraftSyncStatus("error");
        setDraftSyncError(
          err instanceof Error ? err.message : "Gagal menyimpan draft ke server.",
        );
      }
    },
    [mode, questSlug, triggerSessionExpired],
  );

  // 3. Auto-save draft terdebounce
  useEffect(() => {
    if (
      authStatus === "loading" ||
      loadState !== "ready" ||
      !hasHydratedDraftRef.current ||
      draftAnalysis.exceedsLimit
    ) {
      return;
    }

    if (
      lastSavedDraftRef.current.html === draftHtml &&
      lastSavedDraftRef.current.css === draftCss
    ) {
      return;
    }

    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }

    autoSaveTimerRef.current = setTimeout(() => {
      autoSaveTimerRef.current = null;
      void persistDraftNow(draftHtml, draftCss);
    }, DRAFT_AUTOSAVE_DEBOUNCE_MS);

    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
        autoSaveTimerRef.current = null;
      }
    };
  }, [
    authStatus,
    draftAnalysis.exceedsLimit,
    draftCss,
    draftHtml,
    loadState,
    persistDraftNow,
  ]);

  if (authStatus === "loading" || loadState === "loading") {
    return (
      <LoadingState
        variant="panel"
        label={`Memuat workspace ${activeQuest?.title ?? questSlug}...`}
      />
    );
  }

  if (loadState === "not_found" || !activeQuest) {
    return (
      <EmptyState
        title="Coding Quest tidak ditemukan"
        description={
          loadError ||
          "Coding Quest ini belum dipublikasikan atau URL yang Anda buka tidak tersedia."
        }
        action={
          <ButtonLink href="/worlds" variant="primary" size="sm">
            Lihat Peta Dunia
          </ButtonLink>
        }
      />
    );
  }

  if (loadState === "locked") {
    return (
      <Card variant="pixel-framed" padding="lg" className="space-y-4">
        <div className="flex items-start gap-3">
          <Lock className="mt-0.5 h-5 w-5 shrink-0 text-warning" aria-hidden="true" />
          <div className="space-y-1">
            <h1 className="text-xl font-bold text-text">
              Coding Quest Ini Masih Terkunci
            </h1>
            <p className="text-sm text-muted">
              {loadError ||
                "Selesaikan seluruh quest di dunia sebelumnya untuk membuka quest ini."}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <ButtonLink href="/worlds" variant="primary" size="sm">
            Lihat Peta Dunia
          </ButtonLink>
          <ButtonLink href="/dashboard" variant="secondary" size="sm">
            Kembali ke Dashboard
          </ButtonLink>
        </div>
      </Card>
    );
  }

  if (loadState === "error") {
    return (
      <ErrorState
        title="Gagal memuat Coding Quest"
        message={
          loadError ||
          "Tidak dapat memuat data quest dan draft dari server. Silakan coba lagi."
        }
        onRetry={() => setReloadTick((prev) => prev + 1)}
      />
    );
  }

  const quest = activeQuest;
  const isDirty =
    draftHtml !== quest.starterHtml || draftCss !== quest.starterCss;

  const isStaleAfterEdit = Boolean(
    report &&
      lastEvaluatedSnapshot &&
      (lastEvaluatedSnapshot.html !== draftHtml ||
        lastEvaluatedSnapshot.css !== draftCss),
  );

  function flushDraftToPreview() {
    if (previewTimerRef.current) {
      clearTimeout(previewTimerRef.current);
      previewTimerRef.current = null;
    }
    setAppliedHtml(draftHtml);
    setAppliedCss(draftCss);
  }

  function handleRun() {
    flushDraftToPreview();
    if (!isDesktopSplit) {
      setMobileTab("preview");
    }

    if (draftAnalysis.exceedsLimit) {
      setStatusAnnouncement(
        "Pratinjau tidak dijalankan karena panjang kode melebihi 20.000 karakter.",
      );
    } else if (draftAnalysis.isEmptyHtml) {
      setStatusAnnouncement(
        "Pratinjau menampilkan status kosong karena editor HTML masih kosong.",
      );
    } else if (draftAnalysis.hasBlockedScriptTag) {
      setStatusAnnouncement(
        "Pratinjau diperbarui dengan tag <script> diblokir otomatis oleh sandbox.",
      );
    } else {
      setStatusAnnouncement(
        "Pratinjau langsung berhasil diperbarui dari index.html dan style.css.",
      );
    }
  }

  function handleOpenResetConfirm() {
    if (!isDirty) {
      setStatusAnnouncement(
        "Kode HTML dan CSS saat ini masih sama dengan template starter awal.",
      );
      return;
    }
    setResetDialogOpen(true);
  }

  function handleConfirmReset() {
    evalSeqRef.current += 1;
    if (previewTimerRef.current) {
      clearTimeout(previewTimerRef.current);
      previewTimerRef.current = null;
    }
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }
    setDraftHtml(quest.starterHtml);
    setDraftCss(quest.starterCss);
    setAppliedHtml(quest.starterHtml);
    setAppliedCss(quest.starterCss);
    setReport(null);
    setRewardOutcome(null);
    setSubmitError(null);
    setPendingSubmitContext(null);
    setIsEvaluating(false);
    setResultDialogOpen(false);
    setLastEvaluatedSnapshot(null);
    setResetDialogOpen(false);
    void persistDraftNow(quest.starterHtml, quest.starterCss);
    setStatusAnnouncement(
      "Kode HTML dan CSS berhasil dikembalikan ke template starter awal.",
    );
  }

  function handleRestorePassingSnapshot() {
    if (!passingSnapshot) {
      return;
    }
    if (previewTimerRef.current) {
      clearTimeout(previewTimerRef.current);
      previewTimerRef.current = null;
    }
    setDraftHtml(passingSnapshot.htmlCode);
    setDraftCss(passingSnapshot.cssCode);
    setAppliedHtml(passingSnapshot.htmlCode);
    setAppliedCss(passingSnapshot.cssCode);
    setStatusAnnouncement("Solusi lulus terakhir berhasil dimuat kembali ke editor.");
  }

  async function submitEvaluationToBackend(payload: {
    htmlCode: string;
    cssCode: string;
    report: QuestEvaluationReport;
  }) {
    setIsSubmittingResult(true);
    setSubmitError(null);
    setPendingSubmitContext(payload);

    try {
      const outcome = await submitQuestProgress({
        questSlug: quest.slug,
        htmlCode: payload.htmlCode,
        cssCode: payload.cssCode,
        report: payload.report,
      });

      lastSavedDraftRef.current = {
        html: payload.htmlCode,
        css: payload.cssCode,
      };
      setDraftSyncStatus("saved");
      setDraftSyncError(null);
      setPendingSubmitContext(null);
      setRewardOutcome(outcome);

      if (payload.report.status === "passed") {
        if (mode === "authenticated") {
          setPassingSnapshot({
            htmlCode: payload.htmlCode,
            cssCode: payload.cssCode,
            submittedAt: new Date().toISOString(),
          });
        }
        setResultDialogOpen(true);
        setStatusAnnouncement(
          outcome.alreadyCompleted
            ? `Semua ${payload.report.totalCount} test case lolos (Quest sudah selesai sebelumnya).`
            : `Quest selesai! Kamu meraih +${outcome.totalXpAwarded} XP${outcome.leveledUp ? ` dan naik ke Level ${outcome.newLevel}` : ""}.`,
        );
      } else {
        setResultDialogOpen(false);
        setStatusAnnouncement(
          `Evaluasi selesai: ${payload.report.passedCount} dari ${payload.report.totalCount} test case lolos.`,
        );
      }
    } catch (err) {
      setRewardOutcome(null);
      setResultDialogOpen(false);
      const message =
        err instanceof Error
          ? err.message
          : "Gagal menyimpan hasil evaluasi quest ke server.";
      setSubmitError(message);
      setStatusAnnouncement(message);
    } finally {
      setIsSubmittingResult(false);
    }
  }

  async function handleCheckQuest() {
    flushDraftToPreview();
    if (!isDesktopSplit) {
      setMobileTab("instructions");
    }

    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }

    const seq = ++evalSeqRef.current;
    setIsEvaluating(true);
    setSubmitError(null);
    setStatusAnnouncement("Menjalankan evaluator quest di iframe sandbox...");

    const nextReport = await evaluateQuestInSandbox(quest, draftHtml, draftCss);

    if (seq !== evalSeqRef.current) {
      return;
    }

    setIsEvaluating(false);
    setLastEvaluatedSnapshot({ html: draftHtml, css: draftCss });
    setReport(nextReport);

    if (nextReport.status === "error") {
      setRewardOutcome(null);
      setResultDialogOpen(false);
      setPendingSubmitContext(null);
      setStatusAnnouncement(
        nextReport.errorMessage || "Test evaluator tidak dapat dijalankan.",
      );
      return;
    }

    await submitEvaluationToBackend({
      htmlCode: draftHtml,
      cssCode: draftCss,
      report: nextReport,
    });
  }

  function handleHtmlChange(nextValue: string) {
    setDraftHtml(nextValue);
    if (
      hasHydratedDraftRef.current &&
      (lastSavedDraftRef.current.html !== nextValue ||
        lastSavedDraftRef.current.css !== draftCss)
    ) {
      setDraftSyncStatus("pending");
    }
    markQuestStarted(quest.slug);
  }

  function handleCssChange(nextValue: string) {
    setDraftCss(nextValue);
    if (
      hasHydratedDraftRef.current &&
      (lastSavedDraftRef.current.html !== draftHtml ||
        lastSavedDraftRef.current.css !== nextValue)
    ) {
      setDraftSyncStatus("pending");
    }
    markQuestStarted(quest.slug);
  }

  const showRestorePassingSnapshot = Boolean(
    passingSnapshot &&
      (passingSnapshot.htmlCode !== draftHtml ||
        passingSnapshot.cssCode !== draftCss),
  );

  const editorsSection = (
    <div className="flex min-w-0 flex-col gap-3">
      {showRestorePassingSnapshot && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/40 bg-primary/10 px-3.5 py-2 text-xs">
          <span className="text-text">
            Tersedia snapshot solusi lulus terakhir yang tersimpan di akunmu.
          </span>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleRestorePassingSnapshot}
            leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Muat Solusi Lulus
          </Button>
        </div>
      )}

      <CodeEditorPanel
        fileName="index.html"
        language="html"
        description="Struktur elemen & konten quest"
        value={draftHtml}
        onChange={handleHtmlChange}
        placeholderText="Tulis elemen HTML di sini..."
      />

      <CodeEditorPanel
        fileName="style.css"
        language="css"
        description="Aturan gaya visual, warna, & jarak"
        value={draftCss}
        onChange={handleCssChange}
        placeholderText="Tulis aturan CSS di sini..."
      />
    </div>
  );

  const instructionSection = (
    <QuestInstructionPanel
      quest={quest}
      prevQuest={prevQuest}
      nextQuest={nextQuest}
      report={report}
      isEvaluating={isEvaluating || isSubmittingResult}
      isStaleAfterEdit={isStaleAfterEdit}
      submitError={submitError}
      onRetrySubmit={
        pendingSubmitContext
          ? () => void submitEvaluationToBackend(pendingSubmitContext)
          : undefined
      }
      onRetryEvaluate={() => void handleCheckQuest()}
      onOpenResultDialog={() => setResultDialogOpen(true)}
    />
  );

  const previewSection = (
    <LivePreviewFrame
      questTitle={quest.title}
      analysis={analysis}
      viewportMode={previewViewport}
      onViewportModeChange={(modeValue) => {
        setPreviewViewport(modeValue);
        setStatusAnnouncement(
          modeValue === "mobile"
            ? "Ukuran pratinjau diatur ke simulasi Mobile 375px."
            : "Ukuran pratinjau diatur ke lebar penuh Desktop.",
        );
      }}
      onResetRequest={() => setResetDialogOpen(true)}
    />
  );

  const mobileTabs: TabItem[] = [
    {
      id: "instructions",
      label: "Instruksi",
      icon: <BookOpen className="h-4 w-4" />,
      badge: report
        ? report.status === "passed"
          ? "Lolos"
          : report.status === "error"
            ? "Error"
            : `${report.passedCount}/${report.totalCount}`
        : undefined,
      content: instructionSection,
    },
    {
      id: "editors",
      label: "Editor",
      icon: <Code2 className="h-4 w-4" />,
      badge: isDirty ? "Diubah" : undefined,
      content: editorsSection,
    },
    {
      id: "preview",
      label: "Preview",
      icon: <Eye className="h-4 w-4" />,
      badge: previewViewport === "mobile" ? "375px" : undefined,
      content: previewSection,
    },
  ];

  return (
    <div className="flex min-w-0 flex-col gap-3" data-testid="playground-shell">
      <PlaygroundToolbar
        questTitle={quest.title}
        isDirty={isDirty}
        exceedsLimit={draftAnalysis.exceedsLimit}
        isEvaluating={isEvaluating || isSubmittingResult}
        mode={mode}
        draftSyncStatus={draftSyncStatus}
        draftSyncError={draftSyncError}
        onRetrySaveDraft={() => void persistDraftNow(draftHtml, draftCss)}
        statusAnnouncement={statusAnnouncement}
        resetDialogOpen={resetDialogOpen}
        onRun={handleRun}
        onCheckQuest={() => void handleCheckQuest()}
        onOpenResetConfirm={handleOpenResetConfirm}
        onCloseResetConfirm={() => setResetDialogOpen(false)}
        onConfirmReset={handleConfirmReset}
      />

      {isDesktopSplit ? (
        <div
          className="grid gap-4 lg:grid-cols-[minmax(300px,350px)_minmax(340px,1.02fr)_minmax(340px,1.02fr)] lg:items-start"
          data-testid="playground-desktop-split"
        >
          <aside aria-label="Instruksi dan umpan balik quest" className="min-w-0">
            {instructionSection}
          </aside>

          <div className="min-w-0">{editorsSection}</div>

          <div className="min-w-0">{previewSection}</div>
        </div>
      ) : (
        <div data-testid="playground-mobile-tabs">
          <Tabs
            ariaLabel="Navigasi panel Coding Playground"
            items={mobileTabs}
            value={mobileTab}
            onValueChange={(tabId) => setMobileTab(tabId as PlaygroundMobileTab)}
          />
        </div>
      )}

      <QuestResultDialog
        open={resultDialogOpen}
        onClose={() => setResultDialogOpen(false)}
        quest={quest}
        nextQuest={nextQuest}
        report={report}
        rewardOutcome={rewardOutcome}
      />
    </div>
  );
}
