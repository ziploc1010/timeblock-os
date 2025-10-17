# TimeBlock OS SaaS MVP

An AI-powered Notion integration that automates time blocking with theme rotation and intelligent task generation.

## Features

- **Notion OAuth Integration**: Securely connect to user workspaces
- **Theme Rotation**: Automatically rotate themes across recurring time blocks
- **AI Task Generation**: Generate contextual tasks using LLM based on study materials
- **Smart Linking**: Auto-link tasks to themes and time blocks

## Project Structure

```
src/
├── index.ts              # Express server entry point
├── config/               # Configuration and environment
├── routes/               # API route handlers
│   ├── oauth.ts         # Notion OAuth endpoints
│   ├── databases.ts     # Database binding endpoints
│   └── study-blocks.ts  # Study block creation
├── services/            # Business logic
│   ├── notion.ts        # Notion API wrapper
│   ├── llm.ts           # LLM task generation
│   └── storage.ts       # User data storage (in-memory for MVP)
└── types/               # TypeScript type definitions
```

## Setup

1. Clone and install dependencies:
```bash
npm install
```

2. Copy `.env.example` to `.env` and fill in your credentials:
```bash
cp .env.example .env
```

3. Get Notion OAuth credentials:
   - Go to https://www.notion.so/my-integrations
   - Create a new integration
   - Copy Client ID and Client Secret

4. Get OpenAI API key:
   - Go to https://platform.openai.com/api-keys
   - Create a new API key

5. Run the development server:
```bash
npm run dev
```

## API Endpoints

### OAuth Flow
- `GET /oauth/notion/start` - Initiate Notion OAuth
- `GET /oauth/notion/callback` - OAuth callback handler

### Database Setup
- `POST /api/databases/bind` - Bind user's 4 database IDs

### Study Block Creation
- `POST /api/create/study-block` - Create theme, time block, and AI-generated tasks

## Notion Template Setup

Users must duplicate the TimeBlock OS template which includes these databases:

1. **Themes** - Categories for different work/study areas
2. **Time Blocks** - Recurring time slots with rotation
3. **ThemeBlockAssignments** - Join table for theme↔block relationships
4. **Tasks** - Individual tasks with status tracking

## MVP Scope

- ✅ Notion OAuth connection
- ✅ Database ID binding
- ✅ Theme and Time Block creation
- ✅ AI task generation via OpenAI
- ✅ Automatic task linking
- ❌ Stripe billing (post-MVP)
- ❌ Programmatic database creation (post-MVP)
- ❌ Advanced RRULE parsing (post-MVP)

## License

MIT
