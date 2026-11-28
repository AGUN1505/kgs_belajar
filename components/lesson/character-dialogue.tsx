"use client";

import { useState } from "react";
import { MessageSquare, RotateCcw, SkipForward } from "lucide-react";
import { PixelCharacterPortrait } from "@/components/pixel";
import { Badge, Button, Card } from "@/components/ui";
import type { DialogueLine } from "@/types/curriculum";

export interface CharacterDialogueProps {
  dialogue: readonly DialogueLine[];
}

/**
 * Dialog karakter pemandu yang selalu dapat langsung dibaca (tanpa animasi pemblokir) dan bisa dilewati atau dibaca ulang.
 */
export function CharacterDialogue({ dialogue }: CharacterDialogueProps) {
  const [isSkipped, setIsSkipped] = useState(false);

  if (dialogue.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="character-dialogue-heading" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-purple" aria-hidden="true" />
          <h2
            id="character-dialogue-heading"
            className="text-lg font-bold tracking-tight text-text"
          >
            Dialog Pemandu
          </h2>
        </div>

        {isSkipped ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsSkipped(false)}
            leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Baca Ulang Dialog
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsSkipped(true)}
            leftIcon={<SkipForward className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Lewati Dialog
          </Button>
        )}
      </div>

      {isSkipped ? (
        <Card
          variant="default"
          padding="sm"
          className="flex flex-wrap items-center justify-between gap-3 bg-surface/65"
        >
          <p className="text-sm text-muted">
            Dialog cerita sedang diringkas agar kamu bisa langsung membaca materi inti di bawah.
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsSkipped(false)}
            leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Baca Ulang Dialog
          </Button>
        </Card>
      ) : (
        <div className="space-y-3">
          {dialogue.map((line, index) => (
            <Card
              key={`${line.speaker}-${index}`}
              variant="default"
              padding="md"
              className="flex flex-col gap-4 sm:flex-row sm:items-start"
            >
              <PixelCharacterPortrait
                characterId={line.characterId}
                name={line.speaker}
                size="md"
              />

              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-text">
                    {line.speaker}
                  </span>
                  <Badge variant={line.characterId === "aria" ? "primary" : "secondary"}>
                    {line.role}
                  </Badge>
                </div>
                <p className="text-base leading-relaxed text-text/95">
                  {line.text}
                </p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
