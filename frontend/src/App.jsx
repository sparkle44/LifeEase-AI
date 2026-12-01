import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  Activity, ArrowDownLeft, ArrowRight, ArrowUpLeft, ArrowUpRight, Bell, BookOpen, CalendarDays,
  Check, CheckCircle2, ChevronDown, CircleHelp, Clock3, Command, FileText, Gamepad2, Globe2,
  LayoutDashboard, Lightbulb, ListTodo, LogOut, Menu, Moon, Pause, Play, Plus, RotateCcw,
  Search, Settings2, ShieldCheck, Sparkles, Star, Sun, Wallet, X,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { api, jsonBody } from "./api";
import { groups, tools } from "./tools";

const translations = {
  en: { overview: "Overview", assistant: "AI assistant", study: "Study smarter", career: "Career studio", tools: "Everyday tools", wellbeing: "Wellbeing", games: "Play & unwind", tasks: "My planner", finance: "Finance", notes: "Notes", documents: "Documents", search: "Search anything...", welcome: "Good morning", subtitle: "A little progress every day adds up to big results.", favorites: "Your quick launch", activity: "Recent activity", tasksToday: "Today's focus", viewAll: "View all", newTask: "Add a task", addNote: "New note", addTransaction: "Add transaction" },
  ur: { overview: "جائزہ", assistant: "AI معاون", study: "ذہین تعلیم", career: "کیریئر اسٹوڈیو", tools: "روزمرہ ٹولز", wellbeing: "صحت و تندرستی", games: "کھیلیں", tasks: "میرا منصوبہ", finance: "مالیات", notes: "نوٹس", documents: "دستاویزات", search: "کچھ بھی تلاش کریں...", welcome: "صبح بخیر", subtitle: "ہر دن کی چھوٹی پیش رفت بڑے نتائج دیتی ہے۔", favorites: "فوری رسائی", activity: "حالیہ سرگرمی", tasksToday: "آج کے کام", viewAll: "سب دیکھیں", newTask: "کام شامل کریں", addNote: "نیا نوٹ", addTransaction: "لین دین شامل کریں" },
};

const navItems = [
  { label: "Overview", to: "/", icon: LayoutDashboard },
  { label: "AI assistant", to: "/ai", icon: Sparkles },
  { label: "Study smarter", to: "/study", icon: BookOpen },
  { label: "Career studio", to: "/career", icon: Lightbulb },
  { label: "Everyday tools", to: "/tools", icon: Command },
  { label: "Wellbeing", to: "/tools/bmi", icon: Activity },
  { label: "Play & unwind", to: "/games", icon: Gamepad2 },
  { label: "My planner", to: "/tasks", icon: ListTodo },
  { label: "Finance", to: "/finance", icon: Wallet },
  { label: "Notes", to: "/notes", icon: FileText },
  { label: "Documents", to: "/documents", icon: ShieldCheck },
];
const routeFor = (id) => {
  const tool = tools.find((item) => item.id === id);
  return tool?.route || `/tools/${id}`;
};

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const [theme, setTheme] = useState(() => localStorage.getItem("lifeease-theme") || "dark");
  const [language, setLanguage] = useState(() => localStorage.getItem("lifeease-language") || "en");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState("");
  const [aiStatus, setAiStatus] = useState({ checking: true, connected: false, model_available: false });
  const t = translations[language];
  const isActive = (to) => to === "/" ? location.pathname === "/" : location.pathname === to || location.pathname.startsWith(`${to}/`);
  const notify = (message) => { setToast(message); window.setTimeout(() => setToast(""), 3000); };

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("lifeease-theme", theme);
  }, [theme]);
  useEffect(() => { localStorage.setItem("lifeease-language", language); }, [language]);
  useEffect(() => {
    let active = true;
    const check = () => api("/ai/status").then((status) => active && setAiStatus({ checking: false, ...status }))
      .catch(() => active && setAiStatus({ checking: false, connected: false, model_available: false, message: "Backend unavailable" }));
    check();
    const timer = window.setInterval(check, 30000);
    return () => { active = false; window.clearInterval(timer); };
  }, []);

  const pageTitle = useMemo(() => {
    const item = navItems.find((nav) => isActive(nav.to));
    if (location.pathname.startsWith("/tools/")) return tools.find((tool) => tool.id === location.pathname.split("/")[2])?.name || "Everyday tools";
    if (location.pathname === "/tools") return "Everyday tools";
    if (location.pathname === "/documents") return "Document assistant";
    if (location.pathname === "/study") return "Study smarter";
    if (location.pathname === "/career") return "Career studio";
    return item?.label || "Overview";
  }, [location.pathname]);

  useEffect(() => {
    const activity = { label: pageTitle, path: location.pathname, at: new Date().toISOString() };
    try {
      const recent = JSON.parse(localStorage.getItem("lifeease-recent") || "[]");
      const updated = [activity, ...recent.filter((item) => item.path !== activity.path)].slice(0, 5);
      localStorage.setItem("lifeease-recent", JSON.stringify(updated));
      window.dispatchEvent(new Event("lifeease-activity"));
    } catch (error) {
      console.error("Could not save recent activity:", error);
    }
  }, [location.pathname, pageTitle]);

  const searchResults = query.trim()
    ? tools.filter((tool) => `${tool.name} ${tool.description} ${tool.group}`.toLowerCase().includes(query.toLowerCase())).slice(0, 6)
    : [];

  return (
    <div className="app-shell">
      {mobileOpen && <button className="mobile-backdrop" onClick={() => setMobileOpen(false)} aria-label="Close menu" />}
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <Link to="/" className="brand" onClick={() => setMobileOpen(false)}>
          <span className="brand-mark"><Sparkles size={20} /></span><span>LifeEase<span className="brand-ai"> AI</span><small>One platform. Every solution.</small></span>
        </Link>
        <div className="workspace-switch"><span className="avatar avatar-small">L</span><span><b>My workspace</b><small>Personal space</small></span><ChevronDown size={15} /></div>
        <p className="nav-caption">WORKSPACE</p>
        <nav className="side-nav">
          {navItems.slice(0, 7).map(({ label, to, icon: Icon }) => {
            const translated = label === "Overview" ? t.overview : label === "AI assistant" ? t.assistant : label === "Study smarter" ? t.study : label === "Career studio" ? t.career : label === "Everyday tools" ? t.tools : label === "Wellbeing" ? t.wellbeing : t.games;
            return <Link key={to} to={to} onClick={() => setMobileOpen(false)} className={`nav-link ${isActive(to) ? "nav-active" : ""}`}><Icon size={17} /><span>{translated}</span>{label === "AI assistant" && <span className="nav-live-dot" />}</Link>;
          })}
        </nav>
        <p className="nav-caption nav-caption-spaced">YOUR SPACE</p>
        <nav className="side-nav">
          {navItems.slice(7).map(({ label, to, icon: Icon }) => {
            const translated = label === "My planner" ? t.tasks : label === "Finance" ? t.finance : label === "Notes" ? t.notes : t.documents;
            return <Link key={to} to={to} onClick={() => setMobileOpen(false)} className={`nav-link ${isActive(to) ? "nav-active" : ""}`}><Icon size={17} /><span>{translated}</span></Link>;
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className={`ai-health ${aiStatus.model_available ? "health-on" : aiStatus.checking ? "health-checking" : "health-off"}`}>
            <span className="health-dot" /><span><b>{aiStatus.model_available ? "Gemma connected" : aiStatus.checking ? "Connecting to AI" : "AI unavailable"}</b><small>{aiStatus.model || "Check local setup"}</small></span><span className="health-info" title={aiStatus.message || "Local AI status"}><CircleHelp size={15} /></span>
          </div>
          <button className="nav-link settings-link" onClick={() => navigate("/settings")}><Settings2 size={17} /><span>Settings</span></button>
          <button className="profile-row" onClick={() => notify("You are using your local workspace.")}><span className="avatar">L</span><span><b>LifeEase user</b><small>Personal plan</small></span><LogOut size={15} /></button>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left"><button className="icon-button mobile-menu" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Open menu"><Menu size={19} /></button><span className="breadcrumb">Workspace <span>/</span> <b>{pageTitle}</b></span></div>
          <div className="topbar-right">
            <div className="global-search"><Search size={16} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.search} onKeyDown={(e) => e.key === "Enter" && searchResults[0] && navigate(routeFor(searchResults[0].id))} /><kbd>⌘ K</kbd>{searchResults.length > 0 && <div className="search-results">{searchResults.map((item) => <button key={item.id} onClick={() => { navigate(routeFor(item.id)); setQuery(""); }}><item.icon size={16} /><span>{item.name}<small>{item.group}</small></span><ArrowRight size={14} /></button>)}</div>}</div>
            <button className="icon-button" title="Toggle theme" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}</button>
            <button className="icon-button language-button" title="Switch language" onClick={() => setLanguage(language === "en" ? "ur" : "en")}><Globe2 size={17} /><span>{language.toUpperCase()}</span></button>
            <button className="icon-button notification-button" title="Notifications" onClick={() => notify("You're all caught up.")}><Bell size={18} /><i /></button>
            <span className="avatar top-avatar">L</span>
          </div>
        </header>
        <div className="page-content">
          <Routes>
            <Route path="/" element={<Dashboard t={t} notify={notify} language={language} />} />
            <Route path="/ai" element={<ChatPage aiStatus={aiStatus} />} />
            <Route path="/tools" element={<ToolsPage />} />
            <Route path="/tools/:toolId" element={<ToolRoute notify={notify} />} />
            <Route path="/study" element={<CollectionPage group="Study smarter" />} />
            <Route path="/career" element={<CollectionPage group="Career studio" />} />
            <Route path="/games" element={<CollectionPage group="Play & unwind" />} />
            <Route path="/tasks" element={<TasksPage t={t} notify={notify} />} />
            <Route path="/notes" element={<NotesPage t={t} notify={notify} />} />
            <Route path="/finance" element={<FinancePage t={t} notify={notify} />} />
            <Route path="/documents" element={<DocumentsPage notify={notify} />} />
            <Route path="/settings" element={<SettingsPage theme={theme} setTheme={setTheme} language={language} setLanguage={setLanguage} aiStatus={aiStatus} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
        <footer className="app-footer"><span>© 2026 LifeEase AI</span><span><span className="footer-status" /> Built for a better everyday</span><a href="http://localhost:8000/docs" target="_blank" rel="noreferrer">API documentation <ArrowUpRight size={12} /></a></footer>
      </main>
      {toast && <div className="toast"><CheckCircle2 size={17} />{toast}</div>}
    </div>
  );
}

function PageHeading({ eyebrow, title, description, action }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</div>;
}

function Dashboard({ t, notify, language }) {
  const [tasks, setTasks] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [notes, setNotes] = useState([]);
  const [taskText, setTaskText] = useState("");
  const [error, setError] = useState("");
  const [favorites] = useFavorites();
  const [recent, setRecent] = useState(() => readStorageList("lifeease-recent"));
  useEffect(() => {
    const updateRecent = () => setRecent(readStorageList("lifeease-recent"));
    window.addEventListener("lifeease-activity", updateRecent);
    return () => window.removeEventListener("lifeease-activity", updateRecent);
  }, []);
  useEffect(() => {
    Promise.all([api("/tasks"), api("/finance"), api("/notes")]).then(([a, b, c]) => { setTasks(a); setTransactions(b); setNotes(c); }).catch((e) => setError(e.message));
  }, []);
  const income = transactions.filter((x) => x.kind === "income").reduce((n, x) => n + x.amount, 0);
  const spend = transactions.filter((x) => x.kind === "expense").reduce((n, x) => n + x.amount, 0);
  const completed = tasks.filter((x) => x.done).length;
  const addTask = async (e) => {
    e.preventDefault();
    if (!taskText.trim()) return;
    try { const task = await api("/tasks", { method: "POST", ...jsonBody({ title: taskText.trim() }) }); setTasks([task, ...tasks]); setTaskText(""); }
    catch (err) { setError(err.message); }
  };
  const toggleTask = async (task) => {
    try { const updated = await api(`/tasks/${task.id}`, { method: "PATCH", ...jsonBody({ title: task.title, done: !task.done }) }); setTasks(tasks.map((x) => x.id === task.id ? updated : x)); }
    catch (err) { setError(err.message); }
  };
  const recommendedIds = favorites.length ? favorites : ["assistant", "notes-ai", "cv", "calculator"];
  const recommended = recommendedIds.map((id) => tools.find((tool) => tool.id === id)).filter(Boolean).slice(0, 4);
  const today = new Date();
  const dateLabel = today.toLocaleDateString(language === "ur" ? "ur-PK" : undefined, { weekday: "long", month: "long", day: "numeric" }).toUpperCase();
  return <>
    <section className="welcome-row">
      <div>            <div className="date-line"><span className="date-spark">✦</span> {dateLabel}</div><h1>{t.welcome}, <span>there.</span></h1><p>{t.subtitle}</p></div>
      <Link to="/ai" className="button button-primary"><Sparkles size={16} /> Ask LifeEase AI <ArrowRight size={15} /></Link>
      <span className="welcome-orb orb-one" /><span className="welcome-orb orb-two" />
    </section>
    {error && <InlineError message={error} />}
    <div className="stats-grid">
      <StatCard label="Tasks completed" value={`${completed}/${tasks.length}`} detail={tasks.length ? `${Math.round(completed / tasks.length * 100)}% of your list` : "Start with one small win"} icon={CheckCircle2} tone="violet" progress={tasks.length ? completed / tasks.length * 100 : 0} />
      <StatCard label="Income this month" value={currency(income)} detail="Across recorded transactions" icon={ArrowDownLeft} tone="green" />
      <StatCard label="Expenses this month" value={currency(spend)} detail={`${transactions.filter((x) => x.kind === "expense").length} recorded transactions`} icon={ArrowUpRight} tone="orange" />
      <StatCard label="Notes captured" value={String(notes.length).padStart(2, "0")} detail="Ideas, organized and saved" icon={FileText} tone="blue" />
    </div>
    <div className="dashboard-grid">
      <section className="panel quick-panel"><div className="section-title"><div><span className="eyebrow">YOUR TOOLKIT</span><h2>{t.favorites}</h2></div><Link to="/tools" className="text-link">Explore all <ArrowRight size={14} /></Link></div>
        <div className="quick-grid">{recommended.map((tool) => <Link to={routeFor(tool.id)} className="quick-card" key={tool.id}><span className={`tool-icon ${tool.color}`}><tool.icon size={19} /></span><span><b>{tool.name}</b><small>{tool.description}</small></span><ArrowRight className="quick-arrow" size={15} /></Link>)}</div>
      </section>
      <section className="panel planner-panel"><div className="section-title"><div><span className="eyebrow">A GENTLE NUDGE</span><h2>{t.tasksToday}</h2></div><Link to="/tasks" className="text-link">{t.viewAll} <ArrowRight size={14} /></Link></div>
        <form className="inline-add" onSubmit={addTask}><Plus size={16} /><input value={taskText} onChange={(e) => setTaskText(e.target.value)} placeholder={t.newTask} /><button aria-label="Add task"><ArrowRight size={15} /></button></form>
        <div className="task-preview">{tasks.slice(0, 4).map((task) => <button key={task.id} className={`task-row ${task.done ? "task-done" : ""}`} onClick={() => toggleTask(task)}><span className="check-box">{task.done && <Check size={12} />}</span><span>{task.title}</span></button>)}
          {!tasks.length && <div className="empty-mini"><span className="empty-icon"><ListTodo size={18} /></span><span>Add one thing you’d like to get done today.</span></div>}</div>
      </section>
    </div>
    <section className="panel explore-panel"><div className="section-title"><div><span className="eyebrow">MADE FOR YOUR DAY</span><h2>One platform. Every solution.</h2></div><span className="muted-caption">A little help goes a long way</span></div>
      <div className="category-row">{groups.map((group) => { const Icon = group.icon; return <Link to={group.name === "Everyday tools" ? "/tools" : group.name === "Study smarter" ? "/study" : group.name === "Career studio" ? "/career" : group.name === "Play & unwind" ? "/games" : routeFor(group.name === "Wellbeing" ? "bmi" : "assistant")} className={`category-card ${group.color}`} key={group.name}><span className={`category-icon ${group.color}`}><Icon size={18} /></span><span><b>{group.name}</b><small>{tools.filter((item) => item.group === group.name).length} tools</small></span><ArrowRight size={15} /></Link>; })}</div>
    </section>
    <section className="panel recent-panel"><div className="section-title"><div><span className="eyebrow">PICK UP WHERE YOU LEFT OFF</span><h2>{t.activity}</h2></div><Clock3 size={16} className="recent-clock" /></div>
      {recent.length ? recent.map((item) => <Link className="recent-row" to={item.path} key={item.path}><span className="recent-icon"><Clock3 size={14} /></span><b>{item.label}</b><small>{new Date(item.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</small><ArrowRight size={13} /></Link>) : <div className="empty-mini">Your recent pages will show up here.</div>}
    </section>
  </>;
}

function StatCard({ label, value, detail, icon: Icon, tone, progress }) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><span className={`stat-icon ${tone}`}><Icon size={17} /></span></div><strong>{value}</strong><small>{detail}</small>{progress !== undefined && <div className="stat-progress"><i style={{ width: `${progress}%` }} /></div>}</div>;
}

function ToolsPage() {
  const [filter, setFilter] = useState("All tools");
  const [search, setSearch] = useState("");
  const categories = ["All tools", ...groups.map((group) => group.name)];
  const filtered = tools.filter((tool) => (filter === "All tools" || tool.group === filter) && `${tool.name} ${tool.description}`.toLowerCase().includes(search.toLowerCase()));
  return <><PageHeading eyebrow="THE LIFE EASE TOOLKIT" title="Everyday tools" description="Small, useful tools for all the things you do." />
    <div className="tool-controls"><div className="filter-tabs">{categories.map((category) => <button key={category} className={filter === category ? "filter-active" : ""} onClick={() => setFilter(category)}>{category}</button>)}</div><label className="tool-search"><Search size={15} /><input placeholder="Find a tool" value={search} onChange={(e) => setSearch(e.target.value)} /></label></div>
    {categories.slice(1).filter((category) => filter === "All tools" || filter === category).map((category) => {
      const entries = filtered.filter((tool) => tool.group === category);
      if (!entries.length) return null;
      return <section className="tool-section" key={category}><div className="tool-section-head"><h2>{category}</h2><span>{entries.length} tools</span></div><div className="tool-grid">{entries.map((tool) => <ToolCard key={tool.id} tool={tool} />)}</div></section>;
    })}
    {!filtered.length && <EmptyState title="No tools found" description="Try another search or category." />}
  </>;
}

function CollectionPage({ group }) {
  const groupItems = tools.filter((tool) => tool.group === group);
  return <><PageHeading eyebrow="YOUR PERSONAL STUDIO" title={group} description={group === "Study smarter" ? "Learn deeply, revise confidently, and make your study time count." : group === "Career studio" ? "Build your next opportunity with thoughtful, practical support." : "Take a mindful break with something playful."} />
    <div className="collection-hero"><span className="collection-glow" /><div><span className="eyebrow">A BETTER WAY TO GET THERE</span><h2>{group === "Study smarter" ? "Curiosity is your superpower." : group === "Career studio" ? "Your next chapter starts here." : "A little play resets the mind."}</h2><p>{group === "Study smarter" ? "Generate study notes, make practice questions, or ask AI to explain a tricky concept." : group === "Career studio" ? "Create a professional CV, draft a cover letter, and prepare for the interview." : "Quick games to refresh your brain between the important stuff."}</p></div><span className="collection-art">{group === "Study smarter" ? <BookOpen size={54} /> : group === "Career studio" ? <Lightbulb size={54} /> : <Gamepad2 size={54} />}</span></div>
    <div className="tool-grid collection-tools">{groupItems.map((tool) => <ToolCard key={tool.id} tool={tool} />)}</div>
  </>;
}

function ToolCard({ tool }) {
  const Icon = tool.icon;
  const [favorites, toggleFavorite] = useFavorites();
  const favorite = favorites.includes(tool.id);
  return <div className="tool-card-shell"><Link className="tool-card" to={routeFor(tool.id)}><span className={`tool-icon ${tool.color}`}><Icon size={19} /></span><span className="tool-card-text"><b>{tool.name}</b><small>{tool.description}</small></span><ArrowRight size={16} className="tool-card-arrow" /></Link><button className={`favorite-toggle ${favorite ? "is-favorite" : ""}`} onClick={() => toggleFavorite(tool.id)} aria-label={favorite ? `Remove ${tool.name} from favorites` : `Add ${tool.name} to favorites`} title={favorite ? "Remove from favorites" : "Add to favorites"}><Star size={15} fill={favorite ? "currentColor" : "none"} /></button></div>;
}

function ToolRoute({ notify }) {
  const { toolId } = useParams();
  const tool = tools.find((item) => item.id === toolId);
  if (!tool) return <Navigate to="/tools" replace />;
  if (toolId === "assistant") return <ChatPage />;
  if (["memory", "number-game", "word-game", "quiz-game", "math-game"].includes(toolId)) return <GameTool id={toolId} />;
  if (toolId === "cv") return <CvTool notify={notify} />;
  if (["summarizer", "grammar", "notes-ai", "mcq", "explain", "study-plan", "cover-letter", "interview", "career"].includes(toolId)) return <PromptTool tool={tool} />;
  return <UtilityTool tool={tool} notify={notify} />;
}

function ChatPage({ aiStatus }) {
  const [messages, setMessages] = useState(() => {
    try { return JSON.parse(localStorage.getItem("lifeease-chat") || "[]"); } catch { return []; }
  });
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const send = async (value = text) => {
    const message = value.trim();
    if (!message || busy) return;
    const next = [...messages, { role: "user", content: message }];
    setMessages(next); setText(""); setBusy(true); setError("");
    try {
      const result = await api("/ai/chat", { method: "POST", ...jsonBody({ message, history: messages.slice(-10) }) });
      setMessages((current) => { const updated = [...current, { role: "assistant", content: result.response }]; localStorage.setItem("lifeease-chat", JSON.stringify(updated.slice(-40))); return updated; });
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };
  const clear = () => { setMessages([]); localStorage.removeItem("lifeease-chat"); setError(""); };
  return <><PageHeading eyebrow="YOUR LOCAL AI COMPANION" title="AI assistant" description="A thoughtful partner for questions, writing, ideas, and learning." action={<button className="button button-quiet" onClick={clear}><Plus size={15} /> New conversation</button>} />
    <div className="chat-layout"><section className="chat-panel panel"><div className="chat-top"><div className="chat-bot-icon"><Sparkles size={19} /></div><div><b>LifeEase AI <span className="model-badge">GEMMA · LOCAL</span></b><small>{aiStatus?.model_available ? "Ready when you are" : aiStatus?.message || "Checking local model connection"}</small></div><span className={`status-pill ${aiStatus?.model_available ? "pill-green" : "pill-muted"}`}><i />{aiStatus?.model_available ? "Online" : "Offline"}</span></div>
      <div className="chat-messages">{!messages.length && <div className="chat-welcome"><div className="chat-welcome-spark"><Sparkles size={22} /></div><h2>What would you like to work on?</h2><p>Ask a question, explore an idea, or get help with something you're writing.</p><div className="suggestion-grid">{["Explain a difficult topic simply", "Help me plan my study week", "Improve this paragraph", "Give me ideas for a project"].map((prompt) => <button key={prompt} onClick={() => send(prompt)}><span>✦</span>{prompt}<ArrowUpRight size={14} /></button>)}</div></div>}
        {messages.map((message, index) => <ChatBubble key={index} message={message} />)}
        {busy && <div className="chat-bubble assistant-bubble"><span className="typing-indicator"><i /><i /><i /></span><span>Thinking with Gemma…</span></div>}
        {error && <InlineError message={error} />}
      </div>
      <form className="chat-composer" onSubmit={(e) => { e.preventDefault(); send(); }}><textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Message LifeEase AI…" rows={2} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} /><div className="composer-bottom"><span><ShieldCheck size={13} /> Your message stays on your device</span><button className="send-button" disabled={!text.trim() || busy} aria-label="Send message"><ArrowRight size={17} /></button></div></form>
    </section><aside className="chat-aside"><div className="panel aside-tip"><span className="tip-icon"><Lightbulb size={17} /></span><span className="eyebrow">A QUICK TIP</span><h3>Give it a little context.</h3><p>Tell your assistant who you're writing for, how you want to sound, or what you're trying to learn.</p></div><div className="panel privacy-card"><ShieldCheck size={18} /><b>Private by design</b><p>AI runs locally via Ollama on your machine. Your prompts aren't sent to a paid AI service.</p></div><div className="panel model-card"><span className={`status-dot ${aiStatus?.model_available ? "dot-green" : "dot-red"}`} /><span><b>Model status</b><small>{aiStatus?.model || "Ollama not connected"}</small></span></div></aside></div>
  </>;
}

function ChatBubble({ message }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => { await navigator.clipboard.writeText(message.content); setCopied(true); window.setTimeout(() => setCopied(false), 1200); };
  return <div className={`chat-bubble ${message.role === "user" ? "user-bubble" : "assistant-bubble"}`}><div className="bubble-avatar">{message.role === "user" ? "L" : <Sparkles size={13} />}</div><div className="bubble-body"><span className="bubble-label">{message.role === "user" ? "You" : "LifeEase AI"}</span><p>{message.content}</p>{message.role === "assistant" && <button className="copy-button" onClick={copy}>{copied ? <Check size={13} /> : <FileText size={13} />}{copied ? "Copied" : "Copy"}</button>}</div></div>;
}

function PromptTool({ tool }) {
  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [level, setLevel] = useState("Intermediate");
  const [count, setCount] = useState(5);
  const [result, setResult] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const run = async (e) => {
    e.preventDefault();
    if (!topic.trim()) { setError("Add a topic or details to get started."); return; }
    setBusy(true); setError(""); setResult("");
    try {
      const prompt = `${tool.prompt}\nSubject/role: ${subject || "Not specified"}\nTopic/details: ${topic}\nDifficulty: ${level}\nNumber of items if relevant: ${count}`;
      const response = await api("/ai/generate", { method: "POST", ...jsonBody({ prompt, mode: tool.name }) });
      setResult(response.response);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };
  return <><PageHeading eyebrow={tool.group.toUpperCase()} title={tool.name} description={tool.description} /><div className="feature-layout"><form className="panel feature-form" onSubmit={run}><label>Subject or role <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Biology, Product Designer" /></label><label>Topic or details <textarea value={topic} onChange={(e) => setTopic(e.target.value)} rows={6} placeholder="Share what you want help with…" /></label><div className="form-row"><label>Level<select value={level} onChange={(e) => setLevel(e.target.value)}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label><label>Questions / items<input type="number" min="1" max="30" value={count} onChange={(e) => setCount(e.target.value)} /></label></div><button className="button button-primary" disabled={busy}><Sparkles size={16} />{busy ? "Creating with Gemma…" : "Generate with local AI"}</button>{error && <InlineError message={error} />}</form><div className="panel output-panel"><div className="output-header"><span className="output-symbol"><Sparkles size={17} /></span><div><b>Your result</b><small>Generated by your local Gemma model</small></div></div>{result ? <pre className="generated-result">{result}</pre> : <EmptyState title={busy ? "Working on it…" : "Your output will appear here"} description={busy ? "Gemma is creating a response on your device." : "Add a topic and generate your personalized result."} />}</div></div></>;
}

function DocumentsPage({ notify }) {
  const [file, setFile] = useState(null);
  const [documentText, setDocumentText] = useState("");
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const upload = async (e) => {
    e.preventDefault(); if (!file) return;
    setBusy(true); setError(""); setResult("");
    const body = new FormData(); body.append("file", file);
    try { const data = await api("/documents/extract", { method: "POST", body }); setDocumentText(data.text); notify(`${data.filename} ready to use.`); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };
  const ask = async (prompt) => {
    if (!documentText) { setError("Upload a PDF or TXT document first."); return; }
    setBusy(true); setError(""); setResult("");
    try { const data = await api("/ai/generate", { method: "POST", ...jsonBody({ prompt, context: documentText, mode: "document assistant" }) }); setResult(data.response); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };
  return <><PageHeading eyebrow="READ, UNDERSTAND, GET MORE DONE" title="Document assistant" description="Upload a PDF or text file, then ask questions or get a quick summary." />
    <div className="document-layout"><section className="panel document-main"><form onSubmit={upload}><label className="upload-zone"><input type="file" accept=".pdf,.txt,application/pdf,text/plain" onChange={(e) => setFile(e.target.files?.[0] || null)} /><span className="upload-icon"><FileText size={23} /></span><b>{file?.name || "Drop in a document"}</b><small>{file ? `${(file.size / 1024).toFixed(0)} KB · PDF or TXT` : "Choose a PDF or TXT file · up to 8 MB"}</small><span className="button button-quiet">{busy ? "Reading…" : "Browse files"}</span></label><button className="button button-primary upload-submit" disabled={!file || busy}>Extract text</button></form>
      {documentText && <><div className="doc-ready"><CheckCircle2 size={16} /><span><b>Document ready</b><small>{documentText.length.toLocaleString()} characters extracted</small></span><button onClick={() => { setDocumentText(""); setResult(""); setFile(null); }}>Remove</button></div><div className="doc-actions">{["Summarize this document and list its key points.", "Create 5 multiple-choice questions from this document, with an answer key."].map((prompt) => <button key={prompt} className="button button-quiet" disabled={busy} onClick={() => ask(prompt)}><Sparkles size={15} />{prompt.startsWith("Summarize") ? "Summarize" : "Generate MCQs"}</button>)}</div><form className="doc-question" onSubmit={(e) => { e.preventDefault(); ask(question); }}><input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ask a question about this document…" /><button className="send-button" disabled={!question.trim() || busy}><ArrowRight size={16} /></button></form></>}
      {error && <InlineError message={error} />}{result && <div className="generated-result doc-result">{result}</div>}</section><aside className="panel doc-side"><span className="tip-icon"><ShieldCheck size={18} /></span><h3>Private & secure</h3><p>Your document is processed on your machine's backend and is never executed. Only extracted text is sent to your local Gemma model.</p><div className="doc-limits"><span>Supported formats <b>PDF · TXT</b></span><span>Max file size <b>8 MB</b></span><span>AI processing <b>Local Ollama</b></span></div></aside></div></>;
}

function UtilityTool({ tool, notify }) {
  const id = tool.id;
  return <><PageHeading eyebrow="EVERYDAY TOOL" title={tool.name} description={tool.description} />
    <div className="utility-wrap"><div className="panel utility-panel"><UtilityBody id={id} notify={notify} /></div><div className="utility-note panel"><span className="tip-icon"><ShieldCheck size={17} /></span><b>Runs right here</b><p>This tool works locally in your browser. Your input is not uploaded.</p></div></div>
  </>;
}

function UtilityBody({ id, notify }) {
  const [values, setValues] = useState({});
  const [output, setOutput] = useState("");
  const set = (key, value) => setValues((prev) => ({ ...prev, [key]: value }));
  const input = (key, placeholder, type = "text") => <input type={type} placeholder={placeholder} value={values[key] || ""} onChange={(e) => set(key, e.target.value)} />;
  const textarea = (key, placeholder) => <textarea placeholder={placeholder} value={values[key] || ""} onChange={(e) => set(key, e.target.value)} rows={6} />;
  const calculate = (fn) => { try { setOutput(fn()); } catch { setOutput("Please enter valid values."); } };
  if (id === "calculator") return <CalculatorTool />;
  if (id === "qr") return <><h2>Make a QR code</h2><p>Enter a link or text and download the generated QR image.</p><label>Content{input("text", "https://example.com")}</label><button className="button button-primary" onClick={() => values.text?.trim() ? setOutput(values.text) : setOutput("Enter some text or a link first.")}>Generate QR</button>{output && output !== "Enter some text or a link first." && <div className="qr-result"><QRCodeSVG value={output} size={180} level="H" /><button className="button button-quiet" onClick={() => { const svg = document.querySelector(".qr-result svg"); const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" }); const link = document.createElement("a"); link.href = URL.createObjectURL(blob); link.download = "lifeease-qr.svg"; link.click(); URL.revokeObjectURL(link.href); }}>Download SVG</button></div>}{output.startsWith("Enter") && <InlineError message={output} />}</>;
  if (id === "password") return <PasswordTool notify={notify} />;
  if (id === "age") return <><h2>Age calculator</h2><p>Find your age from your date of birth.</p><label>Date of birth{input("date", "", "date")}</label><button className="button button-primary" onClick={() => calculate(() => { const birth = new Date(values.date); if (!values.date || birth > new Date()) throw Error(); let age = new Date().getFullYear() - birth.getFullYear(); const month = new Date().getMonth() - birth.getMonth(); if (month < 0 || (month === 0 && new Date().getDate() < birth.getDate())) age--; return `You are ${age} years old.`; })}>Calculate age</button><Result>{output}</Result></>;
  if (id === "percentage") return <><h2>Percentage calculator</h2><p>Quickly find a percentage of any value.</p><label>What percentage?{input("a", "e.g. 15", "number")}</label><label>Of what number?{input("b", "e.g. 240", "number")}</label><button className="button button-primary" onClick={() => calculate(() => { const percentage = Number(values.a); const number = Number(values.b); if (values.a === undefined || values.b === undefined || values.a === "" || values.b === "" || !Number.isFinite(percentage) || !Number.isFinite(number)) throw Error(); return `${number * percentage / 100} (${percentage}% of ${number})`; })}>Calculate</button><Result>{output}</Result></>;
  if (id === "gpa") return <><h2>GPA calculator</h2><p>Estimate the credit-weighted GPA for your courses.</p><label>Grades (0–4 scale), comma separated{input("grades", "e.g. 3.7, 3.3, 4.0")}</label><label>Credits (same order), comma separated{input("credits", "e.g. 3, 3, 4")}</label><button className="button button-primary" onClick={() => calculate(() => { const grades = values.grades.split(",").map(Number); const credits = values.credits.split(",").map(Number); if (!grades.length || grades.length !== credits.length || grades.some((n) => n < 0 || n > 4) || credits.some((n) => n <= 0)) throw Error(); return `Weighted GPA: ${(grades.reduce((sum, n, i) => sum + n * credits[i], 0) / credits.reduce((a, b) => a + b, 0)).toFixed(2)} / 4.00`; })}>Calculate GPA</button><Result>{output}</Result></>;
  if (id === "converter") return <><h2>Unit converter</h2><p>Convert length and weight measurements.</p><label>Value{input("value", "Enter a value", "number")}</label><div className="form-row"><label>From<select value={values.from || "km"} onChange={(e) => set("from", e.target.value)}>{["km", "m", "cm", "mi", "kg", "g", "lb"].map((v) => <option key={v}>{v}</option>)}</select></label><label>To<select value={values.to || "mi"} onChange={(e) => set("to", e.target.value)}>{["km", "m", "cm", "mi", "kg", "g", "lb"].map((v) => <option key={v}>{v}</option>)}</select></label></div><button className="button button-primary" onClick={() => calculate(() => { const factors = { km: ["length", 1000], m: ["length", 1], cm: ["length", .01], mi: ["length", 1609.344], kg: ["weight", 1000], g: ["weight", 1], lb: ["weight", 453.59237] }; const [type, factor] = factors[values.from || "km"]; const [toType, toFactor] = factors[values.to || "mi"]; if (type !== toType || values.value === "") throw Error(); return `${(Number(values.value) * factor / toFactor).toLocaleString(undefined, { maximumFractionDigits: 6 })} ${values.to || "mi"}`; })}>Convert</button><Result>{output}</Result></>;
  if (id === "word-counter") { const text = values.text || ""; const words = text.trim() ? text.trim().split(/\s+/).length : 0; return <><h2>Word counter</h2><p>Get a quick read on the length of your writing.</p>{textarea("text", "Paste or type your text here…")}<div className="counter-grid"><span><b>{words}</b> words</span><span><b>{text.length}</b> characters</span><span><b>{text.replace(/\s/g, "").length}</b> no spaces</span><span><b>{Math.ceil(words / 200)}</b> min read</span></div></>; }
  if (id === "text-case") { const text = values.text || ""; return <><h2>Text case converter</h2><p>Transform your text with one click.</p>{textarea("text", "Type or paste text…")}<div className="case-buttons">{[["UPPERCASE", (s) => s.toUpperCase()], ["lowercase", (s) => s.toLowerCase()], ["Title Case", (s) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())], ["Sentence case", (s) => s.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, (c) => c.toUpperCase())]].map(([label, fn]) => <button className="button button-quiet" key={label} onClick={() => { set("text", fn(text)); setOutput("Text updated."); }}>{label}</button>)}</div><Result>{output}</Result></>; }
  if (id === "bmi") return <><h2>BMI calculator</h2><p>Estimate your body mass index. This is general information, not medical advice.</p><div className="form-row"><label>Height (cm){input("height", "e.g. 170", "number")}</label><label>Weight (kg){input("weight", "e.g. 65", "number")}</label></div><button className="button button-primary" onClick={() => calculate(() => { const h = Number(values.height) / 100; const w = Number(values.weight); if (!h || !w) throw Error(); const bmi = w / (h * h); const category = bmi < 18.5 ? "Below typical adult range" : bmi < 25 ? "Typical adult range" : bmi < 30 ? "Above typical adult range" : "High adult range"; return `BMI: ${bmi.toFixed(1)} — ${category}.`; })}>Calculate BMI</button><Result>{output}</Result></>;
  if (id === "word-game") return <Navigate to="/games" replace />;
  return <EmptyState title="Tool coming soon" description="This tool isn't available yet." />;
}

function PasswordTool({ notify }) {
  const [length, setLength] = useState(16);
  const [password, setPassword] = useState("");
  const generate = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*?";
    const bytes = new Uint32Array(length); crypto.getRandomValues(bytes);
    setPassword(Array.from(bytes, (value) => chars[value % chars.length]).join(""));
  };
  return <><h2>Password generator</h2><p>Create a random password locally—nothing is sent anywhere.</p><label>Password length <b>{length}</b><input type="range" min="8" max="48" value={length} onChange={(e) => setLength(Number(e.target.value))} /></label><button className="button button-primary" onClick={generate}>Generate password</button>{password && <div className="password-output"><code>{password}</code><button className="button button-quiet" onClick={() => navigator.clipboard.writeText(password).then(() => notify("Password copied to clipboard."))}>Copy</button></div>}</>;
}

function CalculatorTool() {
  const [expression, setExpression] = useState("");
  const [answer, setAnswer] = useState("");
  const keys = ["7", "8", "9", "÷", "4", "5", "6", "×", "1", "2", "3", "−", "0", ".", "(", ")", "C", "⌫", "%", "+"];
  const calculate = () => {
    const normalized = expression.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
    if (!/^[\d+\-*/().%\s]+$/.test(normalized)) { setAnswer("Invalid expression"); return; }
    try {
      const value = Function(`"use strict"; return (${normalized.replace(/(\d+(?:\.\d+)?)%/g, "($1/100)")})`)();
      setAnswer(Number.isFinite(value) ? String(value) : "Cannot divide by zero");
    } catch { setAnswer("Check your expression"); }
  };
  return <div className="calculator"><h2>Scientific calculator</h2><p>Quick calculations without leaving your workspace.</p><div className="calc-screen"><span>{expression || "0"}</span><b>{answer}</b></div><div className="calc-grid">{keys.map((key) => <button className={["÷", "×", "−", "+", "%"].includes(key) ? "calc-operator" : key === "C" ? "calc-clear" : ""} key={key} onClick={() => key === "C" ? (setExpression(""), setAnswer("")) : key === "⌫" ? setExpression(expression.slice(0, -1)) : setExpression(expression + key)}>{key}</button>)}</div><button className="button button-primary calc-equals" onClick={calculate}>= Calculate</button></div>;
}

function CvTool({ notify }) {
  const [cv, setCv] = useState({ name: "", title: "", email: "", phone: "", location: "", summary: "", education: "", experience: "", skills: "", projects: "" });
  const set = (key, value) => setCv((old) => ({ ...old, [key]: value }));
  const fields = [["name", "Full name"], ["title", "Professional title"], ["email", "Email"], ["phone", "Phone"], ["location", "Location"], ["summary", "Professional summary"], ["education", "Education"], ["experience", "Experience"], ["skills", "Skills (comma separated)"], ["projects", "Projects"]];
  return <><PageHeading eyebrow="CAREER STUDIO" title="CV maker" description="Add your details and create a clean, print-ready CV. Use your browser's Print → Save as PDF." action={<button className="button button-primary" onClick={() => { window.print(); notify("Choose Save as PDF in the print dialog."); }}><FileText size={15} /> Download as PDF</button>} />
    <div className="cv-layout"><form className="panel cv-form">{fields.map(([key, label]) => <label key={key}>{label}{["summary", "education", "experience", "projects"].includes(key) ? <textarea rows={key === "summary" ? 3 : 4} value={cv[key]} onChange={(e) => set(key, e.target.value)} placeholder={`Add your ${label.toLowerCase()}…`} /> : <input value={cv[key]} onChange={(e) => set(key, e.target.value)} placeholder={label} />}</label>)}</form><article className="cv-paper" id="cv-print"><header><h1>{cv.name || "Your Name"}</h1><h2>{cv.title || "Professional Title"}</h2><p>{[cv.email, cv.phone, cv.location].filter(Boolean).join("  ·  ") || "Email · Phone · Location"}</p></header>{[["Professional Summary", cv.summary], ["Experience", cv.experience], ["Education", cv.education], ["Projects", cv.projects]].map(([heading, content]) => <section key={heading}><h3>{heading}</h3><p>{content || "Your details will appear here as you fill the form."}</p></section>)}<section><h3>Skills</h3><p>{cv.skills || "Add relevant skills separated by commas."}</p></section></article></div></>;
}

function TasksPage({ t, notify }) {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  useEffect(() => { api("/tasks").then(setTasks).catch((e) => setError(e.message)); }, []);
  const add = async (e) => { e.preventDefault(); if (!title.trim()) return; try { const task = await api("/tasks", { method: "POST", ...jsonBody({ title: title.trim() }) }); setTasks([task, ...tasks]); setTitle(""); notify("Task added to your planner."); } catch (e2) { setError(e2.message); } };
  const update = async (task, patch) => { try { if (patch.delete) { await api(`/tasks/${task.id}`, { method: "DELETE" }); setTasks(tasks.filter((x) => x.id !== task.id)); return; } const updated = await api(`/tasks/${task.id}`, { method: "PATCH", ...jsonBody({ title: task.title, done: !task.done }) }); setTasks(tasks.map((x) => x.id === task.id ? updated : x)); } catch (e) { setError(e.message); } };
  return <><PageHeading eyebrow="MAKE ROOM FOR WHAT MATTERS" title="My planner" description="One step at a time. Your tasks are saved on this device." /><div className="planner-page"><section className="panel planner-main"><form className="task-create" onSubmit={add}><input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t.newTask} /><button className="button button-primary"><Plus size={15} /> Add task</button></form>{error && <InlineError message={error} />}<div className="task-list">{tasks.map((task) => <div className={`task-item ${task.done ? "task-done" : ""}`} key={task.id}><button className="check-box" onClick={() => update(task)} aria-label="Toggle completed">{task.done && <Check size={13} />}</button><span>{task.title}</span><small>{task.done ? "DONE" : "TO DO"}</small><button className="delete-button" onClick={() => update(task, { delete: true })} aria-label="Delete task"><X size={15} /></button></div>)}{!tasks.length && <EmptyState title="A clear schedule starts here" description="Add a task to give your day a little structure." />}</div></section><div className="planner-side"><aside className="panel planner-summary"><span className="eyebrow">YOUR PROGRESS</span><div className="progress-ring" style={{ "--progress": `${tasks.length ? tasks.filter((x) => x.done).length / tasks.length * 100 : 0}%` }}><b>{tasks.length ? Math.round(tasks.filter((x) => x.done).length / tasks.length * 100) : 0}%</b></div><h3>You're moving forward.</h3><p>{tasks.filter((x) => x.done).length} of {tasks.length} tasks complete</p></aside><PomodoroTimer /><CalendarWidget /></div></div></>;
}

function PomodoroTimer() {
  const [minutes, setMinutes] = useState(25);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(() => Number(localStorage.getItem("lifeease-pomodoro-sessions") || 0));
  useEffect(() => {
    if (!running) return undefined;
    const timer = window.setInterval(() => {
      if (seconds === 0 && minutes === 0) {
        setRunning(false);
        setSessions((count) => {
          const next = count + 1;
          localStorage.setItem("lifeease-pomodoro-sessions", String(next));
          return next;
        });
        return;
      }
      if (seconds === 0) { setMinutes((value) => value - 1); setSeconds(59); }
      else setSeconds((value) => value - 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, minutes, seconds]);
  const reset = () => { setRunning(false); setMinutes(25); setSeconds(0); };
  return <section className="panel pomodoro-card"><div className="section-title"><div><span className="eyebrow">FOCUS SESSION</span><h2>Pomodoro</h2></div><Clock3 size={16} /></div><div className="pomodoro-time">{String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}</div><p>25 minutes of focused work</p><div className="pomodoro-controls"><button className="button button-primary" onClick={() => setRunning(!running)}>{running ? <Pause size={14} /> : <Play size={14} />}{running ? "Pause" : "Start"}</button><button className="icon-button" onClick={reset} title="Reset timer"><RotateCcw size={15} /></button></div><small>{sessions} completed sessions</small></section>;
}

function CalendarWidget() {
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [events, setEvents] = useState(() => readStorageList("lifeease-calendar"));
  const [eventTitle, setEventTitle] = useState("");
  const [eventDate, setEventDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const startDay = new Date(month.getFullYear(), month.getMonth(), 1).getDay();
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const monthPrefix = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}`;
  const saveEvent = (e) => {
    e.preventDefault();
    if (!eventTitle.trim()) return;
    const next = [{ id: crypto.randomUUID(), title: eventTitle.trim(), date: eventDate }, ...events];
    setEvents(next);
    localStorage.setItem("lifeease-calendar", JSON.stringify(next));
    setEventTitle("");
  };
  const selectedEvents = events.filter((event) => event.date === selectedDate);
  const changeMonth = (amount) => setMonth((current) => new Date(current.getFullYear(), current.getMonth() + amount, 1));
  return <section className="panel calendar-card"><div className="section-title"><div><span className="eyebrow">PLAN AHEAD</span><h2>Calendar</h2></div><CalendarDays size={16} /></div><div className="calendar-month"><button className="icon-button" onClick={() => changeMonth(-1)} aria-label="Previous month">‹</button><b>{month.toLocaleDateString(undefined, { month: "long", year: "numeric" })}</b><button className="icon-button" onClick={() => changeMonth(1)} aria-label="Next month">›</button></div><div className="calendar-grid">{["S", "M", "T", "W", "T", "F", "S"].map((day, i) => <span className="calendar-day-label" key={`${day}-${i}`}>{day}</span>)}{Array.from({ length: startDay }, (_, i) => <span key={`blank-${i}`} />)}{Array.from({ length: days }, (_, i) => { const day = i + 1; const value = `${monthPrefix}-${String(day).padStart(2, "0")}`; return <button key={value} className={`${selectedDate === value ? "calendar-selected" : ""} ${events.some((event) => event.date === value) ? "calendar-has-event" : ""}`} onClick={() => setSelectedDate(value)}>{day}</button>; })}</div><div className="calendar-events"><b>{new Date(`${selectedDate}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</b>{selectedEvents.map((event) => <div className="calendar-event" key={event.id}><span>{event.title}</span><button onClick={() => { const updated = events.filter((item) => item.id !== event.id); setEvents(updated); localStorage.setItem("lifeease-calendar", JSON.stringify(updated)); }} aria-label="Remove event"><X size={12} /></button></div>)}{!selectedEvents.length && <small>No events planned</small>}</div><form className="calendar-add" onSubmit={saveEvent}><input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} required /><input value={eventTitle} onChange={(e) => setEventTitle(e.target.value)} placeholder="Add an event" required /><button className="icon-button" aria-label="Add calendar event"><Plus size={15} /></button></form></section>;
}

function NotesPage({ t, notify }) {
  const [notes, setNotes] = useState([]);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { api("/notes").then(setNotes).catch((e) => setError(e.message)); }, []);
  const save = async () => {
    if (!selected?.title.trim()) { setError("Add a title to save your note."); return; }
    try {
      const saved = selected.id
        ? await api(`/notes/${selected.id}`, { method: "PUT", ...jsonBody({ title: selected.title, content: selected.content }) })
        : await api("/notes", { method: "POST", ...jsonBody({ title: selected.title, content: selected.content }) });
      setNotes((old) => [saved, ...old.filter((note) => note.id !== saved.id)]); setSelected(saved); notify("Note saved.");
    } catch (e) { setError(e.message); }
  };
  const remove = async (note) => { try { await api(`/notes/${note.id}`, { method: "DELETE" }); setNotes(notes.filter((x) => x.id !== note.id)); if (selected?.id === note.id) setSelected(null); } catch (e) { setError(e.message); } };
  return <><PageHeading eyebrow="A HOME FOR YOUR IDEAS" title="Notes" description="Capture thoughts and keep useful ideas close." action={<button className="button button-primary" onClick={() => { setSelected({ title: "", content: "" }); setError(""); }}><Plus size={15} /> {t.addNote}</button>} />
    {error && <InlineError message={error} />}<div className="notes-layout"><section className="panel notes-list">{notes.map((note) => <button key={note.id} className={`note-list-item ${selected?.id === note.id ? "note-selected" : ""}`} onClick={() => setSelected(note)}><b>{note.title}</b><small>{note.content.slice(0, 62) || "No content yet"}</small><time>{new Date(note.updated_at).toLocaleDateString()}</time></button>)}{!notes.length && <EmptyState title="Your ideas start here" description="Create a note and keep a thought from getting away." />}</section><section className="panel note-editor">{selected ? <><input className="note-title-input" value={selected.title} onChange={(e) => setSelected({ ...selected, title: e.target.value })} placeholder="Note title" /><textarea value={selected.content} onChange={(e) => setSelected({ ...selected, content: e.target.value })} placeholder="Start writing…" /><div className="note-actions"><button className="button button-primary" onClick={save}>Save note</button>{selected.id && <button className="button button-quiet danger-text" onClick={() => remove(selected)}>Delete</button>}</div></> : <EmptyState title="Choose a note to open" description="Or create a new note to get started." />}</section></div></>;
}

function FinancePage({ t, notify }) {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ kind: "expense", category: "Food", description: "", amount: "" });
  const [budget, setBudget] = useState(() => localStorage.getItem("lifeease-budget") || "1500");
  const [error, setError] = useState("");
  useEffect(() => { api("/finance").then(setItems).catch((e) => setError(e.message)); }, []);
  const add = async (e) => { e.preventDefault(); try { const item = await api("/finance", { method: "POST", ...jsonBody({ ...form, amount: Number(form.amount) }) }); setItems([item, ...items]); setForm({ ...form, description: "", amount: "" }); notify("Transaction saved."); } catch (e2) { setError(e2.message); } };
  const remove = async (item) => { try { await api(`/finance/${item.id}`, { method: "DELETE" }); setItems(items.filter((x) => x.id !== item.id)); } catch (e) { setError(e.message); } };
  const income = items.filter((x) => x.kind === "income").reduce((n, x) => n + x.amount, 0);
  const expenses = items.filter((x) => x.kind === "expense").reduce((n, x) => n + x.amount, 0);
  const spentPct = Math.min(100, expenses / (Number(budget) || 1) * 100);
  return <><PageHeading eyebrow="YOUR MONEY, MADE CLEARER" title="Finance" description="Keep an eye on income, expenses, and your monthly budget." /><div className="finance-stats"><StatCard label="Income recorded" value={currency(income)} detail="All recorded income" icon={ArrowDownLeft} tone="green" /><StatCard label="Expenses recorded" value={currency(expenses)} detail="All recorded expenses" icon={ArrowUpRight} tone="orange" /><StatCard label="Available balance" value={currency(income - expenses)} detail="Income minus expenses" icon={Wallet} tone="violet" /></div>
    <div className="finance-grid"><section className="panel budget-panel"><div className="section-title"><div><span className="eyebrow">MONTHLY PLAN</span><h2>Budget tracker</h2></div><Wallet size={19} /></div><label>Monthly spending budget<input type="number" min="1" value={budget} onChange={(e) => { setBudget(e.target.value); localStorage.setItem("lifeease-budget", e.target.value); }} /></label><div className="budget-track"><i style={{ width: `${spentPct}%` }} /></div><div className="budget-caption"><span>{currency(expenses)} spent</span><b>{currency(Math.max(0, Number(budget) - expenses))} remaining</b></div><div className="savings-box"><span className="tip-icon"><Lightbulb size={16} /></span><div><b>Savings estimate</b><small>If you save 20% of your budget</small></div><strong>{currency(Number(budget) * .2)}</strong></div></section><section className="panel transaction-form"><div className="section-title"><div><span className="eyebrow">KEEP IT UP TO DATE</span><h2>{t.addTransaction}</h2></div></div><form onSubmit={add}><div className="form-row"><label>Type<select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}><option value="expense">Expense</option><option value="income">Income</option></select></label><label>Category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{["Food", "Transport", "Housing", "Education", "Shopping", "Health", "Salary", "Freelance", "Other"].map((x) => <option key={x}>{x}</option>)}</select></label></div><label>Description<input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What was it for?" /></label><label>Amount<input type="number" min="0.01" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="0.00" required /></label><button className="button button-primary"><Plus size={15} /> Save transaction</button></form></section></div>
    <section className="panel transaction-list"><div className="section-title"><div><span className="eyebrow">YOUR MONEY TRAIL</span><h2>Recent transactions</h2></div><span className="muted-caption">{items.length} entries</span></div>{error && <InlineError message={error} />}{items.map((item) => <div className="transaction-row" key={item.id}><span className={`transaction-type ${item.kind}`}>{item.kind === "income" ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}</span><span className="transaction-label"><b>{item.description || item.category}</b><small>{item.category} · {new Date(item.created_at).toLocaleDateString()}</small></span><strong className={item.kind === "income" ? "money-in" : "money-out"}>{item.kind === "income" ? "+" : "−"}{currency(item.amount)}</strong><button className="delete-button" onClick={() => remove(item)} aria-label="Delete transaction"><X size={15} /></button></div>)}{!items.length && <EmptyState title="No transactions yet" description="Add your first income or expense to see the picture." />}</section>
  </>;
}

function SettingsPage({ theme, setTheme, language, setLanguage, aiStatus }) {
  return <><PageHeading eyebrow="MAKE IT YOURS" title="Settings" description="Choose the way LifeEase AI works for you." /><div className="settings-grid"><section className="panel settings-card"><span className="settings-icon"><Sun size={18} /></span><h3>Appearance</h3><p>Set a calm workspace that suits your day.</p><div className="setting-choice"><button onClick={() => setTheme("light")} className={theme === "light" ? "choice-active" : ""}><Sun size={16} /> Light</button><button onClick={() => setTheme("dark")} className={theme === "dark" ? "choice-active" : ""}><Moon size={16} /> Dark</button></div></section><section className="panel settings-card"><span className="settings-icon"><Globe2 size={18} /></span><h3>Language</h3><p>Switch the main navigation between English and Urdu.</p><div className="setting-choice"><button onClick={() => setLanguage("en")} className={language === "en" ? "choice-active" : ""}>English</button><button onClick={() => setLanguage("ur")} className={language === "ur" ? "choice-active" : ""}>اردو</button></div></section><section className="panel settings-card model-settings"><span className="settings-icon"><Sparkles size={18} /></span><h3>Local AI status</h3><p>AI is powered by Ollama on your computer. No paid API or external AI service is used.</p><div className={`status-pill ${aiStatus.model_available ? "pill-green" : "pill-muted"}`}><i />{aiStatus.model_available ? "Connected" : "Not ready"}</div><small>{aiStatus.model || aiStatus.message || "Check backend connection."}</small><Link to="/ai" className="text-link">Open AI assistant <ArrowRight size={14} /></Link></section></div></>;
}

function GameTool({ id }) {
  if (id === "number-game") return <NumberGame />;
  if (id === "word-game") return <WordGame />;
  if (id === "quiz-game") return <QuizGame />;
  if (id === "math-game") return <MathGame />;
  return <MemoryGame />;
}

function GameFrame({ title, description, children, score, restart }) {
  return <><PageHeading eyebrow="PLAY & UNWIND" title={title} description={description} action={<div className="game-score">SCORE <b>{score}</b></div>} /><section className="panel game-panel">{children}<button className="button button-quiet" onClick={restart}><Activity size={15} /> Restart game</button></section></>;
}

function NumberGame() {
  const [target, setTarget] = useState(() => Math.floor(Math.random() * 100) + 1);
  const [guess, setGuess] = useState("");
  const [tries, setTries] = useState(0);
  const [message, setMessage] = useState("Pick a number from 1 to 100.");
  const [won, setWon] = useState(false);
  const restart = () => { setTarget(Math.floor(Math.random() * 100) + 1); setGuess(""); setTries(0); setWon(false); setMessage("Pick a number from 1 to 100."); };
  const submit = (e) => { e.preventDefault(); const n = Number(guess); if (n < 1 || n > 100) { setMessage("Choose a number between 1 and 100."); return; } setTries(tries + 1); if (n === target) { setMessage(`You got it in ${tries + 1} ${tries === 0 ? "guess" : "guesses"}!`); setWon(true); } else setMessage(n < target ? "A little higher ↑" : "A little lower ↓"); setGuess(""); };
  return <GameFrame title="Number guess" description="Find the hidden number from 1 to 100." score={won ? Math.max(100 - tries * 10, 10) : 0} restart={restart}><div className="game-content"><span className="game-emoji">{won ? "🎉" : "🔢"}</span><h2>{message}</h2><form onSubmit={submit}><input type="number" min="1" max="100" value={guess} onChange={(e) => setGuess(e.target.value)} placeholder="Your guess" disabled={won} /><button className="button button-primary" disabled={won}>Guess</button></form><small>{tries} {tries === 1 ? "guess" : "guesses"} so far</small></div></GameFrame>;
}

const scrambledWords = ["journey", "curious", "balance", "bright", "learning", "mindful"];
function WordGame() {
  const [word, setWord] = useState(() => scrambledWords[Math.floor(Math.random() * scrambledWords.length)]);
  const [guess, setGuess] = useState("");
  const [score, setScore] = useState(0);
  const [message, setMessage] = useState("Unscramble this word!");
  const [done, setDone] = useState(false);
  const scramble = (value) => value.split("").sort(() => Math.random() - .5).join("");
  const [scrambled, setScrambled] = useState(() => scramble(word));
  const restart = () => { const next = scrambledWords[Math.floor(Math.random() * scrambledWords.length)]; setWord(next); setScrambled(scramble(next)); setGuess(""); setDone(false); setMessage("Unscramble this word!"); };
  const submit = (e) => { e.preventDefault(); if (guess.toLowerCase().trim() === word) { setScore(score + 1); setMessage("That's right! Nicely done."); setDone(true); } else setMessage("Not quite—try again!"); setGuess(""); };
  return <GameFrame title="Word scramble" description="Rearrange the letters to find the word." score={score} restart={restart}><div className="game-content"><span className="game-emoji">🔤</span><p className="scrambled-letters">{scrambled}</p><h2>{message}</h2><form onSubmit={submit}><input value={guess} onChange={(e) => setGuess(e.target.value)} placeholder="Your answer" disabled={done} /><button className="button button-primary" disabled={done}>Check</button></form>{done && <button className="button button-quiet" onClick={restart}>Next word <ArrowRight size={14} /></button>}</div></GameFrame>;
}

const quizQuestions = [
  { q: "Which planet is known as the Red Planet?", a: ["Venus", "Mars", "Jupiter", "Saturn"], correct: 1 },
  { q: "What is the largest ocean on Earth?", a: ["Atlantic", "Indian", "Arctic", "Pacific"], correct: 3 },
  { q: "How many sides does a hexagon have?", a: ["Five", "Six", "Seven", "Eight"], correct: 1 },
  { q: "Which gas do plants absorb from the atmosphere?", a: ["Oxygen", "Nitrogen", "Carbon dioxide", "Hydrogen"], correct: 2 },
  { q: "What is the capital of Japan?", a: ["Seoul", "Beijing", "Tokyo", "Bangkok"], correct: 2 },
];
function QuizGame() {
  const [index, setIndex] = useState(0); const [score, setScore] = useState(0); const [done, setDone] = useState(false); const [selected, setSelected] = useState(-1);
  const restart = () => { setIndex(0); setScore(0); setDone(false); setSelected(-1); };
  const choose = (answer) => { if (selected !== -1) return; setSelected(answer); const nextScore = score + (answer === quizQuestions[index].correct ? 1 : 0); setScore(nextScore); window.setTimeout(() => { if (index + 1 === quizQuestions.length) setDone(true); else { setIndex(index + 1); setSelected(-1); } }, 700); };
  const q = quizQuestions[index];
  return <GameFrame title="Quick quiz" description="A little general knowledge, one question at a time." score={score} restart={restart}><div className="game-content quiz-content">{done ? <><span className="game-emoji">🏆</span><h2>You scored {score} out of {quizQuestions.length}!</h2><button className="button button-primary" onClick={restart}>Play again</button></> : <><small>QUESTION {index + 1} OF {quizQuestions.length}</small><h2>{q.q}</h2><div className="quiz-options">{q.a.map((answer, i) => <button key={answer} className={selected === i ? i === q.correct ? "answer-correct" : "answer-wrong" : ""} onClick={() => choose(i)}>{answer}</button>)}</div></>}</div></GameFrame>;
}

function MathGame() {
  const makeProblem = () => { const a = Math.floor(Math.random() * 20) + 1; const b = Math.floor(Math.random() * 10) + 1; const add = Math.random() > .5; return { prompt: `${a} ${add ? "+" : "×"} ${b}`, answer: add ? a + b : a * b }; };
  const [problem, setProblem] = useState(makeProblem); const [answer, setAnswer] = useState(""); const [score, setScore] = useState(0); const [message, setMessage] = useState("Solve the problem to score a point.");
  const next = () => { setProblem(makeProblem()); setAnswer(""); };
  const restart = () => { setScore(0); setMessage("Solve the problem to score a point."); next(); };
  const check = (e) => { e.preventDefault(); if (Number(answer) === problem.answer) { setScore(score + 1); setMessage("Correct! Keep going."); } else setMessage(`Not quite—the answer was ${problem.answer}.`); next(); };
  return <GameFrame title="Math sprint" description="Warm up with quick addition and multiplication." score={score} restart={restart}><div className="game-content"><span className="game-emoji">🧠</span><p className="math-problem">{problem.prompt} = ?</p><h2>{message}</h2><form onSubmit={check}><input type="number" value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Answer" autoFocus /><button className="button button-primary">Check</button></form></div></GameFrame>;
}

function MemoryGame() {
  const emojis = ["🌿", "🌙", "🌊", "☀️", "🍊", "🪻"];
  const makeCards = () => [...emojis, ...emojis].map((emoji, i) => ({ id: i, emoji, open: false, matched: false })).sort(() => Math.random() - .5);
  const [cards, setCards] = useState(makeCards); const [flipped, setFlipped] = useState([]); const [moves, setMoves] = useState(0);
  const restart = () => { setCards(makeCards()); setFlipped([]); setMoves(0); };
  const flip = (card) => {
    if (flipped.length === 2 || card.open || card.matched) return;
    const opened = cards.map((x) => x.id === card.id ? { ...x, open: true } : x); const next = [...flipped, card.id]; setCards(opened); setFlipped(next);
    if (next.length === 2) { setMoves(moves + 1); const [first, second] = next.map((id) => opened.find((x) => x.id === id)); if (first.emoji === second.emoji) { setTimeout(() => { setCards((old) => old.map((x) => x.emoji === first.emoji ? { ...x, matched: true } : x)); setFlipped([]); }, 400); } else setTimeout(() => { setCards((old) => old.map((x) => next.includes(x.id) ? { ...x, open: false } : x)); setFlipped([]); }, 800); }
  };
  return <><PageHeading eyebrow="PLAY & UNWIND" title="Memory match" description="Find all six pairs by flipping two cards at a time." action={<div className="game-score">MOVES <b>{moves}</b></div>} /><section className="panel game-panel"><div className="memory-grid">{cards.map((card) => <button key={card.id} className={`memory-card ${card.open || card.matched ? "memory-open" : ""} ${card.matched ? "memory-matched" : ""}`} onClick={() => flip(card)}>{card.open || card.matched ? card.emoji : "✦"}</button>)}</div><button className="button button-quiet" onClick={restart}><Activity size={15} /> Restart game</button></section></>;
}

function Result({ children }) { return children ? <div className="result-box" aria-live="polite">{children}</div> : null; }
function EmptyState({ title, description }) { return <div className="empty-state"><span className="empty-icon"><Clock3 size={18} /></span><b>{title}</b><p>{description}</p></div>; }
function InlineError({ message }) { return <div className="inline-error" role="alert"><CircleHelp size={15} /><span>{message}</span></div>; }
function readStorageList(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch (error) {
    console.error(`Could not read ${key} from local storage:`, error);
    return [];
  }
}
function useFavorites() {
  const [favorites, setFavorites] = useState(() => readStorageList("lifeease-favorites"));
  useEffect(() => {
    const refresh = () => setFavorites(readStorageList("lifeease-favorites"));
    window.addEventListener("lifeease-favorites", refresh);
    return () => window.removeEventListener("lifeease-favorites", refresh);
  }, []);
  const toggle = (id) => {
    const next = favorites.includes(id) ? favorites.filter((item) => item !== id) : [...favorites, id];
    localStorage.setItem("lifeease-favorites", JSON.stringify(next));
    setFavorites(next);
    window.dispatchEvent(new Event("lifeease-favorites"));
  };
  return [favorites, toggle];
}
function currency(value) { return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(Number(value) || 0); }
