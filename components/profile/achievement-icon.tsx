import { Award, Code2, Compass, Flag, Palette } from "lucide-react";
import type { AchievementIconName } from "@/types/gamification";

export interface AchievementIconProps {
  iconName: AchievementIconName;
  className?: string;
}

/**
 * Helper ikon terpusat untuk katalog Achievement (dipakai bersama di Dashboard & halaman Achievements).
 */
export function AchievementIcon({
  iconName,
  className = "h-4 w-4",
}: AchievementIconProps) {
  switch (iconName) {
    case "flag":
      return <Flag className={`text-primary ${className}`} aria-hidden="true" />;
    case "code":
      return <Code2 className={`text-secondary ${className}`} aria-hidden="true" />;
    case "palette":
      return <Palette className={`text-purple ${className}`} aria-hidden="true" />;
    case "award":
      return <Award className={`text-gold ${className}`} aria-hidden="true" />;
    case "compass":
      return <Compass className={`text-secondary ${className}`} aria-hidden="true" />;
  }
}
