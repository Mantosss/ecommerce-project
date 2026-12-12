const cloudinary = require("../config/cloudinary");
const { Readable } = require("stream");

// Upload image buffer to Cloudinary
const uploadToCloudinary = (fileBuffer, folder = "ecommerce/products") => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve({
          imageUrl: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    Readable.from(fileBuffer).pipe(uploadStream);
  });
};

module.exports = uploadToCloudinary;