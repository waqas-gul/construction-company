import { validationResult } from 'express-validator';
import CloudinaryService from '../services/cloudinary.js';

// @desc    Upload single file
// @route   POST /api/upload
// @access  Private
export const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    // Check file size (10MB limit)
    if (req.file.size > 10 * 1024 * 1024) {
      return res.status(400).json({
        success: false,
        message: 'File size too large. Maximum size is 10MB.'
      });
    }

    // Allowed file types
    const allowedMimeTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/plain'
    ];

    if (!allowedMimeTypes.includes(req.file.mimetype)) {
      return res.status(400).json({
        success: false,
        message: 'File type not allowed'
      });
    }

    // Upload to Cloudinary
    const result = await CloudinaryService.uploadFile(req.file, 'construction-dashboard');

    res.json({
      success: true,
      data: {
        public_id: result.public_id,
        url: result.url,
        format: result.format,
        resource_type: result.resource_type,
        bytes: result.bytes,
        originalName: req.file.originalname,
        mimetype: req.file.mimetype,
        uploadedAt: new Date()
      },
      message: 'File uploaded successfully'
    });

  } catch (error) {
    console.error('Upload file error:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading file',
      error: error.message
    });
  }
};

// @desc    Upload multiple files
// @route   POST /api/upload/multiple
// @access  Private
export const uploadMultipleFiles = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No files uploaded'
      });
    }

    // Check total file size (50MB limit for multiple files)
    const totalSize = req.files.reduce((total, file) => total + file.size, 0);
    if (totalSize > 50 * 1024 * 1024) {
      return res.status(400).json({
        success: false,
        message: 'Total file size too large. Maximum size is 50MB.'
      });
    }

    // Allowed file types
    const allowedMimeTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/plain'
    ];

    const invalidFiles = req.files.filter(file => !allowedMimeTypes.includes(file.mimetype));
    if (invalidFiles.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Some file types are not allowed'
      });
    }

    // Upload to Cloudinary
    const results = await CloudinaryService.uploadFiles(req.files, 'construction-dashboard');

    const uploadedFiles = results.map((result, index) => ({
      public_id: result.public_id,
      url: result.url,
      format: result.format,
      resource_type: result.resource_type,
      bytes: result.bytes,
      originalName: req.files[index].originalname,
      mimetype: req.files[index].mimetype,
      uploadedAt: new Date()
    }));

    res.json({
      success: true,
      data: uploadedFiles,
      message: 'Files uploaded successfully'
    });

  } catch (error) {
    console.error('Upload multiple files error:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading files',
      error: error.message
    });
  }
};

// @desc    Delete file
// @route   DELETE /api/upload/:publicId
// @access  Private
export const deleteFile = async (req, res) => {
  try {
    const { publicId } = req.params;

    if (!publicId) {
      return res.status(400).json({
        success: false,
        message: 'Public ID is required'
      });
    }

    await CloudinaryService.deleteFile(publicId);

    res.json({
      success: true,
      message: 'File deleted successfully'
    });

  } catch (error) {
    console.error('Delete file error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting file',
      error: error.message
    });
  }
};

// @desc    Get file info
// @route   GET /api/upload/:publicId/info
// @access  Private
export const getFileInfo = async (req, res) => {
  try {
    const { publicId } = req.params;

    if (!publicId) {
      return res.status(400).json({
        success: false,
        message: 'Public ID is required'
      });
    }

    const info = await CloudinaryService.getResourceInfo(publicId);

    res.json({
      success: true,
      data: info
    });

  } catch (error) {
    console.error('Get file info error:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting file info',
      error: error.message
    });
  }
};