import express, { Express, Request, Response } from 'express';
import { config, validateConfig } from './config';
import oauthRoutes from './routes/oauth';
import databaseRoutes from './routes/databases';
import studyBlockRoutes from './routes/study-blocks';

// Validate environment configuration
try {
  validateConfig();
} catch (error) {
  console.error('Configuration error:', error);
  process.exit(1);
}

const app: Express = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req: Request, res: Response, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '0.1.0',
  });
});

// API documentation endpoint
app.get('/', (req: Request, res: Response) => {
  res.json({
    name: 'TimeBlock OS SaaS API',
    version: '0.1.0',
    description: 'AI-powered Notion time blocking automation',
    endpoints: {
      oauth: {
        start: 'GET /oauth/notion/start - Initiate Notion OAuth',
        callback: 'GET /oauth/notion/callback - OAuth callback handler',
      },
      databases: {
        bind: 'POST /api/databases/bind?workspace_id=xxx - Bind database IDs',
      },
      studyBlocks: {
        create: 'POST /api/create/study-block?workspace_id=xxx - Create study block with AI tasks',
      },
      health: 'GET /health - Health check',
    },
    documentation: 'See README.md for detailed API documentation',
  });
});

// Register routes
app.use(oauthRoutes);
app.use(databaseRoutes);
app.use(studyBlockRoutes);

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: 'Not found',
    path: req.path,
    message: 'The requested endpoint does not exist',
  });
});

// Error handler
app.use((err: Error, req: Request, res: Response, next: any) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: config.server.nodeEnv === 'development' ? err.message : 'An error occurred',
  });
});

// Start server
const PORT = config.server.port;
app.listen(PORT, () => {
  console.log('='.repeat(60));
  console.log('TimeBlock OS SaaS API');
  console.log('='.repeat(60));
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Environment: ${config.server.nodeEnv}`);
  console.log('');
  console.log('Available endpoints:');
  console.log(`  GET  /                            - API documentation`);
  console.log(`  GET  /health                      - Health check`);
  console.log(`  GET  /oauth/notion/start          - Start OAuth flow`);
  console.log(`  GET  /oauth/notion/callback       - OAuth callback`);
  console.log(`  POST /api/databases/bind          - Bind database IDs`);
  console.log(`  POST /api/create/study-block      - Create study block`);
  console.log('='.repeat(60));
});
