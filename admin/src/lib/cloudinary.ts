interface CloudinaryResponse {
  secure_url: string;
  public_id: string;
  width?: number;
  height?: number;
  format: string;
  resource_type: string;
  bytes: number;
}

interface UploadOptions {
  transformation?: Record<string, any>;
  maxFileSize?: number;
  allowedFormats?: string[];
}

class CloudinaryUploader {
  private cloudName: string = '';
  private uploadPreset: string = '';

  initialize(config: { cloudName: string; uploadPreset: string }) {
    this.cloudName = config.cloudName;
    this.uploadPreset = config.uploadPreset;
  }

  async uploadFile(
    file: File,
    options: UploadOptions = {}
  ): Promise<CloudinaryResponse> {
    if (!this.cloudName) {
      throw new Error('Cloudinary cloud name not configured. Please initialize CloudinaryUploader.');
    }

    if (!this.uploadPreset) {
      throw new Error('Cloudinary upload preset not configured. Please initialize CloudinaryUploader.');
    }

    // Validate file size
    const maxSize = options.maxFileSize || 10 * 1024 * 1024; // 10MB default
    if (file.size > maxSize) {
      throw new Error(`File size exceeds ${(maxSize / 1024 / 1024).toFixed(0)}MB limit`);
    }

    // Validate file format if specified
    if (options.allowedFormats) {
      const fileExtension = file.name.split('.').pop()?.toLowerCase();
      if (!fileExtension || !options.allowedFormats.includes(fileExtension)) {
        throw new Error(`File format not allowed. Accepted formats: ${options.allowedFormats.join(', ')}`);
      }
    }

    // Determine resource type
    const resourceType = this.getResourceType(file);
    const uploadUrl = `https://api.cloudinary.com/v1_1/${this.cloudName}/${resourceType}/upload`;

    // Create form data
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', this.uploadPreset);

    // Add transformation if provided
    if (options.transformation) {
      const transformationString = this.buildTransformationString(options.transformation);
      if (transformationString) {
        formData.append('transformation', transformationString);
      }
    }

    try {
      const response = await fetch(uploadUrl, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error?.message || `Upload failed with status: ${response.status}`);
      }

      const data = await response.json();
      return data as CloudinaryResponse;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Upload failed with unknown error');
    }
  }

  private getResourceType(file: File): string {
    const fileName = file.name.toLowerCase();
    if (fileName.match(/\.(jpg|jpeg|png|webp|gif)$/)) {
      return 'image';
    } else if (fileName.match(/\.(mp4|mov|avi|webm)$/)) {
      return 'video';
    } else {
      return 'raw';
    }
  }

  private buildTransformationString(transformation: Record<string, any>): string {
    const parts: string[] = [];

    const validParams: Record<string, (val: any) => string | null> = {
      width: (val) => {
        const num = parseInt(val.toString());
        return !isNaN(num) && num > 0 ? `w_${num}` : null;
      },
      height: (val) => {
        const num = parseInt(val.toString());
        return !isNaN(num) && num > 0 ? `h_${num}` : null;
      },
      crop: (val) => {
        const validCrops = ['scale', 'fit', 'limit', 'mfit', 'fill', 'lfill', 'pad', 'lpad', 'mpad', 'crop', 'thumb'];
        return validCrops.includes(val.toString()) ? `c_${val}` : null;
      },
      gravity: (val) => {
        const validGravities = ['auto', 'face', 'faces', 'center', 'north', 'south', 'east', 'west'];
        return validGravities.includes(val.toString()) ? `g_${val}` : null;
      },
      quality: (val) => {
        const num = parseInt(val.toString());
        return !isNaN(num) && num >= 1 && num <= 100 ? `q_${num}` : null;
      },
    };

    for (const [key, value] of Object.entries(transformation)) {
      const validator = validParams[key];
      if (validator) {
        const result = validator(value);
        if (result) {
          parts.push(result);
        }
      }
    }

    return parts.join(',');
  }
}

// Create and export a singleton instance
export const cloudinaryUploader = new CloudinaryUploader();

// Initialize with environment variables (you'll need to add these to your .env file)
const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

if (cloudName && uploadPreset) {
  cloudinaryUploader.initialize({ cloudName, uploadPreset });
}

export type { CloudinaryResponse, UploadOptions };