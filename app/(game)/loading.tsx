import { DashboardLoadingSkeleton } from "@/components/dashboard/dashboard-loading-skeleton";
import { SectionContainer } from "@/components/ui";

/**
 * Fallback loading UI saat perpindahan antar rute area permainan.
 */
export default function GameLoadingPage() {
  return (
    <SectionContainer spacing="md">
      <DashboardLoadingSkeleton />
    </SectionContainer>
  );
}
