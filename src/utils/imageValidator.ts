/**
 * Comprehensive Client-Side Image Validator
 * Verifies magic bytes, dimensions, file size, empty payloads, and corruption
 * without trusting browser-provided MIME types alone.
 */

export interface ImageValidationSuccess {
  isValid: true;
  format: "JPEG" | "PNG" | "WEBP";
  mimeType: string;
  width: number;
  height: number;
  sizeBytes: number;
  sizeFormatted: string;
  dimensionsFormatted: string;
  aspectRatio: string;
}

export interface ImageValidationFailure {
  isValid: false;
  error: string;
  errorCode:
    | "EMPTY_FILE"
    | "FILE_TOO_LARGE"
    | "UNSUPPORTED_EXTENSION"
    | "INVALID_MAGIC_BYTES"
    | "CORRUPTED_IMAGE"
    | "DIMENSIONS_TOO_SMALL"
    | "DIMENSIONS_TOO_LARGE";
}

export type ImageValidationResult = ImageValidationSuccess | ImageValidationFailure;

const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25 MB
const MIN_DIMENSION = 32; // 32 px
const MAX_DIMENSION = 10000; // 10000 px
const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];

/**
 * Format bytes to human readable format (KB / MB)
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

/**
 * Inspects the binary header (magic numbers) of the file
 */
export async function detectMagicBytes(file: File): Promise<{
  matched: boolean;
  format?: "JPEG" | "PNG" | "WEBP";
  mimeType?: string;
}> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    const blobSlice = file.slice(0, 32);

    reader.onloadend = () => {
      if (!reader.result || !(reader.result instanceof ArrayBuffer)) {
        return resolve({ matched: false });
      }

      const arr = new Uint8Array(reader.result);
      if (arr.length < 4) {
        return resolve({ matched: false });
      }

      // JPEG: FF D8 FF
      if (arr[0] === 0xff && arr[1] === 0xd8 && arr[2] === 0xff) {
        return resolve({ matched: true, format: "JPEG", mimeType: "image/jpeg" });
      }

      // PNG: 89 50 4E 47 0D 0A 1A 0A
      if (
        arr.length >= 8 &&
        arr[0] === 0x89 &&
        arr[1] === 0x50 &&
        arr[2] === 0x4e &&
        arr[3] === 0x47 &&
        arr[4] === 0x0d &&
        arr[5] === 0x0a &&
        arr[6] === 0x1a &&
        arr[7] === 0x0a
      ) {
        return resolve({ matched: true, format: "PNG", mimeType: "image/png" });
      }

      // WEBP: "RIFF" (0..3) ... "WEBP" (8..11)
      if (arr.length >= 12) {
        const riff = String.fromCharCode(arr[0], arr[1], arr[2], arr[3]);
        const webp = String.fromCharCode(arr[8], arr[9], arr[10], arr[11]);
        if (riff === "RIFF" && webp === "WEBP") {
          return resolve({ matched: true, format: "WEBP", mimeType: "image/webp" });
        }
      }

      return resolve({ matched: false });
    };

    reader.onerror = () => resolve({ matched: false });
    reader.readAsArrayBuffer(blobSlice);
  });
}

/**
 * Validates an image file thoroughly across binary headers, dimensions, corruption, and limits.
 */
export async function validateImageFile(file: File): Promise<ImageValidationResult> {
  // 1. Check for empty file
  if (!file || file.size === 0) {
    return {
      isValid: false,
      errorCode: "EMPTY_FILE",
      error: "Uploaded file is completely empty (0 bytes). Please provide a valid image.",
    };
  }

  // 2. Check file size limit
  if (file.size > MAX_FILE_SIZE) {
    return {
      isValid: false,
      errorCode: "FILE_TOO_LARGE",
      error: `File size (${formatBytes(file.size)}) exceeds the maximum allowed limit of ${formatBytes(MAX_FILE_SIZE)}.`,
    };
  }

  // 3. Check filename extension
  const filename = file.name.toLowerCase();
  const hasValidExtension = ALLOWED_EXTENSIONS.some((ext) => filename.endsWith(ext));
  if (!hasValidExtension) {
    return {
      isValid: false,
      errorCode: "UNSUPPORTED_EXTENSION",
      error: `Unsupported file extension (${filename.substring(filename.lastIndexOf(".")) || "none"}). Only JPG, JPEG, PNG, and WEBP are supported.`,
    };
  }

  // 4. Inspect True Binary Magic Bytes
  const magicCheck = await detectMagicBytes(file);
  if (!magicCheck.matched || !magicCheck.format || !magicCheck.mimeType) {
    return {
      isValid: false,
      errorCode: "INVALID_MAGIC_BYTES",
      error: "Binary header validation failed: File content does not match a genuine JPG, PNG, or WEBP image format (possible file corruption or extension spoofing).",
    };
  }

  // 5. Check Image Decoding & Dimensions via HTML5 Image API
  return new Promise<ImageValidationResult>((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      const width = img.naturalWidth;
      const height = img.naturalHeight;
      URL.revokeObjectURL(objectUrl);

      if (!width || !height || width === 0 || height === 0) {
        return resolve({
          isValid: false,
          errorCode: "CORRUPTED_IMAGE",
          error: "Corrupted image data: Unable to read valid pixel dimensions from the image stream.",
        });
      }

      if (width < MIN_DIMENSION || height < MIN_DIMENSION) {
        return resolve({
          isValid: false,
          errorCode: "DIMENSIONS_TOO_SMALL",
          error: `Image resolution (${width} × ${height} px) is too low for reliable forensic analysis. Minimum required resolution is ${MIN_DIMENSION} × ${MIN_DIMENSION} pixels.`,
        });
      }

      if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
        return resolve({
          isValid: false,
          errorCode: "DIMENSIONS_TOO_LARGE",
          error: `Image resolution (${width} × ${height} px) exceeds the maximum supported dimension limit of ${MAX_DIMENSION} × ${MAX_DIMENSION} pixels.`,
        });
      }

      // Compute simplified aspect ratio
      const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
      const divisor = gcd(width, height);
      const aspectX = Math.round(width / divisor);
      const aspectY = Math.round(height / divisor);
      const aspectRatio =
        aspectX <= 16 && aspectY <= 16 ? `${aspectX}:${aspectY}` : `${(width / height).toFixed(2)}:1`;

      return resolve({
        isValid: true,
        format: magicCheck.format!,
        mimeType: magicCheck.mimeType!,
        width,
        height,
        sizeBytes: file.size,
        sizeFormatted: formatBytes(file.size),
        dimensionsFormatted: `${width} × ${height} px`,
        aspectRatio,
      });
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      return resolve({
        isValid: false,
        errorCode: "CORRUPTED_IMAGE",
        error: "Image decoding failed: The file is corrupted, truncated, or contains an unreadable pixel stream.",
      });
    };

    img.src = objectUrl;
  });
}
