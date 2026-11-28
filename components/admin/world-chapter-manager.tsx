"use client";

import { useState, type FormEvent } from "react";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Edit3,
  Globe,
  Plus,
  Swords,
  Trash2,
} from "lucide-react";
import { Badge, Button, Card, Dialog, StatusBadge } from "@/components/ui";
import {
  createAdminChapterApi,
  createAdminWorldApi,
  deleteAdminChapterApi,
  isApiClientError,
  updateAdminChapterApi,
  updateAdminWorldApi,
  type AdminChapterOverview,
  type AdminPublishStatus,
  type AdminWorldOverview,
} from "@/lib/api-client";

export interface WorldChapterManagerProps {
  worlds: AdminWorldOverview[];
  onRefresh: () => Promise<void>;
  onSelectLessonTarget: (chapterId: string, lessonId: string | null) => void;
  onSelectQuestTarget: (chapterId: string, questId: string | null) => void;
}

interface WorldFormModalState {
  mode: "create" | "edit";
  world: AdminWorldOverview | null;
}

interface ChapterFormModalState {
  mode: "create" | "edit";
  worldId: string;
  worldName: string;
  chapter: AdminChapterOverview | null;
  defaultOrder: number;
}

function WorldFormModalContent({
  modalState,
  allWorlds,
  onClose,
  onSaved,
}: {
  modalState: WorldFormModalState;
  allWorlds: AdminWorldOverview[];
  onClose: () => void;
  onSaved: (message: string) => Promise<void>;
}) {
  const initial = modalState.world;
  const [name, setName] = useState(initial?.name ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [order, setOrder] = useState(
    String(initial?.order ?? allWorlds.length + 1),
  );
  const [subtitle, setSubtitle] = useState(initial?.subtitle ?? "");
  const [focusSummary, setFocusSummary] = useState(initial?.focusSummary ?? "");
  const [learningOutcome, setLearningOutcome] = useState(
    initial?.learningOutcome ?? "",
  );
  const [topicsText, setTopicsText] = useState(
    initial?.topics.join(", ") ?? "HTML Dasar, Struktur",
  );
  const [xpTotal, setXpTotal] = useState(String(initial?.xpTotal ?? 150));
  const [landingStatus, setLandingStatus] = useState<"available" | "coming_soon">(
    initial?.landingStatus ?? "available",
  );
  const [prerequisiteWorldSlug, setPrerequisiteWorldSlug] = useState(
    initial?.prerequisiteWorldSlug ?? "",
  );
  const [prerequisiteText, setPrerequisiteText] = useState(
    initial?.prerequisiteText ?? "Terbuka sejak awal perjalanan belajar.",
  );
  const [accentTone, setAccentTone] = useState<
    "primary" | "secondary" | "gold" | "purple"
  >(initial?.accentTone ?? "primary");
  const [artworkSrc, setArtworkSrc] = useState(
    initial?.artworkSrc ?? "/assets/pixel/worlds/html-village.svg",
  );
  const [artworkAlt, setArtworkAlt] = useState(
    initial?.artworkAlt ?? "Ilustrasi dunia belajar pixel art",
  );
  const [mapX, setMapX] = useState(String(initial?.mapCoordinate.x ?? 50));
  const [mapY, setMapY] = useState(String(initial?.mapCoordinate.y ?? 50));
  const [publishStatus, setPublishStatus] = useState<AdminPublishStatus>(
    initial?.publishStatus ?? "DRAFT",
  );

  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setIsSaving(true);

    const topics = topicsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = {
      slug: slug.trim(),
      order: Number.parseInt(order, 10) || 1,
      name: name.trim(),
      subtitle: subtitle.trim(),
      focusSummary: focusSummary.trim(),
      learningOutcome: learningOutcome.trim(),
      topics: topics.length > 0 ? topics : ["Dasar Web"],
      xpTotal: Number.parseInt(xpTotal, 10) || 0,
      landingStatus,
      prerequisiteWorldSlug: prerequisiteWorldSlug.trim() || null,
      prerequisiteText: prerequisiteText.trim(),
      accentTone,
      artworkSrc: artworkSrc.trim(),
      artworkAlt: artworkAlt.trim(),
      mapCoordinate: {
        x: Number.parseFloat(mapX) || 50,
        y: Number.parseFloat(mapY) || 50,
      },
      publishStatus,
    };

    try {
      if (modalState.mode === "create") {
        await createAdminWorldApi(payload);
        await onSaved(`Dunia "${payload.name}" berhasil ditambahkan.`);
      } else if (initial) {
        await updateAdminWorldApi(initial.id, payload);
        await onSaved(`Dunia "${payload.name}" berhasil diperbarui.`);
      }
      onClose();
    } catch (err) {
      setFormError(
        isApiClientError(err) || err instanceof Error
          ? err.message
          : "Gagal menyimpan data dunia.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1">
          <span className="block text-xs font-semibold text-text">Nama Dunia</span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
          />
        </label>
        <label className="block space-y-1">
          <span className="block text-xs font-semibold text-text">Slug URL</span>
          <input
            type="text"
            required
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="mis. flexbox-valley"
            className="w-full rounded-xl border border-border bg-bg px-3 py-2 font-mono text-xs text-text"
          />
        </label>
        <label className="block space-y-1">
          <span className="block text-xs font-semibold text-text">Urutan (Order)</span>
          <input
            type="number"
            min={1}
            max={99}
            required
            value={order}
            onChange={(e) => setOrder(e.target.value)}
            className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
          />
        </label>
        <label className="block space-y-1">
          <span className="block text-xs font-semibold text-text">Status Publikasi</span>
          <select
            value={publishStatus}
            onChange={(e) => setPublishStatus(e.target.value as AdminPublishStatus)}
            className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
          >
            <option value="DRAFT">DRAFT (Tersembunyi)</option>
            <option value="PUBLISHED">PUBLISHED (Aktif)</option>
          </select>
        </label>
      </div>

      <label className="block space-y-1">
        <span className="block text-xs font-semibold text-text">Subjudul</span>
        <input
          type="text"
          required
          value={subtitle}
          onChange={(e) => setSubtitle(e.target.value)}
          className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
        />
      </label>

      <label className="block space-y-1">
        <span className="block text-xs font-semibold text-text">Ringkasan Fokus</span>
        <textarea
          rows={2}
          required
          value={focusSummary}
          onChange={(e) => setFocusSummary(e.target.value)}
          className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
        />
      </label>

      <label className="block space-y-1">
        <span className="block text-xs font-semibold text-text">Hasil Belajar</span>
        <textarea
          rows={2}
          required
          value={learningOutcome}
          onChange={(e) => setLearningOutcome(e.target.value)}
          className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
        />
      </label>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1">
          <span className="block text-xs font-semibold text-text">
            Prasyarat Dunia (Slug)
          </span>
          <select
            value={prerequisiteWorldSlug}
            onChange={(e) => setPrerequisiteWorldSlug(e.target.value)}
            className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
          >
            <option value="">Tidak ada prasyarat</option>
            {allWorlds
              .filter((w) => w.id !== initial?.id)
              .map((w) => (
                <option key={w.id} value={w.slug}>
                  {w.name} ({w.slug})
                </option>
              ))}
          </select>
        </label>
        <label className="block space-y-1">
          <span className="block text-xs font-semibold text-text">Status Landing</span>
          <select
            value={landingStatus}
            onChange={(e) =>
              setLandingStatus(e.target.value as "available" | "coming_soon")
            }
            className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
          >
            <option value="available">Tersedia (Available)</option>
            <option value="coming_soon">Segera Hadir (Coming Soon)</option>
          </select>
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block space-y-1">
          <span className="block text-xs font-semibold text-text">Total XP</span>
          <input
            type="number"
            min={0}
            value={xpTotal}
            onChange={(e) => setXpTotal(e.target.value)}
            className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
          />
        </label>
        <label className="block space-y-1">
          <span className="block text-xs font-semibold text-text">Accent Tone</span>
          <select
            value={accentTone}
            onChange={(e) =>
              setAccentTone(
                e.target.value as "primary" | "secondary" | "gold" | "purple",
              )
            }
            className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
          >
            <option value="primary">Primary (Hijau)</option>
            <option value="secondary">Secondary (Biru)</option>
            <option value="gold">Gold (Emas)</option>
            <option value="purple">Purple (Ungu)</option>
          </select>
        </label>
        <div>
          <span className="block text-xs font-semibold text-text">Koordinat Peta (X/Y)</span>
          <div className="mt-1 flex gap-1.5">
            <input
              type="number"
              min={0}
              max={100}
              value={mapX}
              onChange={(e) => setMapX(e.target.value)}
              aria-label="Koordinat X"
              className="w-1/2 rounded-xl border border-border bg-bg px-2 py-2 text-xs text-text"
            />
            <input
              type="number"
              min={0}
              max={100}
              value={mapY}
              onChange={(e) => setMapY(e.target.value)}
              aria-label="Koordinat Y"
              className="w-1/2 rounded-xl border border-border bg-bg px-2 py-2 text-xs text-text"
            />
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1">
          <span className="block text-xs font-semibold text-text">
            Topik (pisah koma)
          </span>
          <input
            type="text"
            value={topicsText}
            onChange={(e) => setTopicsText(e.target.value)}
            className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
          />
        </label>
        <label className="block space-y-1">
          <span className="block text-xs font-semibold text-text">Path Artwork</span>
          <input
            type="text"
            value={artworkSrc}
            onChange={(e) => setArtworkSrc(e.target.value)}
            className="w-full rounded-xl border border-border bg-bg px-3 py-2 font-mono text-xs text-text"
          />
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1">
          <span className="block text-xs font-semibold text-text">Teks Prasyarat</span>
          <input
            type="text"
            value={prerequisiteText}
            onChange={(e) => setPrerequisiteText(e.target.value)}
            className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
          />
        </label>
        <label className="block space-y-1">
          <span className="block text-xs font-semibold text-text">Alt Teks Artwork</span>
          <input
            type="text"
            value={artworkAlt}
            onChange={(e) => setArtworkAlt(e.target.value)}
            className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
          />
        </label>
      </div>

      {formError && (
        <p role="alert" className="rounded-xl border border-danger/55 bg-danger-surface/75 px-3 py-2 text-xs text-text">
          {formError}
        </p>
      )}

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" size="sm" onClick={onClose}>
          Batal
        </Button>
        <Button type="submit" variant="primary" size="sm" isLoading={isSaving}>
          {modalState.mode === "create" ? "Simpan Dunia Baru" : "Simpan Perubahan"}
        </Button>
      </div>
    </form>
  );
}

function ChapterFormModalContent({
  modalState,
  onClose,
  onSaved,
}: {
  modalState: ChapterFormModalState;
  onClose: () => void;
  onSaved: (message: string) => Promise<void>;
}) {
  const initial = modalState.chapter;
  const [order, setOrder] = useState(
    String(initial?.order ?? modalState.defaultOrder),
  );
  const [title, setTitle] = useState(initial?.title ?? "");
  const [topicTag, setTopicTag] = useState(initial?.topicTag ?? "");
  const [publishStatus, setPublishStatus] = useState<AdminPublishStatus>(
    initial?.publishStatus ?? "PUBLISHED",
  );
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setIsSaving(true);

    try {
      const parsedOrder = Number.parseInt(order, 10) || 1;
      if (modalState.mode === "create") {
        await createAdminChapterApi({
          worldId: modalState.worldId,
          order: parsedOrder,
          title: title.trim(),
          topicTag: topicTag.trim(),
          publishStatus,
        });
        await onSaved(
          `Chapter "${title.trim()}" berhasil ditambahkan ke ${modalState.worldName}.`,
        );
      } else if (initial) {
        await updateAdminChapterApi(initial.id, {
          order: parsedOrder,
          title: title.trim(),
          topicTag: topicTag.trim(),
          publishStatus,
        });
        await onSaved(`Chapter "${title.trim()}" berhasil diperbarui.`);
      }
      onClose();
    } catch (err) {
      setFormError(
        isApiClientError(err) || err instanceof Error
          ? err.message
          : "Gagal menyimpan data chapter.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="admin-chapter-order"
            className="block text-xs font-semibold text-text"
          >
            Nomor Urutan Chapter
          </label>
          <input
            id="admin-chapter-order"
            type="number"
            min={1}
            max={50}
            required
            value={order}
            onChange={(e) => setOrder(e.target.value)}
            className="mt-1 w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
          />
        </div>
        <div>
          <label
            htmlFor="admin-chapter-status"
            className="block text-xs font-semibold text-text"
          >
            Status Publikasi
          </label>
          <select
            id="admin-chapter-status"
            value={publishStatus}
            onChange={(e) => setPublishStatus(e.target.value as AdminPublishStatus)}
            className="mt-1 w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
          >
            <option value="PUBLISHED">PUBLISHED (Aktif)</option>
            <option value="DRAFT">DRAFT (Tersembunyi)</option>
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="admin-chapter-title"
          className="block text-xs font-semibold text-text"
        >
          Judul Chapter
        </label>
        <input
          id="admin-chapter-title"
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Mis. Pengenalan Form & Label"
          className="mt-1 w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
        />
      </div>

      <div>
        <label
          htmlFor="admin-chapter-topic"
          className="block text-xs font-semibold text-text"
        >
          Tag Topik
        </label>
        <input
          id="admin-chapter-topic"
          type="text"
          required
          value={topicTag}
          onChange={(e) => setTopicTag(e.target.value)}
          placeholder="Mis. <form>, <label>, <input>"
          className="mt-1 w-full rounded-xl border border-border bg-bg px-3 py-2 font-mono text-xs text-text"
        />
      </div>

      {formError && (
        <p role="alert" className="rounded-xl border border-danger/55 bg-danger-surface/75 px-3 py-2 text-xs text-text">
          {formError}
        </p>
      )}

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" size="sm" onClick={onClose}>
          Batal
        </Button>
        <Button type="submit" variant="primary" size="sm" isLoading={isSaving}>
          {modalState.mode === "create" ? "Tambah Chapter" : "Simpan Chapter"}
        </Button>
      </div>
    </form>
  );
}

/**
 * Panel pengelola Dunia & Chapter beserta proteksi hapus agar tidak merusak progres pengguna.
 */
export function WorldChapterManager({
  worlds,
  onRefresh,
  onSelectLessonTarget,
  onSelectQuestTarget,
}: WorldChapterManagerProps) {
  const [worldModal, setWorldModal] = useState<WorldFormModalState | null>(null);
  const [chapterModal, setChapterModal] =
    useState<ChapterFormModalState | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    chapter: AdminChapterOverview;
    worldName: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  async function handleSaved(message: string) {
    await onRefresh();
    setFeedback({ tone: "success", message });
  }

  async function handleConfirmDeleteChapter() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setFeedback(null);
    try {
      await deleteAdminChapterApi(deleteTarget.chapter.id);
      await onRefresh();
      setFeedback({
        tone: "success",
        message: `Chapter "${deleteTarget.chapter.title}" berhasil dihapus.`,
      });
      setDeleteTarget(null);
    } catch (err) {
      setFeedback({
        tone: "error",
        message:
          err instanceof Error
            ? err.message
            : "Gagal menghapus chapter.",
      });
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-text">
            Daftar Dunia &amp; Chapter ({worlds.length} Dunia)
          </h2>
          <p className="text-xs text-muted">
            Kelola dunia, urutan chapter, status DRAFT/PUBLISHED, dan buka editor Lesson atau Quest secara langsung.
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          size="sm"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={() => setWorldModal({ mode: "create", world: null })}
        >
          Tambah Dunia Baru
        </Button>
      </div>

      {feedback && (
        <div
          role={feedback.tone === "error" ? "alert" : "status"}
          data-testid="admin-world-feedback"
          className={
            feedback.tone === "error"
              ? "flex items-start gap-2.5 rounded-xl border border-danger/55 bg-danger-surface/75 px-4 py-3 text-xs text-text"
              : "flex items-start gap-2.5 rounded-xl border border-primary/50 bg-primary/10 px-4 py-3 text-xs text-text"
          }
        >
          {feedback.tone === "error" ? (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      <div className="space-y-4">
        {worlds.map((world) => (
          <Card
            key={world.id}
            variant="default"
            padding="md"
            className="space-y-4"
            data-testid={`admin-world-card-${world.slug}`}
          >
            <div className="flex flex-col gap-3 border-b border-border pb-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={world.accentTone} pixel>
                    DUNIA 0{world.order}
                  </Badge>
                  <Badge
                    variant={
                      world.publishStatus === "PUBLISHED" ? "primary" : "warning"
                    }
                  >
                    {world.publishStatus}
                  </Badge>
                  <span className="font-mono text-xs text-muted">
                    {world.slug}
                  </span>
                </div>
                <h3 className="flex items-center gap-2 text-base font-extrabold text-text sm:text-lg">
                  <Globe className="h-4 w-4 text-secondary" aria-hidden="true" />
                  {world.name}
                </h3>
                <p className="text-xs text-muted">{world.subtitle}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                  onClick={() => setWorldModal({ mode: "edit", world })}
                >
                  Edit Dunia
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  data-testid={`admin-add-chapter-${world.slug}`}
                  leftIcon={<Plus className="h-3.5 w-3.5" />}
                  onClick={() =>
                    setChapterModal({
                      mode: "create",
                      worldId: world.id,
                      worldName: world.name,
                      chapter: null,
                      defaultOrder:
                        world.chapters.reduce(
                          (max, c) => Math.max(max, c.order),
                          0,
                        ) + 1,
                    })
                  }
                >
                  Tambah Chapter
                </Button>
              </div>
            </div>

            {world.chapters.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border px-4 py-4 text-center text-xs text-muted">
                Belum ada chapter di dunia ini.
              </p>
            ) : (
              <ol className="space-y-2.5">
                {world.chapters.map((chapter) => (
                  <li
                    key={chapter.id}
                    data-testid={`admin-chapter-row-${world.slug}-${chapter.order}`}
                    className="flex flex-col gap-3 rounded-xl border border-border bg-bg/70 p-3.5 lg:flex-row lg:items-center lg:justify-between"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-pixel text-[11px] text-primary">
                          CH 0{chapter.order}
                        </span>
                        <span className="text-sm font-bold text-text">
                          {chapter.title}
                        </span>
                        <StatusBadge
                          status={
                            chapter.publishStatus === "PUBLISHED"
                              ? "available"
                              : "coming_soon"
                          }
                          label={chapter.publishStatus}
                        />
                      </div>
                      <p className="font-mono text-xs text-secondary">
                        {chapter.topicTag}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted">
                        <span>
                          Lesson:{" "}
                          <strong className="text-text">
                            {chapter.lesson
                              ? `${chapter.lesson.publishStatus} (${chapter.lesson.progressCount} selesai)`
                              : "Belum dibuat"}
                          </strong>
                        </span>
                        <span>
                          Quest:{" "}
                          <strong className="text-text">
                            {chapter.quest
                              ? `${chapter.quest.publishStatus} (${chapter.quest.testCaseCount} test · ${chapter.quest.submissionCount} submit)`
                              : "Belum dibuat"}
                          </strong>
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        leftIcon={<BookOpen className="h-3.5 w-3.5" />}
                        onClick={() =>
                          onSelectLessonTarget(
                            chapter.id,
                            chapter.lesson?.id ?? null,
                          )
                        }
                      >
                        {chapter.lesson ? "Edit Lesson" : "Buat Lesson"}
                      </Button>

                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        leftIcon={<Swords className="h-3.5 w-3.5" />}
                        onClick={() =>
                          onSelectQuestTarget(
                            chapter.id,
                            chapter.quest?.id ?? null,
                          )
                        }
                      >
                        {chapter.quest ? "Edit Quest" : "Buat Quest"}
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        aria-label={`Edit Chapter ${chapter.title}`}
                        onClick={() =>
                          setChapterModal({
                            mode: "edit",
                            worldId: world.id,
                            worldName: world.name,
                            chapter,
                            defaultOrder: chapter.order,
                          })
                        }
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        data-testid={`admin-delete-chapter-${world.slug}-${chapter.order}`}
                        aria-label={`Hapus Chapter ${chapter.title}`}
                        onClick={() =>
                          setDeleteTarget({
                            chapter,
                            worldName: world.name,
                          })
                        }
                      >
                        <Trash2 className="h-3.5 w-3.5 text-danger" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </Card>
        ))}
      </div>

      <Dialog
        open={worldModal !== null}
        onClose={() => setWorldModal(null)}
        title={
          worldModal?.mode === "create"
            ? "Tambah Dunia Belajar Baru"
            : `Sunting Dunia: ${worldModal?.world?.name ?? ""}`
        }
        size="lg"
      >
        {worldModal && (
          <WorldFormModalContent
            key={worldModal.world?.id ?? "new-world"}
            modalState={worldModal}
            allWorlds={worlds}
            onClose={() => setWorldModal(null)}
            onSaved={handleSaved}
          />
        )}
      </Dialog>

      <Dialog
        open={chapterModal !== null}
        onClose={() => setChapterModal(null)}
        title={
          chapterModal?.mode === "create"
            ? `Tambah Chapter ke ${chapterModal.worldName}`
            : `Sunting Chapter: ${chapterModal?.chapter?.title ?? ""}`
        }
        size="md"
      >
        {chapterModal && (
          <ChapterFormModalContent
            key={chapterModal.chapter?.id ?? `new-ch-${chapterModal.worldId}`}
            modalState={chapterModal}
            onClose={() => setChapterModal(null)}
            onSaved={handleSaved}
          />
        )}
      </Dialog>

      <Dialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        title="Hapus Chapter ini?"
        description={
          deleteTarget
            ? `${deleteTarget.worldName} · Chapter ${deleteTarget.chapter.order}: ${deleteTarget.chapter.title}`
            : undefined
        }
        size="sm"
        footer={
          <>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setDeleteTarget(null)}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              isLoading={isDeleting}
              data-testid="confirm-delete-chapter-button"
              onClick={() => void handleConfirmDeleteChapter()}
            >
              Ya, Hapus Chapter
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-muted">
          Penghapusan hanya diizinkan jika belum ada progres materi atau
          submission quest dari pengguna pada chapter ini.
        </p>
      </Dialog>
    </div>
  );
}
