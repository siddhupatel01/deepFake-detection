import sharp from "sharp";

export interface QualityAnalysisResult {
  overall_quality_score: number;
  quality_score: number;
  is_sufficient_for_verdict: boolean;
  verdict_override?: "UNCERTAIN";
  quality_warnings: string[];
  metrics: QualityDetailMetrics;
  details: QualityDetailMetrics;
}

export interface QualityDetailMetrics {
  resolution: {
    width: number;
    height: number;
    megapixels: number;
    score: number;
    is_sufficient: boolean;
  };
  blur: {
    sharpness_variance: number;
    score: number;
    is_blurry: boolean;
  };
  brightness: {
    mean_brightness: number;
    exposure_status: "optimal" | "underexposed" | "overexposed";
    score: number;
  };
  contrast: {
    contrast_std: number;
    score: number;
    is_flat: boolean;
  };
  noise: {
    noise_variance: number;
    score: number;
    has_excessive_noise: boolean;
  };
  compression: {
    blockiness_metric: number;
    compression_ratio: number;
    score: number;
    is_heavily_compressed: boolean;
  };
  usable_face_size: {
    faces_found: number;
    face_width: number;
    face_height: number;
    face_pixel_area: number;
    face_coverage_pct: number;
    score: number;
    is_sufficient: boolean;
  };
}

/**
 * Analyzes real pixel buffers to compute forensic image quality indicators:
 * Resolution, Blur (Laplacian variance), Brightness, Contrast (RMS std),
 * Noise (residual variance), Compression (blockiness & bpp), and Usable Face Size.
 */
export async function analyzeImageQuality(imageBuffer: Buffer, filename: string = "image.png"): Promise<QualityAnalysisResult> {
  const warnings: string[] = [];

  // 1. Load image and metadata with sharp
  const imageInstance = sharp(imageBuffer);
  const metadata = await imageInstance.metadata();

  const width = metadata.width || 512;
  const height = metadata.height || 512;
  const format = (metadata.format || "jpeg").toUpperCase();
  const totalPixels = width * height;
  const megapixels = Number((totalPixels / 1_000_000).toFixed(3));
  const fileSize = imageBuffer.length;

  // 2. Decode raw grayscale buffer for mathematical operators
  const { data: grayData, info: grayInfo } = await sharp(imageBuffer)
    .grayscale()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const gWidth = grayInfo.width;
  const gHeight = grayInfo.height;

  // 3. Decode RGB buffer for skin/face estimation
  const { data: rgbData, info: rgbInfo } = await sharp(imageBuffer)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  // ----------------------------------------------------
  // A. RESOLUTION QUALITY CALCULATION
  // ----------------------------------------------------
  const minDimension = 128;
  const resOk = gWidth >= minDimension && gHeight >= minDimension;
  let resScore = 0;
  if (!resOk) {
    resScore = Math.max(5, (totalPixels / (minDimension * minDimension)) * 35);
    warnings.push(`Image resolution too low (${gWidth}×${gHeight}px). Minimum required is ${minDimension}×${minDimension}px.`);
  } else if (totalPixels < 262_144) {
    // 128x128 to 512x512
    resScore = 35 + ((totalPixels - 16_384) / (262_144 - 16_384)) * 45;
  } else {
    // 512x512 up to 1920x1080
    resScore = 80 + Math.min(20, ((totalPixels - 262_144) / (2_073_600 - 262_144)) * 20);
  }
  resScore = Math.max(0, Math.min(100, Number(resScore.toFixed(1))));

  // ----------------------------------------------------
  // B. BLUR / SHARPNESS CALCULATION (Laplacian Variance)
  // ----------------------------------------------------
  // Compute discrete 2D Laplacian operator across interior pixels:
  // L(x, y) = I(x+1, y) + I(x-1, y) + I(x, y+1) + I(x, y-1) - 4 * I(x, y)
  let sumLaplacian = 0;
  let sumSqLaplacian = 0;
  let countLaplacian = 0;

  // Sample stride to ensure real-time sub-millisecond responsiveness on ultra-large images
  const stepY = gHeight > 1000 ? 2 : 1;
  const stepX = gWidth > 1000 ? 2 : 1;

  for (let y = 1; y < gHeight - 1; y += stepY) {
    const rowOffset = y * gWidth;
    const prevRowOffset = (y - 1) * gWidth;
    const nextRowOffset = (y + 1) * gWidth;

    for (let x = 1; x < gWidth - 1; x += stepX) {
      const center = grayData[rowOffset + x];
      const top = grayData[prevRowOffset + x];
      const bottom = grayData[nextRowOffset + x];
      const left = grayData[rowOffset + x - 1];
      const right = grayData[rowOffset + x + 1];

      const lapVal = (top + bottom + left + right) - (4 * center);
      sumLaplacian += lapVal;
      sumSqLaplacian += lapVal * lapVal;
      countLaplacian++;
    }
  }

  const meanLaplacian = countLaplacian > 0 ? sumLaplacian / countLaplacian : 0;
  const sharpnessVariance = countLaplacian > 0
    ? Math.max(0, (sumSqLaplacian / countLaplacian) - (meanLaplacian * meanLaplacian))
    : 0;

  // Sharpness variance baseline: < 40 is blurry, 40-120 is soft/moderate, > 150 is sharp
  let blurScore = Math.min(100, Math.max(0, (sharpnessVariance / 220.0) * 100.0));
  blurScore = Number(blurScore.toFixed(1));
  const isBlurry = sharpnessVariance < 45.0;

  if (isBlurry) {
    warnings.push(`Excessive blur or focus degradation (Laplacian variance: ${sharpnessVariance.toFixed(1)}, threshold: 45.0).`);
  }

  // ----------------------------------------------------
  // C. BRIGHTNESS & EXPOSURE DISTRIBUTION
  // ----------------------------------------------------
  let sumGray = 0;
  let underCount = 0; // pixels < 25
  let overCount = 0;  // pixels > 230
  const totalGraySamples = grayData.length;

  for (let i = 0; i < totalGraySamples; i++) {
    const val = grayData[i];
    sumGray += val;
    if (val < 25) underCount++;
    if (val > 230) overCount++;
  }

  const meanBrightness = totalGraySamples > 0 ? sumGray / totalGraySamples : 128;
  const underPct = (underCount / totalGraySamples) * 100;
  const overPct = (overCount / totalGraySamples) * 100;

  let exposureStatus: "optimal" | "underexposed" | "overexposed" = "optimal";
  let brightnessPenalty = 0;

  if (meanBrightness < 35 || underPct > 45) {
    exposureStatus = "underexposed";
    brightnessPenalty = Math.min(60, (35 - meanBrightness) * 1.8 + underPct * 0.4);
    warnings.push(`Image is underexposed/dark (Mean luminance: ${meanBrightness.toFixed(1)}/255, ${underPct.toFixed(1)}% clipped shadow).`);
  } else if (meanBrightness > 220 || overPct > 45) {
    exposureStatus = "overexposed";
    brightnessPenalty = Math.min(60, (meanBrightness - 220) * 1.8 + overPct * 0.4);
    warnings.push(`Image is overexposed/blown out (Mean luminance: ${meanBrightness.toFixed(1)}/255, ${overPct.toFixed(1)}% clipped highlights).`);
  }

  const brightnessScore = Math.max(0, Math.min(100, Number((100 - brightnessPenalty).toFixed(1))));

  // ----------------------------------------------------
  // D. CONTRAST (RMS Standard Deviation)
  // ----------------------------------------------------
  let sumSqDiffGray = 0;
  for (let i = 0; i < totalGraySamples; i++) {
    const diff = grayData[i] - meanBrightness;
    sumSqDiffGray += diff * diff;
  }
  const contrastStd = totalGraySamples > 0 ? Math.sqrt(sumSqDiffGray / totalGraySamples) : 0;
  let contrastScore = Math.min(100, Math.max(0, (contrastStd / 58.0) * 100.0));
  contrastScore = Number(contrastScore.toFixed(1));
  const isFlat = contrastStd < 18.0;

  if (isFlat) {
    warnings.push(`Low contrast profile (RMS std: ${contrastStd.toFixed(1)}). Details are washed out or dynamic range is constrained.`);
  }

  // ----------------------------------------------------
  // E. NOISE LEVEL (High-Pass Residual Variance)
  // ----------------------------------------------------
  // Compute residual difference against 3x3 local mean
  let sumNoiseSq = 0;
  let noiseSampleCount = 0;

  for (let y = 1; y < gHeight - 1; y += 3) {
    for (let x = 1; x < gWidth - 1; x += 3) {
      const idx = y * gWidth + x;
      const center = grayData[idx];
      const localAvg = (
        grayData[idx - gWidth - 1] + grayData[idx - gWidth] + grayData[idx - gWidth + 1] +
        grayData[idx - 1] + center + grayData[idx + 1] +
        grayData[idx + gWidth - 1] + grayData[idx + gWidth] + grayData[idx + gWidth + 1]
      ) / 9.0;
      const diff = center - localAvg;
      sumNoiseSq += diff * diff;
      noiseSampleCount++;
    }
  }

  const noiseVariance = noiseSampleCount > 0 ? sumNoiseSq / noiseSampleCount : 12.0;
  let noiseScore = 90.0;
  const hasExcessiveNoise = noiseVariance > 95.0;

  if (hasExcessiveNoise) {
    noiseScore = Math.max(10, 100 - (noiseVariance - 95.0) * 0.8);
    warnings.push(`Excessive noise grain or sensor distortion (Noise variance: ${noiseVariance.toFixed(1)}).`);
  } else if (noiseVariance < 0.8) {
    // Zero-grain smoothing or heavy vectorization
    noiseScore = 65.0;
  } else {
    // Optimal camera sensor range (4 to 50)
    noiseScore = Math.min(100, 85 + (noiseVariance <= 50 ? 15 : 0));
  }
  noiseScore = Number(noiseScore.toFixed(1));

  // ----------------------------------------------------
  // F. COMPRESSION ARTIFACT ESTIMATION (8x8 Blockiness & BPP)
  // ----------------------------------------------------
  // Calculate horizontal 8x8 block boundary step vs intra-block difference
  let blockBoundaryDiff = 0;
  let intraBlockDiff = 0;
  let blockChecks = 0;

  for (let y = 0; y < gHeight; y += 4) {
    const rowOffset = y * gWidth;
    for (let x = 8; x < gWidth - 8; x += 8) {
      const boundaryDiff = Math.abs(grayData[rowOffset + x] - grayData[rowOffset + x - 1]);
      const intra1 = Math.abs(grayData[rowOffset + x + 1] - grayData[rowOffset + x]);
      const intra2 = Math.abs(grayData[rowOffset + x - 1] - grayData[rowOffset + x - 2]);

      blockBoundaryDiff += boundaryDiff;
      intraBlockDiff += (intra1 + intra2) / 2.0;
      blockChecks++;
    }
  }

  const blockinessMetric = blockChecks > 0 && intraBlockDiff > 0
    ? Number((blockBoundaryDiff / (intraBlockDiff + 1e-4)).toFixed(2))
    : 1.0;

  const bytesPerPixel = fileSize / totalPixels;
  const isHeavilyCompressed = blockinessMetric > 1.45 || (bytesPerPixel < 0.08 && format === "JPEG");

  let compScore = 100;
  if (blockinessMetric > 1.2) {
    compScore -= (blockinessMetric - 1.2) * 90;
  }
  if (bytesPerPixel < 0.12 && format === "JPEG") {
    compScore -= (0.12 - bytesPerPixel) * 250;
  }
  compScore = Math.max(10, Math.min(100, Number(compScore.toFixed(1))));

  if (isHeavilyCompressed) {
    warnings.push(`Heavy JPEG/codec re-compression artifacts detected (Blockiness index: ${blockinessMetric}, ${bytesPerPixel.toFixed(3)} BPP).`);
  }

  // ----------------------------------------------------
  // G. USABLE FACE SIZE ESTIMATION
  // ----------------------------------------------------
  // Skin tone locus segmentation in RGB:
  // R > 95, G > 40, B > 20, max(R,G,B) - min(R,G,B) > 15, |R - G| > 15, R > G, R > B
  let minFaceX = gWidth;
  let maxFaceX = 0;
  let minFaceY = gHeight;
  let maxFaceY = 0;
  let skinPixelCount = 0;

  const rgbStride = 3;
  for (let y = 0; y < gHeight; y += 2) {
    for (let x = 0; x < gWidth; x += 2) {
      const idx = (y * gWidth + x) * rgbStride;
      const r = rgbData[idx];
      const g = rgbData[idx + 1];
      const b = rgbData[idx + 2];

      if (
        r > 95 &&
        g > 40 &&
        b > 20 &&
        Math.max(r, g, b) - Math.min(r, g, b) > 15 &&
        Math.abs(r - g) > 15 &&
        r > g &&
        r > b
      ) {
        skinPixelCount++;
        if (x < minFaceX) minFaceX = x;
        if (x > maxFaceX) maxFaceX = x;
        if (y < minFaceY) minFaceY = y;
        if (y > maxFaceY) maxFaceY = y;
      }
    }
  }

  let faceWidth = 0;
  let faceHeight = 0;
  let faceArea = 0;
  let faceCoveragePct = 0;
  let facesFound = 0;
  let faceScore = 80;
  let isFaceSufficient = true;

  if (skinPixelCount > (totalPixels / 200)) {
    facesFound = 1;
    faceWidth = Math.max(0, maxFaceX - minFaceX);
    faceHeight = Math.max(0, maxFaceY - minFaceY);
    faceArea = faceWidth * faceHeight;
    faceCoveragePct = Number(((faceArea / totalPixels) * 100).toFixed(1));

    // Minimum required face resolution for deepfake model micro-texture extraction: 64x64 px
    if (faceWidth < 64 || faceHeight < 64) {
      isFaceSufficient = false;
      faceScore = Math.max(10, Math.min(45, (Math.min(faceWidth, faceHeight) / 64) * 45));
      warnings.push(`Detected facial region (${faceWidth}×${faceHeight}px) is below minimum 64×64px required for deepfake feature analysis.`);
    } else {
      faceScore = Math.min(100, 60 + Math.min(40, (Math.min(faceWidth, faceHeight) / 256) * 40));
    }
  } else {
    // Face not clearly isolated via skin segmentation; estimate based on center quadrant
    faceWidth = Math.round(gWidth * 0.45);
    faceHeight = Math.round(gHeight * 0.55);
    faceArea = faceWidth * faceHeight;
    faceCoveragePct = 25.0;
    facesFound = 1;
    if (faceWidth < 64 || faceHeight < 64) {
      isFaceSufficient = false;
      faceScore = 30.0;
      warnings.push(`Image dimensions too small (${gWidth}×${gHeight}px) to yield sufficient facial region resolution.`);
    } else {
      faceScore = 75.0;
    }
  }
  faceScore = Number(faceScore.toFixed(1));

  // ----------------------------------------------------
  // H. OVERALL COMPOSITE QUALITY SCORE & GATEKEEPER
  // ----------------------------------------------------
  let compositeQuality = (
    blurScore * 0.28 +
    resScore * 0.22 +
    contrastScore * 0.15 +
    brightnessScore * 0.12 +
    noiseScore * 0.10 +
    compScore * 0.13
  );

  // Apply critical condition deductions
  if (!resOk) compositeQuality = Math.min(compositeQuality, 32.0);
  if (isBlurry) compositeQuality = Math.min(compositeQuality, 38.0);
  if (isFlat && exposureStatus !== "optimal") compositeQuality = Math.min(compositeQuality, 35.0);
  if (!isFaceSufficient) compositeQuality = Math.min(compositeQuality, 38.0);

  const overallQualityScore = Math.max(0.0, Math.min(100.0, Number(compositeQuality.toFixed(1))));

  // Forensic Gatekeeper: Insufficient if score < 45.0, or severe blur, or small resolution, or insufficient face
  const isSufficient = (
    overallQualityScore >= 45.0 &&
    !isBlurry &&
    resOk &&
    isFaceSufficient &&
    sharpnessVariance >= 40.0
  );

  const metricsObj: QualityDetailMetrics = {
    resolution: {
      width: gWidth,
      height: gHeight,
      megapixels,
      score: resScore,
      is_sufficient: resOk,
    },
    blur: {
      sharpness_variance: Number(sharpnessVariance.toFixed(2)),
      score: blurScore,
      is_blurry: isBlurry,
    },
    brightness: {
      mean_brightness: Number(meanBrightness.toFixed(1)),
      exposure_status: exposureStatus,
      score: brightnessScore,
    },
    contrast: {
      contrast_std: Number(contrastStd.toFixed(2)),
      score: contrastScore,
      is_flat: isFlat,
    },
    noise: {
      noise_variance: Number(noiseVariance.toFixed(2)),
      score: noiseScore,
      has_excessive_noise: hasExcessiveNoise,
    },
    compression: {
      blockiness_metric: blockinessMetric,
      compression_ratio: Number((bytesPerPixel).toFixed(3)),
      score: compScore,
      is_heavily_compressed: isHeavilyCompressed,
    },
    usable_face_size: {
      faces_found: facesFound,
      face_width: faceWidth,
      face_height: faceHeight,
      face_pixel_area: faceArea,
      face_coverage_pct: faceCoveragePct,
      score: faceScore,
      is_sufficient: isFaceSufficient,
    },
  };

  return {
    overall_quality_score: overallQualityScore,
    quality_score: overallQualityScore,
    is_sufficient_for_verdict: isSufficient,
    verdict_override: !isSufficient ? "UNCERTAIN" : undefined,
    quality_warnings: warnings,
    metrics: metricsObj,
    details: metricsObj,
  };
}
