import type { Request, Response } from "express";
import { and, eq, lt } from "drizzle-orm";
import { z } from "zod";
import { db } from "@workspace/db";
import { dealRoomDocumentsTable, dealRoomQuotesTable, dealRoomsTable, dealerThreadsTable } from "@workspace/db/schema";
import { openai } from "@workspace/integrations-openai-ai-server";
import { extractJson } from "../../lib/ai";
import { ObjectNotFoundError, ObjectStorageService } from "../../lib/objectStorage";

const storage = new ObjectStorageService();
const MAX_SIZE = 12 * 1024 * 1024;
const TYPES = new Set(["application/pdf", "image/jpeg", "image/png", "image/webp"]);
const PATH_RE = /^\/objects\/deal-room-worksheets\/[0-9a-f-]{36}$/i;
const amount = z.number().finite().nonnegative().nullable();
const extractionSchema = z.object({
  dealershipName: z.string().trim().max(180).nullable().default(null),
  msrp: amount.default(null), dealerDiscount: amount.default(null), unconditionalRebates: amount.default(null),
  conditionalIncentives: z.array(z.object({
    name: z.string().trim().max(160), amount: z.number().finite().nonnegative(),
    eligibility: z.string().trim().max(500),
  })).max(30).default([]),
  dealerAddOns: amount.default(null), documentationFee: amount.default(null), taxes: amount.default(null),
  titleAndRegistration: amount.default(null), otherFees: amount.default(null), quotedOutTheDoor: amount.default(null),
  quotedApr: amount.default(null), termMonths: z.number().int().positive().nullable().default(null),
  evidence: z.array(z.object({
    field: z.string().max(80), excerpt: z.string().max(500),
    confidence: z.number().min(0).max(1),
  })).max(80).default([]),
  unresolvedFields: z.array(z.string().max(80)).max(40).default([]),
});
const reviewedFields = [
  "msrp", "dealerDiscount", "unconditionalRebates", "dealerAddOns", "documentationFee",
  "taxes", "titleAndRegistration", "otherFees", "quotedOutTheDoor", "quotedApr", "termMonths",
] as const;

function validBytes(bytes: Buffer, type: string) {
  if (type === "application/pdf") return bytes.subarray(0, 5).toString("ascii") === "%PDF-";
  if (type === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (type === "image/png") return bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  return type === "image/webp" && bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WEBP";
}

async function cleanupExpiredPendingUploads() {
  const expired = await db.select().from(dealRoomDocumentsTable).where(and(
    eq(dealRoomDocumentsTable.status, "pending"),
    lt(dealRoomDocumentsTable.uploadExpiresAt, new Date()),
  ));
  for (const document of expired) {
    try {
      const file = await storage.getObjectEntityFile(document.objectPath);
      await file.delete({ ignoreNotFound: true });
    } catch (error) {
      if (!(error instanceof ObjectNotFoundError)) console.error("Could not clean expired Deal Room upload", error);
    }
  }
  if (expired.length) await db.delete(dealRoomDocumentsTable).where(and(
    eq(dealRoomDocumentsTable.status, "pending"),
    lt(dealRoomDocumentsTable.uploadExpiresAt, new Date()),
  ));
}

export async function requestDealRoomWorksheet(req: Request, res: Response, userId: string) {
  const { dealRoomId, dealerThreadId = null, fileName, fileType, fileSize } = req.body ?? {};
  if (typeof dealRoomId !== "string" || typeof fileName !== "string" || fileName.length > 255 ||
      typeof fileType !== "string" || !TYPES.has(fileType) ||
      !Number.isInteger(fileSize) || fileSize <= 0 || fileSize > MAX_SIZE) {
    return res.status(400).json({ error: "Choose a PDF, JPG, PNG, or WebP worksheet up to 12 MB." });
  }
  const room = await db.select({ id: dealRoomsTable.id }).from(dealRoomsTable)
    .where(and(eq(dealRoomsTable.id, dealRoomId), eq(dealRoomsTable.userId, userId))).limit(1);
  if (!room.length) return res.status(404).json({ error: "Deal room not found." });
  await cleanupExpiredPendingUploads();
  if (dealerThreadId) {
    const thread = await db.select({ id: dealerThreadsTable.id }).from(dealerThreadsTable)
      .where(and(eq(dealerThreadsTable.id, dealerThreadId), eq(dealerThreadsTable.dealRoomId, dealRoomId), eq(dealerThreadsTable.userId, userId))).limit(1);
    if (!thread.length) return res.status(404).json({ error: "Dealer thread not found." });
  }
  const uploadURL = await storage.getObjectEntityUploadURL("deal-room-worksheets");
  const objectPath = storage.normalizeObjectEntityPath(uploadURL);
  const [document] = await db.insert(dealRoomDocumentsTable).values({
    userId, dealRoomId, dealerThreadId, objectPath, fileName: fileName.trim(),
    fileType, fileSize, status: "pending", uploadExpiresAt: new Date(Date.now() + 15 * 60 * 1000),
  }).returning({ id: dealRoomDocumentsTable.id });
  return res.status(201).json({ uploadURL, objectPath, documentId: document.id });
}

export async function claimDealRoomWorksheet(req: Request, res: Response, userId: string) {
  const id = String(req.params["documentId"] ?? req.body?.documentId ?? "");
  const [document] = await db.select().from(dealRoomDocumentsTable)
    .where(and(eq(dealRoomDocumentsTable.id, id), eq(dealRoomDocumentsTable.userId, userId))).limit(1);
  if (!document) return res.status(404).json({ error: "Worksheet not found." });
  if (document.status !== "pending") return res.status(409).json({ error: "Worksheet upload was already claimed." });
  if (!document.uploadExpiresAt || document.uploadExpiresAt < new Date()) {
    await db.delete(dealRoomDocumentsTable).where(and(eq(dealRoomDocumentsTable.id, id), eq(dealRoomDocumentsTable.userId, userId)));
    return res.status(410).json({ error: "Worksheet upload expired. Choose the file again." });
  }
  const file = await storage.getObjectEntityFile(document.objectPath);
  const [metadata] = await file.getMetadata();
  const size = Number(metadata.size);
  if (size !== document.fileSize || size > MAX_SIZE || metadata.contentType !== document.fileType) {
    await file.delete({ ignoreNotFound: true });
    return res.status(400).json({ error: "Uploaded file does not match the requested metadata." });
  }
  const [header] = await file.download({ start: 0, end: 11 });
  if (!validBytes(header, document.fileType)) {
    await file.delete({ ignoreNotFound: true });
    return res.status(400).json({ error: "The uploaded file is not a valid worksheet." });
  }
  try {
    await storage.trySetObjectEntityAclPolicy(document.objectPath, { owner: userId, visibility: "private" });
  } catch (error) {
    await file.delete({ ignoreNotFound: true });
    await db.delete(dealRoomDocumentsTable).where(and(eq(dealRoomDocumentsTable.id, id), eq(dealRoomDocumentsTable.userId, userId)));
    req.log.error({ err: error }, "Unable to set worksheet privacy policy");
    return res.status(500).json({ error: "Worksheet could not be stored privately." });
  }
  const [updated] = await db.update(dealRoomDocumentsTable).set({ status: "ready" })
    .where(and(eq(dealRoomDocumentsTable.id, id), eq(dealRoomDocumentsTable.userId, userId))).returning();
  return res.json({ document: { id: updated.id, status: updated.status } });
}

export async function deleteDealRoomWorksheet(req: Request, res: Response, userId: string) {
  const id = String(req.body?.documentId ?? "");
  const [document] = await db.select().from(dealRoomDocumentsTable)
    .where(and(eq(dealRoomDocumentsTable.id, id), eq(dealRoomDocumentsTable.userId, userId))).limit(1);
  if (!document) return res.status(404).json({ error: "Worksheet not found." });
  try {
    const file = await storage.getObjectEntityFile(document.objectPath);
    await file.delete({ ignoreNotFound: true });
  } catch (error) {
    if (!(error instanceof ObjectNotFoundError)) return res.status(500).json({ error: "Worksheet file could not be deleted." });
  }
  await db.transaction(async (tx) => {
    await tx.update(dealRoomQuotesTable).set({ sourceDocumentId: null })
      .where(and(eq(dealRoomQuotesTable.sourceDocumentId, id), eq(dealRoomQuotesTable.userId, userId)));
    await tx.delete(dealRoomDocumentsTable)
      .where(and(eq(dealRoomDocumentsTable.id, id), eq(dealRoomDocumentsTable.userId, userId)));
  });
  return res.status(204).end();
}

export async function listDealRoomWorksheets(req: Request, res: Response, userId: string) {
  const dealRoomId = typeof req.body?.dealRoomId === "string" ? req.body.dealRoomId : "";
  const [room] = await db.select({ id: dealRoomsTable.id }).from(dealRoomsTable)
    .where(and(eq(dealRoomsTable.id, dealRoomId), eq(dealRoomsTable.userId, userId))).limit(1);
  if (!room) return res.status(404).json({ error: "Deal room not found." });
  const documents = await db.select({
    id: dealRoomDocumentsTable.id,
    fileName: dealRoomDocumentsTable.fileName,
    status: dealRoomDocumentsTable.status,
    extractionConfidence: dealRoomDocumentsTable.extractionConfidence,
    createdAt: dealRoomDocumentsTable.createdAt,
  }).from(dealRoomDocumentsTable)
    .where(and(eq(dealRoomDocumentsTable.dealRoomId, dealRoomId), eq(dealRoomDocumentsTable.userId, userId)));
  return res.json({ documents });
}

export async function extractDealRoomWorksheet(req: Request, res: Response, userId: string) {
  const id = String(req.params["documentId"] ?? req.body?.documentId ?? "");
  const [document] = await db.select().from(dealRoomDocumentsTable)
    .where(and(eq(dealRoomDocumentsTable.id, id), eq(dealRoomDocumentsTable.userId, userId))).limit(1);
  if (!document || document.status === "pending") return res.status(404).json({ error: "Uploaded worksheet not found." });
  if (document.status === "extracted" && document.extraction) {
    return res.json({ document: { id: document.id, fileName: document.fileName, dealerThreadId: document.dealerThreadId, extraction: document.extraction, extractionConfidence: document.extractionConfidence } });
  }
  if (document.status !== "ready") return res.status(409).json({ error: "Worksheet is not ready to extract." });
  try {
    const file = await storage.getObjectEntityFile(document.objectPath);
    if (!(await storage.canAccessObjectEntity({ userId, objectFile: file }))) return res.status(403).json({ error: "Forbidden." });
    const [bytes] = await file.download();
    let extractionNotice: string | null = null;
    const prompt = `Extract only explicitly printed vehicle quote fields. Never calculate, infer, or guess. Return one JSON object with keys dealershipName, msrp, dealerDiscount, unconditionalRebates, conditionalIncentives (array of name, amount, eligibility), dealerAddOns, documentationFee, taxes, titleAndRegistration, otherFees, quotedOutTheDoor, quotedApr, termMonths, evidence (array of field using the exact JSON key, exact short excerpt, confidence 0-1), unresolvedFields (array of missing/ambiguous field names). Use null for unknown numbers/name. A rebate with eligibility conditions is conditional; do not mark buyer eligibility. Values must be nonnegative.`;
    let userContent: any;
    if (document.fileType === "application/pdf") {
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
      const pdf = await pdfjs.getDocument({ data: new Uint8Array(bytes), useSystemFonts: true }).promise;
      const pages: string[] = [];
      for (let pageNo = 1; pageNo <= Math.min(pdf.numPages, 8); pageNo++) {
        const page = await pdf.getPage(pageNo);
        const content = await page.getTextContent();
        pages.push(content.items.map((item: any) => "str" in item ? item.str : "").join(" "));
      }
      const text = pages.join("\n").slice(0, 24000);
      if (text.trim().length >= 40) {
        if (pdf.numPages > 8) extractionNotice = "PDF pages after page 8 were not analyzed.";
        if (pages.join("\n").length > 24000) extractionNotice = [extractionNotice, "PDF text beyond 24,000 characters was not analyzed."].filter(Boolean).join(" ");
        userContent = `Worksheet text (page order):\n${text}`;
      } else {
        const { createCanvas } = await import("@napi-rs/canvas");
        const imageParts: Array<{ type: "image_url"; image_url: { url: string; detail: "high" } }> = [];
        for (let pageNo = 1; pageNo <= Math.min(pdf.numPages, 4); pageNo++) {
          const page = await pdf.getPage(pageNo);
          const original = page.getViewport({ scale: 1 });
          const scale = Math.min(1.4, 1400 / Math.max(original.width, original.height));
          const viewport = page.getViewport({ scale });
          const canvas = createCanvas(Math.ceil(viewport.width), Math.ceil(viewport.height));
          const context = canvas.getContext("2d");
          await page.render({ canvas, canvasContext: context as never, viewport }).promise;
          imageParts.push({ type: "image_url", image_url: { url: `data:image/jpeg;base64,${canvas.toBuffer("image/jpeg", 80).toString("base64")}`, detail: "high" } });
        }
        if (!imageParts.length) return res.status(422).json({ error: "This PDF contains no readable pages." });
        if (pdf.numPages > 4) extractionNotice = "Scanned PDF pages after page 4 were not analyzed.";
        userContent = [{ type: "text", text: prompt }, ...imageParts];
      }
    } else {
      userContent = [
        { type: "text", text: prompt },
        { type: "image_url", image_url: { url: `data:${document.fileType};base64,${bytes.toString("base64")}`, detail: "high" } },
      ];
    }
    const response = await openai.chat.completions.create({
      model: "gpt-5.4-mini", max_completion_tokens: 8192,
      messages: [{ role: "system", content: prompt }, { role: "user", content: userContent }],
    });
    const parsed = extractionSchema.parse(extractJson(response.choices[0]?.message?.content ?? ""));
    const lowConfidence = reviewedFields.filter((field) => {
      if (parsed[field] == null) return false;
      const evidence = parsed.evidence.find((item) => item.field.toLowerCase() === field.toLowerCase());
      return !evidence || evidence.confidence < 0.65;
    });
    const extraction = {
      ...parsed,
      conditionalIncentives: parsed.conditionalIncentives.map((item) => ({ ...item, claimedByBuyer: false as const })),
      unresolvedFields: [...new Set([...parsed.unresolvedFields, ...reviewedFields.filter((field) => parsed[field] == null), ...lowConfidence, ...(extractionNotice ? [extractionNotice] : [])])],
    };
    const confidence = extraction.evidence.length
      ? extraction.evidence.reduce((sum, item) => sum + item.confidence, 0) / extraction.evidence.length : 0;
    const [updated] = await db.update(dealRoomDocumentsTable)
      .set({ status: "extracted", extraction, extractionConfidence: confidence })
      .where(and(eq(dealRoomDocumentsTable.id, id), eq(dealRoomDocumentsTable.userId, userId))).returning();
    return res.json({ document: updated });
  } catch (error) {
    req.log.error({ err: error }, "Deal Room worksheet extraction failed");
    return res.status(422).json({ error: "Could not extract this worksheet reliably. Enter the figures manually or try a clearer file." });
  }
}
