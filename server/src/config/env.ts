import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

export interface EnvConfig {
  PORT: number;
  NODE_ENV: 'development' | 'production' | 'test';
  MONGO_URI: string;
  JWT_SECRET: string;
  JWT_EXPIRES_IN: string;
  CLIENT_URL: string;
  ADMIN_NAME: string;
  ADMIN_EMAIL: string;
  ADMIN_PASSWORD: string;
  ADMIN_PHONE: string;
}

const getEnv = (): EnvConfig => {
  const nodeEnv = (process.env.NODE_ENV as EnvConfig['NODE_ENV']) || 'development';
  const required = ['MONGO_URI', 'JWT_SECRET', 'CLIENT_URL'] as const;
  const missingVars = required.filter((varName) => !process.env[varName]);

  if (missingVars.length > 0 && nodeEnv !== 'test') {
    throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
  }

  return {
    PORT: Number(process.env.PORT) || 5000,
    NODE_ENV: nodeEnv,
    MONGO_URI: process.env.MONGO_URI || '',
    JWT_SECRET: process.env.JWT_SECRET || '',
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '1d',
    CLIENT_URL: (process.env.CLIENT_URL || '').replace(/\/+$/, ''),
    ADMIN_NAME: process.env.ADMIN_NAME || 'System Administrator',
    ADMIN_EMAIL: process.env.ADMIN_EMAIL || '',
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || '',
    ADMIN_PHONE: process.env.ADMIN_PHONE || ''
  };
};

export const env = getEnv();
