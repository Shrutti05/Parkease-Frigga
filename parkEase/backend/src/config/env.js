import dotenv from 'dotenv';

const REQUIRED_VARS = ['MONGODB_URI', 'JWT_SECRET', 'JWT_EXPIRY'];
const DEFAULTS = { PORT: '5000', CORS_ORIGIN: 'http://localhost:5173' };

export default function init() {
  dotenv.config();

  for (const [key, value] of Object.entries(DEFAULTS)) {
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }

  const missing = REQUIRED_VARS.filter((key) => !process.env[key]?.trim());

  if (missing.length > 0) {
    console.error('❌ Missing required environment variables in backend/.env:');
    missing.forEach((key) => console.error(`   - ${key}`));
    console.error('Add them to backend/.env (see backend/.env.example) and restart the server.');
    process.exit(1);
  }

  console.log('Environment variables loaded and validated');
}
