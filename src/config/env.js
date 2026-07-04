const dotenv = require('dotenv');

dotenv.config();

const env = {
  appEnv: process.env.APP_ENV || 'development',
  port: Number(process.env.APP_PORT || 3000),
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/nexo',
  jwtSecret: process.env.JWT_SECRET || 'change-me-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  bcryptSaltRounds: Number(process.env.BCRYPT_SALT_ROUNDS || 10)
};

module.exports = env;
