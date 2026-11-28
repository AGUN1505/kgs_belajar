import { ArrowRight, Lock } from "lucide-react";
import { PixelWorldArtwork } from "@/components/pixel";
import {
  Badge,
  ButtonLink,
  Card,
  ProgressBar,
  StatusBadge,
} from "@/components/ui";
import type { DashboardWorldCardItem } from "@/lib/curriculum";

export interface WorldProgressListProps {
  worlds: readonly DashboardWorldCardItem[];
}

function getWorldActionLabel(status: DashboardWorldCardItem["status"]): string {
  switch (status) {
    case "completed":
      return "Tinjau Dunia";
    case "in_progress":
      return "Lanjutkan";
    case "available":
      return "Buka Dunia";
    case "locked":
      return "Terkunci";
  }
}

/**
 * Daftar progres belajar di 5 dunia lengkap dengan indikator status non-warna dan navigasi rute.
 */
export function WorldProgressList({ worlds }: WorldProgressListProps) {
  return (
    <section aria-labelledby="world-progress-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="world-progress-heading"
            className="text-xl font-bold tracking-tight text-text"
          >
            Progres Dunia Belajar
          </h2>
          <p className="text-sm text-muted">
            Ikuti urutan dunia dari HTML Village hingga Creator&apos;s Realm.
          </p>
        </div>
        <ButtonLink href="/worlds" variant="ghost" size="sm">
          Lihat Semua Dunia
        </ButtonLink>
      </div>

      <div className="space-y-3.5">
        {worlds.map((item) => {
          const isLocked = item.status === "locked";

          return (
            <Card
              key={item.world.slug}
              as="article"
              variant={isLocked ? "default" : "interactive"}
              padding="sm"
              className={isLocked ? "opacity-85" : undefined}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <PixelWorldArtwork
                  src={item.world.artworkSrc}
                  alt={item.world.artworkAlt}
                  className="w-full shrink-0 sm:w-36"
                />

                <div className="min-w-0 flex-1 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={item.world.accentTone} pixel>
                        DUNIA 0{item.world.order}
                      </Badge>
                      <StatusBadge status={item.status} />
                    </div>
                    <span className="font-pixel text-[11px] text-gold">
                      +{item.world.xpTotal} XP
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-text">
                      {item.world.name}
                    </h3>
                    <p className="text-xs text-muted">{item.world.subtitle}</p>
                  </div>

                  <ProgressBar
                    variant={item.status === "completed" ? "world" : "secondary"}
                    size="sm"
                    value={item.completedChapters}
                    max={item.totalChapters}
                    label="Progres Chapter"
                    valueText={`${item.completedChapters} / ${item.totalChapters} Chapter`}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    {isLocked ? (
                      <p className="text-xs text-muted">
                        <strong className="text-text">Syarat:</strong>{" "}
                        {item.world.prerequisiteText}
                      </p>
                    ) : (
                      <p className="text-xs text-muted">
                        Fokus: {item.world.topics.slice(0, 3).join(", ")}
                      </p>
                    )}

                    {isLocked ? (
                      <ButtonLink
                        href={`/worlds/${item.world.slug}`}
                        variant="secondary"
                        size="sm"
                        disabled
                        leftIcon={<Lock className="h-3.5 w-3.5" aria-hidden="true" />}
                      >
                        Terkunci
                      </ButtonLink>
                    ) : (
                      <ButtonLink
                        href={`/worlds/${item.world.slug}`}
                        variant="secondary"
                        size="sm"
                        rightIcon={
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        }
                      >
                        {getWorldActionLabel(item.status)}
                      </ButtonLink>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
