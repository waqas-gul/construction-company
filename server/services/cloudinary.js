import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

export class CloudinaryService {
    // Upload file to Cloudinary using buffer directly
    static async uploadFile(file, folder = 'construction-dashboard') {
        try {
            return new Promise((resolve, reject) => {
                const uploadStream = cloudinary.uploader.upload_stream(
                    {
                        folder: folder,
                        resource_type: 'auto',
                        quality: 'auto',
                        fetch_format: 'auto',
                        filename_override: file.originalname,
                        use_filename: true,
                        unique_filename: true,
                    },
                    (error, result) => {
                        if (error) {
                            console.error('Cloudinary upload error:', error);
                            reject(new Error('Failed to upload file to Cloudinary'));
                        } else {
                            resolve({
                                public_id: result.public_id,
                                url: result.secure_url,
                                format: result.format,
                                resource_type: result.resource_type,
                                bytes: result.bytes,
                                width: result.width,
                                height: result.height,
                                original_filename: result.original_filename,
                            });
                        }
                    }
                );

                // Pipe the buffer to Cloudinary
                uploadStream.end(file.buffer);
            });
        } catch (error) {
            console.error('Cloudinary upload error:', error);
            throw new Error('Failed to upload file to Cloudinary');
        }
    }

    // Upload multiple files
    static async uploadFiles(files, folder = 'construction-dashboard') {
        try {
            const uploadPromises = files.map(file => this.uploadFile(file, folder));
            const results = await Promise.all(uploadPromises);
            return results;
        } catch (error) {
            console.error('Cloudinary multiple upload error:', error);
            throw new Error('Failed to upload files to Cloudinary');
        }
    }

    // Delete file from Cloudinary
    static async deleteFile(publicId) {
        try {
            const result = await cloudinary.uploader.destroy(publicId);
            if (result.result !== 'ok') {
                throw new Error(`Delete failed: ${result.result}`);
            }
            return result;
        } catch (error) {
            console.error('Cloudinary delete error:', error);
            throw new Error('Failed to delete file from Cloudinary');
        }
    }

    // Delete multiple files
    static async deleteFiles(publicIds) {
        try {
            const deletePromises = publicIds.map(publicId => this.deleteFile(publicId));
            const results = await Promise.all(deletePromises);
            return results;
        } catch (error) {
            console.error('Cloudinary multiple delete error:', error);
            throw new Error('Failed to delete files from Cloudinary');
        }
    }

    // Generate image URL with transformations
    static getImageUrl(publicId, transformations = {}) {
        return cloudinary.url(publicId, {
            ...transformations,
            secure: true,
        });
    }

    // Generate PDF thumbnail
    static generatePDFThumbnail(publicId) {
        return cloudinary.url(publicId, {
            format: 'jpg',
            page: 1,
            secure: true,
        });
    }

    // Get resource info
    static async getResourceInfo(publicId) {
        try {
            const result = await cloudinary.api.resource(publicId);
            return result;
        } catch (error) {
            console.error('Cloudinary get resource error:', error);
            throw new Error('Failed to get resource info from Cloudinary');
        }
    }

    // Update file (delete old and upload new)
    static async updateFile(publicId, newFile, folder = 'construction-dashboard') {
        try {
            // Delete old file
            await this.deleteFile(publicId);

            // Upload new file
            const result = await this.uploadFile(newFile, folder);
            return result;
        } catch (error) {
            console.error('Cloudinary update error:', error);
            throw new Error('Failed to update file on Cloudinary');
        }
    }

    // Get folder contents
    static async getFolderContents(folder = 'construction-dashboard') {
        try {
            const result = await cloudinary.api.resources({
                type: 'upload',
                prefix: folder,
                max_results: 100
            });
            return result.resources;
        } catch (error) {
            console.error('Cloudinary get folder contents error:', error);
            throw new Error('Failed to get folder contents from Cloudinary');
        }
    }

    // Upload base64 image
    static async uploadBase64(base64String, filename, folder = 'construction-dashboard') {
        try {
            const result = await cloudinary.uploader.upload(`data:image/jpeg;base64,${base64String}`, {
                folder: folder,
                public_id: filename,
                resource_type: 'image',
            });

            return {
                public_id: result.public_id,
                url: result.secure_url,
                format: result.format,
                bytes: result.bytes,
            };
        } catch (error) {
            console.error('Cloudinary base64 upload error:', error);
            throw new Error('Failed to upload base64 image to Cloudinary');
        }
    }
}

export default CloudinaryService;