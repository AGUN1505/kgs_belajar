"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Eye,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import {
  CharacterDialogue,
  CodeVisualExample,
  ConceptExplanation,
  LearningObjectives,
  StoryIntro,
} from "@/components/lesson";
import { Badge, Button, Card, ErrorState, LoadingState } from "@/components/ui";
import {
  createAdminLessonApi,
  getAdminLessonApi,
  isApiClientError,
  updateAdminLessonApi,
  type AdminLessonDetail,
  type AdminPublishStatus,
  type AdminWorldOverview,
} from "@/lib/api-client";
import type {
  DialogueLine,
  LessonExplanationBlock,
  LessonPracticeOption,
  StoryLesson,
  WorldSlug,
} from "@/types/curriculum";

export interface LessonEditorPanelProps {
  worlds: AdminWorldOverview[];
  initialChapterId: string | null;
  initialLessonId: string | null;
  onRefresh: () => Promise<void>;
}

interface ChapterLessonOption {
  chapterId: string;
  worldSlug: string;
  worldName: string;
  chapterOrder: number;
  chapterTitle: string;
  lessonId: string | null;
  lessonSlug: string | null;
  lessonTitle: string | null;
}

function buildLessonFormDefaults(
  option: ChapterLessonOption,
  loaded: AdminLessonDetail | null,
) {
  const content = loaded?.content ?? {};
  const storyIntro = (content.storyIntro as StoryLesson["storyIntro"] | undefined) ?? {
    settingTag: `${option.worldName.toUpperCase()} · CHAPTER ${option.chapterOrder}`,
    title: `Pengantar ${option.chapterTitle}`,
    narrative:
      "Lengkapi narasi cerita yang mengenalkan konteks penggunaan konsep HTML/CSS pada chapter ini.",
  };
  const dialogue = (content.dialogue as DialogueLine[] | undefined) ?? [
    {
      speaker: "Aria",
      role: "Pemandu Belajar",
      characterId: "aria",
      text: `Selamat datang di materi ${option.chapterTitle}! Mari kita pelajari langkah demi langkah.`,
    },
  ];
  const objectives = (content.objectives as string[] | undefined) ?? [
    `Memahami konsep inti ${option.chapterTitle}.`,
  ];
  const explanations = (content.explanations as LessonExplanationBlock[] | undefined) ?? [
    {
      heading: "Konsep Dasar",
      paragraphs: [
        "Tuliskan penjelasan ringkas dan mudah dipahami bagi pemula di sini.",
      ],
      codeInline: ["<div>"],
      tip: "Gunakan tag HTML yang sesuai dengan makna kontennya.",
    },
  ];
  const codeExample = (content.codeExample as StoryLesson["codeExample"] | undefined) ?? {
    title: `Contoh ${option.chapterTitle}`,
    caption: "Perhatikan struktur kode dan hasil pratinjau di samping.",
    htmlCode: "<section>\n  <h2>Contoh Materi</h2>\n  <p>Konten siap dicoba.</p>\n</section>",
    cssCode: "h2 { color: #69d391; }",
    previewTheme: "dark" as const,
  };
  const quickPractice = (content.quickPractice as StoryLesson["quickPractice"] | undefined) ?? {
    prompt: `Manakah pernyataan yang tepat mengenai ${option.chapterTitle}?`,
    codeSnippet: "",
    options: [
      {
        id: "opt-1",
        label: "Pilihan A (Jawaban Benar)",
        isCode: false,
        isCorrect: true,
        feedback: "Tepat! Pilihan ini sesuai konsep utama materi.",
      },
      {
        id: "opt-2",
        label: "Pilihan B (Pengalih)",
        isCode: false,
        isCorrect: false,
        feedback: "Belum tepat, baca kembali penjelasan di atas.",
      },
    ],
    hint: "Periksa kembali ringkasan pada blok Penjelasan Konsep.",
  };

  return {
    slug: loaded?.slug ?? `lesson-${option.worldSlug}-ch-${option.chapterOrder}`,
    title: loaded?.title ?? option.chapterTitle,
    estimatedMinutes: String(loaded?.estimatedMinutes ?? 6),
    xpReward: String(loaded?.xpReward ?? 10),
    publishStatus: (loaded?.publishStatus ?? "DRAFT") as AdminPublishStatus,
    storyIntro,
    dialogue,
    objectivesText: objectives.join("\n"),
    explanations,
    codeExample,
    quickPractice,
  };
}

function LessonEditorFormBody({
  option,
  loadedLesson,
  onSaved,
}: {
  option: ChapterLessonOption;
  loadedLesson: AdminLessonDetail | null;
  onSaved: (lesson: AdminLessonDetail, msg: string) => Promise<void>;
}) {
  const defaults = buildLessonFormDefaults(option, loadedLesson);

  const [showPreview, setShowPreview] = useState(false);
  const [slug, setSlug] = useState(defaults.slug);
  const [title, setTitle] = useState(defaults.title);
  const [estimatedMinutes, setEstimatedMinutes] = useState(
    defaults.estimatedMinutes,
  );
  const [xpReward, setXpReward] = useState(defaults.xpReward);
  const [publishStatus, setPublishStatus] = useState<AdminPublishStatus>(
    defaults.publishStatus,
  );

  const [settingTag, setSettingTag] = useState(defaults.storyIntro.settingTag);
  const [introTitle, setIntroTitle] = useState(defaults.storyIntro.title);
  const [introNarrative, setIntroNarrative] = useState(
    defaults.storyIntro.narrative,
  );

  const [dialogue, setDialogue] = useState<DialogueLine[]>(defaults.dialogue);
  const [objectivesText, setObjectivesText] = useState(defaults.objectivesText);
  const [explanations, setExplanations] = useState<LessonExplanationBlock[]>(
    defaults.explanations,
  );

  const [exampleTitle, setExampleTitle] = useState(defaults.codeExample.title);
  const [exampleCaption, setExampleCaption] = useState(
    defaults.codeExample.caption,
  );
  const [exampleHtml, setExampleHtml] = useState(defaults.codeExample.htmlCode);
  const [exampleCss, setExampleCss] = useState(
    defaults.codeExample.cssCode ?? "",
  );
  const [exampleTheme, setExampleTheme] = useState<"dark" | "light">(
    defaults.codeExample.previewTheme ?? "dark",
  );

  const [quizPrompt, setQuizPrompt] = useState(defaults.quickPractice.prompt);
  const [quizSnippet, setQuizSnippet] = useState(
    defaults.quickPractice.codeSnippet ?? "",
  );
  const [quizHint, setQuizHint] = useState(defaults.quickPractice.hint);
  const [quizOptions, setQuizOptions] = useState<LessonPracticeOption[]>(
    defaults.quickPractice.options.map((o) => ({ ...o })),
  );

  const [isSaving, setIsSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);

  const objectivesList = objectivesText
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const previewLesson: StoryLesson = {
    slug: slug.trim() || "preview-lesson",
    questSlug: loadedLesson?.quest?.slug ?? "",
    questTitle: loadedLesson?.quest?.title ?? "Coding Quest Terkait",
    worldSlug: option.worldSlug as WorldSlug,
    worldName: option.worldName,
    chapterOrder: option.chapterOrder,
    title: title.trim() || "Pratinjau Lesson",
    estimatedMinutes: Number.parseInt(estimatedMinutes, 10) || 6,
    xpReward: Number.parseInt(xpReward, 10) || 10,
    storyIntro: {
      settingTag: settingTag.trim(),
      title: introTitle.trim(),
      narrative: introNarrative.trim(),
    },
    dialogue,
    objectives: objectivesList,
    explanations,
    codeExample: {
      title: exampleTitle.trim(),
      caption: exampleCaption.trim(),
      htmlCode: exampleHtml,
      cssCode: exampleCss.trim() || undefined,
      previewTheme: exampleTheme,
    },
    quickPractice: {
      prompt: quizPrompt.trim(),
      codeSnippet: quizSnippet.trim() || undefined,
      options: quizOptions,
      hint: quizHint.trim(),
    },
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setStatusMsg(null);

    const contentPayload = {
      storyIntro: previewLesson.storyIntro,
      dialogue: dialogue.map((d) => ({
        speaker: d.speaker.trim(),
        role: d.role.trim(),
        characterId: d.characterId,
        text: d.text.trim(),
      })),
      objectives: objectivesList,
      explanations: explanations.map((ex) => ({
        heading: ex.heading.trim(),
        paragraphs: ex.paragraphs.map((p) => p.trim()).filter(Boolean),
        ...(ex.codeInline && ex.codeInline.length > 0
          ? { codeInline: ex.codeInline }
          : {}),
        ...(ex.tip?.trim() ? { tip: ex.tip.trim() } : {}),
      })),
      codeExample: {
        title: exampleTitle.trim(),
        caption: exampleCaption.trim(),
        htmlCode: exampleHtml,
        ...(exampleCss.trim() ? { cssCode: exampleCss } : {}),
        previewTheme: exampleTheme,
      },
      quickPractice: {
        prompt: quizPrompt.trim(),
        ...(quizSnippet.trim() ? { codeSnippet: quizSnippet } : {}),
        options: quizOptions.map((o) => ({
          id: o.id.trim(),
          label: o.label.trim(),
          ...(o.isCode ? { isCode: true } : {}),
          isCorrect: o.isCorrect,
          feedback: o.feedback.trim(),
        })),
        hint: quizHint.trim(),
      },
    };

    try {
      if (loadedLesson) {
        const res = await updateAdminLessonApi(loadedLesson.id, {
          slug: slug.trim(),
          title: title.trim(),
          estimatedMinutes: Number.parseInt(estimatedMinutes, 10) || 6,
          xpReward: Number.parseInt(xpReward, 10) || 10,
          content: contentPayload,
          publishStatus,
        });
        await onSaved(
          res.lesson,
          `Story Lesson "${res.lesson.title}" berhasil diperbarui (${res.lesson.publishStatus}).`,
        );
        setStatusMsg({
          tone: "success",
          text: "Perubahan Story Lesson berhasil disimpan ke database.",
        });
      } else {
        const res = await createAdminLessonApi({
          chapterId: option.chapterId,
          slug: slug.trim(),
          title: title.trim(),
          estimatedMinutes: Number.parseInt(estimatedMinutes, 10) || 6,
          xpReward: Number.parseInt(xpReward, 10) || 10,
          content: contentPayload,
          publishStatus,
        });
        await onSaved(
          res.lesson,
          `Story Lesson baru "${res.lesson.title}" berhasil dibuat.`,
        );
        setStatusMsg({
          tone: "success",
          text: "Story Lesson baru berhasil dibuat di database.",
        });
      }
    } catch (err) {
      setStatusMsg({
        tone: "error",
        text:
          isApiClientError(err) || err instanceof Error
            ? err.message
            : "Gagal menyimpan Story Lesson.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">
            {option.worldName} · Ch {option.chapterOrder}
          </Badge>
          {loadedLesson && (
            <Badge variant="neutral">
              {loadedLesson.progressCount} pengguna selesai
            </Badge>
          )}
        </div>

        <Button
          type="button"
          variant={showPreview ? "primary" : "secondary"}
          size="sm"
          data-testid="toggle-lesson-preview-btn"
          leftIcon={<Eye className="h-4 w-4" />}
          onClick={() => setShowPreview((prev) => !prev)}
        >
          {showPreview ? "Kembali ke Form Editor" : "Pratinjau Story Lesson"}
        </Button>
      </div>

      {showPreview ? (
        <div
          className="space-y-6 rounded-2xl border border-secondary/50 bg-bg/70 p-4 sm:p-6"
          data-testid="admin-lesson-preview-panel"
        >
          <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
            <Badge variant="purple" pixel>
              MODE PRATINJAU ADMIN ({publishStatus})
            </Badge>
            <span className="text-xs text-muted">
              Simulasi tampilan siswa sebelum disimpan/dipublish
            </span>
          </div>

          <StoryIntro lesson={previewLesson} />
          <CharacterDialogue dialogue={previewLesson.dialogue} />
          <LearningObjectives objectives={previewLesson.objectives} />
          <ConceptExplanation explanations={previewLesson.explanations} />
          <CodeVisualExample example={previewLesson.codeExample} />

          <Card variant="default" padding="md" className="space-y-3">
            <h3 className="text-base font-bold text-text">
              Pratinjau Latihan Singkat (Read-Only)
            </h3>
            <p className="text-sm text-text">{previewLesson.quickPractice.prompt}</p>
            <ul className="space-y-2">
              {previewLesson.quickPractice.options.map((opt) => (
                <li
                  key={opt.id}
                  className={
                    opt.isCorrect
                      ? "rounded-xl border border-primary/55 bg-success-surface/55 px-3 py-2 text-xs text-text"
                      : "rounded-xl border border-border bg-surface px-3 py-2 text-xs text-muted"
                  }
                >
                  <strong className="text-text">{opt.label}</strong>{" "}
                  {opt.isCorrect && <Badge variant="primary">Jawaban Benar</Badge>}
                  <p className="mt-1">{opt.feedback}</p>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <Card variant="default" padding="md" className="space-y-3">
            <h3 className="text-sm font-bold text-text">Metadata Materi</h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <label className="block space-y-1 sm:col-span-2">
                <span className="block text-xs font-semibold text-text">
                  Judul Lesson
                </span>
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
                  Slug URL
                </span>
                <input
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  disabled={Boolean(loadedLesson && loadedLesson.progressCount > 0)}
                  className="w-full rounded-xl border border-border bg-bg px-3 py-2 font-mono text-xs text-text disabled:opacity-60"
                />
              </label>
              <label className="block space-y-1">
                <span className="block text-xs font-semibold text-text">
                  Status Publikasi
                </span>
                <select
                  value={publishStatus}
                  onChange={(e) =>
                    setPublishStatus(e.target.value as AdminPublishStatus)
                  }
                  className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
                >
                  <option value="DRAFT">DRAFT</option>
                  <option value="PUBLISHED">PUBLISHED</option>
                </select>
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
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
                  Hadiah XP Selesai Lesson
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
          </Card>

          <Card variant="default" padding="md" className="space-y-3">
            <h3 className="text-sm font-bold text-text">Pengantar Cerita &amp; Tujuan</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="block text-xs font-semibold text-text">Tag Latar</span>
                <input
                  type="text"
                  required
                  value={settingTag}
                  onChange={(e) => setSettingTag(e.target.value)}
                  className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
                />
              </label>
              <label className="block space-y-1">
                <span className="block text-xs font-semibold text-text">Judul Cerita</span>
                <input
                  type="text"
                  required
                  value={introTitle}
                  onChange={(e) => setIntroTitle(e.target.value)}
                  className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
                />
              </label>
            </div>
            <label className="block space-y-1">
              <span className="block text-xs font-semibold text-text">Narasi Pengantar</span>
              <textarea
                rows={2}
                required
                value={introNarrative}
                onChange={(e) => setIntroNarrative(e.target.value)}
                className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
              />
            </label>
            <label className="block space-y-1">
              <span className="block text-xs font-semibold text-text">
                Tujuan Pembelajaran (1 poin per baris)
              </span>
              <textarea
                rows={3}
                required
                value={objectivesText}
                onChange={(e) => setObjectivesText(e.target.value)}
                className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
              />
            </label>
          </Card>

          <Card variant="default" padding="md" className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-text">
                Dialog Pemandu ({dialogue.length})
              </h3>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                leftIcon={<Plus className="h-3.5 w-3.5" />}
                onClick={() =>
                  setDialogue((prev) => [
                    ...prev,
                    {
                      speaker: "Aria",
                      role: "Pemandu HTML Village",
                      characterId: "aria",
                      text: "Tambahkan percakapan baru...",
                    },
                  ])
                }
              >
                Tambah Baris Dialog
              </Button>
            </div>

            <div className="space-y-2.5">
              {dialogue.map((line, index) => (
                <div
                  key={index}
                  className="space-y-2 rounded-xl border border-border bg-bg/60 p-3"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label={`Karakter dialog baris ${index + 1}`}
                      value={line.characterId}
                      onChange={(e) =>
                        setDialogue((prev) =>
                          prev.map((d, i) =>
                            i === index
                              ? {
                                  ...d,
                                  characterId: e.target.value as "aria" | "bima",
                                }
                              : d,
                          ),
                        )
                      }
                      className="rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-text"
                    >
                      <option value="aria">Aria</option>
                      <option value="bima">Bima</option>
                    </select>
                    <input
                      type="text"
                      aria-label={`Nama pembicara baris ${index + 1}`}
                      value={line.speaker}
                      onChange={(e) =>
                        setDialogue((prev) =>
                          prev.map((d, i) =>
                            i === index ? { ...d, speaker: e.target.value } : d,
                          ),
                        )
                      }
                      placeholder="Pembicara"
                      className="w-32 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-text"
                    />
                    <input
                      type="text"
                      aria-label={`Peran pembicara baris ${index + 1}`}
                      value={line.role}
                      onChange={(e) =>
                        setDialogue((prev) =>
                          prev.map((d, i) =>
                            i === index ? { ...d, role: e.target.value } : d,
                          ),
                        )
                      }
                      placeholder="Peran"
                      className="flex-1 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-text"
                    />
                    {dialogue.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        aria-label="Hapus baris dialog"
                        onClick={() =>
                          setDialogue((prev) => prev.filter((_, i) => i !== index))
                        }
                      >
                        <Trash2 className="h-3.5 w-3.5 text-danger" />
                      </Button>
                    )}
                  </div>
                  <textarea
                    rows={2}
                    aria-label={`Teks dialog baris ${index + 1}`}
                    value={line.text}
                    onChange={(e) =>
                      setDialogue((prev) =>
                        prev.map((d, i) =>
                          i === index ? { ...d, text: e.target.value } : d,
                        ),
                      )
                    }
                    className="w-full rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-text"
                  />
                </div>
              ))}
            </div>
          </Card>

          <Card variant="default" padding="md" className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-text">
                Blok Penjelasan Konsep ({explanations.length})
              </h3>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                leftIcon={<Plus className="h-3.5 w-3.5" />}
                onClick={() =>
                  setExplanations((prev) => [
                    ...prev,
                    {
                      heading: "Bagian Penjelasan Baru",
                      paragraphs: ["Paragraf penjelasan materi."],
                      codeInline: [],
                    },
                  ])
                }
              >
                Tambah Blok
              </Button>
            </div>

            {explanations.map((block, index) => (
              <div
                key={index}
                className="space-y-2 rounded-xl border border-border bg-bg/60 p-3"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    aria-label={`Judul blok penjelasan ${index + 1}`}
                    value={block.heading}
                    onChange={(e) =>
                      setExplanations((prev) =>
                        prev.map((b, i) =>
                          i === index ? { ...b, heading: e.target.value } : b,
                        ),
                      )
                    }
                    className="flex-1 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-semibold text-text"
                  />
                  {explanations.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`Hapus blok penjelasan ${index + 1}`}
                      onClick={() =>
                        setExplanations((prev) =>
                          prev.filter((_, i) => i !== index),
                        )
                      }
                    >
                      <Trash2 className="h-3.5 w-3.5 text-danger" />
                    </Button>
                  )}
                </div>
                <textarea
                  rows={2}
                  aria-label={`Paragraf blok penjelasan ${index + 1}`}
                  value={block.paragraphs.join("\n")}
                  onChange={(e) =>
                    setExplanations((prev) =>
                      prev.map((b, i) =>
                        i === index
                          ? { ...b, paragraphs: e.target.value.split("\n") }
                          : b,
                      ),
                    )
                  }
                  placeholder="Satu paragraf per baris"
                  className="w-full rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-text"
                />
                <input
                  type="text"
                  aria-label={`Tips blok penjelasan ${index + 1}`}
                  value={block.tip ?? ""}
                  onChange={(e) =>
                    setExplanations((prev) =>
                      prev.map((b, i) =>
                        i === index ? { ...b, tip: e.target.value } : b,
                      ),
                    )
                  }
                  placeholder="Tips pemula (opsional)"
                  className="w-full rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-text"
                />
              </div>
            ))}
          </Card>

          <Card variant="default" padding="md" className="space-y-3">
            <h3 className="text-sm font-bold text-text">Contoh Kode &amp; Pratinjau</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="block text-xs font-semibold text-text">Judul Contoh</span>
                <input
                  type="text"
                  required
                  value={exampleTitle}
                  onChange={(e) => setExampleTitle(e.target.value)}
                  className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
                />
              </label>
              <label className="block space-y-1">
                <span className="block text-xs font-semibold text-text">Tema Preview</span>
                <select
                  value={exampleTheme}
                  onChange={(e) =>
                    setExampleTheme(e.target.value as "dark" | "light")
                  }
                  className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
                >
                  <option value="dark">Dark</option>
                  <option value="light">Light</option>
                </select>
              </label>
            </div>
            <label className="block space-y-1">
              <span className="block text-xs font-semibold text-text">Keterangan Contoh</span>
              <input
                type="text"
                required
                value={exampleCaption}
                onChange={(e) => setExampleCaption(e.target.value)}
                className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
              />
            </label>
            <div className="grid gap-3 lg:grid-cols-2">
              <label className="block space-y-1">
                <span className="block text-xs font-semibold text-text">Contoh HTML</span>
                <textarea
                  rows={5}
                  required
                  value={exampleHtml}
                  onChange={(e) => setExampleHtml(e.target.value)}
                  className="w-full rounded-xl border border-border bg-bg p-3 font-mono text-xs text-secondary"
                />
              </label>
              <label className="block space-y-1">
                <span className="block text-xs font-semibold text-text">
                  Contoh CSS (Opsional)
                </span>
                <textarea
                  rows={5}
                  value={exampleCss}
                  onChange={(e) => setExampleCss(e.target.value)}
                  className="w-full rounded-xl border border-border bg-bg p-3 font-mono text-xs text-primary"
                />
              </label>
            </div>
          </Card>

          <Card variant="default" padding="md" className="space-y-3">
            <h3 className="text-sm font-bold text-text">
              Latihan Singkat (Minimal 2 Opsi &amp; 1 Jawaban Benar)
            </h3>
            <label className="block space-y-1">
              <span className="block text-xs font-semibold text-text">Pertanyaan Kuis</span>
              <input
                type="text"
                required
                value={quizPrompt}
                onChange={(e) => setQuizPrompt(e.target.value)}
                className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
              />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1">
                <span className="block text-xs font-semibold text-text">
                  Cuplikan Kode Soal (Opsional)
                </span>
                <textarea
                  rows={2}
                  value={quizSnippet}
                  onChange={(e) => setQuizSnippet(e.target.value)}
                  className="w-full rounded-xl border border-border bg-bg px-3 py-2 font-mono text-xs text-text"
                />
              </label>
              <label className="block space-y-1">
                <span className="block text-xs font-semibold text-text">Petunjuk Jawaban</span>
                <textarea
                  rows={2}
                  required
                  value={quizHint}
                  onChange={(e) => setQuizHint(e.target.value)}
                  className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
                />
              </label>
            </div>

            <div className="space-y-2">
              {quizOptions.map((opt, idx) => (
                <div
                  key={opt.id}
                  className="space-y-2 rounded-xl border border-border bg-bg/60 p-3 text-xs"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="flex items-center gap-1.5 font-semibold text-text">
                      <input
                        type="checkbox"
                        aria-label={`Tandai pilihan ${idx + 1} benar`}
                        checked={opt.isCorrect}
                        onChange={(e) =>
                          setQuizOptions((prev) =>
                            prev.map((o, i) =>
                              i === idx ? { ...o, isCorrect: e.target.checked } : o,
                            ),
                          )
                        }
                      />
                      Benar
                    </label>
                    <input
                      type="text"
                      aria-label={`Teks pilihan jawaban ${idx + 1}`}
                      value={opt.label}
                      onChange={(e) =>
                        setQuizOptions((prev) =>
                          prev.map((o, i) =>
                            i === idx ? { ...o, label: e.target.value } : o,
                          ),
                        )
                      }
                      className="flex-1 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-text"
                    />
                  </div>
                  <input
                    type="text"
                    aria-label={`Feedback pilihan jawaban ${idx + 1}`}
                    value={opt.feedback}
                    onChange={(e) =>
                      setQuizOptions((prev) =>
                        prev.map((o, i) =>
                          i === idx ? { ...o, feedback: e.target.value } : o,
                        ),
                      )
                    }
                    placeholder="Feedback untuk pilihan ini"
                    className="w-full rounded-lg border border-border bg-surface px-2.5 py-1.5 text-muted"
                  />
                </div>
              ))}
            </div>
          </Card>

          {statusMsg && (
            <div
              role={statusMsg.tone === "error" ? "alert" : "status"}
              data-testid="admin-lesson-feedback"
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

          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isSaving}
              leftIcon={<Save className="h-4 w-4" />}
            >
              {loadedLesson ? "Simpan Perubahan Lesson" : "Simpan Lesson Baru"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

/**
 * Panel CRUD Story Lesson + mode Preview sebelum publish.
 */
export function LessonEditorPanel({
  worlds,
  initialChapterId,
  initialLessonId,
  onRefresh,
}: LessonEditorPanelProps) {
  const options: ChapterLessonOption[] = worlds.flatMap((world) =>
    world.chapters.map((ch) => ({
      chapterId: ch.id,
      worldSlug: world.slug,
      worldName: world.name,
      chapterOrder: ch.order,
      chapterTitle: ch.title,
      lessonId: ch.lesson?.id ?? null,
      lessonSlug: ch.lesson?.slug ?? null,
      lessonTitle: ch.lesson?.title ?? null,
    })),
  );

  const defaultSelectedChapterId =
    initialChapterId ??
    (initialLessonId
      ? options.find((o) => o.lessonId === initialLessonId)?.chapterId
      : undefined) ??
    options[0]?.chapterId ??
    "";

  const [selectedChapterId, setSelectedChapterId] = useState(
    defaultSelectedChapterId,
  );
  const [loadedState, setLoadedState] = useState<{
    lessonId: string;
    detail: AdminLessonDetail | null;
    error: string | null;
  } | null>(null);

  const activeOption =
    options.find((o) => o.chapterId === selectedChapterId) ?? options[0] ?? null;
  const activeLessonId = activeOption?.lessonId ?? null;

  useEffect(() => {
    if (!activeLessonId) {
      return;
    }

    let cancelled = false;
    const targetId = activeLessonId;

    async function loadDetail() {
      try {
        const res = await getAdminLessonApi(targetId);
        if (cancelled) return;
        setLoadedState({
          lessonId: targetId,
          detail: res.lesson,
          error: null,
        });
      } catch (err) {
        if (cancelled) return;
        setLoadedState({
          lessonId: targetId,
          detail: null,
          error:
            err instanceof Error
              ? err.message
              : "Gagal memuat detail Story Lesson.",
        });
      }
    }

    void loadDetail();
    return () => {
      cancelled = true;
    };
  }, [activeLessonId]);

  if (!activeOption) {
    return (
      <Card variant="default" padding="md">
        <p className="text-sm text-muted">
          Belum ada chapter tersedia. Buat chapter terlebih dahulu pada tab Dunia &amp; Chapter.
        </p>
      </Card>
    );
  }

  const isLoadingDetail =
    activeLessonId !== null && loadedState?.lessonId !== activeLessonId;
  const loadError =
    activeLessonId !== null && loadedState?.lessonId === activeLessonId
      ? loadedState.error
      : null;
  const currentLesson =
    activeLessonId !== null && loadedState?.lessonId === activeLessonId
      ? loadedState.detail
      : null;

  return (
    <div className="space-y-4">
      <Card variant="default" padding="md" className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex-1 space-y-1">
          <label
            htmlFor="admin-lesson-selector"
            className="flex items-center gap-1.5 text-xs font-bold text-text"
          >
            <BookOpen className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
            Pilih Chapter / Story Lesson
          </label>
          <select
            id="admin-lesson-selector"
            value={activeOption.chapterId}
            onChange={(e) => setSelectedChapterId(e.target.value)}
            className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-xs text-text"
          >
            {options.map((opt) => (
              <option key={opt.chapterId} value={opt.chapterId}>
                {opt.worldName} · Ch {opt.chapterOrder} ({opt.chapterTitle}) —{" "}
                {opt.lessonTitle ? `Edit: ${opt.lessonTitle}` : "Buat Lesson Baru"}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {isLoadingDetail ? (
        <LoadingState variant="panel" label="Memuat konten Story Lesson..." />
      ) : loadError ? (
        <ErrorState title="Gagal memuat detail Lesson" message={loadError} />
      ) : (
        <LessonEditorFormBody
          key={`${activeOption.chapterId}:${currentLesson?.id ?? "new"}`}
          option={activeOption}
          loadedLesson={currentLesson}
          onSaved={async (saved) => {
            setLoadedState({
              lessonId: saved.id,
              detail: saved,
              error: null,
            });
            await onRefresh();
          }}
        />
      )}
    </div>
  );
}
