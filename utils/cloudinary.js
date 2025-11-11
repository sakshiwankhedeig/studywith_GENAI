const cloudinary = require("cloudinary").v2;
const { Readable } = require("stream");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const uploadToCloudinary = async (file, resourceType = "raw") => {
  try {
    let uploadPromise;

    // Handle both buffer (from memory storage) and file path (from disk storage)
    if (file.buffer) {
      // Memory storage - file.buffer exists
      const stream = Readable.from(file.buffer);
      uploadPromise = new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            resource_type: resourceType,
            folder: "studygeni/materials",
            public_id: `${Date.now()}-${file.originalname.split(".")[0]}`,
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );
        stream.pipe(uploadStream);
      });
    } else {
      // Disk storage - file.path exists
      uploadPromise = cloudinary.uploader.upload(file.path, {
        resource_type: resourceType,
        folder: "studygeni/materials",
        use_filename: true,
        unique_filename: true,
      });
    }

    const result = await uploadPromise;

    return {
      url: result.secure_url,
      publicId: result.public_id,
      fileName: result.original_filename || file.originalname,
    };
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    throw new Error("Failed to upload file to Cloudinary");
  }
};

module.exports = { uploadToCloudinary };
