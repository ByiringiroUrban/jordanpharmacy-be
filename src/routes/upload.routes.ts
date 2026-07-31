import { Router } from 'express';
import multer from 'multer';
import { uploadSingleImage, uploadMultipleImages, deleteImage } from '../controllers/upload.controller';

const router = Router();

// Configure multer memory storage
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB limit
  },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  },
});

// Routes
router.post('/single', upload.single('image'), uploadSingleImage);
router.post('/multiple', upload.array('images', 10), uploadMultipleImages);
router.post('/', upload.single('image'), uploadSingleImage);
router.delete('/', deleteImage);

export default router;
