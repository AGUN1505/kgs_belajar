"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  FlaskConical,
  Plus,
  Rocket,
  Save,
  Swords,
  Trash2,
} from "lucide-react";
import { Badge, Button, Card, Dialog, ErrorState, LoadingState, StatusBadge } from "@/components/ui";
import {
  createAdminQuestApi,
  createAdminTestCaseApi,
  deleteAdminTestCaseApi,
  getAdminQuestApi,
  isApiClientError,
  publishAdminQuestApi,
  updateAdminQuestApi,
  updateAdminTestCaseApi,
  type AdminPublishStatus,
  type AdminQuestDetail,
  type AdminQuestTestCase,
  type AdminWorldOverview,
} from "@/lib/api-client";
import { evaluateQuestInSandbox } from "@/lib/evaluator";
import { preparePlaygroundPreview } from "@/lib/sandbox";
import type { QuestDefinition, WorldSlug } from "@/types/curriculum";
import type {
  QuestEvaluationReport,
  QuestTestCase,
  QuestTestCategory,
  QuestTestRule,
} from "@/types/evaluator";

export interface QuestEditorPanelProps {
  worlds: AdminWorldOverview[];
  initialChapterId: string | null;
  initialQuestId: string | null;
  onRefresh: () => Promise<void>;
}

interface ChapterQuestOption {
  chapterId: string;
  worldSlug: string;
  worldName: string;
  chapterOrder: number;
  chapterTitle: string;
  lessonSlug: string | null;
  questId: string | null;
  questSlug: string | null;
  questTitle: string | null;
}

const RULE_KINDS: ReadonlyArray<{ kind: QuestTestRule["kind"]; label: string }> = [
  { kind: "element_exists", label: "Elemen Ada (element_exists)" },
  { kind: "element_count", label: "Jumlah Elemen (element_count)" },
  { kind: "text_min_length", label: "Panjang Teks Min (text_min_length)" },
  { kind: "attribute_non_empty", label: "Atribut Tidak Kosong (attribute_non_empty)" },
  { kind: "attribute_min_length", label: "Panjang Atribut Min (attribute_min_length)" },
  { kind: "computed_style_min_px", label: "CSS Pixel Min (computed_style_min_px)" },
  { kind: "computed_style_min_number", label: "CSS Angka Min (computed_style_min_number)" },
  { kind: "computed_style_not", label: "CSS Bukan Nilai (computed_style_not)" },
  { kind: "computed_style_differs", label: "CSS Dua Elemen Berbeda (computed_style_differs)" },
  { kind: "computed_style_line_height_ratio", label: "Rasio Line-Height Min (computed_style_line_height_ratio)" },
  { kind: "no_horizontal_overflow", label: "Bebas Horizontal Overflow (no_horizontal_overflow)" },
];

function TestCaseModalForm({
  questId,
  existing,
  defaultOrder,
  onClose,
  onChanged,
}: {
  questId: string;
  existing: AdminQuestTestCase | null;
  defaultOrder: number;
  onClose: () => void;
  onChanged: (quest: AdminQuestDetail, msg: string) => Promise<void>;
}) {
  const initialRule = (existing?.rule ?? {
    kind: "element_exists",
    selector: "main p",
  }) as Record<string, unknown>;

  const [codeId, setCodeId] = useState(
    existing?.codeId ?? `tc-${defaultOrder}-rule`,
  );
  const [order, setOrder] = useState(String(existing?.order ?? defaultOrder));
  const [title, setTitle] = useState(existing?.title ?? "");
  const [description, setDescription] = useState(existing?.description ?? "");
  const [category, setCategory] = useState<QuestTestCategory>(
    existing?.category ?? "dom",
  );
  const [viewportWidth, setViewportWidth] = useState(
    existing?.viewportWidth ? String(existing.viewportWidth) : "",
  );
  const [failureHint, setFailureHint] = useState(existing?.failureHint ?? "");

  const [ruleKind, setRuleKind] = useState<QuestTestRule["kind"]>(
    (initialRule.kind as QuestTestRule["kind"]) ?? "element_exists",
  );
  const [selector, setSelector] = useState(
    typeof initialRule.selector === "string" ? initialRule.selector : "main",
  );
  const [compareSelector, setCompareSelector] = useState(
    typeof initialRule.compareSelector === "string"
      ? initialRule.compareSelector
      : "body",
  );
  const [attribute, setAttribute] = useState(
    typeof initialRule.attribute === "string" ? initialRule.attribute : "alt",
  );
  const [property, setProperty] = useState(
    typeof initialRule.property === "string" ? initialRule.property : "font-size",
  );
  const [minVal, setMinVal] = useState(
    String(
      initialRule.min ??
        initialRule.minLength ??
        initialRule.minPx ??
        initialRule.minNumber ??
        initialRule.minRatio ??
        1,
    ),
  );
  const [maxVal, setMaxVal] = useState(
    typeof initialRule.max === "number" ? String(initialRule.max) : "",
  );
  const [disallowedText, setDisallowedText] = useState(
    Array.isArray(initialRule.disallowedValues)
      ? (initialRule.disallowedValues as string[]).join(", ")
      : "none, transparent",
  );

  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function buildRuleObject(): Record<string, unknown> {
    const parsedNum = Number.parseFloat(minVal) || 1;
    switch (ruleKind) {
      case "element_exists":
        return { kind: "element_exists", selector: selector.trim() };
      case "element_count": {
        const res: Record<string, unknown> = {
          kind: "element_count",
          selector: selector.trim(),
          min: Math.max(0, Number.parseInt(minVal, 10) || 1),
        };
        if (maxVal.trim() !== "") {
          res.max = Math.max(0, Number.parseInt(maxVal, 10) || 1);
        }
        return res;
      }
      case "text_min_length":
        return {
          kind: "text_min_length",
          selector: selector.trim(),
          minLength: Math.max(1, Number.parseInt(minVal, 10) || 1),
        };
      case "attribute_non_empty":
        return {
          kind: "attribute_non_empty",
          selector: selector.trim(),
          attribute: attribute.trim(),
        };
      case "attribute_min_length":
        return {
          kind: "attribute_min_length",
          selector: selector.trim(),
          attribute: attribute.trim(),
          minLength: Math.max(1, Number.parseInt(minVal, 10) || 1),
        };
      case "computed_style_min_px":
        return {
          kind: "computed_style_min_px",
          selector: selector.trim(),
          property: property.trim(),
          minPx: parsedNum,
        };
      case "computed_style_min_number":
        return {
          kind: "computed_style_min_number",
          selector: selector.trim(),
          property: property.trim(),
          minNumber: parsedNum,
        };
      case "computed_style_not":
        return {
          kind: "computed_style_not",
          selector: selector.trim(),
          property: property.trim(),
          disallowedValues: disallowedText
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean),
        };
      case "computed_style_differs":
        return {
          kind: "computed_style_differs",
          selector: selector.trim(),
          compareSelector: compareSelector.trim(),
          property: property.trim(),
        };
      case "computed_style_line_height_ratio":
        return {
          kind: "computed_style_line_height_ratio",
          selector: selector.trim(),
          minRatio: parsedNum,
        };
      case "no_horizontal_overflow":
        return { kind: "no_horizontal_overflow" };
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMsg(null);
    setIsSaving(true);

    const payload = {
      codeId: codeId.trim(),
      order: Number.parseInt(order, 10) || 1,
      title: title.trim(),
      description: description.trim(),
      category,
      viewportWidth: viewportWidth.trim()
        ? Number.parseInt(viewportWidth, 10)
        : null,
      rule: buildRuleObject(),
      failureHint: failureHint.trim(),
    };

    try {
      if (existing) {
        await updateAdminTestCaseApi(existing.id, payload);
      } else {
        await createAdminTestCaseApi(questId, payload);
      }
      const refreshed = await getAdminQuestApi(questId);
      await onChanged(
        refreshed.quest,
        existing
          ? `Test case "${payload.title}" berhasil diperbarui.`
          : `Test case "${payload.title}" berhasil ditambahkan.`,
      );
      onClose();
    } catch (err) {
      setErrorMsg(
        isApiClientError(err) || err instanceof Error
          ? err.message
          : "Gagal menyimpan test case.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block space-y-1">
          <span className="block text-xs font-semibold text-text">Kode ID</span>
          <input
            type="text"
            required
            value={codeId}
            onChange={(e) => setCodeId(e.target.value)}
            className="w-full rounded-xl border border-border bg-bg px-3 py-2 font-mono text-xs text-text"
          />
        </label>
        <label className="block space-y-1">
          <span className="block text-xs font-semibold text-text">Urutan</span>
          <input
            type="number"
            min={1}
            max={50}
            required
            value={order}
            onChange={(e) => setOrder(e.target.value)}
            className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
          />
        </label>
        <label className="block space-y-1">
          <span className="block text-xs font-semibold text-text">Kategori</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as QuestTestCategory)}
            className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
          >
            <option value="dom">DOM</option>
            <option value="style">Computed CSS</option>
            <option value="responsive">Responsive</option>
          </select>
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1">
          <span className="block text-xs font-semibold text-text">Judul Kriteria Tes</span>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
          />
        </label>
        <label className="block space-y-1">
          <span className="block text-xs font-semibold text-text">
            Lebar Viewport Uji (Opsional, mis. 375)
          </span>
          <input
            type="number"
            min={320}
            max={1920}
            value={viewportWidth}
            onChange={(e) => setViewportWidth(e.target.value)}
            placeholder="Kosongkan untuk default"
            className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
          />
        </label>
      </div>

      <label className="block space-y-1">
        <span className="block text-xs font-semibold text-text">Deskripsi</span>
        <input
          type="text"
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
        />
      </label>

      <div className="space-y-2.5 rounded-xl border border-border bg-bg/70 p-3">
        <label className="block space-y-1">
          <span className="block text-xs font-semibold text-text">Tipe Rule Evaluator</span>
          <select
            value={ruleKind}
            onChange={(e) => setRuleKind(e.target.value as QuestTestRule["kind"])}
            className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-xs text-text"
          >
            {RULE_KINDS.map((item) => (
              <option key={item.kind} value={item.kind}>
                {item.label}
              </option>
            ))}
          </select>
        </label>

        {ruleKind !== "no_horizontal_overflow" && (
          <label className="block space-y-1">
            <span className="block text-xs font-semibold text-text">
              CSS Selector Target
            </span>
            <input
              type="text"
              required
              value={selector}
              onChange={(e) => setSelector(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 font-mono text-xs text-text"
            />
          </label>
        )}

        {(ruleKind === "attribute_non_empty" ||
          ruleKind === "attribute_min_length") && (
          <label className="block space-y-1">
            <span className="block text-xs font-semibold text-text">Nama Atribut HTML</span>
            <input
              type="text"
              required
              value={attribute}
              onChange={(e) => setAttribute(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 font-mono text-xs text-text"
            />
          </label>
        )}

        {(ruleKind === "computed_style_min_px" ||
          ruleKind === "computed_style_min_number" ||
          ruleKind === "computed_style_not" ||
          ruleKind === "computed_style_differs") && (
          <label className="block space-y-1">
            <span className="block text-xs font-semibold text-text">Properti CSS</span>
            <input
              type="text"
              required
              value={property}
              onChange={(e) => setProperty(e.target.value)}
              placeholder="font-size, color, padding-top"
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 font-mono text-xs text-text"
            />
          </label>
        )}

        {ruleKind === "computed_style_differs" && (
          <label className="block space-y-1">
            <span className="block text-xs font-semibold text-text">
              Selector Pembanding
            </span>
            <input
              type="text"
              required
              value={compareSelector}
              onChange={(e) => setCompareSelector(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 font-mono text-xs text-text"
            />
          </label>
        )}

        {ruleKind === "computed_style_not" && (
          <label className="block space-y-1">
            <span className="block text-xs font-semibold text-text">
              Nilai Terlarang (pisah koma)
            </span>
            <input
              type="text"
              required
              value={disallowedText}
              onChange={(e) => setDisallowedText(e.target.value)}
              className="w-full rounded-xl border border-border bg-surface px-3 py-2 font-mono text-xs text-text"
            />
          </label>
        )}

        {(ruleKind === "element_count" ||
          ruleKind === "text_min_length" ||
          ruleKind === "attribute_min_length" ||
          ruleKind === "computed_style_min_px" ||
          ruleKind === "computed_style_min_number" ||
          ruleKind === "computed_style_line_height_ratio") && (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1">
              <span className="block text-xs font-semibold text-text">
                Nilai Minimum
              </span>
              <input
                type="number"
                step="any"
                required
                value={minVal}
                onChange={(e) => setMinVal(e.target.value)}
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-xs text-text"
              />
            </label>
            {ruleKind === "element_count" && (
              <label className="block space-y-1">
                <span className="block text-xs font-semibold text-text">
                  Maksimum (Opsional)
                </span>
                <input
                  type="number"
                  min={0}
                  value={maxVal}
                  onChange={(e) => setMaxVal(e.target.value)}
                  className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-xs text-text"
                />
              </label>
            )}
          </div>
        )}
      </div>

      <label className="block space-y-1">
        <span className="block text-xs font-semibold text-text">
          Petunjuk Saat Gagal (Failure Hint)
        </span>
        <input
          type="text"
          required
          value={failureHint}
          onChange={(e) => setFailureHint(e.target.value)}
          className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
        />
      </label>

      {errorMsg && (
        <p role="alert" className="rounded-xl border border-danger/55 bg-danger-surface/75 px-3 py-2 text-xs text-text">
          {errorMsg}
        </p>
      )}

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" size="sm" onClick={onClose}>
          Batal
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="sm"
          isLoading={isSaving}
          data-testid="save-testcase-btn"
        >
          {existing ? "Simpan Test Case" : "Tambah Test Case"}
        </Button>
      </div>
    </form>
  );
}

function QuestEditorFormBody({
  option,
  loadedQuest,
  onQuestUpdated,
}: {
  option: ChapterQuestOption;
  loadedQuest: AdminQuestDetail | null;
  onQuestUpdated: (quest: AdminQuestDetail, msg: string) => Promise<void>;
}) {
  const [showPreview, setShowPreview] = useState(false);

  const [slug, setSlug] = useState(
    loadedQuest?.slug ?? `quest-${option.worldSlug}-ch-${option.chapterOrder}`,
  );
  const [title, setTitle] = useState(
    loadedQuest?.title ?? `Tantangan ${option.chapterTitle}`,
  );
  const [summary, setSummary] = useState(
    loadedQuest?.summary ??
      `Selesaikan tantangan praktik ${option.chapterTitle} pada editor HTML & CSS.`,
  );
  const [xpReward, setXpReward] = useState(String(loadedQuest?.xpReward ?? 50));
  const [estimatedMinutes, setEstimatedMinutes] = useState(
    String(loadedQuest?.estimatedMinutes ?? 8),
  );
  const [previewTheme, setPreviewTheme] = useState<"dark" | "light">(
    loadedQuest?.previewTheme ?? "dark",
  );
  const [scenarioTag, setScenarioTag] = useState(
    loadedQuest?.scenarioTag ?? `Quest ${option.chapterOrder}`,
  );
  const [brief, setBrief] = useState(
    loadedQuest?.brief ??
      `Lengkapi kode HTML dan CSS sesuai instruksi chapter ${option.chapterTitle}.`,
  );
  const [starterHtml, setStarterHtml] = useState(
    loadedQuest?.starterHtml ?? "<main>\n  <h1>Judul Quest</h1>\n</main>",
  );
  const [starterCss, setStarterCss] = useState(
    loadedQuest?.starterCss ?? "main {\n  padding: 16px;\n}",
  );
  const [criteria, setCriteria] = useState(
    loadedQuest?.criteria ?? [
      {
        id: "crit-1",
        label: "Struktur elemen utama lengkap",
        detail: "Elemen utama ditulis rapi dan memenuhi instruksi.",
      },
    ],
  );
  const [hintsText, setHintsText] = useState(
    loadedQuest?.hints.join("\n") ??
      "Periksa kembali susunan tag pembuka dan penutup HTML.",
  );

  const [sandboxHtml, setSandboxHtml] = useState(starterHtml);
  const [sandboxCss, setSandboxCss] = useState(starterCss);
  const [evalReport, setEvalReport] = useState<QuestEvaluationReport | null>(
    null,
  );
  const [isTestingSandbox, setIsTestingSandbox] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [isTogglingPublish, setIsTogglingPublish] = useState(false);
  const [tcModal, setTcModal] = useState<{
    existing: AdminQuestTestCase | null;
  } | null>(null);
  const [statusMsg, setStatusMsg] = useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);

  const hintsList = hintsText
    .split("\n")
    .map((h) => h.trim())
    .filter(Boolean);

  const previewAnalysis = useMemo(
    () =>
      preparePlaygroundPreview(sandboxHtml, sandboxCss, {
        theme: previewTheme,
      }),
    [previewTheme, sandboxCss, sandboxHtml],
  );

  async function handleSaveQuest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setStatusMsg(null);

    const payload = {
      ...(loadedQuest ? {} : { chapterId: option.chapterId }),
      slug: slug.trim(),
      title: title.trim(),
      summary: summary.trim(),
      xpReward: Number.parseInt(xpReward, 10) || 50,
      estimatedMinutes: Number.parseInt(estimatedMinutes, 10) || 8,
      previewTheme,
      scenarioTag: scenarioTag.trim(),
      brief: brief.trim(),
      starterHtml,
      starterCss,
      criteria: criteria.map((c) => ({
        id: c.id.trim(),
        label: c.label.trim(),
        detail: c.detail.trim(),
      })),
      hints: hintsList,
    };

    try {
      const res = loadedQuest
        ? await updateAdminQuestApi(loadedQuest.id, payload)
        : await createAdminQuestApi(payload);
      await onQuestUpdated(
        res.quest,
        loadedQuest
          ? `Coding Quest "${res.quest.title}" berhasil diperbarui.`
          : `Coding Quest baru "${res.quest.title}" dibuat sebagai DRAFT.`,
      );
      setStatusMsg({
        tone: "success",
        text: loadedQuest
          ? "Perubahan quest tersimpan. Riwayat siswa sebelumnya tetap utuh."
          : "Quest baru dibuat sebagai DRAFT. Tambahkan minimal 1 test case sebelum dipublish.",
      });
    } catch (err) {
      setStatusMsg({
        tone: "error",
        text:
          isApiClientError(err) || err instanceof Error
            ? err.message
            : "Gagal menyimpan Coding Quest.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  async function handleTogglePublish(nextStatus: AdminPublishStatus) {
    if (!loadedQuest) return;
    setIsTogglingPublish(true);
    setStatusMsg(null);
    try {
      const res = await publishAdminQuestApi(loadedQuest.id, nextStatus);
      await onQuestUpdated(
        res.quest,
        `Status publikasi quest diubah menjadi ${res.quest.publishStatus}.`,
      );
      setStatusMsg({
        tone: "success",
        text: `Quest kini berstatus ${res.quest.publishStatus}.`,
      });
    } catch (err) {
      setStatusMsg({
        tone: "error",
        text:
          isApiClientError(err) || err instanceof Error
            ? err.message
            : "Gagal mengubah status publikasi quest.",
      });
    } finally {
      setIsTogglingPublish(false);
    }
  }

  async function handleDeleteTestCase(tcId: string) {
    if (!loadedQuest) return;
    setStatusMsg(null);
    try {
      await deleteAdminTestCaseApi(tcId);
      const refreshed = await getAdminQuestApi(loadedQuest.id);
      await onQuestUpdated(
        refreshed.quest,
        "Test case berhasil dihapus.",
      );
      setStatusMsg({
        tone: "success",
        text: "Test case dihapus dari quest.",
      });
    } catch (err) {
      setStatusMsg({
        tone: "error",
        text:
          isApiClientError(err) || err instanceof Error
            ? err.message
            : "Gagal menghapus test case.",
      });
    }
  }

  async function handleRunAdminSandboxTest() {
    if (!loadedQuest) return;
    setIsTestingSandbox(true);
    const questDef: QuestDefinition = {
      slug: slug.trim() || loadedQuest.slug,
      lessonSlug: loadedQuest.lesson?.slug ?? "",
      worldSlug: option.worldSlug as WorldSlug,
      worldName: option.worldName,
      chapterOrder: option.chapterOrder,
      title: title.trim() || loadedQuest.title,
      summary: summary.trim(),
      xpReward: Number.parseInt(xpReward, 10) || 50,
      estimatedMinutes: Number.parseInt(estimatedMinutes, 10) || 8,
      previewTheme,
      scenarioTag: scenarioTag.trim(),
      brief: brief.trim(),
      starterHtml,
      starterCss,
      criteria,
      hints: hintsList,
      testCases: loadedQuest.testCases.map((tc) => ({
        id: tc.codeId,
        title: tc.title,
        description: tc.description,
        category: tc.category,
        ...(tc.viewportWidth !== null ? { viewportWidth: tc.viewportWidth } : {}),
        rule: tc.rule as QuestTestCase["rule"],
        failureHint: tc.failureHint,
      })),
    };

    const report = await evaluateQuestInSandbox(questDef, sandboxHtml, sandboxCss);
    setEvalReport(report);
    setIsTestingSandbox(false);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">
            {option.worldName} · Ch {option.chapterOrder}
          </Badge>
          {loadedQuest ? (
            <>
              <Badge
                variant={
                  loadedQuest.publishStatus === "PUBLISHED"
                    ? "primary"
                    : "warning"
                }
                data-testid="admin-quest-publish-badge"
              >
                {loadedQuest.publishStatus}
              </Badge>
              <Badge variant="neutral">
                {loadedQuest.testCases.length} test case ·{" "}
                {loadedQuest.submissionCount} submission siswa
              </Badge>
            </>
          ) : (
            <Badge variant="warning">Quest Baru (DRAFT)</Badge>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant={showPreview ? "primary" : "secondary"}
            size="sm"
            data-testid="toggle-quest-preview-btn"
            leftIcon={<Eye className="h-4 w-4" />}
            onClick={() => {
              if (!showPreview) {
                setSandboxHtml(starterHtml);
                setSandboxCss(starterCss);
              }
              setShowPreview((prev) => !prev);
            }}
          >
            {showPreview ? "Kembali ke Form Quest" : "Pratinjau & Uji Sandbox"}
          </Button>

          {loadedQuest && (
            <Button
              type="button"
              variant={
                loadedQuest.publishStatus === "PUBLISHED"
                  ? "secondary"
                  : "primary"
              }
              size="sm"
              data-testid="admin-quest-publish-btn"
              isLoading={isTogglingPublish}
              leftIcon={<Rocket className="h-4 w-4" />}
              onClick={() =>
                void handleTogglePublish(
                  loadedQuest.publishStatus === "PUBLISHED"
                    ? "DRAFT"
                    : "PUBLISHED",
                )
              }
            >
              {loadedQuest.publishStatus === "PUBLISHED"
                ? "Ubah ke DRAFT"
                : "Publikasikan Quest"}
            </Button>
          )}
        </div>
      </div>

      {statusMsg && (
        <div
          role={statusMsg.tone === "error" ? "alert" : "status"}
          data-testid="admin-quest-feedback"
          className={
            statusMsg.tone === "error"
              ? "flex items-start gap-2 rounded-xl border border-danger/55 bg-danger-surface/75 px-4 py-3 text-xs text-text"
              : "flex items-start gap-2 rounded-xl border border-primary/50 bg-primary/10 px-4 py-3 text-xs text-text"
          }
        >
          {statusMsg.tone === "error" ? (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {showPreview ? (
        <div
          className="space-y-4 rounded-2xl border border-secondary/50 bg-bg/75 p-4 sm:p-5"
          data-testid="admin-quest-preview-panel"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <div className="space-y-1">
              <Badge variant="purple" pixel>
                PRATINJAU &amp; UJI SANDBOX ADMIN
              </Badge>
              <h3 className="text-base font-bold text-text">{title}</h3>
              <p className="text-xs text-muted">{brief}</p>
            </div>
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={!loadedQuest || loadedQuest.testCases.length === 0}
              isLoading={isTestingSandbox}
              leftIcon={<FlaskConical className="h-4 w-4" />}
              onClick={() => void handleRunAdminSandboxTest()}
            >
              Uji Evaluator Sekarang
            </Button>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="space-y-3">
              <label className="block space-y-1">
                <span className="block text-xs font-semibold text-text">
                  Kode Uji HTML (Sandbox)
                </span>
                <textarea
                  rows={6}
                  value={sandboxHtml}
                  onChange={(e) => setSandboxHtml(e.target.value)}
                  className="w-full rounded-xl border border-border bg-surface p-3 font-mono text-xs text-secondary"
                />
              </label>
              <label className="block space-y-1">
                <span className="block text-xs font-semibold text-text">
                  Kode Uji CSS (Sandbox)
                </span>
                <textarea
                  rows={5}
                  value={sandboxCss}
                  onChange={(e) => setSandboxCss(e.target.value)}
                  className="w-full rounded-xl border border-border bg-surface p-3 font-mono text-xs text-primary"
                />
              </label>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-text">
                Live Preview Terisolasi (sandbox=&quot;&quot;)
              </span>
              <iframe
                title={`Pratinjau admin ${title}`}
                sandbox=""
                srcDoc={previewAnalysis.srcDoc}
                className="min-h-64 w-full flex-1 rounded-xl border border-border-strong bg-[#0F172A]"
              />
            </div>
          </div>

          {evalReport && (
            <div className="space-y-2 rounded-xl border border-border bg-surface p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-text">
                  Hasil Uji Evaluator: {evalReport.passedCount}/{evalReport.totalCount} lolos
                </span>
                <StatusBadge
                  status={evalReport.status === "passed" ? "passed" : "failed"}
                />
              </div>
              <ul className="space-y-1.5">
                {evalReport.results.map((r) => (
                  <li
                    key={r.testCaseId}
                    className="flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-bg/60 px-2.5 py-1.5"
                  >
                    <span className="text-text">{r.title}</span>
                    <Badge variant={r.status === "passed" ? "primary" : "danger"}>
                      {r.status} ({r.actualSummary})
                    </Badge>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ) : (
        <>
          <form onSubmit={handleSaveQuest} className="space-y-4">
            <Card variant="default" padding="md" className="space-y-3">
              <h3 className="text-sm font-bold text-text">Metadata &amp; Instruksi Quest</h3>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <label className="block space-y-1 sm:col-span-2">
                  <span className="block text-xs font-semibold text-text">
                    Judul Quest
                  </span>
                  <input
                    id="admin-quest-title-input"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="block text-xs font-semibold text-text">
                    Slug URL
                  </span>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    disabled={Boolean(
                      loadedQuest && loadedQuest.submissionCount > 0,
                    )}
                    className="w-full rounded-xl border border-border bg-bg px-3 py-2 font-mono text-xs text-text disabled:opacity-60"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="block text-xs font-semibold text-text">
                    Hadiah XP
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={500}
                    value={xpReward}
                    onChange={(e) => setXpReward(e.target.value)}
                    className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
                  />
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <label className="block space-y-1">
                  <span className="block text-xs font-semibold text-text">
                    Tag Skenario
                  </span>
                  <input
                    type="text"
                    required
                    value={scenarioTag}
                    onChange={(e) => setScenarioTag(e.target.value)}
                    className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="block text-xs font-semibold text-text">
                    Estimasi Menit
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={estimatedMinutes}
                    onChange={(e) => setEstimatedMinutes(e.target.value)}
                    className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="block text-xs font-semibold text-text">
                    Tema Preview
                  </span>
                  <select
                    value={previewTheme}
                    onChange={(e) =>
                      setPreviewTheme(e.target.value as "dark" | "light")
                    }
                    className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
                  >
                    <option value="dark">Dark</option>
                    <option value="light">Light</option>
                  </select>
                </label>
              </div>

              <label className="block space-y-1">
                <span className="block text-xs font-semibold text-text">Ringkasan</span>
                <input
                  type="text"
                  required
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
                />
              </label>

              <label className="block space-y-1">
                <span className="block text-xs font-semibold text-text">
                  Instruksi Brief Quest
                </span>
                <textarea
                  id="admin-quest-brief-input"
                  rows={2}
                  required
                  value={brief}
                  onChange={(e) => setBrief(e.target.value)}
                  className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
                />
              </label>

              <div className="grid gap-3 lg:grid-cols-2">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label
                      htmlFor="admin-quest-starter-html"
                      className="font-semibold text-text"
                    >
                      Starter HTML
                    </label>
                    <span className="font-mono text-muted">
                      {starterHtml.length} / 20000
                    </span>
                  </div>
                  <textarea
                    id="admin-quest-starter-html"
                    rows={5}
                    required
                    value={starterHtml}
                    onChange={(e) => setStarterHtml(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-border bg-bg p-3 font-mono text-xs text-secondary"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label
                      htmlFor="admin-quest-starter-css"
                      className="font-semibold text-text"
                    >
                      Starter CSS
                    </label>
                    <span className="font-mono text-muted">
                      {starterCss.length} / 20000
                    </span>
                  </div>
                  <textarea
                    id="admin-quest-starter-css"
                    rows={5}
                    value={starterCss}
                    onChange={(e) => setStarterCss(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-border bg-bg p-3 font-mono text-xs text-primary"
                  />
                </div>
              </div>

              <label className="block space-y-1">
                <span className="block text-xs font-semibold text-text">
                  Daftar Petunjuk Bertahap (1 baris per petunjuk)
                </span>
                <textarea
                  rows={2}
                  required
                  value={hintsText}
                  onChange={(e) => setHintsText(e.target.value)}
                  className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
                />
              </label>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-text">
                    Kriteria Tampilan UI ({criteria.length})
                  </span>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      setCriteria((prev) => [
                        ...prev,
                        {
                          id: `crit-${prev.length + 1}`,
                          label: "Kriteria baru",
                          detail: "Penjelasan kriteria keberhasilan quest.",
                        },
                      ])
                    }
                  >
                    + Kriteria
                  </Button>
                </div>
                {criteria.map((crit, idx) => (
                  <div key={crit.id + idx} className="grid gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      aria-label={`Label kriteria UI ${idx + 1}`}
                      value={crit.label}
                      onChange={(e) =>
                        setCriteria((prev) =>
                          prev.map((c, i) =>
                            i === idx ? { ...c, label: e.target.value } : c,
                          ),
                        )
                      }
                      className="rounded-lg border border-border bg-bg px-3 py-1.5 text-xs text-text"
                    />
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        aria-label={`Detail kriteria UI ${idx + 1}`}
                        value={crit.detail}
                        onChange={(e) =>
                          setCriteria((prev) =>
                            prev.map((c, i) =>
                              i === idx ? { ...c, detail: e.target.value } : c,
                            ),
                          )
                        }
                        className="flex-1 rounded-lg border border-border bg-bg px-3 py-1.5 text-xs text-muted"
                      />
                      {criteria.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          aria-label={`Hapus kriteria UI ${idx + 1}`}
                          onClick={() =>
                            setCriteria((prev) => prev.filter((_, i) => i !== idx))
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5 text-danger" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <div className="flex justify-end">
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isSaving}
                data-testid="admin-save-quest-btn"
                leftIcon={<Save className="h-4 w-4" />}
              >
                {loadedQuest ? "Simpan Perubahan Quest" : "Buat Quest (Draft)"}
              </Button>
            </div>
          </form>

          {loadedQuest && (
            <Card variant="default" padding="md" className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-text">
                    Daftar Test Case Evaluator ({loadedQuest.testCases.length})
                  </h3>
                  <p className="text-xs text-muted">
                    Quest wajib memiliki minimal 1 test case valid agar dapat dipublikasikan.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  data-testid="admin-add-testcase-btn"
                  leftIcon={<Plus className="h-3.5 w-3.5" />}
                  onClick={() => setTcModal({ existing: null })}
                >
                  Tambah Test Case
                </Button>
              </div>

              {loadedQuest.testCases.length === 0 ? (
                <p className="rounded-xl border border-dashed border-warning/50 bg-warning-surface/40 px-4 py-4 text-center text-xs text-text">
                  Belum ada test case evaluator. Tambahkan minimal 1 test case sebelum mempublikasikan quest ini.
                </p>
              ) : (
                <ul className="space-y-2">
                  {loadedQuest.testCases.map((tc) => (
                    <li
                      key={tc.id}
                      className="flex flex-col gap-2 rounded-xl border border-border bg-bg/70 p-3 text-xs sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="neutral">{tc.category}</Badge>
                          <span className="font-mono text-[11px] text-secondary">
                            {tc.codeId}
                          </span>
                          <span className="font-bold text-text">{tc.title}</span>
                        </div>
                        <p className="text-muted">
                          Rule:{" "}
                          <code className="font-mono text-text">
                            {JSON.stringify(tc.rule)}
                          </code>
                        </p>
                      </div>

                      <div className="flex shrink-0 gap-1.5">
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => setTcModal({ existing: tc })}
                        >
                          Sunting
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          aria-label={`Hapus test case ${tc.title}`}
                          onClick={() => void handleDeleteTestCase(tc.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-danger" />
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )}
        </>
      )}

      <Dialog
        open={tcModal !== null}
        onClose={() => setTcModal(null)}
        title={
          tcModal?.existing
            ? `Sunting Test Case: ${tcModal.existing.title}`
            : "Tambah Test Case Evaluator"
        }
        size="lg"
      >
        {tcModal && loadedQuest && (
          <TestCaseModalForm
            key={tcModal.existing?.id ?? "new-tc"}
            questId={loadedQuest.id}
            existing={tcModal.existing}
            defaultOrder={loadedQuest.testCases.length + 1}
            onClose={() => setTcModal(null)}
            onChanged={async (updatedQuest, msg) => {
              await onQuestUpdated(updatedQuest, msg);
              setStatusMsg({ tone: "success", text: msg });
            }}
          />
        )}
      </Dialog>
    </div>
  );
}

/**
 * Panel CRUD Coding Quest + Test Cases + Preview Sandbox sebelum Publish.
 */
export function QuestEditorPanel({
  worlds,
  initialChapterId,
  initialQuestId,
  onRefresh,
}: QuestEditorPanelProps) {
  const options: ChapterQuestOption[] = worlds.flatMap((world) =>
    world.chapters.map((ch) => ({
      chapterId: ch.id,
      worldSlug: world.slug,
      worldName: world.name,
      chapterOrder: ch.order,
      chapterTitle: ch.title,
      lessonSlug: ch.lesson?.slug ?? null,
      questId: ch.quest?.id ?? null,
      questSlug: ch.quest?.slug ?? null,
      questTitle: ch.quest?.title ?? null,
    })),
  );

  const defaultSelectedChapterId =
    initialChapterId ??
    (initialQuestId
      ? options.find((o) => o.questId === initialQuestId)?.chapterId
      : undefined) ??
    options[0]?.chapterId ??
    "";

  const [selectedChapterId, setSelectedChapterId] = useState(
    defaultSelectedChapterId,
  );
  const [loadedState, setLoadedState] = useState<{
    questId: string;
    detail: AdminQuestDetail | null;
    error: string | null;
  } | null>(null);

  const activeOption =
    options.find((o) => o.chapterId === selectedChapterId) ?? options[0] ?? null;
  const activeQuestId = activeOption?.questId ?? null;

  useEffect(() => {
    if (!activeQuestId) {
      return;
    }

    let cancelled = false;
    const targetId = activeQuestId;

    async function loadQuestDetail() {
      try {
        const res = await getAdminQuestApi(targetId);
        if (cancelled) return;
        setLoadedState({
          questId: targetId,
          detail: res.quest,
          error: null,
        });
      } catch (err) {
        if (cancelled) return;
        setLoadedState({
          questId: targetId,
          detail: null,
          error:
            err instanceof Error
              ? err.message
              : "Gagal memuat detail Coding Quest.",
        });
      }
    }

    void loadQuestDetail();
    return () => {
      cancelled = true;
    };
  }, [activeQuestId]);

  if (!activeOption) {
    return (
      <Card variant="default" padding="md">
        <p className="text-sm text-muted">
          Belum ada chapter tersedia. Buat chapter terlebih dahulu di tab Dunia &amp; Chapter.
        </p>
      </Card>
    );
  }

  const isLoadingDetail =
    activeQuestId !== null && loadedState?.questId !== activeQuestId;
  const loadError =
    activeQuestId !== null && loadedState?.questId === activeQuestId
      ? loadedState.error
      : null;
  const currentQuest =
    activeQuestId !== null && loadedState?.questId === activeQuestId
      ? loadedState.detail
      : null;

  return (
    <div className="space-y-4">
      <Card variant="default" padding="md">
        <label
          htmlFor="admin-quest-selector"
          className="flex items-center gap-1.5 text-xs font-bold text-text"
        >
          <Swords className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          Pilih Chapter / Coding Quest
        </label>
        <select
          id="admin-quest-selector"
          value={activeOption.chapterId}
          onChange={(e) => setSelectedChapterId(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
        >
          {options.map((opt) => (
            <option key={opt.chapterId} value={opt.chapterId}>
              {opt.worldName} · Ch {opt.chapterOrder} ({opt.chapterTitle}) —{" "}
              {opt.questTitle ? `Edit: ${opt.questTitle}` : "Buat Quest Baru"}
            </option>
          ))}
        </select>
      </Card>

      {isLoadingDetail ? (
        <LoadingState variant="panel" label="Memuat konfigurasi Coding Quest..." />
      ) : loadError ? (
        <ErrorState title="Gagal memuat detail Quest" message={loadError} />
      ) : (
        <QuestEditorFormBody
          key={`${activeOption.chapterId}:${currentQuest?.id ?? "new"}`}
          option={activeOption}
          loadedQuest={currentQuest}
          onQuestUpdated={async (updatedQuest) => {
            setLoadedState({
              questId: updatedQuest.id,
              detail: updatedQuest,
              error: null,
            });
            await onRefresh();
          }}
        />
      )}
    </div>
  );
}
