# TimeBlock OS SaaS - Setup Guide

## Prerequisites

- Node.js 18+ installed
- Notion account
- OpenAI API account

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Set Up Notion Integration

1. Go to https://www.notion.so/my-integrations
2. Click "New integration"
3. Fill in the details:
   - Name: "TimeBlock OS"
   - Associated workspace: Your workspace
   - Type: Public integration
4. Click "Submit"
5. Copy the **Client ID** and **Client Secret**
6. Under "Redirect URIs", add: `http://localhost:3000/oauth/notion/callback`
7. Under "Capabilities", ensure these are enabled:
   - Read content
   - Update content
   - Insert content

## Step 3: Get OpenAI API Key

1. Go to https://platform.openai.com/api-keys
2. Click "Create new secret key"
3. Copy the API key

## Step 4: Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and fill in:

```env
NOTION_CLIENT_ID=your_client_id_here
NOTION_CLIENT_SECRET=your_client_secret_here
NOTION_REDIRECT_URI=http://localhost:3000/oauth/notion/callback
OPENAI_API_KEY=your_openai_key_here
PORT=3000
NODE_ENV=development
```

## Step 5: Prepare Your Notion Workspace

You need 4 databases in your Notion workspace. You can either:

### Option A: Duplicate the template (recommended for MVP)

1. Open your existing "TimeBlock OS" page in Notion
2. You should already have these databases:
   - **Themes**
   - **Time Blocks**
   - **ThemeBlockAssignments**
   - **Tasks**

3. For each database, get its ID:
   - Open the database as a full page
   - Copy the URL
   - The database ID is the part after the last `/` and before the `?`
   - Example: `https://notion.so/abc123def456` → ID is `abc123def456`

### Option B: Verify your database properties

Make sure each database has the correct properties:

**Themes:**
- Name (title)
- Notes (rich_text)

**Time Blocks:**
- Name (title)
- Recurring (rich_text)
- Theme Assignments (relation → ThemeBlockAssignments)
- Theme Count (rollup of Theme Assignments)
- Rotation Index (formula: `mod(toNumber(formatDate(now(), "W")), prop("Theme Count"))`)
- Active Theme (rollup → filtered to Is Active = true)

**ThemeBlockAssignments:**
- Theme (relation → Themes)
- Time Block (relation → Time Blocks)
- Position (number)
- Is Active (formula that compares Position to Time Block's Rotation Index)

**Tasks:**
- Name (title)
- Status (select: To Do, In Progress, ✅ Done)
- Theme (relation → Themes)
- Time Block (relation → Time Blocks)
- Due Date (date)

## Step 6: Start the Server

```bash
npm run dev
```

You should see:

```
============================================================
TimeBlock OS SaaS API
============================================================
Server running on http://localhost:3000
Environment: development
...
```

## Step 7: Test the OAuth Flow

1. Open your browser and go to: http://localhost:3000/oauth/notion/start
2. You'll be redirected to Notion to authorize
3. After authorization, you'll see a success response with your `workspace_id`
4. Save this `workspace_id` for the next steps

## Step 8: Bind Your Database IDs

Use curl or Postman to bind your database IDs:

```bash
curl -X POST "http://localhost:3000/api/databases/bind?workspace_id=YOUR_WORKSPACE_ID" \
  -H "Content-Type: application/json" \
  -d '{
    "themes_db_id": "your_themes_database_id",
    "time_blocks_db_id": "your_time_blocks_database_id",
    "assignments_db_id": "your_assignments_database_id",
    "tasks_db_id": "your_tasks_database_id"
  }'
```

## Step 9: Create Your First Study Block

```bash
curl -X POST "http://localhost:3000/api/create/study-block?workspace_id=YOUR_WORKSPACE_ID" \
  -H "Content-Type: application/json" \
  -d '{
    "theme_name": "Physics",
    "recurrence": "Every other Thursday 4pm-5pm",
    "task_source": "General Relativity Workbook",
    "task_count": 6
  }'
```

## Step 10: Verify in Notion

Go to your Notion workspace and check:

1. **Themes** database - Should have a "Physics" entry
2. **Time Blocks** database - Should have a new block with your recurrence
3. **ThemeBlockAssignments** - Should have a linking row
4. **Tasks** database - Should have 6 new AI-generated tasks linked to Physics theme

## Troubleshooting

### "Configuration error: Missing required environment variables"
- Check that your `.env` file exists and has all required values
- Make sure there are no typos in the variable names

### "Workspace not found"
- Make sure you completed the OAuth flow first
- Use the correct `workspace_id` from the OAuth callback response

### "Database IDs not bound"
- Call the `/api/databases/bind` endpoint before creating study blocks
- Verify you're using the correct database IDs from your Notion workspace

### "Failed to create page in database"
- Verify your Notion integration has the correct permissions
- Make sure the database IDs are correct
- Check that your database has the required properties

## Next Steps

- Add more themes and time blocks
- Experiment with different task sources
- View your tasks in Notion's different views (calendar, timeline, etc.)
- Watch the rotation formula automatically switch themes each week!
