import { Link } from "react-router-dom";
import { LogIn, ShieldAlert, UserPlus } from "lucide-react";
import { Button } from "../components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../components/ui/dialog";

export const COMMUNITY_PATH = "/community";

/**
 * Where to send people so they land back on /community after authenticating.
 * Both mechanisms are provided – read whichever your Login/Signup pages use:
 *   • query string:   /login?redirect=%2Fcommunity
 *   • router state:   location.state.from.pathname === "/community"
 */
export function authLink(target: "/login" | "/signup") {
  return {
    to: `${target}?redirect=${encodeURIComponent(COMMUNITY_PATH)}`,
    state: { from: { pathname: COMMUNITY_PATH } },
  };
}

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** signed-out → offer login/signup; wrong-role → explain (e.g. an admin account). */
  mode: "signed-out" | "wrong-role";
};

export function SignInPrompt({ open, onOpenChange, mode }: Props) {
  const login = authLink("/login");
  const signup = authLink("/signup");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="lf-cm lf-cm-dialog">
        <DialogHeader className="lf-cm-dialog-head">
          <span className="lf-cm-dialog-icon" aria-hidden="true">
            {mode === "signed-out" ? <LogIn size={20} /> : <ShieldAlert size={20} />}
          </span>
          <DialogTitle className="lf-cm-dialog-title">
            {mode === "signed-out" ? "Sign in to post a lost item" : "This account can’t post"}
          </DialogTitle>
          <DialogDescription className="lf-cm-dialog-copy">
            {mode === "signed-out"
              ? "Browsing the board is open to everyone. To post, you’ll need a free account — we’ll bring you straight back here afterwards."
              : "Posting lost items is limited to regular member accounts. Please sign in with a member account to publish."}
          </DialogDescription>
        </DialogHeader>

        {mode === "signed-out" ? (
          <div className="lf-cm-dialog-actions">
            <Button asChild className="lf-cm-btn lf-cm-btn--primary">
              <Link to={login.to} state={login.state}>
                <LogIn aria-hidden="true" size={16} /> Log in
              </Link>
            </Button>
            <Button asChild variant="outline" className="lf-cm-btn lf-cm-btn--secondary">
              <Link to={signup.to} state={signup.state}>
                <UserPlus aria-hidden="true" size={16} /> Create an account
              </Link>
            </Button>
          </div>
        ) : (
          <div className="lf-cm-dialog-actions">
            <Button className="lf-cm-btn lf-cm-btn--primary" onClick={() => onOpenChange(false)}>
              Got it
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
