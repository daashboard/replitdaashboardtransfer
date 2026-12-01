import { Readable } from 'stream';
import { createHmac, timingSafeEqual } from 'crypto';
import {
  RequestUploadUrlBody,
  RequestUploadUrlResponse,
} from '@workspace/api-zod';
import { Router, type IRouter, type Request, type Response } from 'express';
import { getAuth } from '@clerk/express';

import {
  ObjectNotFoundError,
  ObjectStorageService,
} from '../lib/objectStorage';
import {
  getObjectAclPolicy,
  ObjectPermission,
} from '../lib/objectAcl';

const router: IRouter = Router();
const objectStorageService = new ObjectStorageService();
const CLAIM_TOKEN_TTL_MS = 15 * 60 * 1000;

const USER_UPLOADS: Record<string, {
  directory: string;
  maxSize: number;
  contentTypes: Set<string>;
}> = {
  'otd-quotes': {
    directory: 'otd-quotes',
    maxSize: 10 * 1024 * 1024,
    contentTypes: new Set([
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif',
      'application/pdf',
    ]),
  },
  'preapproval-documents': {
    directory: 'preapproval-documents',
    maxSize: 10 * 1024 * 1024,
    contentTypes: new Set([
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif',
      'application/pdf',
    ]),
  },
  'credit-score-documents': {
    directory: 'credit-score-documents',
    maxSize: 10 * 1024 * 1024,
    contentTypes: new Set([
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif',
      'application/pdf',
    ]),
  },
};

function getUserUploadConfig(bucket: unknown) {
  return typeof bucket === 'string' ? USER_UPLOADS[bucket] : undefined;
}

function isUserUploadPath(objectPath: string, directory: string): boolean {
  return new RegExp(`^/objects/${directory}/[0-9a-f-]{36}$`, 'i').test(
    objectPath,
  );
}

type UploadClaim = {
  userId: string;
  bucket: string;
  objectPath: string;
  name: string;
  size: number;
  contentType: string;
  expiresAt: number;
};

function claimSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error('SESSION_SECRET is required for private uploads');
  return secret;
}

function signUploadClaim(claim: UploadClaim): string {
  const payload = Buffer.from(JSON.stringify(claim)).toString('base64url');
  const signature = createHmac('sha256', claimSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
}

function verifyUploadClaim(token: unknown, expected: UploadClaim): boolean {
  if (typeof token !== 'string') return false;
  const [payload, providedSignature, extra] = token.split('.');
  if (!payload || !providedSignature || extra) return false;
  const expectedSignature = createHmac('sha256', claimSecret())
    .update(payload)
    .digest('base64url');
  const providedBuffer = Buffer.from(providedSignature);
  const expectedBuffer = Buffer.from(expectedSignature);
  if (
    providedBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(providedBuffer, expectedBuffer)
  ) {
    return false;
  }
  try {
    const claim = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8'),
    ) as UploadClaim;
    return (
      claim.expiresAt >= Date.now() &&
      claim.userId === expected.userId &&
      claim.bucket === expected.bucket &&
      claim.objectPath === expected.objectPath &&
      claim.name === expected.name &&
      claim.size === expected.size &&
      claim.contentType === expected.contentType
    );
  } catch {
    return false;
  }
}

/**
 * Private document upload flow used by the dashboard's legacy Supabase
 * compatibility client. The upload itself remains direct-to-GCS; these
 * endpoints only issue a short-lived URL and claim/delete the resulting
 * object after authenticating the current Clerk user.
 */
router.post('/user-uploads/request-url', async (req: Request, res: Response) => {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const bucket = getUserUploadConfig(req.body?.bucket);
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const size = Number(req.body?.size);
  const contentType =
    typeof req.body?.contentType === 'string' ? req.body.contentType : '';
  if (
    !bucket ||
    !name ||
    name.length > 255 ||
    !Number.isInteger(size) ||
    size <= 0 ||
    size > bucket.maxSize ||
    !bucket.contentTypes.has(contentType)
  ) {
    return res.status(400).json({ error: 'Invalid file metadata.' });
  }

  try {
    const uploadURL = await objectStorageService.getObjectEntityUploadURL(
      bucket.directory,
    );
    const objectPath = objectStorageService.normalizeObjectEntityPath(uploadURL);
    const claimToken = signUploadClaim({
      userId,
      bucket: String(req.body.bucket),
      objectPath,
      name,
      size,
      contentType,
      expiresAt: Date.now() + CLAIM_TOKEN_TTL_MS,
    });
    return res.status(201).json({ uploadURL, objectPath, claimToken });
  } catch (error) {
    req.log.error({ err: error }, 'Unable to generate private upload URL');
    return res.status(500).json({ error: 'Unable to start file upload.' });
  }
});

router.post('/user-uploads/claim', async (req: Request, res: Response) => {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const bucket = getUserUploadConfig(req.body?.bucket);
  const objectPath =
    typeof req.body?.objectPath === 'string' ? req.body.objectPath : '';
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const size = Number(req.body?.size);
  const contentType =
    typeof req.body?.contentType === 'string' ? req.body.contentType : '';
  const bucketName = typeof req.body?.bucket === 'string' ? req.body.bucket : '';
  if (
    !bucket ||
    !isUserUploadPath(objectPath, bucket.directory) ||
    !name ||
    name.length > 255 ||
    !Number.isInteger(size) ||
    size <= 0 ||
    size > bucket.maxSize ||
    !bucket.contentTypes.has(contentType)
  ) {
    return res.status(400).json({ error: 'Invalid file metadata.' });
  }
  if (!verifyUploadClaim(req.body?.claimToken, {
    userId,
    bucket: bucketName,
    objectPath,
    name,
    size,
    contentType,
    expiresAt: 0,
  })) {
    return res.status(403).json({ error: 'Upload claim is invalid or expired.' });
  }

  try {
    const objectFile = await objectStorageService.getObjectEntityFile(objectPath);
    const existingPolicy = await getObjectAclPolicy(objectFile);
    if (existingPolicy) {
      return res.status(409).json({ error: 'File has already been claimed.' });
    }
    const [metadata] = await objectFile.getMetadata();
    const storedSize = Number(metadata.size);
    const storedType = String(metadata.contentType ?? '');
    if (storedSize !== size || (storedType && storedType !== contentType)) {
      await objectFile.delete({ ignoreNotFound: true });
      return res.status(400).json({ error: 'Uploaded file metadata does not match.' });
    }
    await objectStorageService.trySetObjectEntityAclPolicy(objectPath, {
      owner: userId,
      visibility: 'private',
    });
    return res.status(201).json({ objectPath });
  } catch (error) {
    req.log.error({ err: error }, 'Unable to claim private upload');
    return res.status(500).json({ error: 'Unable to save uploaded file.' });
  }
});

router.delete('/user-uploads', async (req: Request, res: Response) => {
  const { userId } = getAuth(req);
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });
  const bucket = getUserUploadConfig(req.body?.bucket);
  const objectPath =
    typeof req.body?.objectPath === 'string' ? req.body.objectPath : '';
  if (!bucket || !isUserUploadPath(objectPath, bucket.directory)) {
    return res.status(400).json({ error: 'Invalid object path.' });
  }
  try {
    const objectFile = await objectStorageService.getObjectEntityFile(objectPath);
    const policy = await getObjectAclPolicy(objectFile);
    if (!policy || policy.owner !== userId) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    await objectFile.delete({ ignoreNotFound: true });
    return res.status(204).end();
  } catch (error) {
    if (error instanceof ObjectNotFoundError) return res.status(404).json({ error: 'Object not found' });
    req.log.error({ err: error }, 'Unable to delete private upload');
    return res.status(500).json({ error: 'Unable to delete uploaded file.' });
  }
});

/**
 * POST /uploads/request-url
 *
 * Request a presigned URL for file upload.
 * The client sends JSON metadata (name, size, contentType) — NOT the file.
 * Then uploads the file directly to the returned presigned URL.
 * Requires a valid Clerk session.
 */
router.post(
  '/uploads/request-url',
  async (req: Request, res: Response) => {
    const { userId } = getAuth(req);
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const parsed = RequestUploadUrlBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Missing or invalid required fields' });
      return;
    }

    try {
      const { name, size, contentType } = parsed.data;

      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      const objectPath =
        objectStorageService.normalizeObjectEntityPath(uploadURL);

      res.json(
        RequestUploadUrlResponse.parse({
          uploadURL,
          objectPath,
          metadata: { name, size, contentType },
        }),
      );
    } catch (error) {
      req.log.error({ err: error }, 'Error generating upload URL');
      res.status(500).json({ error: 'Failed to generate upload URL' });
    }
  },
);

/**
 * GET /public-objects/*
 *
 * Serve public assets from PUBLIC_OBJECT_SEARCH_PATHS.
 * These are unconditionally public — no authentication or ACL checks.
 * IMPORTANT: Always provide this endpoint when object storage is set up.
 */
router.get(
  '/public-objects/*filePath',
  async (req: Request, res: Response) => {
    try {
      const raw = req.params.filePath;
      const filePath = Array.isArray(raw) ? raw.join('/') : raw;
      const file = await objectStorageService.searchPublicObject(filePath);
      if (!file) {
        res.status(404).json({ error: 'File not found' });
        return;
      }

      const response = await objectStorageService.downloadObject(file);

      res.status(response.status);
      response.headers.forEach((value, key) => res.setHeader(key, value));

      if (response.body) {
        const nodeStream = Readable.fromWeb(
          response.body as ReadableStream<Uint8Array>,
        );
        nodeStream.pipe(res);
      } else {
        res.end();
      }
    } catch (error) {
      req.log.error({ err: error }, 'Error serving public object');
      res.status(500).json({ error: 'Failed to serve public object' });
    }
  },
);

/**
 * GET /objects/*
 *
 * Serve object entities from PRIVATE_OBJECT_DIR.
 * These are served from a separate path from /public-objects and can optionally
 * be protected with authentication or ACL checks based on the use case.
 */
router.get('/objects/*path', async (req: Request, res: Response) => {
  try {
    const raw = req.params.path;
    const wildcardPath = Array.isArray(raw) ? raw.join('/') : raw;
    const objectPath = `/objects/${wildcardPath}`;
    const objectFile =
      await objectStorageService.getObjectEntityFile(objectPath);

    // Legacy content without an ACL remains readable for existing public-facing
    // admin image URLs. Any object explicitly marked private must pass Clerk
    // authentication and its object-level ACL.
    const aclPolicy = await getObjectAclPolicy(objectFile);
    const protectedPrefixes = [
      'disclaimer-proofs/',
      ...Object.values(USER_UPLOADS).map(({ directory }) => `${directory}/`),
    ];
    if (
      !aclPolicy &&
      protectedPrefixes.some((prefix) => wildcardPath.startsWith(prefix))
    ) {
      return res.status(404).json({ error: 'Object not found' });
    }
    if (aclPolicy) {
      const userId = getAuth(req)?.userId;
      if (!userId) return res.status(401).json({ error: 'Unauthorized' });
      const canAccess = await objectStorageService.canAccessObjectEntity({
        userId,
        objectFile,
        requestedPermission: ObjectPermission.READ,
      });
      if (!canAccess) return res.status(403).json({ error: 'Forbidden' });
    }

    const response = await objectStorageService.downloadObject(objectFile);

    res.status(response.status);
    response.headers.forEach((value, key) => res.setHeader(key, value));

    if (response.body) {
      const nodeStream = Readable.fromWeb(
        response.body as ReadableStream<Uint8Array>,
      );
      nodeStream.pipe(res);
      return;
    } else {
      return res.end();
    }
  } catch (error) {
    if (error instanceof ObjectNotFoundError) {
      req.log.warn({ err: error }, 'Object not found');
      res.status(404).json({ error: 'Object not found' });
      return;
    }
    req.log.error({ err: error }, 'Error serving object');
    return res.status(500).json({ error: 'Failed to serve object' });
  }
});

export default router;
