import express from 'express';
import healthRouter from './routes/health.routes.js';

// Importing the app configures routes without opening a network listener.
const app = express();

app.use('/api/health', healthRouter);

export default app;
