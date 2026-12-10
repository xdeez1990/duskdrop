-- Create snippets table
CREATE TABLE IF NOT EXISTS snippets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT,
  content TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'plaintext',
  author TEXT,
  ttl_label TEXT NOT NULL DEFAULT '1d',
  is_unlisted BOOLEAN NOT NULL DEFAULT 0,
  burn_after_read BOOLEAN NOT NULL DEFAULT 0,
  burned BOOLEAN NOT NULL DEFAULT 0,
  views INTEGER NOT NULL DEFAULT 0,
  created_at REAL NOT NULL,
  expires_at REAL NOT NULL
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_snippets_expires_at ON snippets(expires_at);
CREATE INDEX IF NOT EXISTS idx_snippets_created_at ON snippets(created_at);
CREATE INDEX IF NOT EXISTS idx_snippets_author ON snippets(author);
CREATE INDEX IF NOT EXISTS idx_snippets_language ON snippets(language);
CREATE INDEX IF NOT EXISTS idx_snippets_views ON snippets(views);