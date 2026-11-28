"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Globe,
  Lock,
  LogIn,
  Shield,
  Swords,
} from "lucide-react";
import { usePlayerPreview } from "@/components/hud";
import {
  Badge,
  ButtonLink,
  Card,
  ErrorState,
  LoadingState,
  SectionContainer,
  Tabs,
  type TabItem,
} from "@/components/ui";
import { getAdminWorldsApi, type AdminWorldOverview } from "@/lib/api-client";
import { LessonEditorPanel } from "./lesson-editor-panel";
import { QuestEditorPanel } from "./quest-editor-panel";
import { WorldChapterManager } from "./world-chapter-manager";

type AdminTabId = "worlds" | "lessons" | "quests";

/**
 * Orkestrator Admin Panel (`/admin`) yang memvalidasi role ADMIN dan menyediakan CRUD Dunia, Chapter, Lesson, Quest, & Test Cases.
 */
export function AdminWorkspace() {
  const { authStatus, mode, user, apiError, retrySync } = usePlayerPreview();

  const [activeTab, setActiveTab] = useState<AdminTabId>("worlds");
  const [selectedChapterForLesson, setSelectedChapterForLesson] = useState<{
    chapterId: string | null;
    lessonId: string | null;
    seq: number;
  }>({ chapterId: null, lessonId: null, seq: 0 });
  const [selectedChapterForQuest, setSelectedChapterForQuest] = useState<{
    chapterId: string | null;
    questId: string | null;
    seq: number;
  }>({ chapterId: null, questId: null, seq: 0 });

  const [reloadTick, setReloadTick] = useState(0);
  const [adminData, setAdminData] = useState<{
    loadedKey: string;
    worlds: AdminWorldOverview[];
    error: string | null;
  } | null>(null);

  const isAdmin =
    authStatus === "ready" &&
    mode === "authenticated" &&
    user?.role === "ADMIN";
  const fetchKey = isAdmin ? `${user.id}:${reloadTick}` : null;

  useEffect(() => {
    if (!fetchKey) {
      return;
    }

    let cancelled = false;
    const key = fetchKey;

    async function fetchAdminCatalog() {
      try {
        const res = await getAdminWorldsApi();
        if (cancelled) return;
        setAdminData({
          loadedKey: key,
          worlds: res.worlds,
          error: null,
        });
      } catch (err) {
        if (cancelled) return;
        setAdminData({
          loadedKey: key,
          worlds: [],
          error:
            err instanceof Error
              ? err.message
              : "Gagal memuat data katalog Admin CMS.",
        });
      }
    }

    void fetchAdminCatalog();
    return () => {
      cancelled = true;
    };
  }, [fetchKey]);

  const handleRefresh = useCallback(async () => {
    const res = await getAdminWorldsApi();
    if (user) {
      setAdminData({
        loadedKey: `${user.id}:${reloadTick}`,
        worlds: res.worlds,
        error: null,
      });
    }
  }, [reloadTick, user]);

  const isLoadingAdmin = fetchKey !== null && adminData?.loadedKey !== fetchKey;
  const adminError =
    fetchKey !== null && adminData?.loadedKey === fetchKey
      ? adminData.error
      : null;
  const worlds =
    fetchKey !== null && adminData?.loadedKey === fetchKey
      ? adminData.worlds
      : [];

  const totalChapters = worlds.reduce((acc, w) => acc + w.chapters.length, 0);
  const totalLessons = worlds.reduce(
    (acc, w) => acc + w.chapters.filter((c) => Boolean(c.lesson)).length,
    0,
  );
  const totalQuests = worlds.reduce(
    (acc, w) => acc + w.chapters.filter((c) => Boolean(c.quest)).length,
    0,
  );

  const tabItems: TabItem[] = [
    {
      id: "worlds",
      label: "Dunia & Chapter",
      icon: <Globe className="h-4 w-4" />,
      badge: `${worlds.length}`,
      content: (
        <WorldChapterManager
          worlds={worlds}
          onRefresh={handleRefresh}
          onSelectLessonTarget={(chapterId, lessonId) => {
            setSelectedChapterForLesson((prev) => ({
              chapterId,
              lessonId,
              seq: prev.seq + 1,
            }));
            setActiveTab("lessons");
          }}
          onSelectQuestTarget={(chapterId, questId) => {
            setSelectedChapterForQuest((prev) => ({
              chapterId,
              questId,
              seq: prev.seq + 1,
            }));
            setActiveTab("quests");
          }}
        />
      ),
    },
    {
      id: "lessons",
      label: "Story Lesson & Preview",
      icon: <BookOpen className="h-4 w-4" />,
      badge: `${totalLessons}`,
      content: (
        <LessonEditorPanel
          key={`lesson-panel-${selectedChapterForLesson.seq}`}
          worlds={worlds}
          initialChapterId={selectedChapterForLesson.chapterId}
          initialLessonId={selectedChapterForLesson.lessonId}
          onRefresh={handleRefresh}
        />
      ),
    },
    {
      id: "quests",
      label: "Coding Quest, Test Cases & Preview",
      icon: <Swords className="h-4 w-4" />,
      badge: `${totalQuests}`,
      content: (
        <QuestEditorPanel
          key={`quest-panel-${selectedChapterForQuest.seq}`}
          worlds={worlds}
          initialChapterId={selectedChapterForQuest.chapterId}
          initialQuestId={selectedChapterForQuest.questId}
          onRefresh={handleRefresh}
        />
      ),
    },
  ];

  return (
    <SectionContainer spacing="md" className="space-y-6 sm:space-y-8">
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="purple" pixel icon={<Shield className="h-3 w-3" />}>
              ADMIN CMS
            </Badge>
            {isAdmin && (
              <Badge variant="primary" className="font-mono text-[11px]">
                {user.email} · {user.role}
              </Badge>
            )}
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-text sm:text-3xl">
            Panel Manajemen Kurikulum
          </h1>
          <p className="max-w-2xl text-sm text-muted sm:text-base">
            Kelola dunia belajar, chapter, Story Lesson, Coding Quest, test case evaluator, serta pratinjau sebelum dipublikasikan.
          </p>
        </div>

        <ButtonLink
          href="/dashboard"
          variant="secondary"
          size="sm"
          leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
        >
          Kembali ke Dashboard
        </ButtonLink>
      </div>

      {authStatus === "loading" ? (
        <LoadingState variant="panel" label="Memeriksa hak akses Admin CMS..." />
      ) : authStatus === "error" ? (
        <ErrorState
          title="Gagal memeriksa sesi Admin"
          message={
            apiError || "Tidak dapat terhubung ke server. Silakan coba lagi."
          }
          onRetry={() => void retrySync()}
        />
      ) : mode !== "authenticated" ? (
        <Card
          variant="pixel-framed"
          padding="lg"
          className="space-y-4"
          data-testid="admin-auth-required"
        >
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-warning" aria-hidden="true" />
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-text">
                Masuk sebagai Admin Diperlukan
              </h2>
              <p className="text-sm text-muted">
                Halaman Admin CMS hanya tersedia untuk akun terdaftar dengan role{" "}
                <code className="font-mono text-text">ADMIN</code>.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <ButtonLink
              href="/login?next=%2Fadmin"
              variant="primary"
              size="sm"
              leftIcon={<LogIn className="h-4 w-4" aria-hidden="true" />}
            >
              Masuk Akun Admin
            </ButtonLink>
            <ButtonLink href="/dashboard" variant="secondary" size="sm">
              Kembali ke Dashboard
            </ButtonLink>
          </div>
        </Card>
      ) : user?.role !== "ADMIN" ? (
        <Card
          variant="pixel-framed"
          padding="lg"
          className="space-y-4 border-danger/55 bg-danger-surface/40"
          data-testid="admin-forbidden-card"
        >
          <div className="flex items-start gap-3">
            <Shield className="mt-0.5 h-5 w-5 shrink-0 text-danger" aria-hidden="true" />
            <div className="space-y-1">
              <Badge variant="danger">403 · AKSES DITOLAK</Badge>
              <h2 className="pt-1 text-lg font-bold text-text">
                Halaman Ini Khusus Kurator / Admin
              </h2>
              <p className="text-sm text-muted">
                Akun Anda ({user?.email}) memiliki role{" "}
                <code className="font-mono text-text">{user?.role}</code> dan
                tidak berwenang mengubah kurikulum.
              </p>
            </div>
          </div>
          <ButtonLink href="/dashboard" variant="primary" size="sm">
            Kembali ke Area Belajar
          </ButtonLink>
        </Card>
      ) : isLoadingAdmin ? (
        <LoadingState variant="panel" label="Memuat katalog kurikulum Admin CMS..." />
      ) : adminError ? (
        <ErrorState
          title="Gagal memuat Admin CMS"
          message={adminError}
          onRetry={() => setReloadTick((prev) => prev + 1)}
        />
      ) : (
        <div className="space-y-6" data-testid="admin-cms-workspace">
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Card variant="default" padding="sm">
              <dt className="text-xs text-muted">Dunia Belajar</dt>
              <dd className="mt-1 text-xl font-extrabold text-text">{worlds.length}</dd>
            </Card>
            <Card variant="default" padding="sm">
              <dt className="text-xs text-muted">Total Chapter</dt>
              <dd className="mt-1 text-xl font-extrabold text-text">{totalChapters}</dd>
            </Card>
            <Card variant="default" padding="sm">
              <dt className="text-xs text-muted">Story Lesson</dt>
              <dd className="mt-1 text-xl font-extrabold text-text">{totalLessons}</dd>
            </Card>
            <Card variant="default" padding="sm">
              <dt className="text-xs text-muted">Coding Quest</dt>
              <dd className="mt-1 text-xl font-extrabold text-text">{totalQuests}</dd>
            </Card>
          </dl>

          <Tabs
            ariaLabel="Navigasi panel Admin CMS"
            items={tabItems}
            value={activeTab}
            onValueChange={(nextId) => setActiveTab(nextId as AdminTabId)}
          />
        </div>
      )}
    </SectionContainer>
  );
}
