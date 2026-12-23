import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Plus, Search, X } from "lucide-react";
import logo from "../assets/logo.svg";
import "../assets/CommunityPage.css";

import type { LostItem } from "../api/communityApi";
import { useCommunitySession } from "../api/communitySession";
import { useLostItems, useNewestItems } from "../api/useLostItems";
import { ReturnedPanel } from "../components/community/ReturnedPanel";
import { ItemDetails } from "../components/community/ItemDetails";
import { NewlyLost } from "../components/community/NewlyLost";
import { PagedItems } from "../components/community/PagedItems";
import { PostLostItemDialog } from "../components/PostLostItemDialog";
import { SignInPrompt, authLink } from "../components/SignInPrompt";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Skeleton } from "../components/ui/skeleton";

export default function CommunityPage() {
  const session = useCommunitySession();
  const [query, setQuery] = useState("");
  const newest = useNewestItems();
  const board = useLostItems(query.trim());

  const [openItem, setOpenItem] = useState<LostItem | null>(null);
  const [postOpen, setPostOpen] = useState(false);
  const [promptMode, setPromptMode] = useState<"signed-out" | "wrong-role" | null>(null);
  const [posted, setPosted] = useState(false);
  const noticeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!posted) return;
    noticeRef.current?.focus();
    const timer = window.setTimeout(() => setPosted(false), 9000);
    return () => window.clearTimeout(timer);
  }, [posted]);

  function handlePostClick() {
    if (session.isLoading) return;
    if (!session.isSignedIn) setPromptMode("signed-out");
    else if (!session.canPost) setPromptMode("wrong-role");
    else setPostOpen(true);
  }

  function handlePosted() {
    setPostOpen(false);
    setQuery("");
    setPosted(true);
    void newest.reload();
    void board.reload();
  }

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
                <Link className="lf-cm-header-link" to="/home">Dashboard</Link>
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
          {posted && (
            <div className="lf-cm-notice" role="status" ref={noticeRef} tabIndex={-1}>
              <span className="lf-cm-notice-icon" aria-hidden="true"><Check size={16} /></span>
              <p>Your lost item is now on the board.</p>
              <button type="button" className="lf-cm-iconbutton" aria-label="Dismiss message" onClick={() => setPosted(false)}>
                <X size={18} aria-hidden="true" />
              </button>
            </div>
          )}

          {!board.searching && <NewlyLost items={newest.items} loading={newest.status === "loading"} onOpen={setOpenItem} />}

          <section aria-labelledby="lf-cm-lost-title">
            <div className="lf-cm-section-head">
              <h2 id="lf-cm-lost-title">{board.searching ? "Search results" : "Lost items"}</h2>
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
                {Array.from({ length: 6 }, (_, index) => (
                  <Skeleton key={index} height={286} style={{ borderRadius: 14 }} />
                ))}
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

        <ReturnedPanel query={query.trim()} onOpen={setOpenItem} />
      </main>

      <footer className="lf-cm-footer">
        <p>We never show members’ emails or phone numbers on this board.</p>
        <Link to="/">Back to LFS home</Link>
      </footer>

      <ItemDetails item={openItem} onClose={() => setOpenItem(null)} />
      <PostLostItemDialog open={postOpen} onOpenChange={setPostOpen} onPosted={handlePosted} />
      <SignInPrompt
        open={promptMode !== null}
        mode={promptMode ?? "signed-out"}
        onOpenChange={(open) => {
          if (!open) setPromptMode(null);
        }}
      />
    </div>
  );
}
