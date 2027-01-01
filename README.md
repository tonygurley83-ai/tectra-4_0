# Tectera — Finite Element Analysis Platform

**Version 5.0.0** · [tectera.org](https://tectera.org)

Tectera is a free, browser-based finite element analysis (FEA) platform for engineers and researchers. Draw polygon geometry, generate triangulation meshes, inspect 3D wireframes, and export results — no installation required.

---

## Features

### Triangulation Algorithms

| Algorithm | Method | Best For |
|---|---|---|
| **Delaunay Triangulation v5.0** | Bowyer-Watson incremental insertion with post-processing cull. Maximizes the minimum angle of triangles for well-conditioned FEA elements. | Structural analysis, complex polygons with holes, high-quality meshes |
| **Earcut Mesh** | Ear-clipping algorithm via the Earcut library. Fast and reliable. | Quick previews, simple convex and concave polygons |

Both buttons are disabled until a polygon exists on the canvas. Both render in green wireframe style.

### Canvas Editor

- **Polygon drawing** — click to add vertices, double-click to close. A 300 ms timestamp guard prevents accidental double-vertex placement.
- **Hole support** — draw inner polygons to define voids or cutouts; mesh algorithms subtract them from the domain automatically.
- **Editable annotations** — double-click any annotation in Select mode to open an inline textarea overlay. Click away or Ctrl+Enter to save; Escape to cancel.
- **Layer management** — organize geometry into named layers. Layers are never accidentally deleted by the Delete key (only selected stage objects are removed).
- **Selection** — select individual polygons, holes, or annotations. Delete key removes only the selected stage object.

### Right-Side View Panel

Three tabs, always visible alongside the canvas:

| Tab | Description |
|---|---|
| **3D** | Auto-rotating wireframe preview of the generated mesh |
| **Navigable** | Scroll to zoom, drag to pan |
| **Interactive** | Hover over nodes to see their coordinates |

Mesh stats (node count, element count) are shown below the tabs. A selection inspector shows properties of the currently selected object.

### Export Formats

From the View Panel export section:

- `JSON` — full canvas data
- `CSV (nodes)` — node coordinates
- `CSV (elements)` — element connectivity
- `SVG` — vector mesh image
- `Project JSON` — full project with all canvases
- `Layers JSON` — layer structure only

### Project & Canvas Management

- **Projects** — group multiple canvases under a named project; private to your account.
- **Personal canvases** — standalone canvases outside any project for quick experiments.
- **Canvas security** — all canvas operations verify ownership before access; unauthorized access returns `403`.

### Authentication

- Google OAuth 2.0 sign-in — no password required.
- JWT tokens (8-hour expiry) issued after OAuth callback.
- Callback URL: `https://tectera.org/auth/google/callback`

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 17, Konva (HTML5 Canvas), react-konva |
| Triangulation | Custom Bowyer-Watson Delaunay (`src/delaunay.js` v5.0) + Earcut library |
| Styling | MUI (Material UI) v5, Emotion |
| Build | Webpack 5, Babel |
| Backend | Node.js, Express 4 |
| Database | MySQL (mysql2 driver) |
| Auth | Passport.js, passport-google-oauth20, jsonwebtoken |
| Server | Single Express server — serves built React app from `dist/` + all API routes |

---

## Project Structure

```
tectera/
├── server.js                        # Express server entry point
├── src/
│   ├── meta.js                      # Server-side OG/Twitter Card injection
│   ├── delaunay.js                  # Bowyer-Watson Delaunay triangulation v5.0
│   ├── App.jsx                      # Root React component
│   └── ...
├── FEAClient/src/
│   ├── MasterManager.jsx            # Main canvas manager
│   ├── ViewPanel.jsx                # Right-side 3D/Navigable/Interactive panel
│   ├── UnifiedToolbar.jsx           # Top toolbar
│   └── Projects/                   # Project & canvas list UI
├── FEAClientApiService/
│   ├── routes/
│   │   ├── auth.js                  # /auth/me, logout
│   │   ├── projects.js              # /auth/projects CRUD
│   │   └── canvases.js              # /auth/canvases CRUD
│   ├── repositories/
│   │   ├── CanvasRepository.js      # Canvas DB queries + layer ops
│   │   ├── ProjectRepository.js     # Project DB queries
│   │   └── UserRepository.js        # User DB queries
│   ├── services/
│   │   └── CanvasService.js         # Canvas business logic + validation
│   ├── middleware/
│   │   └── requireAuth.js           # JWT validation middleware
│   └── server/egg/postgres.js       # MySQL connection pool
├── public/
│   ├── index.html                   # SPA shell with SEO meta + structured data
│   ├── features.html                # Static features page (crawlable, no JS needed)
│   ├── llms.txt                     # AI crawler guidance (ChatGPT, Perplexity, etc.)
│   ├── robots.txt                   # Disallows /canvas/, /project/, /auth/
│   └── sitemap.xml                  # Homepage + /features
└── dist/                            # Built output (webpack + copied public files)
```

---

## API Endpoints

### Auth
| Method | Path | Description |
|---|---|---|
| `GET` | `/auth/google` | Initiate Google OAuth flow |
| `GET` | `/auth/google/callback` | OAuth callback; issues JWT; redirects to `/login-success?token=...` |
| `GET` | `/auth/me` | Current user info (requires JWT) |
| `GET` | `/auth/failure` | OAuth failure response |

### Projects
| Method | Path | Description |
|---|---|---|
| `GET` | `/auth/projects` | List projects for authenticated user |
| `POST` | `/auth/projects` | Create a new project |

### Canvases
| Method | Path | Description |
|---|---|---|
| `POST` | `/auth/canvases` | Create a new canvas |
| `GET` | `/auth/canvases/:id` | Get a canvas by ID (ownership verified) |
| `GET` | `/auth/canvases/personal` | List personal canvases for authenticated user |
| `GET` | `/auth/canvases/project/:id` | List canvases for a project (ownership verified) |

### Utility
| Method | Path | Description |
|---|---|---|
| `GET` | `/health` | Health check — returns `{ ok: true, service: "tectera", timestamp }` |
| `GET` | `/og-image.png` | 301 redirect to managed OG image asset |
| `GET` | `/features` | Static features page (no JS required, crawlable) |
| `GET` | `/llms.txt` | AI crawler guidance file |

---

## Database Schema

```sql
-- Users
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(36) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  display_name VARCHAR(255),
  role VARCHAR(50),
  identity_hash VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Projects
CREATE TABLE IF NOT EXISTS projects (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  owner_id VARCHAR(36) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Canvases
CREATE TABLE IF NOT EXISTS canvases (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  owner_id VARCHAR(36) NOT NULL,
  current_version INT DEFAULT 1,
  canvas_data LONGTEXT,
  scope VARCHAR(50) DEFAULT 'personal',
  project_id VARCHAR(36),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

> **Note:** `ADD COLUMN IF NOT EXISTS` is not supported on the hosted MySQL version. All migrations use an `INFORMATION_SCHEMA` check before each `ALTER TABLE`.

---

## Environment Variables

| Variable | Description |
|---|---|
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `JWT_SECRET` | Secret for signing JWT tokens |
| `SESSION_SECRET` | Express session secret (auto-generated if not set) |
| `DB_HOST` | MySQL host (platform-managed) |
| `DB_PORT` | MySQL port (platform-managed) |
| `DB_NAME` | MySQL database name (platform-managed) |
| `DB_USER` | MySQL username (platform-managed) |
| `DB_PASSWORD` | MySQL password (platform-managed) |
| `PORT` | Server port (default: `3000`) |

---

## Build & Run

```bash
# Install dependencies
npm install --legacy-peer-deps

# Development build + copy public files to dist/
npm run build

# Start the server
npm start
```

The `build` script runs webpack and copies `robots.txt`, `sitemap.xml`, `llms.txt`, and `features.html` from `public/` to `dist/`.

---

## SEO & AI Visibility

- **`/robots.txt`** — Disallows `/canvas/`, `/project/`, `/auth/`, `/login-success`; references sitemap.
- **`/sitemap.xml`** — Lists homepage and `/features` for Google discovery.
- **`/features`** — Fully static HTML page with real content; readable by crawlers without JavaScript.
- **`/llms.txt`** — AI crawler guidance file following the emerging `llms.txt` standard; used by ChatGPT Browse, Perplexity, and other AI search tools.
- **Server-side OG injection** (`src/meta.js`) — Dynamic `og:title` and `og:description` for `/canvas/:id` and `/project/:id` routes, injected before the HTML is sent so social crawlers (Slack, LinkedIn, X) see the correct tags.
- **Structured data** — `SoftwareApplication` schema with `featureList` on every page.

> **Remaining manual step:** Submit `https://tectera.org/sitemap.xml` to [Google Search Console](https://search.google.com/search-console) to accelerate indexing.

---

## Known Issues / Tech Debt

- `connect.session()` MemoryStore warning — not suitable for production scale; replace with a persistent session store if needed.

---

## License

ISC
