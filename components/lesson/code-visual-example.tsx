import { Code2, Eye, ShieldCheck } from "lucide-react";
import { Badge, Card } from "@/components/ui";
import { buildSafePreviewDocument } from "@/lib/sandbox";
import type { LessonCodeExample } from "@/types/curriculum";

export interface CodeVisualExampleProps {
  example: LessonCodeExample;
}

/**
 * Menampilkan contoh kode HTML/CSS berdampingan dengan hasil visualnya di dalam iframe sandbox terisolasi.
 */
export function CodeVisualExample({ example }: CodeVisualExampleProps) {
  const previewSrcDoc = buildSafePreviewDocument(
    example.previewHtml ?? example.htmlCode,
    example.cssCode ?? "",
    { theme: example.previewTheme ?? "dark" },
  );

  return (
    <section aria-labelledby="code-example-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Code2 className="h-5 w-5 text-primary" aria-hidden="true" />
          <h2
            id="code-example-heading"
            className="text-xl font-bold tracking-tight text-text"
          >
            {example.title}
          </h2>
        </div>
        <Badge variant="primary" icon={<ShieldCheck className="h-3.5 w-3.5" />}>
          Pratinjau Aman (Sandbox)
        </Badge>
      </div>

      <Card variant="elevated" padding="md" className="space-y-4">
        <div className="grid gap-5 lg:grid-cols-12 lg:items-stretch">
          {/* Kolom Kiri: Kode HTML & CSS */}
          <div className="flex min-w-0 flex-col gap-3 lg:col-span-7">
            <div className="min-w-0 rounded-xl border border-border bg-bg">
              <div className="flex items-center justify-between border-b border-border px-3.5 py-2">
                <span className="font-mono text-xs font-semibold text-secondary">
                  index.html
                </span>
                <span className="text-[11px] text-muted">Contoh HTML</span>
              </div>
              <pre className="max-w-full overflow-x-auto p-4 font-mono text-xs leading-relaxed text-secondary sm:text-sm">
                <code>{example.htmlCode}</code>
              </pre>
            </div>

            {example.cssCode && (
              <div className="min-w-0 rounded-xl border border-border bg-bg">
                <div className="flex items-center justify-between border-b border-border px-3.5 py-2">
                  <span className="font-mono text-xs font-semibold text-primary">
                    style.css
                  </span>
                  <span className="text-[11px] text-muted">Contoh CSS</span>
                </div>
                <pre className="max-w-full overflow-x-auto p-4 font-mono text-xs leading-relaxed text-primary sm:text-sm">
                  <code>{example.cssCode}</code>
                </pre>
              </div>
            )}
          </div>

          {/* Kolom Kanan: Hasil Visual Terisolasi */}
          <div className="flex min-w-0 flex-col gap-3 lg:col-span-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-text">
                <Eye className="h-4 w-4 text-secondary" aria-hidden="true" />
                Hasil Visual
              </span>
              <span className="text-xs text-muted">Output Browser</span>
            </div>

            <iframe
              title={`Hasil visual ${example.title}`}
              sandbox=""
              srcDoc={previewSrcDoc}
              className="min-h-60 w-full flex-1 rounded-xl border border-border-strong bg-[#0F172A]"
            />

            <p className="text-sm leading-relaxed text-muted">
              {example.caption}
            </p>
          </div>
        </div>
      </Card>
    </section>
  );
}
