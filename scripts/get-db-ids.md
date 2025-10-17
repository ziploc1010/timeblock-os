# How to Get Your Notion Database IDs

## Method 1: From the Browser URL

1. Open Notion in your web browser
2. Navigate to your database
3. Click to open it as a **full page** (not inline)
4. Look at the URL in your browser

The URL format is:
```
https://www.notion.so/workspace-name/DATABASE_ID?v=VIEW_ID
```

The `DATABASE_ID` is a 32-character string (with hyphens removed, it becomes the ID you need).

### Example:

URL: `https://www.notion.so/myworkspace/abc123def456?v=xyz789`

Database ID: `abc123def456` (remove any hyphens if present)

## Method 2: Copy Link to Database

1. Right-click on the database in your Notion sidebar
2. Select "Copy link"
3. Paste it somewhere - it will look like:
   ```
   https://www.notion.so/abc123def456ghi789jkl012
   ```
4. The long string after the last `/` is your database ID

## Method 3: Using Notion's Share Menu

1. Click the `•••` menu on your database
2. Click "Copy link to view"
3. The database ID is in the copied URL

## Getting All 4 Database IDs

You need to get IDs for these 4 databases in your TimeBlock OS workspace:

### 1. Themes Database
- Name: "Themes"
- Properties: Name, Notes
- ID: `________________`

### 2. Time Blocks Database
- Name: "Time Blocks"
- Properties: Name, Recurring, Theme Assignments, etc.
- ID: `________________`

### 3. ThemeBlockAssignments Database
- Name: "ThemeBlockAssignments"
- Properties: Theme, Time Block, Position, Is Active
- ID: `________________`

### 4. Tasks Database
- Name: "Tasks"
- Properties: Name, Status, Theme, Time Block, Due Date
- ID: `________________`

## Formatting Notes

- Database IDs are 32 characters long (without hyphens)
- They may contain: letters (a-f), numbers (0-9), and sometimes hyphens
- Remove hyphens when using the ID in API calls
- IDs are case-insensitive

## Quick Test

Once you have your IDs, you can verify them with this curl command:

```bash
curl -X POST "http://localhost:3000/api/databases/bind?workspace_id=YOUR_WORKSPACE_ID" \
  -H "Content-Type: application/json" \
  -d '{
    "themes_db_id": "your-themes-id-here",
    "time_blocks_db_id": "your-timeblocks-id-here",
    "assignments_db_id": "your-assignments-id-here",
    "tasks_db_id": "your-tasks-id-here"
  }'
```

If successful, you'll see:
```json
{
  "success": true,
  "message": "Database IDs successfully bound"
}
```
