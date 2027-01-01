const express = require('express');
const path = require('path');
const session = require('express-session');
const passport = require('passport');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ───────────────────────────────────────────────────────────────

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, secure: true, sameSite: 'lax' }
}));

app.use(passport.initialize());
app.use(passport.session());

// ─── Passport serialization ───────────────────────────────────────────────────

passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser(async (id, done) => {
  try {
    const UserRepository = require('./FEAClientApiService/repositories/UserRepository');
    const user = await UserRepository.findById(id);
    if (!user) return done(new Error('User not found: ' + id));
    done(null, user);
  } catch (err) {
    done(err);
  }
});

// ─── Google OAuth strategy ────────────────────────────────────────────────────

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  const { Strategy: GoogleStrategy } = require('passport-google-oauth20');
  const UserRepository = require('./FEAClientApiService/repositories/UserRepository');

  passport.use(new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: 'https://tectera.org/auth/google/callback'
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;
        let user = await UserRepository.findByEmail(email);

        if (!user?.id) {
          user = await UserRepository.createUser({
            id: crypto.randomUUID(),
            email,
            displayName: profile.displayName,
            role: 'Engineer',
            identityHash: profile.id
          });
        }

        if (!user?.id) return done(new Error('Unable to create user'));
        return done(null, user);
      } catch (err) {
        return done(err);
      }
    }
  ));

  console.log('[AUTH] Google strategy loaded');
} else {
  console.log('[AUTH] Google strategy disabled — GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET not set');
}

// ─── Auth routes ──────────────────────────────────────────────────────────────

app.get('/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'], session: false })
);

app.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/auth/failure', session: false }),
  (req, res) => {
    try {
      const token = jwt.sign(
        {
          userId: req.user.id,
          email: req.user.email,
          role: req.user.role,
          identityHash: req.user.identity_hash
        },
        process.env.JWT_SECRET,
        { expiresIn: '8h' }
      );
      res.redirect('https://tectera.org/login-success?token=' + token);
    } catch (err) {
      console.error('[AUTH CALLBACK ERROR]', err);
      res.status(500).json({ error: err.message });
    }
  }
);

app.get('/auth/failure', (req, res) => {
  res.status(401).json({ success: false, message: 'Authentication failed' });
});

app.get('/auth/debug', (req, res) => {
  res.json({ working: true, strategies: Object.keys(passport._strategies) });
});



// ─── API routes (projects, canvases, user) ────────────────────────────────────

try {
  const projectRoutes = require('./FEAClientApiService/routes/projects');
  const canvasRoutes = require('./FEAClientApiService/routes/canvases');
  const authRoutes = require('./FEAClientApiService/routes/auth');

  app.use('/auth/projects', projectRoutes);
  app.use('/auth/canvases', canvasRoutes);

  // Mount remaining auth routes (user, me, logout) — skip google ones already defined
  app.use((req, res, next) => {
    if (req.path === '/auth/google' || req.path === '/auth/google/callback') return next('route');
    authRoutes(req, res, next);
  });
} catch (err) {
  console.warn('[SERVER] Could not load API routes:', err.message);
}

// ─── Health check ─────────────────────────────────────────────────────────────

app.get('/health', (req, res) => {
  res.json({ ok: true, service: 'tectera', timestamp: new Date().toISOString() });
});

// ─── OG image ─────────────────────────────────────────────────────────────────
// Serves /og-image.png for social share previews.
// All major crawlers (Slack, LinkedIn, Twitter/X, Facebook) follow 301 redirects
// for og:image, so a permanent redirect to the managed asset slot is sufficient.
// The route is registered before express.static so it takes priority.

// ─── Serve React app ──────────────────────────────────────────────────────────

// /og-image.png — permanent redirect to the managed asset slot.
// Registered before express.static so it always resolves even if no file exists in dist/.
app.get('/og-image.png', (_req, res) => {
  res.redirect(301, '/airo-assets/images/og-image');
});

// ─── AI visibility & static content pages ────────────────────────────────────

// llms.txt — guidance file for AI crawlers (ChatGPT, Perplexity, Claude, etc.)
app.get('/llms.txt', (_req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'llms.txt'));
});

// /features — static HTML page with real content for crawlers (no JS required)
app.get('/features', (_req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'features.html'));
});

app.use(express.static(path.join(__dirname, 'dist')));

// Dynamic OG / Twitter Card injection — reads canvas/project name from DB
// and injects page-specific meta tags before serving the SPA shell.
const fs = require('fs');
const { createMetaMiddleware } = require('./src/meta');
const db = require('./FEAClientApiService/server/egg/postgres');

let _htmlTemplate = null;
function getHtmlTemplate() {
  if (!_htmlTemplate) {
    _htmlTemplate = fs.readFileSync(path.join(__dirname, 'dist', 'index.html'), 'utf8');
  }
  return _htmlTemplate;
}

app.get('*', (req, res, next) => {
  try {
    const template = getHtmlTemplate();
    createMetaMiddleware(template, db)(req, res, next);
  } catch (err) {
    console.error('[META] Template load error:', err.message);
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  }
});

// ─── Global error handler ────────────────────────────────────────────────────
// Must be registered after all routes. Catches any error passed to next(err)
// and returns JSON instead of Express's default HTML 500 page.

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, _next) => {
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  console.error('[ERROR]', status, req.method, req.path, message);
  res.status(status).json({ error: message });
});

// ─── Start ────────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log('Tectera server running on port ' + PORT);
});
