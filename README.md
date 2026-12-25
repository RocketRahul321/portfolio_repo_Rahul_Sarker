# Rahul Sarker, portfolio

Static HTML, CSS and JavaScript with one serverless function. No build step.

| File | What it does |
|---|---|
| `index.html` | All page text and projects |
| `style.css` | Layout, glass panels and the four themes |
| `main.js` | Theme panel, effects, camera pan, SQL injection demo |
| `city.js` | The Dhaka scenes, 1800 to 3000 (loaded only when needed) |
| `daily.json` | Built-in security notes, used when there is no AI key |
| `api/daily.js` | Writes one AI note a day |

## Run it

`python3 -m http.server` shows everything except the AI note.

## Deploy

Import the repository in Vercel with the preset "Other". For the AI note, add these under Settings, Environment Variables, then redeploy:

- `AI_API_KEY`: required. Claude and Gemini keys work as they are.
- `AI_MODEL`: optional for Claude and Gemini, required for OpenAI and Groq.
- `AI_BASE_URL`: only for another provider that uses the OpenAI chat format.

Never put a key in this repository.
