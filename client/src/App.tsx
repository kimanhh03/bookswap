import { ReactNode } from "react";
import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./auth-context";
import { BrowsePage } from "./pages/BrowsePage";
import { LoginPage } from "./pages/LoginPage";
import { MyBooksPage } from "./pages/MyBooksPage";
import { RequestsPage } from "./pages/RequestsPage";

function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <p>Loading…</p>;
  return user ? <>{children}</> : <Navigate to="/login" replace />;
}

function Header() {
  const { user, signOut } = useAuth();
  return (
    <header className="header">
      <a href="#main" className="skip-link">Skip to content</a>
      <Link to="/" className="brand">BookSwap</Link>
      <nav>
        {user ? (
          <>
            <Link to="/my-books">My books</Link>
            <Link to="/requests">Requests</Link>
            <span className="who">{user.name}</span>
            <button className="link light" onClick={signOut}>Sign out</button>
          </>
        ) : (
          <Link to="/login">Sign in</Link>
        )}
      </nav>
    </header>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Header />
        <main id="main">
          <Routes>
            <Route path="/" element={<BrowsePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/my-books" element={<RequireAuth><MyBooksPage /></RequireAuth>} />
            <Route path="/requests" element={<RequireAuth><RequestsPage /></RequireAuth>} />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  );
}
