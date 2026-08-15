import fs from "fs";
import path from "path";
import sharp from "sharp";
import * as ort from "onnxruntime-node";

export interface DeepfakeModelInfo {
  model: string;
  architecture: string;
  version: string;
  device: string;
  status: "Ready" | "Not Configured" | "Waiting for model checkpoint";
  model_available: boolean;
  expected_location: string;
  supported_architectures: string[];
  instructions: string;
  model_path?: string;
  input_shape?: number[];
}

export interface DeepfakePredictionResponse {
  model_available: boolean;
  classification: "REAL" | "DEEPFAKE" | "UNCERTAIN";
  reason: string;
  real_probability?: number;
  fake_probability?: number;
  deepfake_probability?: number;
  inference_time_ms?: number;
  model_version?: string;
  architecture?: string;
  device?: string;
  faces_evaluated?: number;
  raw_logits?: number[];
  face_scores?: Array<{
    faceId: number;
    realProbability: number;
    fakeProbability: number;
    inferenceTimeMs: number;
  }>;
  model_info: DeepfakeModelInfo;
}

export class DeepfakeModel {
  private static instance: DeepfakeModel;
  private session: ort.InferenceSession | null = null;
  private loadAttempted: boolean = false;
  private loadError: string | null = null;
  private inputName: string = "input";
  private outputName: string = "output";
  private inputWidth: number = 224;
  private inputHeight: number = 224;
  private activeDevice: string = "cpu";

  private constructor() {}

  public static getInstance(): DeepfakeModel {
    if (!DeepfakeModel.instance) {
      DeepfakeModel.instance = new DeepfakeModel();
    }
    return DeepfakeModel.instance;
  }

  /**
   * Resolves the configured model path, returning empty string if not configured.
   */
  public getResolvedModelPath(): string {
    const rawPath = (process.env.DEEPFAKE_MODEL_PATH || process.env.MODEL_PATH || "").trim();
    if (!rawPath) {
      return "";
    }
    if (path.isAbsolute(rawPath)) {
      return rawPath;
    }
    const cwd = process.cwd();
    const candidate1 = path.join(cwd, rawPath);
    if (fs.existsSync(candidate1)) return candidate1;

    const candidate2 = path.join(cwd, "models", path.basename(rawPath));
    if (fs.existsSync(candidate2)) return candidate2;

    return candidate1;
  }

  /**
   * is_available()
   * Returns true ONLY if a model checkpoint is configured, exists, and is loaded into session.
   */
  public is_available(): boolean {
    const p = this.getResolvedModelPath();
    if (!p) return false;
    if (!fs.existsSync(p)) return false;
    return this.session !== null;
  }

  /**
   * load()
   * Safely attempts to load the ONNX session.
   * If DEEPFAKE_MODEL_PATH is empty or not configured, does NOT attempt to load nonexistent files.
   */
  public async load(): Promise<boolean> {
    this.loadAttempted = true;
    const modelPath = this.getResolvedModelPath();

    if (!modelPath) {
      // Not configured: gracefully leave session as null
      this.session = null;
      this.loadError = null;
      return false;
    }

    if (!fs.existsSync(modelPath)) {
      this.loadError = `Model file not found at: ${modelPath}`;
      this.session = null;
      return false;
    }

    try {
      const stats = fs.statSync(modelPath);
      if (stats.size === 0) {
        this.loadError = `Model file at ${modelPath} is 0 bytes.`;
        this.session = null;
        return false;
      }

      const configuredDevice = (process.env.DEEPFAKE_MODEL_DEVICE || "auto").toLowerCase();
      const executionProviders: ort.InferenceSession.ExecutionProviderConfig[] = [];

      if (configuredDevice === "cuda" || configuredDevice === "auto") {
        executionProviders.push("cuda");
      }
      executionProviders.push("cpu");

      const sessionOptions: ort.InferenceSession.SessionOptions = {
        executionProviders,
        graphOptimizationLevel: "all",
      };

      this.session = await ort.InferenceSession.create(modelPath, sessionOptions);
      this.loadError = null;

      if (this.session.inputNames.length > 0) {
        this.inputName = this.session.inputNames[0];
      }
      if (this.session.outputNames.length > 0) {
        this.outputName = this.session.outputNames[0];
      }

      this.activeDevice = configuredDevice === "cuda" ? "cuda" : "cpu";
      return true;
    } catch (err: any) {
      this.loadError = `Failed to load checkpoint: ${err?.message || String(err)}`;
      this.session = null;
      return false;
    }
  }

  /**
   * get_model_info()
   * Returns standardized model information metadata.
   */
  public get_model_info(): DeepfakeModelInfo {
    const isAvail = this.is_available();
    const resolvedPath = this.getResolvedModelPath();
    const envArch = (process.env.DEEPFAKE_MODEL_ARCH || "").trim();
    const envVer = (process.env.DEEPFAKE_MODEL_VERSION || "").trim();

    return {
      model: isAvail ? (envArch || "Deepfake-Neural-Classifier") : "Not configured",
      architecture: isAvail ? (envArch || "Xception / EfficientNet") : "Not configured",
      version: isAvail ? (envVer || "v1.0.0") : "Not configured",
      device: isAvail ? this.activeDevice.toUpperCase() : "CPU/GPU when available",
      status: isAvail ? "Ready" : "Waiting for model checkpoint",
      model_available: isAvail,
      expected_location: resolvedPath || "models/deepfake_model.onnx",
      model_path: resolvedPath || undefined,
      input_shape: [1, 3, this.inputHeight, this.inputWidth],
      supported_architectures: [
        "Xception (FaceForensics++ standard, 299×299)",
        "EfficientNet-B4 / EfficientNetV2 (Celeb-DF / DFDC, 224×224)",
        "ConvNeXt-Base (224×224)",
        "Vision Transformer ViT-B/16 (224×224)",
        "Swin Transformer (224×224)"
      ],
      instructions: "To enable neural deepfake classification, place a trained ONNX checkpoint in models/deepfake_model.onnx or set DEEPFAKE_MODEL_PATH in your environment.",
    };
  }

  /**
   * Preprocesses raw image / crop buffer into Float32Array NCHW Tensor
   */
  private async preprocessImageToTensor(
    imageBuffer: Buffer,
    targetWidth: number = 224,
    targetHeight: number = 224
  ): Promise<ort.Tensor> {
    const { data } = await sharp(imageBuffer)
      .resize(targetWidth, targetHeight, {
        fit: "fill",
        kernel: sharp.kernel.lanczos3,
      })
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const float32Data = new Float32Array(3 * targetHeight * targetWidth);
    const planeSize = targetWidth * targetHeight;

    const mean = [0.485, 0.456, 0.406];
    const std = [0.229, 0.224, 0.225];

    for (let i = 0; i < planeSize; i++) {
      const srcIdx = i * 3;
      const r = data[srcIdx] / 255.0;
      const g = data[srcIdx + 1] / 255.0;
      const b = data[srcIdx + 2] / 255.0;

      float32Data[i] = (r - mean[0]) / std[0];
      float32Data[planeSize + i] = (g - mean[1]) / std[1];
      float32Data[2 * planeSize + i] = (b - mean[2]) / std[2];
    }

    return new ort.Tensor("float32", float32Data, [1, 3, targetHeight, targetWidth]);
  }

  /**
   * predict()
   * Runs model inference if available.
   * If unconfigured, returns UNCERTAIN with "Deepfake detection model is not configured" without fabricating predictions.
   */
  public async predict(
    imageBuffer: Buffer,
    faceCropsBuffers: Buffer[] = []
  ): Promise<DeepfakePredictionResponse> {
    if (!this.loadAttempted) {
      await this.load();
    }

    const modelInfo = this.get_model_info();

    if (!this.is_available() || !this.session) {
      return {
        model_available: false,
        classification: "UNCERTAIN",
        reason: "Deepfake detection model is not configured",
        model_info: modelInfo,
      };
    }

    try {
      const faceScores: Array<{
        faceId: number;
        realProbability: number;
        fakeProbability: number;
        inferenceTimeMs: number;
      }> = [];

      let totalInferenceTime = 0;
      let aggregatedFakeProb = 0;
      let aggregatedRealProb = 0;
      let rawLogits: number[] = [];

      const buffersToEvaluate = faceCropsBuffers.length > 0 ? faceCropsBuffers : [imageBuffer];

      for (let i = 0; i < buffersToEvaluate.length; i++) {
        const tensor = await this.preprocessImageToTensor(
          buffersToEvaluate[i],
          this.inputWidth,
          this.inputHeight
        );

        const t0 = process.hrtime.bigint();
        const outputMap = await this.session.run({ [this.inputName]: tensor });
        const t1 = process.hrtime.bigint();
        const inferenceTimeMs = Number(t1 - t0) / 1e6;

        const outputTensor = outputMap[this.outputName] || Object.values(outputMap)[0];
        if (!outputTensor) {
          throw new Error("Output tensor not found in model inference result");
        }

        const rawData = Array.from(outputTensor.data as Float32Array);
        rawLogits = rawData.map((v) => Number(v.toFixed(4)));

        let realProb = 0.5;
        let fakeProb = 0.5;

        if (rawData.length >= 2) {
          const logit0 = rawData[0];
          const logit1 = rawData[1];
          const maxLogit = Math.max(logit0, logit1);
          const exp0 = Math.exp(logit0 - maxLogit);
          const exp1 = Math.exp(logit1 - maxLogit);
          const sumExp = exp0 + exp1;
          realProb = exp0 / sumExp;
          fakeProb = exp1 / sumExp;
        } else if (rawData.length === 1) {
          const val = rawData[0];
          if (val >= 0 && val <= 1) {
            fakeProb = val;
            realProb = 1.0 - val;
          } else {
            fakeProb = 1.0 / (1.0 + Math.exp(-val));
            realProb = 1.0 - fakeProb;
          }
        }

        totalInferenceTime += inferenceTimeMs;
        aggregatedFakeProb += fakeProb;
        aggregatedRealProb += realProb;

        if (faceCropsBuffers.length > 0) {
          faceScores.push({
            faceId: i + 1,
            realProbability: Number(realProb.toFixed(4)),
            fakeProbability: Number(fakeProb.toFixed(4)),
            inferenceTimeMs: Number(inferenceTimeMs.toFixed(2)),
          });
        }
      }

      const count = buffersToEvaluate.length;
      const finalFakeProb = Number((aggregatedFakeProb / count).toFixed(4));
      const finalRealProb = Number((aggregatedRealProb / count).toFixed(4));
      const classification = finalFakeProb > 0.5 ? "DEEPFAKE" : "REAL";

      return {
        model_available: true,
        classification,
        reason: classification === "DEEPFAKE"
          ? `Neural deepfake model detected synthetic manipulation artifacts (${(finalFakeProb * 100).toFixed(1)}% fake probability)`
          : `Neural deepfake model verified organic facial authenticity (${(finalRealProb * 100).toFixed(1)}% real probability)`,
        real_probability: finalRealProb,
        fake_probability: finalFakeProb,
        deepfake_probability: finalFakeProb,
        inference_time_ms: Number(totalInferenceTime.toFixed(2)),
        model_version: modelInfo.version,
        architecture: modelInfo.architecture,
        device: modelInfo.device,
        faces_evaluated: count,
        raw_logits: rawLogits,
        face_scores: faceScores.length > 0 ? faceScores : undefined,
        model_info: modelInfo,
      };
    } catch (err: any) {
      console.error("Inference execution error:", err);
      return {
        model_available: false,
        classification: "UNCERTAIN",
        reason: `Model inference error: ${err?.message || String(err)}`,
        model_info: modelInfo,
      };
    }
  }
}
