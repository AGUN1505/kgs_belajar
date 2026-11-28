export type QuestTestCategory = "dom" | "style" | "responsive";

export type QuestTestRule =
  | {
      kind: "element_exists";
      selector: string;
    }
  | {
      kind: "element_count";
      selector: string;
      min: number;
      max?: number;
    }
  | {
      kind: "text_min_length";
      selector: string;
      minLength: number;
    }
  | {
      kind: "attribute_non_empty";
      selector: string;
      attribute: string;
    }
  | {
      kind: "attribute_min_length";
      selector: string;
      attribute: string;
      minLength: number;
    }
  | {
      kind: "computed_style_min_px";
      selector: string;
      property: string;
      minPx: number;
    }
  | {
      kind: "computed_style_min_number";
      selector: string;
      property: string;
      minNumber: number;
    }
  | {
      kind: "computed_style_not";
      selector: string;
      property: string;
      disallowedValues: readonly string[];
    }
  | {
      kind: "computed_style_differs";
      selector: string;
      compareSelector: string;
      property: string;
    }
  | {
      kind: "computed_style_line_height_ratio";
      selector: string;
      minRatio: number;
    }
  | {
      kind: "no_horizontal_overflow";
    };

export interface QuestTestCase {
  id: string;
  title: string;
  description: string;
  category: QuestTestCategory;
  viewportWidth?: number;
  rule: QuestTestRule;
  failureHint: string;
}

export interface QuestTestCaseResult {
  testCaseId: string;
  title: string;
  category: QuestTestCategory;
  viewportWidth: number;
  status: "passed" | "failed" | "error";
  actualSummary: string;
  reason: string;
  hint?: string;
}

export interface QuestEvaluationReport {
  questSlug: string;
  status: "passed" | "failed" | "error";
  passedCount: number;
  failedCount: number;
  errorCount: number;
  totalCount: number;
  durationMs: number;
  evaluatedAtIso: string;
  errorMessage?: string;
  blockedScriptDetected?: boolean;
  results: readonly QuestTestCaseResult[];
}
