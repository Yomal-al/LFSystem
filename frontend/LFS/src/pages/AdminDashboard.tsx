import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Bell, Check, ChevronRight, CircleUserRound, Crown, LogOut, Moon,
  Plus, Search, ShieldCheck, Sun, Users, X,
} from "lucide-react";
// @ts-ignore — uses the existing frontend Axios client when copied into the project
import api from "../../api.js";
import "../assets/UserDashboard.css";
import "../assets/AdminDashboard.css";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";

type Role = "ADMIN" | "USER";
type Account = {
  id: string;
  firstname?: string;
  lastname?: string;
  email: string;
  mobileNo?: string;
  role: Role;
};
type AccountForm = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  mobileNo: string;
  address: string;
};

const emptyForm: AccountForm = {
  firstName: "", lastName: "", email: "", password: "", mobileNo: "", address: "",
};

const navigate = useNavigate();
const { logout } = useAuth();

function signOut() {
  logout();
  navigate("/login", { replace: true });
}

function tokenRole(): string {
  try {
    const token = localStorage.getItem("token");
    if (!token) return "";
    const raw = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const claims = JSON.parse(atob(raw.padEnd(Math.ceil(raw.length / 4) * 4, "=")));
    return String(claims.role || "").toUpperCase();
  } catch {
    return "";
  }
}

export default function AdminDashboard() {
  const [role] = useState(tokenRole);
  const [theme, setTheme] = useState<"light" | "dark">(() =>
    localStorage.getItem("laf-theme") === "dark" ? "dark" : "light",
  );
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | Role>("ALL");
  const [dialog, setDialog] = useState<"USER" | "ADMIN" | null>(null);
  const [form, setForm] = useState<AccountForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => { localStorage.setItem("laf-theme", theme); }, [theme]);

  async function loadAccounts() {
    setLoading(true);
    setLoadError("");
    try {
      const response = await api.get<Account[]>("/users");
      setAccounts(response.data);
    } catch {
      setLoadError("Could not load accounts. Sign in with an administrator account and check the backend.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (role === "ADMIN") void loadAccounts();
    else setLoading(false);
  }, [role]);

  const filtered = useMemo(() => accounts.filter((account) => {
    const name = `${account.firstname || ""} ${account.lastname || ""}`.toLowerCase();
    const matchesQuery = `${name} ${account.email} ${account.mobileNo || ""}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (roleFilter === "ALL" || account.role === roleFilter);
  }), [accounts, query, roleFilter]);

  const userCount = accounts.filter((account) => account.role === "USER").length;
  const adminCount = accounts.filter((account) => account.role === "ADMIN").length;

  function openDialog(kind: "USER" | "ADMIN") {
    setForm(emptyForm);
    setFormError("");
    setDialog(kind);
  }

  async function createAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dialog) return;
    setSaving(true);
    setFormError("");
    setNotice("");
    try {
      await api.post(dialog === "ADMIN" ? "/registerAdmin" : "/signup", form);
      setNotice(`${dialog === "ADMIN" ? "Administrator" : "User"} account created.`);
      setDialog(null);
      setForm(emptyForm);
      await loadAccounts();
    } catch (error: any) {
      const status = error?.response?.status;
      setFormError(status === 403
        ? "Your account is not authorized to create administrators."
        : status === 409
          ? "An account with that email already exists."
          : "Could not create the account. Check the details and backend response.");
    } finally {
      setSaving(false);
    }
  }

  function signOut() {
    localStorage.removeItem("token");
    window.location.assign("/login");
  }

  if (role !== "ADMIN") {
    return <main className="uv-page"><section className="uv-panel ad-denied"><ShieldCheck size={30} /><h1>Admin access required</h1><p>This page is for administrator accounts. The backend checks permissions for account-management requests too.</p><button className="uv-primary-button" onClick={() => window.location.assign("/home")}>Back to dashboard</button></section></main>;
  }

  return (
    <main className={`uv-page ${theme === "dark" ? "uv-dark" : ""}`}>
      <aside className="uv-sidebar">
        <a className="uv-brand" href="#accounts"><span className="uv-brand-mark"><ShieldCheck size={21} /></span><span>found<span className="uv-brand-dot">.</span></span></a>
        <div className="uv-workspace-label">ADMINISTRATION</div>
        <nav className="uv-side-nav" aria-label="Admin navigation">
          <a className="uv-nav-link uv-nav-active" href="#accounts"><span className="uv-nav-icon"><Users size={17} /></span>Accounts</a>
          <a className="uv-nav-link" href="#user-count"><span className="uv-nav-icon"><CircleUserRound size={17} /></span>Users<span className="uv-nav-count">{userCount}</span></a>
          <a className="uv-nav-link" href="#admin-count"><span className="uv-nav-icon"><Crown size={17} /></span>Admins<span className="uv-nav-count">{adminCount}</span></a>
        </nav>
        <div className="uv-sidebar-bottom">
          <div className="uv-help-card"><div className="uv-help-icon"><ShieldCheck size={17} /></div><strong>Admin workspace</strong><p>Account creation is sent through the secured backend API.</p></div>
          <button className="uv-account" onClick={signOut} type="button"><span className="uv-avatar"><Crown size={15} /></span><span className="uv-account-copy"><strong>Administrator</strong><small>Manage accounts</small></span><LogOut size={16} className="uv-signout-icon" /></button>
        </div>
      </aside>

      <section className="uv-main">
        <header className="uv-topbar">
          <div className="uv-breadcrumb"><span>Administration</span><ChevronRight size={14} /><strong>Accounts</strong></div>
          <div className="uv-top-actions">
            <button className="uv-icon-button" type="button" title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`} onClick={() => setTheme((current) => current === "dark" ? "light" : "dark")}>{theme === "dark" ? <Sun size={18} /> : <Moon size={17} />}</button>
            <button className="uv-icon-button" type="button" title="Notifications"><Bell size={18} /></button>
            <button className="uv-top-avatar" title="Sign out" onClick={signOut}><Crown size={14} /></button>
          </div>
        </header>

        <div className="uv-content" id="accounts">
          <div className="uv-welcome-row"><div><div className="uv-eyebrow"><span className="uv-live-dot" /> SYSTEM MANAGEMENT</div><h1>Account directory<span className="uv-wave">.</span></h1><p className="uv-subtitle">Manage the people helping your community reunite lost items.</p></div><div className="ad-actions"><button className="ad-secondary-button" onClick={() => openDialog("ADMIN")}><Crown size={15} /> Add admin</button><button className="uv-primary-button" onClick={() => openDialog("USER")}><Plus size={17} /> Add user</button></div></div>

          <section className="uv-stats ad-stats" aria-label="Account counts">
            <article className="uv-stat-card"><div className="uv-stat-top"><span className="uv-stat-icon uv-icon-olive"><Users size={18} /></span><span className="uv-stat-caption">ALL ACCOUNTS</span></div><strong>{accounts.length.toString().padStart(2, "0")}</strong><p>Registered accounts</p></article>
            <article className="uv-stat-card" id="user-count"><div className="uv-stat-top"><span className="uv-stat-icon uv-icon-green"><CircleUserRound size={18} /></span><span className="uv-stat-caption">COMMUNITY MEMBERS</span></div><strong>{userCount.toString().padStart(2, "0")}</strong><p>Standard user accounts</p></article>
            <article className="uv-stat-card" id="admin-count"><div className="uv-stat-top"><span className="uv-stat-icon uv-icon-amber"><Crown size={18} /></span><span className="uv-stat-caption">ADMINISTRATORS</span></div><strong>{adminCount.toString().padStart(2, "0")}</strong><p>Accounts with admin access</p></article>
          </section>

          <section className="uv-panel ad-directory">
            <div className="uv-panel-heading"><div><div className="uv-eyebrow">PEOPLE IN YOUR SYSTEM</div><h2>All accounts</h2></div><button className="ad-refresh" onClick={() => void loadAccounts()} disabled={loading}>Refresh</button></div>
            {notice && <div className="uv-inline-success"><Check size={16} />{notice}<button className="ad-dismiss" onClick={() => setNotice("")} aria-label="Dismiss notice"><X size={14} /></button></div>}
            {loadError && <div className="uv-inline-error" role="alert">{loadError}</div>}
            <div className="ad-toolbar"><label className="uv-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, email, or phone" /></label><select className="ad-role-filter" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value as "ALL" | Role)} aria-label="Filter by role"><option value="ALL">All roles</option><option value="USER">Users</option><option value="ADMIN">Admins</option></select></div>
            <div className="ad-table-wrap"><table className="ad-table"><thead><tr><th>ACCOUNT</th><th>EMAIL</th><th>PHONE</th><th>ROLE</th></tr></thead><tbody>
              {loading ? <tr><td colSpan={4} className="ad-table-state">Loading accounts…</td></tr> : filtered.length === 0 ? <tr><td colSpan={4} className="ad-table-state">{loadError ? "Accounts are unavailable." : "No matching accounts."}</td></tr> : filtered.map((account) => { const name = `${account.firstname || ""} ${account.lastname || ""}`.trim() || "Unnamed account"; return <tr key={account.id}><td><div className="ad-person"><span className={`ad-person-avatar ${account.role === "ADMIN" ? "ad-avatar-admin" : ""}`}>{name.slice(0, 1).toUpperCase()}</span><span><strong>{name}</strong><small>Account · {account.id?.slice(0, 8) || "—"}</small></span></div></td><td>{account.email}</td><td>{account.mobileNo || "—"}</td><td><span className={`ad-role-pill ${account.role === "ADMIN" ? "ad-role-admin" : "ad-role-user"}`}>{account.role === "ADMIN" ? <Crown size={12} /> : <CircleUserRound size={12} />} {account.role || "USER"}</span></td></tr>; })}
            </tbody></table></div>
            <div className="ad-table-footer"><span>Showing {filtered.length} of {accounts.length} accounts</span><span>Edit and removal actions need backend endpoints.</span></div>
          </section>
          <footer className="uv-footer"><span>Manage access with care.</span><span>Found <span className="uv-brand-dot">.</span> · Administrator workspace</span></footer>
        </div>
      </section>

      {dialog && <div className="ad-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) setDialog(null); }}><section className="ad-modal" role="dialog" aria-modal="true" aria-labelledby="ad-modal-title"><header><span className="ad-modal-icon">{dialog === "ADMIN" ? <Crown size={19} /> : <CircleUserRound size={19} />}</span><div><div className="uv-eyebrow">NEW ACCOUNT</div><h2 id="ad-modal-title">Add {dialog === "ADMIN" ? "administrator" : "user"}</h2></div><button className="ad-modal-close" type="button" onClick={() => setDialog(null)} aria-label="Close" disabled={saving}><X size={18} /></button></header><p className="ad-modal-desc">Create an account with a temporary password. Share it securely and ask the person to change it.</p><form onSubmit={createAccount}><div className="ad-form-grid"><label>First name<input required maxLength={60} value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} /></label><label>Last name<input required maxLength={60} value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} /></label><label className="ad-full">Email<input required type="email" maxLength={50} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label><label className="ad-full">Temporary password<input required type="password" minLength={8} maxLength={100} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><small>Use at least 8 characters.</small></label><label>Phone (optional)<input value={form.mobileNo} onChange={(e) => setForm({ ...form, mobileNo: e.target.value })} /></label><label>Address (optional)<input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></label></div>{formError && <div className="uv-inline-error" role="alert">{formError}</div>}<div className="ad-modal-footer"><button className="ad-cancel" type="button" onClick={() => setDialog(null)} disabled={saving}>Cancel</button><button className="uv-primary-button" type="submit" disabled={saving}>{saving ? "Creating…" : `Create ${dialog === "ADMIN" ? "admin" : "user"}`}</button></div></form></section></div>}
    </main>
  );
}
