import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  host: process.env.HOST || '0.0.0.0',
  jwtSecret: process.env.JWT_SECRET || 'chillflix_super_secret_jwt_signing_key_change_me_in_production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
};
