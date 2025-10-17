# TimeBlock OS SaaS - Project Summary

## What We Built

A complete MVP SaaS application that integrates with Notion to automate time blocking with AI-powered task generation.

## Project Structure

```
timeblocker app/
├── src/
│   ├── index.ts                 # Express server entry point
│   ├── config/
│   │   └── index.ts            # Environment configuration
│   ├── routes/
│   │   ├── oauth.ts            # Notion OAuth flow
│   │   ├── databases.ts        # Database ID binding
│   │   └── study-blocks.ts     # Study block creation
│   ├── services/
│   │   ├── notion.ts           # Notion API wrapper
│   │   ├── llm.ts              # OpenAI task generation
│   │   └── storage.ts          # In-memory user storage
│   └── types/
│       └── index.ts            # TypeScript definitions
├── examples/
│   └── api-usage.md            # API usage examples
├── scripts/
│   └── get-db-ids.md           # Guide to get Notion DB IDs
├── package.json
├── tsconfig.json
├── .env.example
├── .gitignore
├── README.md
├── SETUP_GUIDE.md
└── PROJECT_SUMMARY.md          # This file
```

## Features Implemented

### ✅ Core MVP Features
- **Notion OAuth Integration**: Full OAuth 2.0 flow to securely connect user workspaces
- **Database Management**: Bind and manage user's 4 Notion databases
- **Theme Management**: Create and reuse themes across time blocks
- **Time Block Creation**: Set up recurring time blocks with custom schedules
- **Theme Rotation**: Automatic round-robin rotation via ThemeBlockAssignments
- **AI Task Generation**: OpenAI-powered task list generation from source materials
- **Smart Linking**: Automatic linking of tasks to themes and time blocks

### 📋 API Endpoints

1. **GET /oauth/notion/start**
   - Initiates Notion OAuth flow
   - Redirects to Notion authorization

2. **GET /oauth/notion/callback**
   - Handles OAuth callback
   - Exchanges code for access token
   - Stores user workspace data

3. **POST /api/databases/bind**
   - Binds 4 database IDs to user workspace
   - Required before creating study blocks

4. **POST /api/create/study-block**
   - Creates complete study block setup:
     - Theme (if doesn't exist)
     - Time Block (if doesn't exist)
     - ThemeBlockAssignment
     - AI-generated tasks

## Technology Stack

- **Runtime**: Node.js 18+
- **Language**: TypeScript
- **Framework**: Express.js
- **Notion SDK**: @notionhq/client v2.2.15
- **AI**: OpenAI GPT-4o-mini
- **Storage**: In-memory (MVP) → PostgreSQL (production)

## Notion Schema

The app works with 4 interconnected databases:

### 1. Themes
Stores categories for different work/study areas.

**Properties:**
- Name (title)
- Notes (rich_text)

### 2. Time Blocks
Recurring time slots for focused work.

**Properties:**
- Name (title)
- Recurring (rich_text) - human-readable schedule
- Theme Assignments (relation → ThemeBlockAssignments)
- Theme Count (rollup)
- Rotation Index (formula: `mod(toNumber(formatDate(now(), "W")), prop("Theme Count"))`)
- Active Theme (rollup, filtered)

### 3. ThemeBlockAssignments
Join table enabling many-to-many relationships and rotation.

**Properties:**
- Theme (relation → Themes)
- Time Block (relation → Time Blocks)
- Position (number) - 0, 1, 2... for rotation order
- Is Active (formula) - compares Position to Rotation Index

### 4. Tasks
Individual actionable items.

**Properties:**
- Name (title)
- Status (select: To Do, In Progress, ✅ Done)
- Theme (relation → Themes)
- Time Block (relation → Time Blocks)
- Due Date (date)

## How It Works

### User Flow

1. **Connect Notion**
   - User visits `/oauth/notion/start`
   - Authorizes the integration
   - Receives `workspace_id`

2. **Bind Databases**
   - User provides 4 database IDs from their Notion workspace
   - App stores the mapping

3. **Create Study Blocks**
   - User sends a request with:
     - Theme name (e.g., "Physics")
     - Recurrence pattern (e.g., "Every other Thursday 4pm-5pm")
     - Task source (e.g., "General Relativity Workbook")
     - Task count (e.g., 6)

4. **Automated Processing**
   - App ensures/creates Theme
   - App ensures/creates Time Block
   - App creates ThemeBlockAssignment with appropriate Position
   - LLM generates contextual tasks
   - Tasks are created and linked to Theme and Time Block

5. **View in Notion**
   - All data appears in user's Notion workspace
   - Rotation formula automatically selects active theme
   - Tasks can be managed using Notion's interface

### Rotation Mechanism

The rotation is **formula-driven** (no per-occurrence pages):

1. Time Block has a `Rotation Index` formula based on week number
2. Each ThemeBlockAssignment has a `Position` (0, 1, 2...)
3. Assignment with `Position == Rotation Index` is marked "Active"
4. `Active Theme` rollup shows the currently active theme
5. Switches automatically each week (or can be customized to daily)

## Environment Variables

Required in `.env`:

```env
NOTION_CLIENT_ID=           # From Notion integration
NOTION_CLIENT_SECRET=       # From Notion integration
NOTION_REDIRECT_URI=        # OAuth callback URL
OPENAI_API_KEY=            # From OpenAI platform
PORT=3000
NODE_ENV=development
```

## Quick Start

```bash
# Install dependencies
npm install

# Set up environment
cp .env.example .env
# Edit .env with your credentials

# Start development server
npm run dev

# In browser: http://localhost:3000/oauth/notion/start
# Then follow SETUP_GUIDE.md
```

## Example API Call

```bash
curl -X POST "http://localhost:3000/api/create/study-block?workspace_id=abc123" \
  -H "Content-Type: application/json" \
  -d '{
    "theme_name": "Physics",
    "recurrence": "Every other Thursday 4pm-5pm",
    "task_source": "General Relativity Workbook",
    "task_count": 6
  }'
```

**Result:** Creates "Physics" theme, time block, and 6 AI-generated tasks like:
- "Skim the table of contents; list key sections"
- "Read Chapter 1 and write a 5-bullet summary"
- "Solve end-of-chapter problems (odd numbers)"
- etc.

## MVP Scope vs. Future Features

### ✅ In MVP
- Notion OAuth connection
- Database ID binding (user provides IDs)
- Theme and Time Block creation
- AI task generation
- Automatic linking
- In-memory storage

### ❌ Post-MVP
- Stripe billing integration
- Programmatic database creation
- PostgreSQL/Redis storage
- Advanced RRULE parsing
- React frontend
- Daily rotation option
- Webhook notifications
- Task completion analytics

## Database Verification Checklist

Your existing Notion workspace should have:

- ✅ **Themes** database
- ✅ **Time Blocks** database with rotation formulas
- ✅ **ThemeBlockAssignments** database with Position property
- ✅ **Tasks** database with Status select

Make sure all relation properties are properly configured between databases.

## Files to Review

1. **SETUP_GUIDE.md** - Complete setup instructions
2. **examples/api-usage.md** - API examples and curl commands
3. **scripts/get-db-ids.md** - How to get Notion database IDs
4. **README.md** - Project overview

## Next Steps

1. Run `npm install`
2. Set up `.env` file
3. Follow SETUP_GUIDE.md
4. Test with your Notion workspace
5. Create your first study block!

## Support

- GitHub Issues: [Create issue](https://github.com/your-repo/issues)
- Documentation: See SETUP_GUIDE.md and API examples

---

**Built with:** TypeScript, Express, Notion API, OpenAI API

**Version:** 0.1.0 (MVP)

**License:** MIT
