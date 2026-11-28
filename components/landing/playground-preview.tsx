"use client";

import { useState } from "react";
import { Code2, Eye, FileCode2, ListChecks, RotateCcw, ShieldCheck, Sparkles } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  SectionContainer,
  StatusBadge,
  Tabs,
  type TabItem,
} from "@/components/ui";
import {
  buildSafePreviewDocument,
  PLAYGROUND_PREVIEW_PRESETS,
} from "@/data/landing";
import { cn } from "@/lib/cn";

type PreviewMode = "starter" | "completed";

/**
 * Pratinjau Coding Playground HTML & CSS ringan pada Landing Page tanpa memuat bundle editor penuh.
 */
export function PlaygroundPreview() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    PLAYGROUND_PREVIEW_PRESETS[0].id,
  );
  const [mode, setMode] = useState<PreviewMode>("starter");
  const [mobileTab, setMobileTab] = useState<string>("instruksi");

  const activePreset =
    PLAYGROUND_PREVIEW_PRESETS.find((item) => item.id === selectedPresetId) ??
    PLAYGROUND_PREVIEW_PRESETS[0];

  const activeCss =
    mode === "completed" ? activePreset.completedCss : activePreset.starterCss;
  const previewSrcDoc = buildSafePreviewDocument(activePreset.htmlCode, activeCss);

  function handlePresetSelect(presetId: string) {
    setSelectedPresetId(presetId);
    setMode("starter");
  }

  const instructionsPanel = (
    <Card variant="default" padding="sm" className="flex h-full flex-col justify-between gap-4">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="purple" pixel>
            {activePreset.worldLabel}
          </Badge>
          <Badge variant="gold" pixel icon={<Sparkles className="h-3 w-3" />}>
            +{activePreset.xpReward} XP
          </Badge>
        </div>

        <div className="space-y-1.5">
          <h3 className="text-base font-bold text-text">{activePreset.title}</h3>
          <p className="text-sm leading-relaxed text-muted">{activePreset.questBrief}</p>
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-bold uppercase tracking-wider text-secondary">
            Kriteria Evaluasi Quest
          </p>
          <ul className="space-y-2.5">
            {activePreset.criteria.map((criterion) => {
              const passed =
                mode === "completed"
                  ? criterion.passedInCompleted
                  : criterion.passedInStarter;

              return (
                <li
                  key={criterion.id}
                  className="rounded-xl border border-border bg-bg/75 p-3 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StatusBadge
                      status={passed ? "passed" : "failed"}
                      label={passed ? "Lulus" : "Belum Lulus"}
                    />
                  </div>
                  <p className="mt-2 font-semibold text-text">{criterion.label}</p>
                  {!passed && (
                    <p className="mt-1 text-muted">
                      <span className="font-semibold text-gold">Petunjuk:</span>{" "}
                      {criterion.hint}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </Card>
  );

  const htmlCodeBlock = (
    <div className="min-w-0 rounded-xl border border-border bg-bg">
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <span className="font-mono text-xs font-semibold text-secondary">index.html</span>
        <span className="text-[11px] text-muted">Struktur HTML</span>
      </div>
      <pre className="max-w-full overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-secondary">
        <code>{activePreset.htmlCode}</code>
      </pre>
    </div>
  );

  const cssCodeBlock = (
    <div className="min-w-0 rounded-xl border border-border bg-bg">
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <span className="font-mono text-xs font-semibold text-primary">style.css</span>
        <span className="text-[11px] text-muted">
          {mode === "completed" ? "Gaya Diterapkan" : "Kode Awal"}
        </span>
      </div>
      <pre className="max-w-full overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-primary">
        <code>{activeCss}</code>
      </pre>
    </div>
  );

  const previewFramePanel = (
    <Card variant="default" padding="sm" className="flex h-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-text">
          <Eye className="h-4 w-4 text-secondary" aria-hidden="true" />
          Live Preview
        </span>
        <Badge variant="primary" icon={<ShieldCheck className="h-3.5 w-3.5" />}>
          Isolasi iframe sandbox aktif
        </Badge>
      </div>

      <iframe
        title={`Pratinjau langsung ${activePreset.title}`}
        sandbox=""
        srcDoc={previewSrcDoc}
        className="h-72 w-full rounded-xl border border-border-strong bg-[#0F172A]"
      />

      <p className="text-xs text-muted">
        {mode === "completed"
          ? "Seluruh kriteria terpenuhi! Tampilan kartu berubah seketika mengikuti aturan CSS."
          : 'Klik "Terapkan CSS" untuk melihat perubahan hasil visual dan status kriteria quest.'}
      </p>
    </Card>
  );

  const mobileTabItems: TabItem[] = [
    {
      id: "instruksi",
      label: "Instruksi",
      icon: <ListChecks className="h-4 w-4" />,
      content: instructionsPanel,
    },
    {
      id: "html",
      label: "HTML",
      icon: <Code2 className="h-4 w-4" />,
      content: htmlCodeBlock,
    },
    {
      id: "css",
      label: "CSS",
      icon: <FileCode2 className="h-4 w-4" />,
      content: cssCodeBlock,
    },
    {
      id: "preview",
      label: "Preview",
      icon: <Eye className="h-4 w-4" />,
      content: previewFramePanel,
    },
  ];

  return (
    <section id="playground" aria-labelledby="playground-heading" className="scroll-mt-20">
      <SectionContainer spacing="lg" className="space-y-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <Badge variant="secondary" pixel>
              PLAYGROUND PREVIEW
            </Badge>
            <h2
              id="playground-heading"
              className="text-2xl font-extrabold tracking-tight text-text sm:text-3xl"
            >
              Lihat Cara Kerja Split View HTML &amp; CSS
            </h2>
            <p className="text-base text-muted">
              Pilih contoh quest di bawah ini dan bandingkan tampilan sebelum dan sesudah aturan CSS diterapkan di dalam preview terisolasi.
            </p>
          </div>
          <p className="rounded-xl border border-border bg-surface px-3.5 py-2 text-xs text-muted">
            Pratinjau Interaktif — Editor HTML &amp; CSS penuh hadir pada Fase 7
          </p>
        </div>

        <Card variant="elevated" padding="md" className="space-y-5">
          {/* Toolbar pilihan preset & aksi simulasi */}
          <div className="flex flex-col gap-3 border-b border-border pb-4 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="group"
              aria-label="Pilih contoh quest playground"
              className="flex flex-wrap gap-2"
            >
              {PLAYGROUND_PREVIEW_PRESETS.map((preset) => {
                const isSelected = preset.id === activePreset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handlePresetSelect(preset.id)}
                    className={cn(
                      "min-h-9 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer sm:text-sm",
                      isSelected
                        ? "border-secondary/60 bg-info-surface text-secondary"
                        : "border-border bg-bg text-muted hover:border-border-strong hover:text-text",
                    )}
                  >
                    {preset.title}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant={mode === "starter" ? "secondary" : "ghost"}
                size="sm"
                aria-pressed={mode === "starter"}
                onClick={() => setMode("starter")}
              >
                Kode Awal
              </Button>
              <Button
                variant={mode === "completed" ? "primary" : "secondary"}
                size="sm"
                aria-pressed={mode === "completed"}
                onClick={() => setMode("completed")}
              >
                Terapkan CSS
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMode("starter")}
                disabled={mode === "starter"}
                leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Reset
              </Button>
            </div>
          </div>

          {/* Desktop Split View */}
          <div className="hidden lg:grid lg:grid-cols-12 lg:gap-4">
            <div className="min-w-0 lg:col-span-4">{instructionsPanel}</div>
            <div className="flex min-w-0 flex-col gap-4 lg:col-span-4">
              {htmlCodeBlock}
              {cssCodeBlock}
            </div>
            <div className="min-w-0 lg:col-span-4">{previewFramePanel}</div>
          </div>

          {/* Mobile & Tablet Tab View */}
          <div className="lg:hidden">
            <Tabs
              ariaLabel="Tab pratinjau coding playground"
              items={mobileTabItems}
              value={mobileTab}
              onValueChange={setMobileTab}
            />
          </div>
        </Card>
      </SectionContainer>
    </section>
  );
}
