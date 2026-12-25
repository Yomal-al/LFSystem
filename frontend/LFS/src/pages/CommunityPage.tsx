import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Check, Plus, Search, X } from "lucide-react";
import logo from "../assets/logo.svg";
import "../assets/CommunityPage.css";
import { loadDashboardFonts } from "./dashboardFonts";

import { ApiError, type LostItem } from "../api/communityApi";
import { useAuth } from "../auth/AuthProvider";
import { useCommunitySession } from "../api/communitySession";
import { linkedItemId } from "../api/itemLink";
import { useFoundNotices } from "../api/useFoundNotices";
import { useLostItems, useNewestItems } from "../api/useLostItems";
import { FoundNotices } from "../components/community/FoundNotices";
import { ReturnedPanel } from "../components/community/ReturnedPanel";
import { LoadingCard } from "../components/community/LoadingCard";
import { ItemDetails } from "../components/community/ItemDetails";
import { LinkedItem } from "../components/community/LinkedItem";
import { NewlyLost } from "../components/community/NewlyLost";
import { PagedItems } from "../components/community/PagedItems";
import { REPORT_PATH, SignInPrompt, authLink, foundPath } from "../components/SignInPrompt";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";

loadDashboardFonts();

export default function CommunityPage() {
  const session = useCommunitySession();
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const newest = useNewestItems();
  const board = useLostItems(query.trim());
  const finds = useFoundNotices(session.canPost ? (user?.email ?? null) : null);
  const [returnedVersion, setReturnedVersion] = useState(0);

  // Set when the page was opened from a shared link, until that popup is closed.
  const linkedId = linkedItemId(location.search);
  const closeLinked = () => navigate(".", { replace: true });

  const [openItem, setOpenItem] = useState<LostItem | null>(null);
  const [openReturned, setOpenReturned] = useState<LostItem | null>(null);
  const [promptMode, setPromptMode] = useState<"signed-out" | "wrong-role" | null>(null);
  const [promptPath, setPromptPath] = useState(REPORT_PATH);
  // Set by the report and found pages after a successful send.
  const [notice, setNotice] = useState<{ text: string } | null>(() => {
    const text = (location.state as { notice?: string } | null)?.notice;
    return text ? { text } : null;
  });
  const noticeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!notice) return;
    noticeRef.current?.focus();
    navigate(".", { replace: true, state: null }); // so a page reload doesn't show it again
    const timer = window.setTimeout(() => setNotice(null), 9000);
    return () => window.clearTimeout(timer);
  }, [notice, navigate]);

  /** Opens a member-only form, or explains what is needed first. */
  function openForm(path: string, state?: { item: LostItem }) {
    if (session.isLoading) return;
    setOpenItem(null);
    if (session.canPost) {
      navigate(path, { state });
      return;
    }
    if (linkedId) closeLinked();
    setPromptPath(path);
    setPromptMode(session.isSignedIn ? "wrong-role" : "signed-out");
  }

  const currentMember = useRef(user?.email);
  currentMember.current = user?.email;

  /** These two failures can take the notice off the screen, so the page explains them. */
  async function answerFind(send: () => Promise<void>) {
    try {
      await send();
    } catch (error) {
      const status = error instanceof ApiError ? error.status : 0;
      if (status === 401) setNotice({ text: "Your login has ended. Log in again to answer." });
      if (status === 404 || status === 409) setNotice({ text: "That find was already answered. The list is up to date now." });
      throw error;
    }
  }

  async function confirmFind(id: string) {
    await answerFind(() => finds.confirm(id));
    setReturnedVersion((version) => version + 1); // it is now a returned item
  }

  async function rejectFind(id: string) {
    await answerFind(() => finds.reject(id));
    if (currentMember.current !== user?.email) return; // logged out in the meantime
    setNotice({ text: "Your item is back on the board." });
    void board.reload();
    void newest.reload();
  }

  // The server was asleep and has just woken up, so load the items again.
  const reloadBoard = board.reload;
  const reloadNewest = newest.reload;
  useEffect(() => {
    const onReady = () => {
      void reloadBoard();
      void reloadNewest();
      setReturnedVersion((version) => version + 1);
    };
    window.addEventListener("lf-server-ready", onReady);
    return () => window.removeEventListener("lf-server-ready", onReady);
  }, [reloadBoard, reloadNewest]);

  const handlePostClick = () => openForm(REPORT_PATH);

  const login = authLink("/login");

  return (
    <div className="lf-cm lf-cm-page">
      <a className="lf-cm-skip" href="#lf-cm-main">Skip to content</a>
      <div className="lf-cm-backdrop" aria-hidden="true" />

      <header className="lf-cm-header">
        <div className="lf-cm-header-inner">
          <Link className="lf-cm-brand" to="/" aria-label="LFS home">
            <img src={logo} alt="" width={36} height={36} />
            <span>LFS</span>
          </Link>

          <div className="lf-cm-header-search" role="search">
            <Input
              type="search"
              icon={<Search />}
              aria-label="Search lost items"
              placeholder="Search lost items"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onClear={() => setQuery("")}
              clearLabel="Clear search"
            />
          </div>

          <nav className="lf-cm-header-actions" aria-label="Account">
            {!session.isLoading &&
              (session.isSignedIn ? (
                <>
                  {!session.canPost && <Link className="lf-cm-header-link" to="/admin">Dashboard</Link>}
                  <button type="button" className="lf-cm-header-link" onClick={logout}>Log out</button>
                </>
              ) : (
                <Link className="lf-cm-header-link" to={login.to} state={login.state}>Log in</Link>
              ))}
            <Button type="button" onClick={handlePostClick}>
              <Plus aria-hidden="true" /> <span>Post<span className="lf-cm-post-more"> a lost item</span></span>
            </Button>
          </nav>
        </div>
      </header>

      <main id="lf-cm-main" className="lf-cm-layout">
        <h1 className="lf-cm-visually-hidden">Community board</h1>

        <div className="lf-cm-main">
          {notice && (
            <div className="lf-cm-notice" role="status" ref={noticeRef} tabIndex={-1}>
              <span className="lf-cm-notice-icon" aria-hidden="true"><Check size={16} /></span>
              <p>{notice.text}</p>
              <button type="button" className="lf-cm-iconbutton" aria-label="Dismiss message" onClick={() => setNotice(null)}>
                <X size={18} aria-hidden="true" />
              </button>
            </div>
          )}

          {!board.searching && (
            <FoundNotices notices={finds.notices} onConfirm={confirmFind} onReject={rejectFind} onClose={finds.close} />
          )}

          {!board.searching && <NewlyLost items={newest.items} loading={newest.status === "loading"} onOpen={setOpenItem} />}

          <section aria-labelledby="lf-cm-lost-title">
            <div className="lf-cm-section-head">
              <h2 id="lf-cm-lost-title" tabIndex={-1}>{board.searching ? "Search results" : "Lost items"}</h2>
              <p aria-live="polite">
                {board.status === "ready" && board.total > 0 && (board.searching ? `${board.total} found` : `${board.total} still missing`)}
              </p>
            </div>

            {board.error && board.status === "ready" && (
              <div className="lf-cm-inlineerror" role="alert">
                <span>{board.error}</span>
                <button type="button" className="lf-cm-linkbutton" onClick={() => board.goTo(board.page)}>Try again</button>
              </div>
            )}

            {board.status === "loading" && (
              <div className="lf-cm-grid" aria-busy="true" aria-label="Loading lost items">
                {Array.from({ length: 8 }, (_, index) => <LoadingCard key={index} />)}
              </div>
            )}

            {board.status === "error" && (
              <div className="lf-cm-state" role="alert">
                <h3>We couldn’t load the board</h3>
                <p>{board.error}</p>
                <Button type="button" onClick={() => void board.reload()}>Try again</Button>
              </div>
            )}

            {board.status === "ready" && board.items.length === 0 && (
              <div className="lf-cm-state">
                {board.searching ? (
                  <>
                    <h3>No lost items match “{query.trim()}”</h3>
                    <p>Try fewer words, or a different one.</p>
                    <Button type="button" variant="secondary" onClick={() => setQuery("")}>Clear search</Button>
                  </>
                ) : (
                  <>
                    <h3>No lost items yet</h3>
                    <p>If you’ve lost something, post it and people nearby can look out for it.</p>
                    <Button type="button" onClick={handlePostClick}>Post a lost item</Button>
                  </>
                )}
              </div>
            )}

            {board.status === "ready" && board.items.length > 0 && (
              <PagedItems
                items={board.items}
                page={board.page}
                totalPages={board.totalPages}
                turning={board.turning}
                query={query.trim()}
                onOpen={setOpenItem}
                onPage={board.goTo}
              />
            )}

            {board.truncated && <p className="lf-cm-hint">This search covers the most recent posts only.</p>}
          </section>
        </div>

        <ReturnedPanel key={returnedVersion} query={query.trim()} onOpen={setOpenReturned} />
      </main>

      <footer className="lf-cm-footer">
        <p>Emails and phone numbers are never shown publicly on this board.</p>
        {!session.isSignedIn && <Link to="/">Back to LFS home</Link>}
      </footer>

      <ItemDetails
        item={openItem}
        onClose={() => setOpenItem(null)}
        onFound={(item) => openForm(foundPath(item.id), { item })}
      />
      <ItemDetails item={openReturned} onClose={() => setOpenReturned(null)} />
      {linkedId && (
        <LinkedItem
          key={linkedId}
          id={linkedId}
          onClose={closeLinked}
          onFound={(item) => openForm(foundPath(item.id), { item })}
        />
      )}
      <SignInPrompt
        open={promptMode !== null}
        mode={promptMode ?? "signed-out"}
        returnTo={promptPath}
        onOpenChange={(open) => {
          if (!open) setPromptMode(null);
        }}
      />
    </div>
  );
}
