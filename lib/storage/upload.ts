/**
 * =============================================================================
 * UPLOAD
 * =============================================================================
 *
 * Utility module.
 *
 * =============================================================================
 */

"use client";

/**
 * =============================================================================
 * CLIENT-SIDE UPLOAD UTILITY (Presigned URLs)
 * =============================================================================
 *
 * Upload files directly to Supabase Storage using presigned URLs.
 * The server only generates the signed URL — the file never passes through
 * the Next.js server, eliminating memory bottlenecks.
 *
 * Flow:
 *   1. Client calls POST /api/upload with file metadata (JSON)
 *   2. Server validates auth + returns { signedUrl, token, path, publicUrl }
 *   3. Client PUTs the file directly to Supabase Storage via uploadToSignedUrl
 *
 * Usage:
 *   const { publicUrl } = await uploadFile(file, "post-images");
 * =============================================================================
 */

import { config } from "@/lib/config";

// -----------------------------------------------------------------------------
// TYPES
// -----------------------------------------------------------------------------

interface PresignedUrlResponse {
  signedUrl: string;
  token: string;
  path: string;
  publicUrl: string;
}

interface UploadResult {
  publicUrl: string;
  path: string;
}

interface UploadOptions {
  /** Callback for upload progress (0-100) */
  onProgress?: (percent: number) => void;
  /** Custom fetch function (e.g. csrfFetch) for CSRF-protected endpoints */
  fetchFn?: typeof fetch;
}

// -----------------------------------------------------------------------------
// VALIDATION
// -----------------------------------------------------------------------------

type AllowedBucket = (typeof config.storage.allowedBuckets)[number];

/**
 * Validate a file against storage config constraints.
 * Throws a descriptive error if validation fails.
 */
export function validateFile(file: File, bucket: AllowedBucket): void {
  // Size check
  const maxSize =
    bucket === "avatars"
      ? config.storage.maxAvatarSizeBytes
      : config.storage.maxFileSizeBytes;

  if (file.size > maxSize) {
    const maxMB = Math.round(maxSize / (1024 * 1024));
    throw new Error(`File too large. Maximum ${maxMB}MB allowed.`);
  }

  // Type check
  const allowedTypes =
    bucket === "avatars"
      ? config.storage.allowedImageTypes
      : config.storage.allowedFileTypes;

  if (!(allowedTypes as ReadonlyArray<string>).includes(file.type)) {
    throw new Error(
      `Invalid file type "${file.type}". Allowed: ${allowedTypes.join(", ")}`,
    );
  }
}

// -----------------------------------------------------------------------------
// REQUEST PRESIGNED URL
// -----------------------------------------------------------------------------

/**
 * Request a presigned upload URL from the server.
 * Server-side validates auth, bucket, and generates the signed URL.
 */
async function requestSignedUploadUrl(
  bucket: AllowedBucket,
  filename: string,
  contentType: string,
  fileSize: number,
  fetchFn: typeof fetch = fetch,
): Promise<PresignedUrlResponse> {
  const res = await fetchFn("/api/upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ bucket, filename, contentType, fileSize }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({ error: "Upload failed" }));
    throw new Error(data.error || `Upload request failed (${res.status})`);
  }

  return res.json() as Promise<PresignedUrlResponse>;
}

// -----------------------------------------------------------------------------
// DIRECT UPLOAD
// -----------------------------------------------------------------------------

/**
 * Upload a file directly to Supabase Storage using the presigned URL.
 * Uses XMLHttpRequest for progress tracking.
 */
async function uploadToSignedUrl(
  file: File,
  signedUrl: string,
  token: string,
  options?: UploadOptions,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", signedUrl);
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.setRequestHeader("x-upsert", "true");
    if (token) {
      xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    }

    if (options?.onProgress) {
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          options.onProgress!(Math.round((e.loaded / e.total) * 100));
        }
      };
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
      } else {
        reject(new Error(`Upload failed with status ${xhr.status}`));
      }
    };

    xhr.onerror = () => reject(new Error("Network error during upload"));
    xhr.send(file);
  });
}

// -----------------------------------------------------------------------------
// PUBLIC API
// -----------------------------------------------------------------------------

/**
 * Upload a file to Supabase Storage via presigned URL.
 *
 * @param file     - The File object to upload
 * @param bucket   - Target bucket ("post-images" | "avatars")
 * @param options  - Optional: progress callback
 * @returns        - { publicUrl, path }
 *
 * @example
 * ```tsx
 * const { publicUrl } = await uploadFile(file, "avatars", {
 *   onProgress: (pct) => setProgress(pct),
 * });
 * ```
 */
export async function uploadFile(
  file: File,
  bucket: AllowedBucket,
  options?: UploadOptions,
): Promise<UploadResult> {
  // Client-side validation (fail fast before network call)
  validateFile(file, bucket);

  // Step 1: Get presigned URL from server
  const { signedUrl, token, path, publicUrl } = await requestSignedUploadUrl(
    bucket,
    file.name,
    file.type,
    file.size,
    options?.fetchFn,
  );

  // Step 2: Upload directly to Supabase Storage
  await uploadToSignedUrl(file, signedUrl, token, options);

  return { publicUrl, path };
}
