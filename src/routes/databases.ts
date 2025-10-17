import { Router, Request, Response } from 'express';
import { storage } from '../services/storage';
import { BindDatabasesRequest } from '../types';

const router = Router();

/**
 * POST /api/databases/bind
 * Binds the user's 4 Notion database IDs
 */
router.post('/api/databases/bind', (req: Request, res: Response) => {
  const { workspace_id } = req.query;

  if (!workspace_id || typeof workspace_id !== 'string') {
    return res.status(400).json({
      success: false,
      error: 'Missing workspace_id query parameter',
    });
  }

  const body: BindDatabasesRequest = req.body;

  // Validate required fields
  const requiredFields = [
    'themes_db_id',
    'time_blocks_db_id',
    'assignments_db_id',
    'tasks_db_id',
  ];

  const missing = requiredFields.filter(field => !body[field as keyof BindDatabasesRequest]);

  if (missing.length > 0) {
    return res.status(400).json({
      success: false,
      error: 'Missing required database IDs',
      missing_fields: missing,
    });
  }

  // Check if user exists
  const user = storage.getUser(workspace_id);
  if (!user) {
    return res.status(404).json({
      success: false,
      error: 'Workspace not found. Please complete OAuth flow first.',
    });
  }

  // Update database IDs
  const updated = storage.updateDatabases(workspace_id, {
    themesDbId: body.themes_db_id,
    timeBlocksDbId: body.time_blocks_db_id,
    assignmentsDbId: body.assignments_db_id,
    tasksDbId: body.tasks_db_id,
  });

  if (!updated) {
    return res.status(500).json({
      success: false,
      error: 'Failed to update database IDs',
    });
  }

  res.json({
    success: true,
    message: 'Database IDs successfully bound',
    databases: {
      themes_db_id: body.themes_db_id,
      time_blocks_db_id: body.time_blocks_db_id,
      assignments_db_id: body.assignments_db_id,
      tasks_db_id: body.tasks_db_id,
    },
  });
});

export default router;
