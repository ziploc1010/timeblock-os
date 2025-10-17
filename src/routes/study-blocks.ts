import { Router, Request, Response } from 'express';
import { storage } from '../services/storage';
import { NotionService } from '../services/notion';
import { llmService } from '../services/llm';
import { CreateStudyBlockRequest, CreateStudyBlockResponse } from '../types';

const router = Router();

/**
 * POST /api/create/study-block
 * Creates a complete study block with theme, time block, assignment, and AI-generated tasks
 */
router.post('/api/create/study-block', async (req: Request, res: Response) => {
  const { workspace_id } = req.query;

  if (!workspace_id || typeof workspace_id !== 'string') {
    return res.status(400).json({
      success: false,
      error: 'Missing workspace_id query parameter',
    });
  }

  const body: CreateStudyBlockRequest = req.body;

  // Validate required fields
  const requiredFields = ['theme_name', 'recurrence', 'task_source', 'task_count'];
  const missing = requiredFields.filter(field => !body[field as keyof CreateStudyBlockRequest]);

  if (missing.length > 0) {
    return res.status(400).json({
      success: false,
      error: 'Missing required fields',
      missing_fields: missing,
    });
  }

  // Validate task_count
  if (typeof body.task_count !== 'number' || body.task_count < 1 || body.task_count > 20) {
    return res.status(400).json({
      success: false,
      error: 'task_count must be a number between 1 and 20',
    });
  }

  // Get user data
  const user = storage.getUser(workspace_id);
  if (!user) {
    return res.status(404).json({
      success: false,
      error: 'Workspace not found. Please complete OAuth flow first.',
    });
  }

  // Check database IDs are bound
  const { themesDbId, timeBlocksDbId, assignmentsDbId, tasksDbId } = user.databases;
  if (!themesDbId || !timeBlocksDbId || !assignmentsDbId || !tasksDbId) {
    return res.status(400).json({
      success: false,
      error: 'Database IDs not bound. Please call /api/databases/bind first.',
    });
  }

  try {
    const notionService = new NotionService(user.accessToken);

    // 1. Ensure/create Theme
    const themeId = await notionService.ensureTheme(themesDbId, {
      Name: body.theme_name,
    });

    // 2. Ensure/create Time Block
    const timeBlockName = `${body.theme_name} Study Block`;
    const timeBlockId = await notionService.ensureTimeBlock(timeBlocksDbId, {
      Name: timeBlockName,
      Recurring: body.recurrence,
    });

    // 3. Get current assignment count to determine Position
    const assignmentCount = await notionService.getTimeBlockAssignmentCount(
      assignmentsDbId,
      timeBlockId
    );

    // 4. Ensure/create ThemeBlockAssignment
    const assignmentId = await notionService.ensureThemeBlockAssignment(
      assignmentsDbId,
      themeId,
      timeBlockId,
      { Position: assignmentCount }
    );

    // 5. Generate tasks using LLM
    const generatedTasks = await llmService.generateTasks(
      body.task_source,
      body.task_count
    );

    // 6. Create tasks in Notion
    const taskIds: string[] = [];
    for (const task of generatedTasks) {
      const taskId = await notionService.createTask(
        tasksDbId,
        {
          Name: task.name,
          Status: 'To Do',
        },
        themeId,
        timeBlockId
      );
      taskIds.push(taskId);
    }

    const response: CreateStudyBlockResponse = {
      success: true,
      theme_id: themeId,
      time_block_id: timeBlockId,
      assignment_id: assignmentId,
      task_ids: taskIds,
      message: `Successfully created study block for "${body.theme_name}" with ${taskIds.length} tasks`,
    };

    res.json(response);
  } catch (error) {
    console.error('Study block creation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create study block',
      details: error instanceof Error ? error.message : String(error),
    });
  }
});

export default router;
