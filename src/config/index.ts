import dotenv from 'dotenv';

dotenv.config();

export const config = {
  notion: {
    clientId: process.env.NOTION_CLIENT_ID || '',
    clientSecret: process.env.NOTION_CLIENT_SECRET || '',
    redirectUri: process.env.NOTION_REDIRECT_URI || 'http://localhost:3000/oauth/notion/callback',
    authUrl: 'https://api.notion.com/v1/oauth/authorize',
    tokenUrl: 'https://api.notion.com/v1/oauth/token',
  },
  llm: {
    provider: process.env.LLM_PROVIDER || 'ollama',
    baseUrl: process.env.LLM_BASE_URL || 'http://localhost:11434/v1',
    model: process.env.LLM_MODEL || 'llama3.2',
    apiKey: process.env.LLM_API_KEY || 'ollama', // Ollama doesn't need a real key
  },
  server: {
    port: parseInt(process.env.PORT || '3000', 10),
    nodeEnv: process.env.NODE_ENV || 'development',
  },
};

// Validate required environment variables
export function validateConfig() {
  const required = [
    'NOTION_CLIENT_ID',
    'NOTION_CLIENT_SECRET',
  ];

  const missing = required.filter(key => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}\n` +
      `Please copy .env.example to .env and fill in the values.`
    );
  }

  // Warn if using Ollama without it running
  if (config.llm.provider === 'ollama') {
    console.log(`Using Ollama at ${config.llm.baseUrl} with model: ${config.llm.model}`);
    console.log('Make sure Ollama is running: ollama serve');
  }
}
