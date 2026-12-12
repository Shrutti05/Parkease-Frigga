import dotenv from 'dotenv';

export default function init() {
  dotenv.config();
  console.log('Environment variables loaded');
}