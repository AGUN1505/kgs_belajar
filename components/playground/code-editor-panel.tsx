"use client";

import dynamic from "next/dynamic";
import { FileCode2 } from "lucide-react";
import { Badge, LoadingState } from "@/components/ui";
import { MAX_PLAYGROUND_CODE_LENGTH } from "@/lib/sandbox";
import { cn } from "@/lib/cn";
import type { PlaygroundEditorLanguage } from "./code-mirror-editor";

const LazyCodeMirrorEditor = dynamic(() => import("./code-mirror-editor"), {
  ssr: false,
  loading: () => (
    <LoadingState
      variant="panel"
      count={1}
      label="Memuat editor CodeMirror 6..."
      className="rounded-none rounded-b-[var(--radius-md)] border-0"
    />
  ),
});

export interface CodeEditorPanelProps {
  fileName: string;
  language: PlaygroundEditorLanguage;
  description: string;
  value: string;
  onChange: (nextValue: string) => void;
  placeholderText?: string;
}

/**
 * Panel editor terpisah untuk HTML atau CSS dengan header berkas, penghitung karakter,
 * dan lazy loading CodeMirror 6 hanya pada rute playground.
 */
export function CodeEditorPanel({
  fileName,
  language,
  description,
  value,
  onChange,
  placeholderText,
}: CodeEditorPanelProps) {
  const charCount = value.length;
  const isOverLimit = charCount > MAX_PLAYGROUND_CODE_LENGTH;
  const isNearLimit = !isOverLimit && charCount > MAX_PLAYGROUND_CODE_LENGTH * 0.85;

  return (
    <section
      aria-label={`Editor ${fileName}`}
      className={cn(
        "flex min-w-0 flex-col rounded-[var(--radius-md)] border bg-surface",
        isOverLimit ? "border-danger/60" : "border-border",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-elevated/80 px-3 py-2">
        <div className="flex items-center gap-2">
          <FileCode2
            className={cn(
              "h-4 w-4 shrink-0",
              language === "html" ? "text-primary" : "text-secondary",
            )}
            aria-hidden="true"
          />
          <span className="font-mono text-xs font-semibold text-text">
            {fileName}
          </span>
          <Badge variant={language === "html" ? "primary" : "secondary"}>
            {language.toUpperCase()}
          </Badge>
        </div>

        <span
          className={cn(
            "font-mono text-[11px]",
            isOverLimit
              ? "font-semibold text-danger"
              : isNearLimit
                ? "text-gold"
                : "text-muted",
          )}
          data-testid={`char-count-${language}`}
        >
          {charCount.toLocaleString("id-ID")} /{" "}
          {MAX_PLAYGROUND_CODE_LENGTH.toLocaleString("id-ID")} karakter
        </span>
      </div>

      <p className="border-b border-border/60 bg-bg/40 px-3 py-1.5 text-xs text-muted">
        {description} · Tekan{" "}
        <kbd className="rounded border border-border px-1 font-mono text-[10px] text-text">
          Tab
        </kbd>{" "}
        untuk keluar dari editor.
      </p>

      <LazyCodeMirrorEditor
        value={value}
        onChange={onChange}
        language={language}
        ariaLabel={`Editor kode ${fileName} (${language.toUpperCase()})`}
        placeholderText={placeholderText}
      />
    </section>
  );
}
