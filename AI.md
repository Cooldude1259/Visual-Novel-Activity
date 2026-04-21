# AI Story Writer Spec

Use this file as the instruction contract for any AI model (Gemini, ChatGPT, etc.) that writes story content for this project.

## Goal

Generate a **single JSON object** that can be saved as `story.json`.

## Output rules

- Output only valid JSON (no markdown fences).
- Use this shape:
  - `start: string`
  - `nodes: Record<string, Node>`
- Each node must include:
  - `scene: string`
  - `backdrop: string` (CSS background, usually `linear-gradient(...)`)
  - `speaker: string`
  - `portrait: string` (hex color like `#88aaff`)
  - `text: string`
  - `voiceCue: string`
- Node flow:
  - Use either `next: "<nodeId>"` for linear progression
  - Or `choices: [{ label: string, to: string }]` for branching
  - Endings should include `end: true`
- Keep all node ids lowercase snake/camel style (no spaces).
- Every `next` and `choices[].to` target must exist in `nodes`.
- Include at least 10 nodes and at least 2 endings.

## Writing constraints

- Keep content original and safe for a private friend event.
- Do not use Sonic/SEGA names, trademarks, or copied dialogue.
- Tone: playful mystery with light comedy.
- Each dialogue `text` should be 1-2 sentences.
- Each `voiceCue` should be short and actionable for voice actors.

## Recommended structure

- Intro node
- Rules/setup node
- 2 branching investigation paths
- clue merge node
- accusation choice node
- 2 or more endings

## Copy/paste workflow

1. Ask the AI: "Generate a `story.json` object following AI.md exactly."
2. Replace the contents of `story.json` with the returned JSON.
3. Reload the app.
