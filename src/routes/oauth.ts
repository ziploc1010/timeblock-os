import { Router, Request, Response } from 'express';
import { config } from '../config';
import { storage } from '../services/storage';

const router = Router();

/**
 * GET /oauth/notion/start
 * Initiates Notion OAuth flow
 */
router.get('/oauth/notion/start', (req: Request, res: Response) => {
  const authUrl = new URL(config.notion.authUrl);
  authUrl.searchParams.append('client_id', config.notion.clientId);
  authUrl.searchParams.append('redirect_uri', config.notion.redirectUri);
  authUrl.searchParams.append('response_type', 'code');
  authUrl.searchParams.append(
    'owner',
    'user'
  );

  res.redirect(authUrl.toString());
});

/**
 * GET /oauth/notion/callback
 * Handles OAuth callback from Notion
 */
router.get('/oauth/notion/callback', async (req: Request, res: Response) => {
  const { code, error } = req.query;

  if (error) {
    return res.status(400).json({
      success: false,
      error: 'OAuth authorization failed',
      details: error,
    });
  }

  if (!code || typeof code !== 'string') {
    return res.status(400).json({
      success: false,
      error: 'Missing authorization code',
    });
  }

  try {
    // Exchange code for access token
    const tokenResponse = await fetch(config.notion.tokenUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${Buffer.from(
          `${config.notion.clientId}:${config.notion.clientSecret}`
        ).toString('base64')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        grant_type: 'authorization_code',
        code,
        redirect_uri: config.notion.redirectUri,
      }),
    });

    if (!tokenResponse.ok) {
      const errorData = await tokenResponse.text();
      throw new Error(`Token exchange failed: ${errorData}`);
    }

    const tokenData = await tokenResponse.json();

    // Store user data
    const userData = {
      workspaceId: tokenData.workspace_id,
      accessToken: tokenData.access_token,
      databases: {},
    };

    storage.saveUser(tokenData.workspace_id, userData);

    // Success response - in production, redirect to frontend with session
    res.json({
      success: true,
      message: 'Successfully connected to Notion!',
      workspace_id: tokenData.workspace_id,
      next_step: 'Please bind your database IDs using POST /api/databases/bind',
    });
  } catch (error) {
    console.error('OAuth callback error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to complete OAuth flow',
      details: error instanceof Error ? error.message : String(error),
    });
  }
});

export default router;
