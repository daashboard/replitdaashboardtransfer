import { Readable } from "stream";
import type { Request, Response } from "express";
import { and, eq, lt } from "drizzle-orm";
import {
  db,
  disclaimerAnalysesTable,
  disclaimerProofUploadsTable,
  disclaimerProofsTable,
  vehicleProfilesTable,
} from "@workspace/db";
import { ObjectStorageService, ObjectNotFoundError } from "../../lib/objectStorage";

const storage = new ObjectStorageService();
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_FILE_SIZE = 8 * 1024 * 1024;
const OBJECT_PATH_PATTERN = /^\/objects\/disclaimer-proofs\/[0-9a-f-]{36}$/i;

async function cleanupExpiredUploads(): Promise<void> {
  const expired = await db
    .select()
    .from(disclaimerProofUploadsTable)
    .where(lt(disclaimerProofUploadsTable.expiresAt, new Date()));
  for (const upload of expired) {
    try {
      const file = await storage.getObjectEntityFile(upload.objectPath);
      await file.delete({ ignoreNotFound: true });
    } catch {
      // The signed upload may have expired without ever receiving bytes.
    }
  }
  if (expired.length) {
    await db
      .delete(disclaimerProofUploadsTable)
      .where(lt(disclaimerProofUploadsTable.expiresAt, new Date()));
  }
}

async function discardUnclaimedObject(objectPath: string): Promise<void> {
  if (!OBJECT_PATH_PATTERN.test(objectPath)) return;
  const claimed = await db
    .select({ id: disclaimerProofsTable.id })
    .from(disclaimerProofsTable)
    .where(eq(disclaimerProofsTable.objectPath, objectPath))
    .limit(1);
  if (claimed.length) return;
  try {
    const file = await storage.getObjectEntityFile(objectPath);
    await file.delete({ ignoreNotFound: true });
  } catch {
    // The upload may never have completed; there is nothing left to clean up.
  }
}

export async function requestDisclaimerProofUpload(
  req: Request,
  res: Response,
  userId: string,
) {
  const fileName = typeof req.body?.fileName === "string" ? req.body.fileName.trim() : "";
  const fileType = typeof req.body?.fileType === "string" ? req.body.fileType : "";
  const fileSize = Number(req.body?.fileSize);
  if (
    !fileName ||
    fileName.length > 255 ||
    !ALLOWED_TYPES.has(fileType) ||
    !Number.isInteger(fileSize) ||
    fileSize <= 0 ||
    fileSize > MAX_FILE_SIZE
  ) {
    return res.status(400).json({ error: "Invalid proof image metadata." });
  }
  await cleanupExpiredUploads();
  const uploadURL = await storage.getObjectEntityUploadURL("disclaimer-proofs");
  const objectPath = storage.normalizeObjectEntityPath(uploadURL);
  await db.insert(disclaimerProofUploadsTable).values({
    objectPath,
    userId,
    fileName,
    fileType,
    fileSize,
    expiresAt: new Date(Date.now() + 15 * 60 * 1000),
  });
  return res.status(201).json({ uploadURL, objectPath });
}

function hasExpectedImageSignature(bytes: Buffer, contentType: string): boolean {
  if (contentType === "image/jpeg") {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (contentType === "image/png") {
    return (
      bytes.length >= 8 &&
      bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
    );
  }
  if (contentType === "image/webp") {
    return (
      bytes.length >= 12 &&
      bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
      bytes.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

export async function createDisclaimerProof(
  req: Request,
  res: Response,
  userId: string,
) {
  const objectPath = typeof req.body?.objectPath === "string" ? req.body.objectPath : "";
  const fileName = typeof req.body?.fileName === "string" ? req.body.fileName.trim() : "";
  const fileType = typeof req.body?.fileType === "string" ? req.body.fileType : "";
  const fileSize = Number(req.body?.fileSize);
  const vehicleProfileId =
    typeof req.body?.vehicleProfileId === "string" && req.body.vehicleProfileId
      ? req.body.vehicleProfileId
      : null;

  if (
    !OBJECT_PATH_PATTERN.test(objectPath) ||
    !fileName ||
    fileName.length > 255 ||
    !ALLOWED_TYPES.has(fileType) ||
    !Number.isInteger(fileSize) ||
    fileSize <= 0 ||
    fileSize > MAX_FILE_SIZE
  ) {
    await discardUnclaimedObject(objectPath);
    return res.status(400).json({ error: "Invalid proof image metadata." });
  }

  try {
    await cleanupExpiredUploads();
    const pending = await db
      .select()
      .from(disclaimerProofUploadsTable)
      .where(
        and(
          eq(disclaimerProofUploadsTable.objectPath, objectPath),
          eq(disclaimerProofUploadsTable.userId, userId),
        ),
      )
      .limit(1);
    if (!pending.length || pending[0].expiresAt <= new Date()) {
      return res.status(403).json({ error: "This upload does not belong to your account or has expired." });
    }
    if (
      pending[0].fileName !== fileName ||
      pending[0].fileType !== fileType ||
      pending[0].fileSize !== fileSize
    ) {
      await discardUnclaimedObject(objectPath);
      return res.status(400).json({ error: "Proof metadata does not match the upload request." });
    }

    const existing = await db
      .select({ id: disclaimerProofsTable.id })
      .from(disclaimerProofsTable)
      .where(eq(disclaimerProofsTable.objectPath, objectPath))
      .limit(1);
    if (existing.length) {
      return res.status(409).json({ error: "This proof upload has already been claimed." });
    }

    const objectFile = await storage.getObjectEntityFile(objectPath);

    if (vehicleProfileId) {
      const owned = await db
        .select({ id: vehicleProfilesTable.id })
        .from(vehicleProfilesTable)
        .where(
          and(
            eq(vehicleProfilesTable.id, vehicleProfileId),
            eq(vehicleProfilesTable.userId, userId),
          ),
        )
        .limit(1);
      if (!owned.length) {
        await objectFile.delete({ ignoreNotFound: true });
        return res.status(403).json({ error: "Vehicle profile not found." });
      }
    }

    const [metadata] = await objectFile.getMetadata();
    const storedSize = Number(metadata.size);
    const storedType = String(metadata.contentType ?? "");
    if (
      storedSize !== fileSize ||
      storedSize > MAX_FILE_SIZE ||
      !ALLOWED_TYPES.has(storedType) ||
      storedType !== fileType
    ) {
      await objectFile.delete({ ignoreNotFound: true });
      return res.status(400).json({ error: "Uploaded image does not match its metadata." });
    }
    const [header] = await objectFile.download({ start: 0, end: 11 });
    if (!hasExpectedImageSignature(header, fileType)) {
      await objectFile.delete({ ignoreNotFound: true });
      return res.status(400).json({ error: "The uploaded file is not a valid JPG, PNG, or WebP image." });
    }

    const rows = await db
      .insert(disclaimerProofsTable)
      .values({
        userId,
        vehicleProfileId,
        objectPath,
        fileName,
        fileType,
        fileSize,
      })
      .returning();

    try {
      await storage.trySetObjectEntityAclPolicy(objectPath, {
        owner: userId,
        visibility: "private",
      });
    } catch (error) {
      await db.delete(disclaimerProofsTable).where(eq(disclaimerProofsTable.id, rows[0].id));
      await objectFile.delete({ ignoreNotFound: true });
      throw error;
    }

    await db
      .delete(disclaimerProofUploadsTable)
      .where(eq(disclaimerProofUploadsTable.objectPath, objectPath));

    return res.status(201).json(rows[0]);
  } catch (error) {
    await discardUnclaimedObject(objectPath);
    req.log.error({ err: error }, "Unable to claim disclaimer proof");
    return res.status(500).json({ error: "Unable to save proof image." });
  }
}

export async function deleteDisclaimerProof(
  req: Request,
  res: Response,
  userId: string,
) {
  const proofId = String(req.params["proofId"] ?? "");
  const proof = await getOwnedDisclaimerProof(proofId, userId);
  if (!proof) return res.status(404).json({ error: "Proof image not found." });
  try {
    try {
      const objectFile = await storage.getObjectEntityFile(proof.objectPath);
      await objectFile.delete({ ignoreNotFound: true });
    } catch (error) {
      if (!(error instanceof ObjectNotFoundError)) throw error;
    }
    await db.transaction(async (tx) => {
      await tx
        .update(disclaimerAnalysesTable)
        .set({ proofId: null })
        .where(
          and(
            eq(disclaimerAnalysesTable.proofId, proofId),
            eq(disclaimerAnalysesTable.userId, userId),
          ),
        );
      await tx
        .delete(disclaimerProofsTable)
        .where(
          and(
            eq(disclaimerProofsTable.id, proofId),
            eq(disclaimerProofsTable.userId, userId),
          ),
        );
    });
    return res.status(204).end();
  } catch (error) {
    req.log.error({ err: error }, "Unable to delete disclaimer proof");
    return res.status(500).json({ error: "Unable to delete proof image." });
  }
}

export async function serveDisclaimerProof(
  req: Request,
  res: Response,
  userId: string,
) {
  try {
    const proofId = String(req.params["proofId"] ?? "");
    const rows = await db
      .select()
      .from(disclaimerProofsTable)
      .where(
        and(
          eq(disclaimerProofsTable.id, proofId),
          eq(disclaimerProofsTable.userId, userId),
        ),
      )
      .limit(1);
    const proof = rows[0];
    if (!proof) return res.status(404).json({ error: "Proof image not found." });

    const objectFile = await storage.getObjectEntityFile(proof.objectPath);
    if (!(await storage.canAccessObjectEntity({ userId, objectFile }))) {
      return res.status(403).json({ error: "Forbidden" });
    }
    const response = await storage.downloadObject(objectFile, 60);
    res.status(response.status);
    response.headers.forEach((value, key) => res.setHeader(key, value));
    res.setHeader("Content-Disposition", `inline; filename="${proof.fileName.replace(/"/g, "")}"`);
    if (!response.body) return res.end();
    Readable.fromWeb(response.body as ReadableStream<Uint8Array>).pipe(res);
    return;
  } catch (error) {
    if (error instanceof ObjectNotFoundError) {
      return res.status(404).json({ error: "Proof image not found." });
    }
    req.log.error({ err: error }, "Unable to serve disclaimer proof");
    return res.status(500).json({ error: "Unable to load proof image." });
  }
}

export async function getOwnedDisclaimerProof(proofId: string, userId: string) {
  const rows = await db
    .select()
    .from(disclaimerProofsTable)
    .where(
      and(
        eq(disclaimerProofsTable.id, proofId),
        eq(disclaimerProofsTable.userId, userId),
      ),
    )
    .limit(1);
  return rows[0] ?? null;
}