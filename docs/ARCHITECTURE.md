# BrandPilot AI — Backend Integration Architecture

## Live vs Demo Mode

BrandPilot runs in two modes automatically detected from environment variables:

| Mode | Condition | Data Source |
|------|-----------|-------------|
| **Demo** | `NEXT_PUBLIC_DEMO_MODE=true` OR Supabase credentials are placeholders | `src/lib/demo/seed-data.ts` (NovaFit) |
| **Live** | Supabase configured + platform OAuth tokens stored | Real APIs + Supabase Realtime |

---

## Backend Stack

### AI Layer
- **Gemini 1.5 Flash** via `GEMINI_API_KEY` — all content generation, scoring, strategy, analysis
- **Streaming**: SSE (`/api/agent/run`) — real-time agent event feed to browser
- **Comment Classification**: Gemini called from webhook handler to classify every incoming comment

### Database: Supabase
- **Tables**: `brands`, `campaigns`, `posts`, `comments`, `analytics_snapshots`, `social_connections`
- **Realtime**: Supabase Realtime WebSocket subscriptions on `posts`, `comments`, `analytics_snapshots`
- **Row Level Security**: Every table scoped to `auth.uid()` — no cross-user data leakage
- **Service Role**: Used server-side only for webhook ingestion and OAuth token storage

### Real-Time Data Flow

```
Social Platform ──webhook──► /api/webhooks/instagram
                                    │
                                    ▼
                           Verify HMAC signature
                                    │
                                    ▼
                           Upsert comment to Supabase
                                    │
                                    ▼
                           Call Gemini → classify sentiment/intent
                                    │
                                    ▼
                   Supabase Realtime broadcasts to all subscribed clients
                                    │
                                    ▼
                        useRealtimeData hook updates React state
```

### Analytics Sync Flow

```
User clicks "Sync Now"  ──POST /api/sync/analytics──►  getAdapter(platform, brandId)
                                                               │
                               ┌───────────────────────────────┤
                               ▼                               ▼
                    InstagramAdapter              LinkedInAdapter / XAdapter
                    .getAnalytics('day')          .getAnalytics('day')
                               │
                               ▼
                    Upsert to analytics_snapshots
                               │
                               ▼
                    Supabase Realtime pushes to useRealtimeAnalytics hook
```

---

## OAuth Flow (per platform)

### Instagram
1. User clicks **Connect** → `/api/auth/instagram` → redirects to Facebook OAuth dialog
2. Facebook redirects back → `/api/auth/instagram/callback?code=xxx`
3. Server exchanges code → short-lived token → **long-lived token (60 days)**
4. Fetches Instagram Business Account ID
5. Stores `{access_token, platform_user_id, platform_username}` in `social_connections`
6. Redirects to `/settings?connected=instagram`

### LinkedIn
- Same pattern via LinkedIn OAuth 2.0
- Token valid for 60 days

### X (Twitter)
- Uses **OAuth 2.0 PKCE** (no server secret in URL)
- PKCE code verifier stored in httpOnly cookie for 10 minutes
- Supports refresh tokens for long-term access

---

## File Map

```
src/
├── lib/
│   ├── supabase/
│   │   ├── client.ts          # Supabase singleton + DB type definitions
│   │   └── schema.sql         # Full database schema — run in Supabase SQL editor
│   ├── adapters/
│   │   └── index.ts           # DemoAdapter + InstagramAdapter + LinkedInAdapter + XAdapter
│   └── demo/
│       └── seed-data.ts       # NovaFit static data (fallback)
├── hooks/
│   └── useRealtimeData.ts     # Supabase Realtime hooks + polling fallback
└── app/
    └── api/
        ├── agent/run/         # SSE streaming AI orchestrator
        ├── auth/
        │   ├── instagram/     # OAuth initiate + callback
        │   ├── linkedin/      # OAuth initiate + callback
        │   └── x/             # PKCE OAuth initiate + callback
        ├── webhooks/
        │   └── instagram/     # Real-time comment ingestion + HMAC verify
        ├── sync/
        │   └── analytics/     # Pull metrics from all platforms → Supabase
        └── schema/            # Serves schema.sql as plain text
```

---

## Setup Checklist

### Minimum (AI works, no social data)
- [x] Set `GEMINI_API_KEY` in `.env.local`
- [x] App works in demo mode automatically

### Full Live Mode
1. **Supabase**
   - Create project at supabase.com
   - Run `src/lib/supabase/schema.sql` in SQL Editor
   - Add URL + Anon Key + Service Role Key to `.env.local`
   - Set `NEXT_PUBLIC_DEMO_MODE=false`

2. **Instagram**
   - Create Meta Developer App with Instagram Graph API
   - Add OAuth redirect: `{APP_URL}/api/auth/instagram/callback`
   - Enable Webhooks: `{APP_URL}/api/webhooks/instagram` with verify token `brandpilot_verify`
   - Add `INSTAGRAM_CLIENT_ID`, `INSTAGRAM_CLIENT_SECRET`, `INSTAGRAM_WEBHOOK_SECRET`

3. **LinkedIn**
   - Create LinkedIn App at developer.linkedin.com
   - Add redirect: `{APP_URL}/api/auth/linkedin/callback`
   - Request scopes: `r_liteprofile`, `w_member_social`
   - Add `LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET`

4. **X (Twitter)**
   - Create App at developer.twitter.com (Elevated access for v2)
   - Enable OAuth 2.0 with PKCE
   - Add redirect: `{APP_URL}/api/auth/x/callback`
   - Add `X_CLIENT_ID`, `X_CLIENT_SECRET`

5. Click **Connect** on each platform in `/settings`

---

## Security Notes

- OAuth tokens never leave the server — stored in Supabase with service role key
- Supabase RLS ensures users only see their own brand data
- Webhook HMAC signature verified before processing any payload
- PKCE prevents authorization code interception attacks on X OAuth
- Service role key is never sent to the browser (server components only)
