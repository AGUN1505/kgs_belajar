import { z } from "zod";
import { MAX_PLAYGROUND_CODE_LENGTH, sanitizeEvaluatorInputs } from "@/lib/sandbox";

export const slugSchema = z
  .string({ error: "Slug wajib diisi." })
  .trim()
  .min(3, "Slug minimal 3 karakter.")
  .max(80, "Slug maksimal 80 karakter.")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung (-).",
  );

export const publishStatusSchema = z.enum(["DRAFT", "PUBLISHED"], {
  error: "Status publikasi harus DRAFT atau PUBLISHED.",
});

export const accentToneSchema = z.enum(
  ["primary", "secondary", "gold", "purple"],
  { error: "Accent tone tidak valid." },
);

const artworkSrcSchema = z
  .string()
  .trim()
  .min(1, "Path artwork wajib diisi.")
  .max(500, "Path artwork maksimal 500 karakter.")
  .refine(
    (val) =>
      (val.startsWith("/assets/") && !val.includes("..")) ||
      val.startsWith("data:image/svg+xml"),
    "Artwork harus berasal dari path /assets/... atau data:image/svg+xml.",
  );

export const worldPayloadSchema = z
  .object({
    slug: slugSchema,
    order: z.number().int().min(1, "Urutan minimal 1.").max(99, "Urutan maksimal 99."),
    name: z
      .string({ error: "Nama dunia wajib diisi." })
      .trim()
      .min(2, "Nama dunia minimal 2 karakter.")
      .max(80, "Nama dunia maksimal 80 karakter."),
    subtitle: z
      .string({ error: "Subjudul dunia wajib diisi." })
      .trim()
      .min(2, "Subjudul minimal 2 karakter.")
      .max(120, "Subjudul maksimal 120 karakter."),
    focusSummary: z
      .string({ error: "Ringkasan fokus wajib diisi." })
      .trim()
      .min(5, "Ringkasan fokus minimal 5 karakter.")
      .max(400, "Ringkasan fokus maksimal 400 karakter."),
    learningOutcome: z
      .string({ error: "Hasil belajar wajib diisi." })
      .trim()
      .min(5, "Hasil belajar minimal 5 karakter.")
      .max(400, "Hasil belajar maksimal 400 karakter."),
    topics: z
      .array(z.string().trim().min(1).max(60))
      .min(1, "Minimal cantumkan 1 topik pembelajaran.")
      .max(12, "Maksimal 12 topik pembelajaran."),
    xpTotal: z.number().int().min(0).max(5000),
    landingStatus: z.enum(["available", "coming_soon"]),
    prerequisiteWorldSlug: slugSchema.nullable(),
    prerequisiteText: z.string().trim().max(240),
    accentTone: accentToneSchema,
    artworkSrc: artworkSrcSchema,
    artworkAlt: z.string().trim().min(2).max(160),
    mapCoordinate: z
      .object({
        x: z.number().min(0).max(100),
        y: z.number().min(0).max(100),
      })
      .strict(),
    publishStatus: publishStatusSchema,
  })
  .strict();

export const worldUpdateSchema = worldPayloadSchema.partial().strict();

export const chapterCreateSchema = z
  .object({
    worldId: z.string().trim().min(1, "ID dunia wajib dipilih."),
    order: z.number().int().min(1, "Nomor chapter minimal 1.").max(50),
    title: z
      .string({ error: "Judul chapter wajib diisi." })
      .trim()
      .min(2, "Judul chapter minimal 2 karakter.")
      .max(100, "Judul chapter maksimal 100 karakter."),
    topicTag: z
      .string({ error: "Tag topik wajib diisi." })
      .trim()
      .min(2, "Tag topik minimal 2 karakter.")
      .max(100, "Tag topik maksimal 100 karakter."),
    publishStatus: publishStatusSchema.default("PUBLISHED"),
  })
  .strict();

export const chapterUpdateSchema = z
  .object({
    order: z.number().int().min(1).max(50).optional(),
    title: z.string().trim().min(2).max(100).optional(),
    topicTag: z.string().trim().min(2).max(100).optional(),
    publishStatus: publishStatusSchema.optional(),
  })
  .strict();

export const lessonContentSchema = z
  .object({
    storyIntro: z
      .object({
        settingTag: z.string().trim().min(2, "Tag latar cerita wajib diisi.").max(80),
        title: z.string().trim().min(2, "Judul pengantar cerita wajib diisi.").max(120),
        narrative: z.string().trim().min(10, "Narasi cerita minimal 10 karakter.").max(1000),
      })
      .strict(),
    dialogue: z
      .array(
        z
          .object({
            speaker: z.string().trim().min(1).max(40),
            role: z.string().trim().min(1).max(60),
            characterId: z.enum(["aria", "bima"]),
            text: z.string().trim().min(4, "Teks dialog minimal 4 karakter.").max(600),
          })
          .strict(),
      )
      .min(1, "Minimal harus ada 1 baris dialog karakter.")
      .max(12),
    objectives: z
      .array(z.string().trim().min(3, "Tujuan belajar minimal 3 karakter.").max(240))
      .min(1, "Minimal harus ada 1 tujuan belajar.")
      .max(8),
    explanations: z
      .array(
        z
          .object({
            heading: z.string().trim().min(2).max(120),
            paragraphs: z
              .array(z.string().trim().min(5).max(800))
              .min(1, "Setiap blok penjelasan minimal memiliki 1 paragraf.")
              .max(6),
            codeInline: z.array(z.string().trim().min(1).max(80)).max(10).optional(),
            tip: z.string().trim().max(320).optional(),
          })
          .strict(),
      )
      .min(1, "Minimal harus ada 1 blok penjelasan materi.")
      .max(8),
    codeExample: z
      .object({
        title: z.string().trim().min(2).max(120),
        caption: z.string().trim().min(4).max(320),
        htmlCode: z
          .string()
          .min(1, "Contoh kode HTML tidak boleh kosong.")
          .max(MAX_PLAYGROUND_CODE_LENGTH),
        cssCode: z.string().max(MAX_PLAYGROUND_CODE_LENGTH).optional(),
        previewHtml: z.string().max(MAX_PLAYGROUND_CODE_LENGTH).optional(),
        previewTheme: z.enum(["dark", "light"]).optional(),
      })
      .strict()
      .superRefine((val, ctx) => {
        const sanitized = sanitizeEvaluatorInputs(
          val.htmlCode,
          val.cssCode ?? "",
        );
        if (sanitized.hasBlockedUnsafeMarkup) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["htmlCode"],
            message:
              "Contoh kode lesson tidak boleh mengandung <script>, on*=, atau skema javascript:.",
          });
        }
      }),
    quickPractice: z
      .object({
        prompt: z.string().trim().min(5, "Pertanyaan kuis minimal 5 karakter.").max(400),
        codeSnippet: z.string().max(2000).optional(),
        options: z
          .array(
            z
              .object({
                id: z.string().trim().min(1).max(40),
                label: z.string().trim().min(1).max(200),
                isCode: z.boolean().optional(),
                isCorrect: z.boolean(),
                feedback: z.string().trim().min(4).max(400),
              })
              .strict(),
          )
          .min(2, "Latihan singkat minimal memiliki 2 pilihan jawaban.")
          .max(6)
          .refine(
            (opts) => opts.some((o) => o.isCorrect),
            "Latihan singkat wajib memiliki minimal 1 jawaban benar.",
          ),
        hint: z.string().trim().min(4).max(300),
      })
      .strict(),
  })
  .strict();

export const lessonCreateSchema = z
  .object({
    chapterId: z.string().trim().min(1, "Chapter tujuan wajib dipilih."),
    slug: slugSchema,
    title: z.string().trim().min(2, "Judul lesson minimal 2 karakter.").max(120),
    estimatedMinutes: z.number().int().min(1).max(120),
    xpReward: z.number().int().min(0).max(500),
    content: lessonContentSchema,
    publishStatus: publishStatusSchema.default("DRAFT"),
  })
  .strict();

export const lessonUpdateSchema = z
  .object({
    slug: slugSchema.optional(),
    title: z.string().trim().min(2).max(120).optional(),
    estimatedMinutes: z.number().int().min(1).max(120).optional(),
    xpReward: z.number().int().min(0).max(500).optional(),
    content: lessonContentSchema.optional(),
    publishStatus: publishStatusSchema.optional(),
  })
  .strict();

const cssSelectorSchema = z
  .string({ error: "Selector CSS wajib diisi." })
  .trim()
  .min(1, "Selector CSS tidak boleh kosong.")
  .max(160, "Selector CSS maksimal 160 karakter.");

const cssPropertySchema = z
  .string({ error: "Properti CSS wajib diisi." })
  .trim()
  .min(1)
  .max(64)
  .regex(
    /^[a-z-]+$/,
    "Nama properti CSS hanya boleh huruf kecil dan tanda hubung (mis. font-size, color).",
  );

export const questTestRuleSchema = z.discriminatedUnion("kind", [
  z
    .object({
      kind: z.literal("element_exists"),
      selector: cssSelectorSchema,
    })
    .strict(),
  z
    .object({
      kind: z.literal("element_count"),
      selector: cssSelectorSchema,
      min: z.number().int().min(0).max(100),
      max: z.number().int().min(0).max(100).optional(),
    })
    .strict()
    .refine((r) => r.max === undefined || r.max >= r.min, {
      message: "Nilai max harus lebih besar atau sama dengan min.",
      path: ["max"],
    }),
  z
    .object({
      kind: z.literal("text_min_length"),
      selector: cssSelectorSchema,
      minLength: z.number().int().min(1).max(2000),
    })
    .strict(),
  z
    .object({
      kind: z.literal("attribute_non_empty"),
      selector: cssSelectorSchema,
      attribute: z
        .string()
        .trim()
        .min(1)
        .max(40)
        .regex(/^[a-zA-Z][a-zA-Z0-9-]*$/, "Nama atribut HTML tidak valid."),
    })
    .strict(),
  z
    .object({
      kind: z.literal("attribute_min_length"),
      selector: cssSelectorSchema,
      attribute: z
        .string()
        .trim()
        .min(1)
        .max(40)
        .regex(/^[a-zA-Z][a-zA-Z0-9-]*$/, "Nama atribut HTML tidak valid."),
      minLength: z.number().int().min(1).max(500),
    })
    .strict(),
  z
    .object({
      kind: z.literal("computed_style_min_px"),
      selector: cssSelectorSchema,
      property: cssPropertySchema,
      minPx: z.number().min(0).max(5000),
    })
    .strict(),
  z
    .object({
      kind: z.literal("computed_style_min_number"),
      selector: cssSelectorSchema,
      property: cssPropertySchema,
      minNumber: z.number().min(0).max(10000),
    })
    .strict(),
  z
    .object({
      kind: z.literal("computed_style_not"),
      selector: cssSelectorSchema,
      property: cssPropertySchema,
      disallowedValues: z
        .array(z.string().trim().min(1).max(120))
        .min(1, "Minimal sediakan 1 nilai terlarang.")
        .max(12),
    })
    .strict(),
  z
    .object({
      kind: z.literal("computed_style_differs"),
      selector: cssSelectorSchema,
      compareSelector: cssSelectorSchema,
      property: cssPropertySchema,
    })
    .strict(),
  z
    .object({
      kind: z.literal("computed_style_line_height_ratio"),
      selector: cssSelectorSchema,
      minRatio: z.number().min(0.5).max(5),
    })
    .strict(),
  z
    .object({
      kind: z.literal("no_horizontal_overflow"),
    })
    .strict(),
]);

export const testCaseCreateSchema = z
  .object({
    codeId: slugSchema.max(60),
    order: z.number().int().min(1).max(50),
    title: z.string().trim().min(2, "Judul test case minimal 2 karakter.").max(120),
    description: z.string().trim().min(2).max(300),
    category: z.enum(["dom", "style", "responsive"]),
    viewportWidth: z.number().int().min(320).max(1920).nullable().optional(),
    rule: questTestRuleSchema,
    failureHint: z.string().trim().min(2, "Hint kegagalan minimal 2 karakter.").max(300),
  })
  .strict();

export const testCaseUpdateSchema = testCaseCreateSchema.partial().strict();

const questCriterionSchema = z
  .object({
    id: z.string().trim().min(1).max(60),
    label: z.string().trim().min(2).max(120),
    detail: z.string().trim().min(4).max(300),
  })
  .strict();

export const questCreateSchema = z
  .object({
    chapterId: z.string().trim().min(1, "Chapter tujuan wajib dipilih."),
    slug: slugSchema,
    title: z.string().trim().min(2, "Judul quest minimal 2 karakter.").max(120),
    summary: z.string().trim().min(5, "Ringkasan quest minimal 5 karakter.").max(320),
    xpReward: z.number().int().min(0).max(500),
    estimatedMinutes: z.number().int().min(1).max(120),
    previewTheme: z.enum(["dark", "light"]),
    scenarioTag: z.string().trim().min(2).max(80),
    brief: z.string().trim().min(10, "Brief quest minimal 10 karakter.").max(1000),
    starterHtml: z
      .string()
      .min(1, "Starter HTML tidak boleh kosong.")
      .max(MAX_PLAYGROUND_CODE_LENGTH),
    starterCss: z.string().max(MAX_PLAYGROUND_CODE_LENGTH),
    criteria: z
      .array(questCriterionSchema)
      .min(1, "Minimal cantumkan 1 kriteria keberhasilan.")
      .max(12),
    hints: z
      .array(z.string().trim().min(4).max(320))
      .min(1, "Minimal cantumkan 1 petunjuk bertahap.")
      .max(8),
  })
  .strict()
  .superRefine((val, ctx) => {
    const sanitized = sanitizeEvaluatorInputs(val.starterHtml, val.starterCss);
    if (sanitized.hasBlockedUnsafeMarkup) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["starterHtml"],
        message:
          "Kode starter tidak boleh mengandung <script>, event handler inline (on*=), atau skema javascript:.",
      });
    }
  });

export const questUpdateSchema = z
  .object({
    slug: slugSchema.optional(),
    title: z.string().trim().min(2).max(120).optional(),
    summary: z.string().trim().min(5).max(320).optional(),
    xpReward: z.number().int().min(0).max(500).optional(),
    estimatedMinutes: z.number().int().min(1).max(120).optional(),
    previewTheme: z.enum(["dark", "light"]).optional(),
    scenarioTag: z.string().trim().min(2).max(80).optional(),
    brief: z.string().trim().min(10).max(1000).optional(),
    starterHtml: z.string().min(1).max(MAX_PLAYGROUND_CODE_LENGTH).optional(),
    starterCss: z.string().max(MAX_PLAYGROUND_CODE_LENGTH).optional(),
    criteria: z.array(questCriterionSchema).min(1).max(12).optional(),
    hints: z.array(z.string().trim().min(4).max(320)).min(1).max(8).optional(),
    publishStatus: publishStatusSchema.optional(),
  })
  .strict()
  .superRefine((val, ctx) => {
    if (val.starterHtml !== undefined || val.starterCss !== undefined) {
      const sanitized = sanitizeEvaluatorInputs(
        val.starterHtml ?? "",
        val.starterCss ?? "",
      );
      if (sanitized.hasBlockedUnsafeMarkup) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["starterHtml"],
          message:
            "Kode starter tidak boleh mengandung <script>, event handler inline (on*=), atau skema javascript:.",
        });
      }
    }
  });

export const questPublishSchema = z
  .object({
    publishStatus: publishStatusSchema,
  })
  .strict();

export type WorldPayloadInput = z.infer<typeof worldPayloadSchema>;
export type WorldUpdateInput = z.infer<typeof worldUpdateSchema>;
export type ChapterCreateInput = z.infer<typeof chapterCreateSchema>;
export type ChapterUpdateInput = z.infer<typeof chapterUpdateSchema>;
export type LessonCreateInput = z.infer<typeof lessonCreateSchema>;
export type LessonUpdateInput = z.infer<typeof lessonUpdateSchema>;
export type QuestCreateInput = z.infer<typeof questCreateSchema>;
export type QuestUpdateInput = z.infer<typeof questUpdateSchema>;
export type TestCaseCreateInput = z.infer<typeof testCaseCreateSchema>;
export type TestCaseUpdateInput = z.infer<typeof testCaseUpdateSchema>;
export type QuestTestRuleInput = z.infer<typeof questTestRuleSchema>;
