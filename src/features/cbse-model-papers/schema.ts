import { z } from "zod";

export const PAPER_TYPES = [
  "Official Sample Paper",
  "Model Paper",
  "Previous Year",
  "Practice Set",
] as const;
export const PAPER_DIFFICULTIES = ["Easy", "Medium", "Hard"] as const;

export const modelPaperFileSchema = z
  .object({
    sourceType: z.enum(["upload", "link"]),
    url: z.string().trim().max(2048).default(""),
    fileId: z.string().trim().max(200).optional(),
    fileName: z.string().trim().max(180).optional(),
    fileSize: z
      .number()
      .int()
      .positive()
      .max(15 * 1024 * 1024)
      .optional(),
    mimeType: z.literal("application/pdf").optional(),
  })
  .strict()
  .superRefine((file, ctx) => {
    if (file.sourceType === "link") {
      try {
        const url = new URL(file.url);
        if (url.protocol !== "https:" || url.username || url.password)
          throw new Error();
      } catch {
        ctx.addIssue({
          code: "custom",
          path: ["url"],
          message: "Enter a valid HTTPS paper link.",
        });
      }
    } else if (
      !file.fileId ||
      !file.fileName ||
      !file.fileSize ||
      file.mimeType !== "application/pdf"
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["fileId"],
        message: "Upload a PDF document up to 15 MB.",
      });
    }
  });

export const cbseModelPaperSchema = z.object({
  title: z.string().trim().min(1).max(240),
  sessionId: z.string().trim().min(1).max(128),
  classId: z.string().trim().min(1).max(128),
  streamId: z.string().trim().max(128).nullable().default(null),
  subjectId: z.string().trim().min(1).max(128),
  paperType: z.enum(PAPER_TYPES),
  examTypeId: z.string().trim().max(128).nullable().default(null),
  maxMarks: z.number().int().min(1).max(1000),
  durationMinutes: z.number().int().min(1).max(600),
  difficulty: z.enum(PAPER_DIFFICULTIES),
  description: z.string().trim().max(5000).default(""),
  tags: z.array(z.string().trim().min(1).max(40)).max(30).default([]),
  questionPaper: modelPaperFileSchema,
  markingScheme: modelPaperFileSchema.nullable().default(null),
  solutionVideoUrl: z.string().trim().max(2048).default(""),
  isPublished: z.boolean().default(false),
});

export type CbseModelPaperInput = z.infer<typeof cbseModelPaperSchema>;
export type ModelPaperFile = z.infer<typeof modelPaperFileSchema>;
export type CbseModelPaper = CbseModelPaperInput & {
  id: string;
  sessionName: string;
  className: string;
  streamName: string;
  subjectName: string;
  examTypeName: string;
  downloadCount: number;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
};
