// User and workspace data structures
export interface UserData {
  workspaceId: string;
  accessToken: string;
  databases: {
    themesDbId?: string;
    timeBlocksDbId?: string;
    assignmentsDbId?: string;
    tasksDbId?: string;
  };
}

// Request/Response types for API endpoints
export interface BindDatabasesRequest {
  themes_db_id: string;
  time_blocks_db_id: string;
  assignments_db_id: string;
  tasks_db_id: string;
}

export interface CreateStudyBlockRequest {
  theme_name: string;
  recurrence: string;
  task_source: string;
  task_count: number;
}

export interface CreateStudyBlockResponse {
  success: boolean;
  theme_id: string;
  time_block_id: string;
  assignment_id: string;
  task_ids: string[];
  message: string;
}

// Notion database property types
export interface ThemeProperties {
  Name: string;
  Notes?: string;
}

export interface TimeBlockProperties {
  Name: string;
  Recurring: string;
}

export interface ThemeBlockAssignmentProperties {
  Position: number;
}

export interface TaskProperties {
  Name: string;
  Status: 'To Do' | 'In Progress' | '✅ Done';
  'Due Date'?: string;
}

// LLM task generation
export interface GeneratedTask {
  name: string;
}
