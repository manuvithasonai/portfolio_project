const cloudinary = require('cloudinary').v2;

function configureCloudinary(env) {
  const credentials = [env.CLOUDINARY_CLOUD_NAME, env.CLOUDINARY_API_KEY, env.CLOUDINARY_API_SECRET];
  if (credentials.some((value) => !value)) return false;

  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  return true;
}

module.exports = { cloudinary, configureCloudinary };
