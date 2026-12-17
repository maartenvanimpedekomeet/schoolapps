# Schoolapps

Losse klasapps van Maarten. Het leerplatform staat apart (repo `leerplatform`).

| Map | App | Hosting |
|---|---|---|
| `raad-de-prijs/` | Raad de prijs (vroeger "Colruydle" / "Hoeveel kost het?") | GitHub Pages |
| `woordle/` | Woordle | GitHub Pages |
| `letterapp/` | Letterapp (Veilig Leren Lezen) | GitHub Pages |
| `letterdictee/` | Letterdictee | GitHub Pages |
| `getallenkennis/` | Getallenkennis (tienveld/twintigveld, TouchTV) | GitHub Pages |
| `klasquiz/` | Klasquiz (React/Vite + eigen Supabase-project) | Vercel, Root Directory `klasquiz` |
| `leesteksten/` | Leesteksten per AVI-niveau (Word/PDF voor Reading Progress); Vercel-functie + Gemini/Anthropic API | Vercel, Root Directory `leesteksten`, env `GEMINI_API_KEY` (of `ANTHROPIC_API_KEY`), optioneel `GEMINI_MODEL`, `ACCESS_CODE` |

Klasquiz is NIET de "Quiz van de week" op het leerplatform; ze werken volledig los van elkaar.

De oude losse repo's (colruydle, woordle, letterapp, letterdictee, getallenkennis-touch-tv, klasquiz)
zijn gearchiveerd; hun git-geschiedenis staat daar nog.
