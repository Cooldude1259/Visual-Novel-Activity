# Midnight Line VN Activity (Python + Vercel)

This project is a Discord Activity-compatible web visual novel with voice-acting cues, hosted on Vercel with Python serverless endpoints.

## Important limitation

You cannot run the native Steam game executable directly inside a Discord Activity iframe. Activities are browser-based web apps.

So this project gives you:
- A browser-based visual novel engine
- Branching choices and multiple endings
- Voice-actor cue text per dialogue line
- Discord OAuth + activity authentication flow

## Project structure

- `index.html`, `main.js`, `styles.css` - static Activity frontend
- `story.json` - runtime story data loaded by the VN engine
- `api/token.py` - Python endpoint for Discord OAuth token exchange
- `api/health.py` - health endpoint
- `vercel.json` - Vercel runtime/routes config
- `requirements.txt` - Python dependencies
- `AI.md` - prompt contract for AI-generated story objects

## Customize your story

Edit `story.json`:

- `start` - first node id
- `nodes.<id>.scene` - scene/location label
- `nodes.<id>.speaker` - speaker name
- `nodes.<id>.text` - dialogue line
- `nodes.<id>.voiceCue` - direction for voice actor
- `nodes.<id>.next` - next node for linear flow
- `nodes.<id>.choices` - branching options

For AI-assisted writing, use `AI.md` and paste the generated JSON into `story.json`.

## Discord setup

1. Create/update a Discord application in the Developer Portal.
2. Enable Embedded App / Activities for the app.
3. Add redirect URL:
   - `https://<your-vercel-domain>/`
4. Store these in Vercel Project Environment Variables:
   - `DISCORD_CLIENT_ID`
   - `DISCORD_CLIENT_SECRET`
5. In `main.js`, replace:
   - `YOUR_DISCORD_APPLICATION_ID`

## Deploy to Vercel

1. Import this folder as a Vercel project.
2. Set environment variables listed above.
3. Deploy.
4. Open `https://<your-vercel-domain>/api/health` and verify `{"ok": true}`.

## Local test (Python only)

You can serve static files locally with:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

Note: `/api/token` only works on Vercel unless you run a separate local API server.
