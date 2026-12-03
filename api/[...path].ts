import app from '../server/app.js';

// Vercel Function (Web-standard fetch handler); every /api/* request lands here
export default { fetch: app.fetch };
