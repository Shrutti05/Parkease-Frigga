
import dns from 'node:dns';
import initEnv from './src/config/env.js';

// Use Google DNS because the default local DNS resolver is refusing SRV queries.
dns.setServers(['8.8.8.8', '8.8.4.4']);

// Load and validate environment variables.
initEnv();

// Import database and app only after configuring DNS.
const { default: connectDB } = await import('./src/config/db.js');
const { default: app } = await import('./src/app.js');

// Connect to MongoDB before starting the API.
await connectDB();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`ParkEase API server listening on port ${PORT}`);
});
