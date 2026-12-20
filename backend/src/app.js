import {requestTimings,timed} from './middleware/timings.js';
import {createCommerceRouter} from './routes/commerce.routes.js';
import { createAdminRouter } from './routes/admin.routes.js';
import { createCartRouter } from './routes/cart.routes.js';
import express from 'express';
import { createAuthRouter } from './routes/auth.routes.js';
import { createMenuRouter } from './routes/menu.routes.js';
import { createEmailJob } from './routes/email-job.routes.js';
import helmet from 'helmet';
import healthRouter from './routes/health.routes.js';
import { validateEnv } from './config/env.js';
import { connectDatabase } from './db/connect.js';
import { jsonBody } from './middleware/json.js';
import { errorHandler, HttpError, notFound } from './middleware/errors.js';

export function createApp({ config = validateEnv(), connect = connectDatabase, menuService, authOptions = {}, cartOptions = {}, adminOptions = {}, commerceOptions = {}, emailJobOptions = {} } = {}) {
  const app = express();
  app.use(requestTimings(config.requestTimings));
  const rawConnect=connect;connect=(settings)=>timed('db_connect',()=>rawConnect(settings));
  const authRouter = createAuthRouter({ config, connect, ...authOptions });
  app.disable('x-powered-by');
  // Do not trust arbitrary forwarded headers. Revisit proxy trust at deployment.
  app.set('trust proxy', false);
  app.use(helmet());
  // This server-to-server endpoint is outside the frontend's /api proxy.
  app.post('/internal/jobs/email', createEmailJob({ config, connect, ...emailJobOptions }));
  app.use(jsonBody);

  app.use('/api/health', healthRouter);
  app.get('/api/ready', async (req, res) => {
    try {
      const connection = await connect(config);
      await connection.db.admin().ping();
    } catch {
      throw new HttpError(503, 'DATABASE_UNAVAILABLE', 'Database is not ready.');
    }
    res.json({ status: 'ready' });
  });
  const commerceRouter=createCommerceRouter({config,connect,...commerceOptions});
  app.use('/api',(req,res,next)=>/^\/(orders(?:\/|$)|payments(?:\/|$)|webhooks\/paystack$|admin\/orders(?:\/|$))/.test(req.path)?commerceRouter(req,res,next):next());
  app.use('/api/admin', createAdminRouter({config,connect,...adminOptions}));
  app.use('/api/cart', createCartRouter({config,connect,...cartOptions}));
  app.use('/api/menu', createMenuRouter({ config, connect, service: menuService }));
  // Restrict auth router to its own paths; catalogue and unrelated 404s stay independent.
  app.use('/api', (req, res, next) => {
    if (!/^\/(auth(?:\/|$)|me(?:\/|$))/.test(req.path)) return next();
    return authRouter(req, res, next);
  });
  app.use(notFound);
  app.use(errorHandler);

  return app;
}

// No local env-file loading, listener or database activity during import.
export default createApp();
