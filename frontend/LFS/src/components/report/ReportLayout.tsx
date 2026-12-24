import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ChevronRight } from "lucide-react";
import logo from "../../assets/logo.svg";
import "../../assets/UserDashboard.css";
import "../../assets/ReportItem.css";

/** The page around the "lost" and "found" forms: top bar and white panel. */
export function ReportLayout({ children }: { children: ReactNode }) {
  return (
    <main className="uv-page uv-report-page">
      <header className="uv-report-top">
        <Link className="uv-report-brand" to="/community" aria-label="LFS community board">
          <img src={logo} alt="" width={36} height={36} />
          <span>LFS</span>
        </Link>
        <Link className="uv-report-back" to="/community">
          <ArrowLeft size={18} aria-hidden="true" /> Back to the board
        </Link>
      </header>
      <section className="uv-panel uv-form-panel">{children}</section>
    </main>
  );
}

/** The error line, the required note and the submit button. */
export function ReportFooter({ error, busy, submitLabel }: { error: string; busy: boolean; submitLabel: string }) {
  return (
    <>
      {error && <div className="uv-inline-error" role="alert">{error}</div>}
      <div className="uv-form-footer">
        <span><b>*</b> Required fields</span>
        <button className="uv-primary-button" type="submit" disabled={busy}>
          {busy ? (
            <><span className="uv-button-spinner" /> Sending…</>
          ) : (
            <>{submitLabel} <ChevronRight size={18} aria-hidden="true" /></>
          )}
        </button>
      </div>
    </>
  );
}
