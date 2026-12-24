import { Link } from "react-router-dom";
import { LogIn, ShieldAlert, UserPlus } from "lucide-react";
import { Button } from "../components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../components/ui/dialog";

export const COMMUNITY_PATH = "/community";

export const REPORT_PATH = "/report-item";

export const foundPath = (itemId: string) => `/found-item/${encodeURIComponent(itemId)}`;

/** A login or sign-up link that brings people to `returnTo` afterwards. */
export function authLink(target: "/login" | "/signup", returnTo: string = COMMUNITY_PATH) {
  return {
    to: `${target}?redirect=${encodeURIComponent(returnTo)}`,
    state: { from: { pathname: returnTo } },
  };
}

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** signed-out → offer login/signup; wrong-role → explain (e.g. an admin account). */
  mode: "signed-out" | "wrong-role";
  /** The page they were heading to: the report form, or the found form of an item. */
  returnTo?: string;
};

export function SignInPrompt({ open, onOpenChange, mode, returnTo = REPORT_PATH }: Props) {
  const posting = returnTo === REPORT_PATH;
  const login = authLink("/login", returnTo);
  const signup = authLink("/signup", returnTo);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="lf-cm lf-cm-dialog">
        <DialogHeader className="lf-cm-dialog-head">
          <span className="lf-cm-dialog-icon" aria-hidden="true">
            {mode === "signed-out" ? <LogIn size={20} /> : <ShieldAlert size={20} />}
          </span>
          <DialogTitle className="lf-cm-dialog-title">
            {mode === "signed-out" ? (posting ? "Sign in to post a lost item" : "Sign in to mark it as found") : "This account can’t do that"}
          </DialogTitle>
          <DialogDescription className="lf-cm-dialog-copy">
            {mode === "signed-out"
              ? "Browsing the board is open to everyone. For this you’ll need a free account. We’ll take you straight to the form afterwards."
              : "Only member accounts can post lost items or mark them as found. Log in with a member account to continue."}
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
