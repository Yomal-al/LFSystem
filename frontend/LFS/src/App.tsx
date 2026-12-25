import { lazy, Suspense, useEffect } from "react";
import { Link, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./auth/AuthProvider";
import { GuestOnly, RequireAuth, RequireRole } from "./auth/RouteGuards";
import { homePath } from "./auth/redirect";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { LoadingScreen } from "./components/LoadingScreen";
import { ScrollToTop } from "./components/ScrollToTop";
import { ServerStatus } from "./components/ServerStatus";

const loadCommunity = () => import("./pages/CommunityPage");
const loadAuth = () => import("./pages/AuthenticationPage");
const loadSignIn = () => import("./pages/login");
const loadSignUp = () => import("./pages/signup");

const LandingPage = lazy(() => import("./pages/LandingPage"));
const CommunityPage = lazy(loadCommunity);
const AuthenticationPage = lazy(loadAuth);
const SignIn = lazy(loadSignIn);
const SignUp = lazy(loadSignUp);
const ReportItem = lazy(() => import("./pages/ReportItem"));
const FoundItem = lazy(() => import("./pages/FoundItem"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));

/** Fetches the public pages once the first one is up, so opening them is instant. */
function usePreloadPublicPages() {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      for (const load of [loadCommunity, loadAuth, loadSignIn, loadSignUp]) load().catch(() => undefined);
    }, 2500);
    return () => window.clearTimeout(timer);
  }, []);
}

/** /home goes to the right start page, or to the login page. */
function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  return <Navigate to={user ? homePath(user.role) : "/login"} replace />;
}

function MessagePage({ title, text, link }: { title: string; text?: string; link: string }) {
  return (
    <main className="mx-auto grid min-h-screen max-w-xl content-center gap-3 p-8">
      <h1 className="text-3xl font-semibold">{title}</h1>
      {text && <p>{text}</p>}
      <Link className="justify-self-start underline underline-offset-4" to="/">{link}</Link>
    </main>
  );
}

export default function App() {
  usePreloadPublicPages();

  return (
    <ErrorBoundary>
      <AuthProvider>
        <ScrollToTop />
        <ServerStatus />
        <Suspense fallback={<LoadingScreen />}>
          <Routes>
            {/* Open to everyone, signed in or not */}
            <Route path="/community" element={<CommunityPage />} />

            {/* Visitors only: signed-in people are sent to their own start page */}
            <Route element={<GuestOnly />}>
              <Route path="/" element={<LandingPage />} />
              <Route element={<AuthenticationPage />}>
                <Route path="/login" element={<SignIn />} />
                <Route path="/signup" element={<SignUp />} />
              </Route>
            </Route>

            {/* Signed in, with the matching role */}
            <Route element={<RequireAuth />}>
              <Route element={<RequireRole role="USER" />}>
                <Route path="/report-item" element={<ReportItem />} />
                <Route path="/found-item/:itemId" element={<FoundItem />} />
              </Route>
              <Route element={<RequireRole role="ADMIN" />}>
                <Route path="/admin" element={<AdminDashboard />} />
              </Route>
            </Route>

            <Route path="/home" element={<HomeRedirect />} />
            {/* The old dashboard address, in case someone saved it */}
            <Route path="/app" element={<Navigate to="/community" replace />} />
            <Route path="/403" element={<MessagePage title="You can’t open this page" text="Your account doesn’t have permission to see it." link="Go back" />} />
            <Route path="*" element={<MessagePage title="Page not found" link="Back to the home page" />} />
          </Routes>
        </Suspense>
      </AuthProvider>
    </ErrorBoundary>
  );
}
