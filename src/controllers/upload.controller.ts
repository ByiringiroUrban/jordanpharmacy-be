import { Request, Response, NextFunction } from 'express';
import { uploadBufferToCloudinary, uploadBase64ToCloudinary, deleteFromCloudinary } from '../services/cloudinary.service';

/**
 * Single image file or base64 upload
 */
export const uploadSingleImage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    // If uploaded via Multer file stream
    if (req.file) {
      const result = await uploadBufferToCloudinary(req.file.buffer);
      res.status(200).json({
        success: true,
        message: 'Image uploaded successfully to Cloudinary',
        data: result,
      });
      return;
    }

    // If sent as base64 string in JSON body
    if (req.body && req.body.image) {
      const result = await uploadBase64ToCloudinary(req.body.image);
      res.status(200).json({
        success: true,
        message: 'Image uploaded successfully to Cloudinary',
        data: result,
      });
      return;
    }

    res.status(400).json({
      success: false,
      error: 'No image file or base64 data provided',
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * Multiple images upload
 */
export const uploadMultipleImages = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const files = req.files as Express.Multer.File[];
    
    // File buffers from multer
    if (files && Array.isArray(files) && files.length > 0) {
      const uploadPromises = files.map((file) => uploadBufferToCloudinary(file.buffer));
      const results = await Promise.all(uploadPromises);
      res.status(200).json({
        success: true,
        message: `${results.length} images uploaded successfully to Cloudinary`,
        data: results,
      });
      return;
    }

    // Array of base64 strings in body
    if (req.body && Array.isArray(req.body.images) && req.body.images.length > 0) {
      const uploadPromises = req.body.images.map((img: string) => uploadBase64ToCloudinary(img));
      const results = await Promise.all(uploadPromises);
      res.status(200).json({
        success: true,
        message: `${results.length} images uploaded successfully to Cloudinary`,
        data: results,
      });
      return;
    }

    res.status(400).json({
      success: false,
      error: 'No image files or base64 images provided',
    });
  } catch (error: any) {
    next(error);
  }
};

/**
 * Delete image from Cloudinary
 */
export const deleteImage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { publicId } = req.body;
    if (!publicId) {
      res.status(400).json({ success: false, error: 'publicId is required' });
      return;
    }
    const success = await deleteFromCloudinary(publicId);
    res.status(200).json({ success, message: success ? 'Image deleted' : 'Failed to delete image' });
  } catch (error: any) {
    next(error);
  }
};
