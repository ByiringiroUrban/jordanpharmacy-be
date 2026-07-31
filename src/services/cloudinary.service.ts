import cloudinary from '../config/cloudinary';
import { env } from '../config/env';
import { Readable } from 'stream';

export interface CloudinaryUploadResult {
  url: string;
  public_id: string;
  format: string;
  bytes: number;
}

/**
 * Upload a file Buffer (from Multer memory storage) to Cloudinary
 */
export const uploadBufferToCloudinary = (
  buffer: Buffer,
  folderName: string = env.CLOUDINARY_FOLDER
): Promise<CloudinaryUploadResult> => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: folderName,
        resource_type: 'auto',
      },
      (error, result) => {
        if (error || !result) {
          return reject(error || new Error('Cloudinary upload returned empty result'));
        }
        resolve({
          url: result.secure_url,
          public_id: result.public_id,
          format: result.format,
          bytes: result.bytes,
        });
      }
    );

    const stream = new Readable();
    stream.push(buffer);
    stream.push(null);
    stream.pipe(uploadStream);
  });
};

/**
 * Upload a Base64 image string or Data URL to Cloudinary
 */
export const uploadBase64ToCloudinary = async (
  base64String: string,
  folderName: string = env.CLOUDINARY_FOLDER
): Promise<CloudinaryUploadResult> => {
  const result = await cloudinary.uploader.upload(base64String, {
    folder: folderName,
    resource_type: 'auto',
  });

  return {
    url: result.secure_url,
    public_id: result.public_id,
    format: result.format,
    bytes: result.bytes,
  };
};

/**
 * Delete an image from Cloudinary by public_id
 */
export const deleteFromCloudinary = async (publicId: string): Promise<boolean> => {
  const result = await cloudinary.uploader.destroy(publicId);
  return result.result === 'ok';
};
