# API Usage Examples

## Complete Workflow Example

### 1. Start OAuth Flow

Open in browser:
```
http://localhost:3000/oauth/notion/start
```

After authorization, you'll receive:
```json
{
  "success": true,
  "message": "Successfully connected to Notion!",
  "workspace_id": "abc123-def456-ghi789",
  "next_step": "Please bind your database IDs using POST /api/databases/bind"
}
```

### 2. Bind Database IDs

```bash
curl -X POST "http://localhost:3000/api/databases/bind?workspace_id=abc123-def456-ghi789" \
  -H "Content-Type: application/json" \
  -d '{
    "themes_db_id": "theme-db-id-here",
    "time_blocks_db_id": "timeblock-db-id-here",
    "assignments_db_id": "assignments-db-id-here",
    "tasks_db_id": "tasks-db-id-here"
  }'
```

Response:
```json
{
  "success": true,
  "message": "Database IDs successfully bound",
  "databases": {
    "themes_db_id": "theme-db-id-here",
    "time_blocks_db_id": "timeblock-db-id-here",
    "assignments_db_id": "assignments-db-id-here",
    "tasks_db_id": "tasks-db-id-here"
  }
}
```

### 3. Create Study Blocks

#### Example 1: Physics Study Block

```bash
curl -X POST "http://localhost:3000/api/create/study-block?workspace_id=abc123-def456-ghi789" \
  -H "Content-Type: application/json" \
  -d '{
    "theme_name": "Physics",
    "recurrence": "Every other Thursday 4pm-5pm",
    "task_source": "General Relativity Workbook",
    "task_count": 6
  }'
```

Expected response:
```json
{
  "success": true,
  "theme_id": "notion-page-id-1",
  "time_block_id": "notion-page-id-2",
  "assignment_id": "notion-page-id-3",
  "task_ids": [
    "task-id-1",
    "task-id-2",
    "task-id-3",
    "task-id-4",
    "task-id-5",
    "task-id-6"
  ],
  "message": "Successfully created study block for \"Physics\" with 6 tasks"
}
```

Example AI-generated tasks for General Relativity:
- "Skim the table of contents; list key sections"
- "Read Chapter 1 and write a 5-bullet summary"
- "Solve end-of-chapter problems (odd numbers)"
- "Create flashcards for core definitions and tensors"
- "Summarize the geodesic equation derivation"
- "Review curvature tensors (Riemann, Ricci) with examples"

#### Example 2: Programming Study Block

```bash
curl -X POST "http://localhost:3000/api/create/study-block?workspace_id=abc123-def456-ghi789" \
  -H "Content-Type: application/json" \
  -d '{
    "theme_name": "Web Development",
    "recurrence": "Monday, Wednesday, Friday 9am-10am",
    "task_source": "React Advanced Patterns course",
    "task_count": 8
  }'
```

#### Example 3: Language Learning

```bash
curl -X POST "http://localhost:3000/api/create/study-block?workspace_id=abc123-def456-ghi789" \
  -H "Content-Type: application/json" \
  -d '{
    "theme_name": "Spanish",
    "recurrence": "Daily 7pm-7:30pm",
    "task_source": "Conversational Spanish textbook Chapter 3",
    "task_count": 5
  }'
```

#### Example 4: Music Practice

```bash
curl -X POST "http://localhost:3000/api/create/study-block?workspace_id=abc123-def456-ghi789" \
  -H "Content-Type: application/json" \
  -d '{
    "theme_name": "Piano",
    "recurrence": "Tuesday, Thursday 6pm-7pm",
    "task_source": "Chopin Nocturne in E-flat major",
    "task_count": 4
  }'
```

## Multiple Themes Per Time Block

To add another theme to an existing time block, just call the endpoint again with a different theme name but the same time block details:

```bash
# First theme
curl -X POST "http://localhost:3000/api/create/study-block?workspace_id=abc123" \
  -H "Content-Type: application/json" \
  -d '{
    "theme_name": "Math",
    "recurrence": "Every other Thursday 4pm-5pm",
    "task_source": "Linear Algebra textbook",
    "task_count": 5
  }'

# Second theme (same time block)
curl -X POST "http://localhost:3000/api/create/study-block?workspace_id=abc123" \
  -H "Content-Type: application/json" \
  -d '{
    "theme_name": "Chemistry",
    "recurrence": "Every other Thursday 4pm-5pm",
    "task_source": "Organic Chemistry basics",
    "task_count": 5
  }'
```

Now the time block will rotate between Math and Chemistry each occurrence!

## Health Check

```bash
curl http://localhost:3000/health
```

Response:
```json
{
  "status": "healthy",
  "timestamp": "2025-01-15T10:30:00.000Z",
  "version": "0.1.0"
}
```

## Error Handling Examples

### Missing workspace_id

```bash
curl -X POST "http://localhost:3000/api/databases/bind" \
  -H "Content-Type: application/json" \
  -d '{"themes_db_id": "abc"}'
```

Response (400):
```json
{
  "success": false,
  "error": "Missing workspace_id query parameter"
}
```

### Invalid task_count

```bash
curl -X POST "http://localhost:3000/api/create/study-block?workspace_id=abc123" \
  -H "Content-Type: application/json" \
  -d '{
    "theme_name": "Physics",
    "recurrence": "Daily",
    "task_source": "Book",
    "task_count": 50
  }'
```

Response (400):
```json
{
  "success": false,
  "error": "task_count must be a number between 1 and 20"
}
```

### Databases not bound

```bash
curl -X POST "http://localhost:3000/api/create/study-block?workspace_id=new-workspace" \
  -H "Content-Type: application/json" \
  -d '{
    "theme_name": "Physics",
    "recurrence": "Daily",
    "task_source": "Book",
    "task_count": 5
  }'
```

Response (400):
```json
{
  "success": false,
  "error": "Database IDs not bound. Please call /api/databases/bind first."
}
```
