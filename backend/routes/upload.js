const express = require('express');
const router = express.Router();
const multer = require('multer');
const { protect, admin } = require('../middleware/auth');
const cloudinary = require('cloudinary').v2;

// ─── Configure Cloudinary ─────────────────────────────────────────────────────
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const isCloudinaryConfigured = () =>
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET;

// ─── Multer — memory storage (no files saved to disk) ────────────────────────
const fileFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (allowed.includes(file.mimetype)) cb(null, true);
  else cb(new Error('Only image files are allowed (jpg, png, webp, gif)'), false);
};

const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});

// ─── Helper: upload a buffer to Cloudinary ───────────────────────────────────
function uploadToCloudinary(buffer, options = {}) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'lumiere', resource_type: 'image', ...options },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    stream.end(buffer);
  });
}

// ─── POST /api/upload — single image ─────────────────────────────────────────
router.post('/', protect, admin, upload.single('image'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No image file provided' });
  }
  if (!isCloudinaryConfigured()) {
    return res.status(503).json({
      success: false,
      message: 'Image uploads are not configured yet. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to your .env file.',
    });
  }
  try {
    const result = await uploadToCloudinary(req.file.buffer);
    res.json({
      success: true,
      url: result.secure_url,
      publicId: result.public_id,
    });
  } catch (err) {
    console.error('Cloudinary upload error:', err);
    res.status(500).json({ success: false, message: 'Image upload failed: ' + err.message });
  }
});

// ─── POST /api/upload/multiple — up to 5 images ──────────────────────────────
router.post('/multiple', protect, admin, upload.array('images', 5), async (req, res) => {
  if (!req.files?.length) {
    return res.status(400).json({ success: false, message: 'No image files provided' });
  }
  if (!isCloudinaryConfigured()) {
    return res.status(503).json({
      success: false,
      message: 'Image uploads are not configured. Add Cloudinary credentials to your .env file.',
    });
  }
  try {
    const uploads = await Promise.all(
      req.files.map(f => uploadToCloudinary(f.buffer))
    );
    res.json({
      success: true,
      images: uploads.map(r => ({ url: r.secure_url, publicId: r.public_id })),
    });
  } catch (err) {
    console.error('Cloudinary multi-upload error:', err);
    res.status(500).json({ success: false, message: 'Upload failed: ' + err.message });
  }
});

// ─── DELETE /api/upload/:publicId — remove from Cloudinary ───────────────────
// publicId should be URL-encoded (e.g. lumiere%2Fproduct-abc)
router.delete('/:publicId(*)', protect, admin, async (req, res) => {
  if (!isCloudinaryConfigured()) {
    return res.status(503).json({ success: false, message: 'Cloudinary not configured' });
  }
  try {
    await cloudinary.uploader.destroy(req.params.publicId);
    res.json({ success: true, message: 'Image deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Delete failed: ' + err.message });
  }
});

// ─── Multer error handler ─────────────────────────────────────────────────────
router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE')
      return res.status(400).json({ success: false, message: 'Image must be under 5 MB' });
    return res.status(400).json({ success: false, message: err.message });
  }
  if (err) return res.status(400).json({ success: false, message: err.message });
  next();
});

module.exports = router;
