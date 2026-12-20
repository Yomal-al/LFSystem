import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  Bell, Check, ChevronDown, ChevronRight, Clock3, FilePlus2, Filter,
  HeartHandshake, ImagePlus, LogOut, MapPin, Menu, Moon, PackageSearch,
  Plus, Search, ShieldCheck, Sparkles, Sun, Upload, X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";

// @ts-ignore
import api from "../../api.js";
import "../assets/UserDashboard.css";

type ItemStatus = "LOST" | "FOUND" | "DELETED" | string;
type Item = {
  id: string;
  itemName: string;
  itemDescription?: string;
  itemLostDate?: string;
  itemFoundDate?: string;
  itemStatus?: ItemStatus;
  date?: string;
};

type ReportForm = {
  itemName: string;
  itemDescription: string;
  itemLostDate: string;
  image: File | null;
};

const emptyForm: ReportForm = {
  itemName: "",
  itemDescription: "",
  itemLostDate: "",
  image: null,
};
const navigate = useNavigate();
const { logout } = useAuth();

function signOut() {
  logout();
  navigate("/login", { replace: true });
}

function getTokenEmail(): string {
  try {
    const token = localStorage.getItem("token");
    if (!token) return "";
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const decoded = JSON.parse(atob(payload.padEnd(Math.ceil(payload.length / 4) * 4, "=")));
    return typeof decoded.sub === "string" ? decoded.sub : "";
  } catch {
    return "";
  }
}

function displayName(email: string): string {
  const first = email.split("@")[0]?.split(/[._-]/)[0] || "there";
  return first.charAt(0).toUpperCase() + first.slice(1);
}

function StatusPill({ status }: { status?: ItemStatus }) {
  const normalized = (status || "OPEN").toUpperCase();
  const label = normalized === "LOST" ? "Open report" : normalized.toLowerCase();
  return <span className={`uv-status uv-status-${normalized.toLowerCase()}`}>{label}</span>;
}

export default function UserDashboard() {

  const email = useMemo(getTokenEmail, []);
  const name = displayName(email);
  const [items, setItems] = useState<Item[]>([]);
  const [lostItems, setLostItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMobileNav, setShowMobileNav] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">(() =>
    localStorage.getItem("laf-theme") === "dark" ? "dark" : "light",
  );
  const [form, setForm] = useState<ReportForm>(emptyForm);
  const imageInput = useRef<HTMLInputElement>(null);
  const imagePreview = useMemo(() => form.image ? URL.createObjectURL(form.image) : "", [form.image]);

  useEffect(() => {
    return () => { if (imagePreview) URL.revokeObjectURL(imagePreview); };
  }, [imagePreview]);

  useEffect(() => {
    localStorage.setItem("laf-theme", theme);
  }, [theme]);

  useEffect(() => {
    let active = true;
    async function loadData() {
      setLoading(true);
      setLoadError("");
      try {
        const [mine, lost] = await Promise.all([
          email ? api.get<Item[]>("/items", { params: { email } }) : Promise.resolve({ data: [] as Item[] }),
          api.get<Item[]>("/items/lostitems"),
        ]);
        if (active) {
          setItems(mine.data);
          setLostItems(lost.data);
        }
      } catch {
        if (active) setLoadError("We couldn't load reports. Check that you're signed in and the backend is running.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadData();
    return () => { active = false; };
  }, [email]);

  const filteredItems = items.filter((item) =>
    `${item.itemName} ${item.itemDescription || ""}`.toLowerCase().includes(search.toLowerCase()),
  );
  const activeCount = items.filter((item) => item.itemStatus === "LOST").length;
  const foundCount = items.filter((item) => item.itemStatus === "FOUND").length;

  function handleImage(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setSubmitError("Choose an image file, such as JPG, PNG, or WEBP.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setSubmitError("The image must be smaller than 10 MB.");
      return;
    }
    setSubmitError("");
    setForm((current) => ({ ...current, image: file }));
  }

  async function submitReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError("");
    setSubmitSuccess("");
    if (!form.image) {
      setSubmitError("Add a photo of the missing item to continue.");
      return;
    }
    const body = new FormData();
    body.append("itemName", form.itemName);
    body.append("itemDescription", form.itemDescription);
    body.append("itemLostDate", form.itemLostDate);
    body.append("image", form.image);

    setBusy(true);
    try {
      await api.post("/items", body, { headers: { "Content-Type": "multipart/form-data" } });
      setSubmitSuccess("Your report was submitted.");
      setForm(emptyForm);
      if (imageInput.current) imageInput.current.value = "";
      const [mine, lost] = await Promise.all([
        email ? api.get<Item[]>("/items", { params: { email } }) : Promise.resolve({ data: [] as Item[] }),
        api.get<Item[]>("/items/lostitems"),
      ]);
      setItems(mine.data);
      setLostItems(lost.data);
    } catch {
      setSubmitError("The report couldn't be saved. The backend needs a POST /api/items endpoint that accepts the item details and photo.");
    } finally {
      setBusy(false);
    }
  }

  function signOut() {
    localStorage.removeItem("token");
    window.location.assign("/login");
  }

  return (
    <main className={`uv-page ${theme === "dark" ? "uv-dark" : ""}`}>
      <aside className={`uv-sidebar ${showMobileNav ? "uv-sidebar-open" : ""}`}>
        <a className="uv-brand" href="#overview" aria-label="Found home">
          <span className="uv-brand-mark"><HeartHandshake size={21} /></span>
          <span>found<span className="uv-brand-dot">.</span></span>
        </a>
        <div className="uv-workspace-label">YOUR SPACE</div>
        <nav className="uv-side-nav" aria-label="Main navigation">
          <a className="uv-nav-link uv-nav-active" href="#overview"><span className="uv-nav-icon"><Sparkles size={17} /></span>Overview</a>
          <a className="uv-nav-link" href="#my-reports"><span className="uv-nav-icon"><PackageSearch size={17} /></span>My reports<span className="uv-nav-count">{items.length}</span></a>
          <a className="uv-nav-link" href="#community"><span className="uv-nav-icon"><MapPin size={17} /></span>Community board</a>
          <a className="uv-nav-link" href="#report-item"><span className="uv-nav-icon"><FilePlus2 size={17} /></span>Report missing item</a>
        </nav>
        <div className="uv-sidebar-bottom">
          <div className="uv-help-card"><div className="uv-help-icon"><ShieldCheck size={17} /></div><strong>Your information stays safe</strong><p>We only share what helps reunite an item with its owner.</p></div>
          <button className="uv-account" onClick={signOut} type="button">
            <span className="uv-avatar">{name.slice(0, 1)}</span>
            <span className="uv-account-copy"><strong>{name}</strong><small>{email || "Signed in"}</small></span>
            <LogOut size={16} className="uv-signout-icon" />
          </button>
        </div>
      </aside>

      {showMobileNav && <button className="uv-scrim" aria-label="Close navigation" onClick={() => setShowMobileNav(false)} />}
      <section className="uv-main">
        <header className="uv-topbar">
          <button className="uv-mobile-toggle" onClick={() => setShowMobileNav(!showMobileNav)} aria-label="Toggle navigation"><Menu size={20} /></button>
          <div className="uv-breadcrumb"><span>Workspace</span><ChevronRight size={14} /><strong>Overview</strong></div>
          <div className="uv-top-actions">
            <button
              className="uv-icon-button uv-theme-toggle"
              type="button"
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              onClick={() => setTheme((current) => current === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={17} />}
            </button>
            <div className="uv-notification-wrap">
              <button className="uv-icon-button" aria-label="Notifications" aria-expanded={showNotifications} onClick={() => setShowNotifications(!showNotifications)}>
                <Bell size={19} /><span className="uv-notification-dot" />
              </button>
              {showNotifications && <div className="uv-notification-popover"><div className="uv-popover-heading"><strong>Notifications</strong><span>Recent</span></div><div className="uv-notification-item"><span className="uv-notice-icon"><HeartHandshake size={16} /></span><div><strong>Welcome to Found</strong><p>Your community is ready to help reunite missing things.</p><small>Just now</small></div></div><a href="#my-reports" onClick={() => setShowNotifications(false)}>View your reports <ChevronRight size={14} /></a></div>}
            </div>
            <button className="uv-top-avatar" onClick={signOut} title="Sign out">{name.slice(0, 1)}</button>
          </div>
        </header>

        <div className="uv-content" id="overview">
          <div className="uv-welcome-row"><div><div className="uv-eyebrow"><span className="uv-live-dot" /> COMMUNITY CARE, MADE SIMPLE</div><h1>Good to see you, {name}<span className="uv-wave">.</span></h1><p className="uv-subtitle">A little information can help something important find its way home.</p></div><a className="uv-primary-button" href="#report-item"><Plus size={17} /> Report an item</a></div>

          <section className="uv-stats" aria-label="Your report summary">
            <article className="uv-stat-card"><div className="uv-stat-top"><span className="uv-stat-icon uv-icon-olive"><PackageSearch size={18} /></span><span className="uv-stat-caption">YOUR ACTIVITY</span></div><strong>{items.length.toString().padStart(2, "0")}</strong><p>Total reports submitted</p><div className="uv-stat-foot"><span className="uv-stat-foot-dot" /> Across your account</div></article>
            <article className="uv-stat-card"><div className="uv-stat-top"><span className="uv-stat-icon uv-icon-amber"><Clock3 size={18} /></span><span className="uv-stat-caption">IN PROGRESS</span></div><strong>{activeCount.toString().padStart(2, "0")}</strong><p>Still looking for a match</p><div className="uv-stat-foot">Open reports</div></article>
            <article className="uv-stat-card"><div className="uv-stat-top"><span className="uv-stat-icon uv-icon-green"><Check size={18} /></span><span className="uv-stat-caption">REUNITED</span></div><strong>{foundCount.toString().padStart(2, "0")}</strong><p>Marked as found</p><div className="uv-stat-foot">Every reunion matters</div></article>
            <article className="uv-stat-card uv-stat-highlight"><div className="uv-highlight-spark"><Sparkles size={18} /></div><span className="uv-stat-caption">A KIND REMINDER</span><strong>Small details<br />make a difference.</strong><p>Add a clear photo and where you last saw it.</p><a href="#report-item">Create a detailed report <ChevronRight size={14} /></a></article>
          </section>

          <div className="uv-dashboard-grid">
            <section className="uv-panel uv-reports-panel" id="my-reports">
              <div className="uv-panel-heading"><div><div className="uv-eyebrow">YOUR ACTIVITY</div><h2>My reports</h2></div><a className="uv-text-link" href="#report-item">New report <Plus size={15} /></a></div>
              <div className="uv-toolbar"><label className="uv-search"><Search size={16} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search your reports" /></label><button className="uv-filter-button" type="button" title="Filter reports"><Filter size={16} /><span>Filter</span><ChevronDown size={14} /></button></div>
              {loadError && <div className="uv-inline-error">{loadError}</div>}
              {loading ? <div className="uv-empty"><span className="uv-loader" /><p>Loading reports…</p></div> : filteredItems.length === 0 ? <div className="uv-empty"><span className="uv-empty-icon"><PackageSearch size={21} /></span><strong>{search ? "No matching reports" : "No reports yet"}</strong><p>{search ? "Try another search term." : "When you report a missing item, you’ll find it here."}</p>{!search && <a href="#report-item" className="uv-small-button">Create your first report <ChevronRight size={15} /></a>}</div> : <div className="uv-report-list">{filteredItems.slice(0, 5).map((item) => <article className="uv-report-row" key={item.id}><span className="uv-item-thumb"><PackageSearch size={19} /></span><div className="uv-report-info"><strong>{item.itemName}</strong><p>{item.itemDescription || "No description provided"}</p><small><Clock3 size={12} /> {item.itemLostDate || item.date || "Date not provided"}</small></div><StatusPill status={item.itemStatus} /><button className="uv-row-more" aria-label={`View ${item.itemName}`}><ChevronRight size={17} /></button></article>)}</div>}
              {items.length > 5 && <a className="uv-view-all" href="#my-reports">View all reports <ChevronRight size={15} /></a>}
            </section>

            <aside className="uv-panel uv-community-panel" id="community">
              <div className="uv-panel-heading"><div><div className="uv-eyebrow">LOOKING TOGETHER</div><h2>Community board</h2></div><span className="uv-board-count">{lostItems.length} open</span></div>
              <p className="uv-community-intro">Recent items your neighbors are hoping to find.</p>
              {loading ? <div className="uv-community-loading">Finding recent reports…</div> : lostItems.length === 0 ? <div className="uv-community-empty">No community reports to show yet.</div> : <div className="uv-community-list">{lostItems.slice(0, 4).map((item) => <article className="uv-community-item" key={item.id}><span className="uv-community-thumb"><PackageSearch size={17} /></span><div><strong>{item.itemName}</strong><p>{item.itemLostDate || "Recently reported"}</p></div><ChevronRight size={15} className="uv-community-chevron" /></article>)}</div>}
              <div className="uv-kind-note"><HeartHandshake size={17} /><p><strong>Seen something?</strong><br />A quick message can make someone’s day.</p></div>
            </aside>
          </div>

          <section className="uv-panel uv-form-panel" id="report-item">
            <div className="uv-form-intro"><div className="uv-eyebrow">LET’S BRING IT BACK</div><h2>Report a missing item</h2><p>Share a few details and a photo. Your community can keep an eye out.</p><div className="uv-private-note"><ShieldCheck size={15} /> Your contact details aren’t shown on the community board.</div></div>
            <form className="uv-report-form" onSubmit={submitReport}>
              <div className="uv-form-grid">
                <label className="uv-field"><span>Item name <b>*</b></span><input required maxLength={100} value={form.itemName} onChange={(e) => setForm({ ...form, itemName: e.target.value })} placeholder="e.g. Black leather wallet" /></label>
                <label className="uv-field"><span>Date last seen <b>*</b></span><input required type="date" value={form.itemLostDate} onChange={(e) => setForm({ ...form, itemLostDate: e.target.value })} /></label>
                <label className="uv-field uv-field-full"><span>Description <b>*</b></span><textarea required maxLength={1000} rows={3} value={form.itemDescription} onChange={(e) => setForm({ ...form, itemDescription: e.target.value })} placeholder="Color, brand, distinctive marks, and where you last remember having it…" /><small>{form.itemDescription.length}/1000</small></label>
                <div className="uv-field uv-field-full"><span>Photo <b>*</b></span><input ref={imageInput} className="uv-file-input" type="file" accept="image/*" onChange={(e) => handleImage(e.target.files?.[0])} />{imagePreview ? <div className="uv-image-preview"><img src={imagePreview} alt="Preview of the missing item" /><div><strong>{form.image?.name}</strong><small>{form.image ? `${(form.image.size / 1024 / 1024).toFixed(1)} MB · Image preview` : ""}</small><button type="button" onClick={() => { setForm({ ...form, image: null }); if (imageInput.current) imageInput.current.value = ""; }}>Remove photo <X size={13} /></button></div></div> : <button type="button" className="uv-upload-zone" onClick={() => imageInput.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); handleImage(e.dataTransfer.files[0]); }}><span className="uv-upload-icon"><ImagePlus size={20} /></span><span><strong>Choose a photo or drag it here</strong><small>JPG, PNG, or WEBP · Up to 10 MB</small></span><span className="uv-browse-button"><Upload size={14} /> Browse</span></button>}</div>
              </div>
              {submitError && <div className="uv-inline-error" role="alert">{submitError}</div>}
              {submitSuccess && <div className="uv-inline-success" role="status"><Check size={16} />{submitSuccess}</div>}
              <div className="uv-form-footer"><span><b>*</b> Required fields</span><button className="uv-primary-button" type="submit" disabled={busy}>{busy ? <><span className="uv-button-spinner" /> Sending…</> : <>Submit report <ChevronRight size={16} /></>}</button></div>
            </form>
          </section>
          <footer className="uv-footer"><span>Made with care, for the things that matter.</span><span>Found <span className="uv-brand-dot">.</span> · Community helps community</span></footer>
        </div>
      </section>
    </main>
  );
}
