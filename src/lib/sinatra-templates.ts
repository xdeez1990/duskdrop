export interface SinatraFileTemplate {
  path: string;
  label: string;
  language: string;
  description: string;
  code: string;
}

export const SINATRA_TEMPLATES: SinatraFileTemplate[] = [
  {
    path: "views/layout.erb",
    label: "layout.erb",
    language: "html",
    description: "Обновлённый каркас с глубоким обсидиановым фоном, свечением, стеклянной шапкой и стилями окна кода",
    code: `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Duskdrop — быстрый обмен кодом</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
  <style>
    <%= Rouge::Themes::MonokaiSublime.render(scope: '.highlight') rescue Rouge::Themes::Monokai.render(scope: '.highlight') %>

    :root {
      --bg: #090b10;
      --panel: #0f131a;
      --panel-header: #151b24;
      --panel-hover: #1b2230;
      --border: rgba(255, 255, 255, 0.09);
      --border-strong: rgba(255, 255, 255, 0.16);
      --text: #e6edf3;
      --muted: #8b949e;
      --accent: #3b82f6;
      --purple: #a371f7;
      --green: #2ea043;
      --green-bright: #3fb950;
      --shadow: 0 24px 64px -16px rgba(0, 0, 0, 0.65);
    }

    * { box-sizing: border-box; }

    body {
      margin: 0;
      background-color: var(--bg);
      background-image:
        radial-gradient(ellipse 80% 50% at 50% -15%, rgba(59, 130, 246, 0.16), rgba(163, 113, 247, 0.06) 45%, transparent 80%);
      color: var(--text);
      font-family: 'Inter', -apple-system, 'Segoe UI', Roboto, sans-serif;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      -webkit-font-smoothing: antialiased;
    }

    header {
      position: sticky;
      top: 0;
      z-index: 20;
      backdrop-filter: blur(16px);
      background: rgba(9, 11, 16, 0.78);
      border-bottom: 1px solid var(--border);
    }

    .header-inner {
      max-width: 960px;
      margin: 0 auto;
      padding: 14px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }

    .brand {
      color: inherit;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 12px;
    }

    .logo {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      background: linear-gradient(135deg, var(--accent), var(--purple));
      box-shadow: 0 0 24px rgba(59, 130, 246, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.3);
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: 'JetBrains Mono', monospace;
      font-size: 14px;
      font-weight: 700;
      color: #fff;
    }

    .brand-title {
      font-size: 18px;
      font-weight: 700;
      letter-spacing: -0.02em;
      margin: 0;
    }

    .brand-sub {
      font-size: 12px;
      color: var(--muted);
      padding-left: 10px;
      border-left: 1px solid var(--border);
    }

    .btn-ghost {
      color: var(--text);
      text-decoration: none;
      font-size: 13px;
      font-weight: 500;
      padding: 7px 14px;
      border-radius: 9px;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid var(--border);
      transition: all .15s ease;
    }
    .btn-ghost:hover {
      background: rgba(255, 255, 255, 0.08);
      border-color: var(--border-strong);
    }

    main {
      max-width: 960px;
      width: 100%;
      margin: 0 auto;
      padding: 40px 24px 56px;
      flex: 1;
    }

    .hero { margin-bottom: 24px; }
    .hero h2 {
      margin: 0 0 8px;
      font-size: 28px;
      font-weight: 700;
      letter-spacing: -0.025em;
    }
    .hint {
      color: var(--muted);
      font-size: 14.5px;
      margin: 0;
      line-height: 1.5;
    }

    .window-card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 14px;
      box-shadow: var(--shadow), inset 0 1px 0 rgba(255, 255, 255, 0.05);
      overflow: hidden;
    }

    .window-bar {
      background: var(--panel-header);
      border-bottom: 1px solid var(--border);
      padding: 11px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .dots { display: flex; gap: 7px; align-items: center; }
    .dot { width: 11px; height: 11px; border-radius: 50%; }
    .dot.r { background: #ff5f56; }
    .dot.y { background: #ffbd2e; }
    .dot.g { background: #27c93f; }

    .window-title {
      font-family: 'JetBrains Mono', monospace;
      font-size: 12px;
      color: var(--muted);
    }

    textarea, select, input {
      background: var(--panel-header);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 10px;
      font-size: 13.5px;
      padding: 10px 14px;
      font-family: inherit;
      transition: border-color .15s, box-shadow .15s, background .15s;
    }

    textarea:focus, select:focus, input:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
    }

    .editor-area {
      width: 100%;
      height: 360px;
      background: transparent;
      border: none;
      border-radius: 0;
      padding: 18px 20px;
      font-family: 'JetBrains Mono', 'SF Mono', Consolas, monospace;
      font-size: 13.5px;
      line-height: 1.65;
      resize: vertical;
      display: block;
    }
    .editor-area:focus { box-shadow: none; }

    textarea::placeholder, input::placeholder { color: #596370; }

    .controls-bar {
      margin-top: 16px;
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 14px;
      display: flex;
      gap: 12px;
      align-items: center;
      flex-wrap: wrap;
    }

    .field-group {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .field-label {
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--muted);
    }

    select { cursor: pointer; min-width: 135px; }
    input[name=author] { flex: 1; min-width: 200px; }

    .btn-primary {
      background: linear-gradient(180deg, var(--green-bright), var(--green));
      color: #fff;
      border: 1px solid rgba(255, 255, 255, 0.16);
      box-shadow: 0 4px 16px rgba(46, 160, 67, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.2);
      border-radius: 10px;
      padding: 11px 22px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: transform .1s, filter .15s;
    }
    .btn-primary:hover { filter: brightness(1.08); }
    .btn-primary:active { transform: scale(.98); }

    .btn-secondary {
      background: var(--panel-hover);
      color: var(--text);
      border: 1px solid var(--border-strong);
      border-radius: 9px;
      padding: 8px 14px;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: all .15s;
    }
    .btn-secondary:hover { background: #242d3d; border-color: rgba(255,255,255,0.25); }

    .share-card {
      background: linear-gradient(180deg, rgba(59, 130, 246, 0.09), rgba(15, 19, 26, 0.9));
      border: 1px solid rgba(59, 130, 246, 0.28);
      border-radius: 14px;
      padding: 16px;
      margin-bottom: 18px;
      display: flex;
      gap: 10px;
      align-items: center;
      flex-wrap: wrap;
    }
    .share-card input {
      flex: 1;
      min-width: 240px;
      font-family: 'JetBrains Mono', monospace;
      font-size: 13px;
      color: #79c0ff;
      background: rgba(9, 11, 16, 0.75);
    }

    .meta {
      color: var(--muted);
      font-size: 13px;
      margin: 0 0 14px;
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
      align-items: center;
    }

    .lang-badge {
      background: rgba(59, 130, 246, 0.15);
      color: #79c0ff;
      border: 1px solid rgba(59, 130, 246, 0.3);
      border-radius: 999px;
      padding: 3px 11px;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .highlight {
      margin: 0;
      padding: 16px 0;
      overflow-x: auto;
      font-family: 'JetBrains Mono', monospace;
      font-size: 13.5px;
      line-height: 1.65;
      background: transparent !important;
    }
    .highlight pre { margin: 0; font-family: inherit; }
    .highlight table { border-spacing: 0; width: 100%; }
    .highlight .gl {
      width: 1%;
      min-width: 48px;
      padding: 0 14px 0 16px;
      text-align: right;
      color: #484f58;
      user-select: none;
      border-right: 1px solid var(--border);
    }
    .highlight .code { padding: 0 20px; }

    .copied {
      color: var(--green-bright);
      font-size: 12.5px;
      font-weight: 600;
      opacity: 0;
      transition: opacity .2s;
    }
    .copied.visible { opacity: 1; }

    footer {
      border-top: 1px solid var(--border);
      color: var(--muted);
      font-size: 12.5px;
      text-align: center;
      padding: 18px 24px;
    }
  </style>
</head>
<body>
  <header>
    <div class="header-inner">
      <a href="/" class="brand">
        <div class="logo">{ }</div>
        <span class="brand-title">Duskdrop</span>
        <span class="brand-sub">быстрый обмен кодом</span>
      </a>
      <a href="/" class="btn-ghost">+ Новый сниппет</a>
    </div>
  </header>
  <main><%= yield %></main>
  <footer>Duskdrop · Код автоматически удаляется по истечении срока жизни ссылки</footer>
</body>
</html>`,
  },
  {
    path: "views/new.erb",
    label: "new.erb",
    language: "html",
    description: "Страница создания сниппета с окном IDE, счётчиком строк и поддержкой Tab / Ctrl+Enter",
    code: `<div class="hero">
  <h2>Поделитесь кодом за секунду</h2>
  <p class="hint">Вставьте фрагмент кода, выберите подсветку синтаксиса и срок хранения — получите короткую ссылку.</p>
</div>

<form action="/create" method="post" id="duskdrop-form">
  <div class="window-card">
    <div class="window-bar">
      <div class="dots">
        <span class="dot r"></span>
        <span class="dot y"></span>
        <span class="dot g"></span>
      </div>
      <span class="window-title" id="editor-stats">1 строка · 0 символов · Ctrl+Enter для отправки</span>
    </div>
    <textarea
      id="code-editor"
      class="editor-area"
      name="content"
      placeholder="Вставьте код сюда…"
      spellcheck="false"
      autofocus
      required
    ></textarea>
  </div>

  <div class="controls-bar">
    <div class="field-group">
      <label class="field-label">Язык</label>
      <select name="language">
        <% LANGS.each do |l| %>
          <option value="<%= l %>"><%= l %></option>
        <% end %>
      </select>
    </div>

    <div class="field-group">
      <label class="field-label">Срок жизни</label>
      <select name="ttl">
        <option value="1h">1 час</option>
        <option value="1d" selected>1 день</option>
        <option value="7d">7 дней</option>
      </select>
    </div>

    <div class="field-group" style="flex: 1; min-width: 200px;">
      <label class="field-label">Автор</label>
      <input name="author" placeholder="Ваше имя (необязательно)">
    </div>

    <button type="submit" class="btn-primary" style="align-self: flex-end;">
      Получить ссылку →
    </button>
  </div>
</form>

<script>
  const editor = document.getElementById('code-editor');
  const stats = document.getElementById('editor-stats');
  const form = document.getElementById('duskdrop-form');

  function updateStats() {
    const val = editor.value;
    const lines = val ? val.split('\\n').length : 1;
    stats.textContent = lines + ' стр. · ' + val.length + ' симв. · Ctrl+Enter для отправки';
  }

  editor.addEventListener('input', updateStats);
  editor.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (editor.value.trim()) form.submit();
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = editor.selectionStart;
      const end = editor.selectionEnd;
      editor.value = editor.value.substring(0, start) + '  ' + editor.value.substring(end);
      editor.selectionStart = editor.selectionEnd = start + 2;
      updateStats();
    }
  });
</script>`,
  },
  {
    path: "views/show.erb",
    label: "show.erb",
    language: "html",
    description: "Страница просмотра сниппета с карточкой быстрой ссылки, мета-бейджами и кнопками копирования",
    code: `<div class="share-card">
  <input id="share-url" readonly value="<%= request.base_url %>/<%= @snippet['slug'] %>" onclick="this.select()">
  <button class="btn-primary" onclick="copyLink()">Копировать ссылку</button>
  <span class="copied" id="copied-link">Скопировано!</span>
</div>

<div class="meta">
  <span class="lang-badge"><%= @snippet['language'] %></span>
  <span>создан <%= human_time(@snippet['created_at']) %></span>
  <span>·</span>
  <span>истекает <%= human_time(@snippet['expires_at']) %></span>
  <% if @snippet['author'] && !@snippet['author'].empty? %>
    <span>·</span>
    <span>автор: <strong style="color: var(--text)"><%= Rack::Utils.escape_html(@snippet['author']) %></strong></span>
  <% end %>
</div>

<div class="window-card">
  <div class="window-bar">
    <div style="display:flex; align-items:center; gap:12px;">
      <div class="dots">
        <span class="dot r"></span>
        <span class="dot y"></span>
        <span class="dot g"></span>
      </div>
      <span class="window-title">duskdrop-<%= @snippet['slug'] %>.<%= @snippet['language'] %></span>
    </div>
    <div style="display:flex; align-items:center; gap:10px;">
      <span class="copied" id="copied-code">Код скопирован!</span>
      <button class="btn-secondary" onclick="copyCode()">Скопировать код</button>
    </div>
  </div>
  <div class="highlight"><%= @html %></div>
</div>

<script>
  const code = <%= JSON.generate(@snippet['content']) %>;
  function showCopied(id) {
    const el = document.getElementById(id);
    el.classList.add('visible');
    setTimeout(() => el.classList.remove('visible'), 2000);
  }
  function copyCode() {
    navigator.clipboard.writeText(code).then(() => showCopied('copied-code'));
  }
  function copyLink() {
    const url = document.getElementById('share-url').value;
    navigator.clipboard.writeText(url).then(() => showCopied('copied-link'));
  }
</script>`,
  },
  {
    path: "app.rb",
    label: "app.rb",
    language: "ruby",
    description: "Сервер Sinatra с табличной нумерацией строк Rouge::Formatters::HTMLTable",
    code: `require 'sinatra'
require 'sinatra/reloader' if development?
require 'sqlite3'
require 'json'
require 'rouge'

DB = SQLite3::Database.new('snippets.db')
DB.results_as_hash = true

DB.execute <<~SQL
  CREATE TABLE IF NOT EXISTS snippets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT UNIQUE NOT NULL,
    content TEXT NOT NULL,
    language TEXT,
    author TEXT,
    created_at TEXT,
    expires_at TEXT
  );
SQL

LANGS = %w[ruby python javascript html css json sql go java cpp bash plaintext].freeze
TTLS  = { '1h' => 1, '1d' => 24, '7d' => 168 }.freeze

helpers do
  def highlight(code, lang)
    lexer = Rouge::Lexers.find(lang) || Rouge::Lexers::PlainText
    formatter = Rouge::Formatters::HTMLTable.new(Rouge::Formatters::HTML.new)
    formatter.format(lexer.lex(code))
  end

  def human_time(t)
    Time.parse(t).strftime('%d.%m %H:%M')
  end
end

get '/' do
  erb :new
end

post '/create' do
  content = params[:content].to_s.strip
  halt 400, 'Код пустой — вставьте что-нибудь.' if content.empty?

  slug = Array.new(6) { rand(36).to_s(36) }.join
  ttl  = TTLS.fetch(params[:ttl], 24)

  DB.execute(
    'INSERT INTO snippets (slug, content, language, author, created_at, expires_at)
     VALUES (?, ?, ?, ?, ?, ?)',
    [slug, content, params[:language], params[:author],
     Time.now.iso8601, (Time.now + ttl * 3600).iso8601]
  )

  redirect "/#{slug}"
end

get '/:slug' do
  @snippet = DB.get_first_row('SELECT * FROM snippets WHERE slug = ?', params[:slug])
  halt 404, 'Такой ссылки нет.' unless @snippet

  if Time.parse(@snippet['expires_at']) < Time.now
    DB.execute('DELETE FROM snippets WHERE slug = ?', @snippet['slug'])
    halt 410, 'Срок жизни ссылки истёк.'
  end

  @html = highlight(@snippet['content'], @snippet['language'])
  erb :show
end`,
  },
];
