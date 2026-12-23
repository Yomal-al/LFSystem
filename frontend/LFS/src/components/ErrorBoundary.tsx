import { Component, type ErrorInfo, type ReactNode } from "react";

/** Shows a way out instead of a blank page when something crashes or fails to download. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack);
  }

  // Back and forward should work from the message too.
  reset = () => this.setState({ failed: false });

  componentDidMount() {
    window.addEventListener("popstate", this.reset);
  }

  componentWillUnmount() {
    window.removeEventListener("popstate", this.reset);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main role="alert" className="mx-auto grid min-h-screen max-w-xl content-center justify-items-start gap-4 p-8">
        <h1 className="text-3xl font-semibold">This page didn’t load</h1>
        <p>Check your connection, then reload the page.</p>
        <button type="button" className="rounded-lg bg-[#08241f] px-5 py-3 font-semibold text-white" onClick={() => window.location.reload()}>
          Reload
        </button>
      </main>
    );
  }
}
