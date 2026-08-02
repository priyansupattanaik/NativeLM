import RNFS from 'react-native-fs';

const MODEL_FILENAME = 'tinyllama.q4.gguf';
const MODEL_URL = 'https://huggingface.co/TheBloke/TinyLlama-1.1B-Chat-v1.0-GGUF/resolve/main/tinyllama-1.1b-chat-v1.0.Q4_K_M.gguf';

export class ModelManager {
  private modelDir: string;
  private modelPath: string;

  constructor() {
    this.modelDir = `${RNFS.DocumentDirectoryPath}/models`;
    this.modelPath = `${this.modelDir}/${MODEL_FILENAME}`;
  }

  async initialize(): Promise<string | null> {
    try {
      // Create models directory
      const dirExists = await RNFS.exists(this.modelDir);
      if (!dirExists) {
        await RNFS.mkdir(this.modelDir);
      }

      // Check if model already exists
      const modelExists = await RNFS.exists(this.modelPath);
      if (modelExists) {
        const stats = await RNFS.stat(this.modelPath);
        if (stats.size > 500000000) { // Verify >500MB
          console.log('✅ Model ready:', this.modelPath);
          return this.modelPath;
        }
      }

      // Copy from assets (bundled) or download
      const assetPath = `models/${MODEL_FILENAME}`;
      const assetExists = await this.checkAssetExists(assetPath);
      
      if (assetExists) {
        console.log('📦 Copying from assets...');
        await RNFS.copyFileAssets(assetPath, this.modelPath);
      } else {
        console.log('⬇️ Downloading model...');
        await this.downloadModel();
      }

      return this.modelPath;
    } catch (error) {
      console.error('Model initialization failed:', error);
      return null;
    }
  }

  private async checkAssetExists(path: string): Promise<boolean> {
    try {
      await RNFS.readFileAssets(path);
      return true;
    } catch {
      return false;
    }
  }

  private async downloadModel(): Promise<void> {
    const download = RNFS.downloadFile({
      fromUrl: MODEL_URL,
      toFile: this.modelPath,
      begin: (res) => {
        console.log('Download started:', res.contentLength / 1024 / 1024, 'MB');
      },
      progress: (res) => {
        const percent = (res.bytesWritten / res.contentLength) * 100;
        console.log(`Progress: ${percent.toFixed(1)}%`);
      },
    });

    const result = await download.promise;
    if (result.statusCode !== 200) {
      throw new Error(`Download failed: ${result.statusCode}`);
    }
  }

  async getModelPath(): Promise<string | null> {
    const exists = await RNFS.exists(this.modelPath);
    return exists ? this.modelPath : null;
  }

  async deleteModel(): Promise<void> {
    const exists = await RNFS.exists(this.modelPath);
    if (exists) {
      await RNFS.unlink(this.modelPath);
    }
  }
}

export const modelManager = new ModelManager();