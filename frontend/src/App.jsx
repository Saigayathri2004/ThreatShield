import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  useLocation,
  Navigate,
  useNavigate,
} from "react-router-dom";
import {
  Shield,
  LayoutDashboard,
  Search,
  LogOut,
  FileText,
  BookOpen,
} from "lucide-react";
import ThreatAnalyzer from "./components/ThreatAnalyzer";
import Dashboard from "./components/Dashboard";
import UserReports from "./components/UserReports";
import Awareness from "./components/Awareness";
import Login from "./components/Login";
import { auth, onAuthStateChanged, signOut } from "./firebase";
import "./index.css";

const Sidebar = ({ userRole, onLogout }) => {
  const location = useLocation();

  return (
    <div className="sidebar">
      <div className="logo-area">
        <Shield className="logo-icon" />
        <span className="logo-text">ThreatShield</span>
      </div>
      <div className="nav-links">
        {userRole === "user" && (
          <>
            <Link
              to="/"
              className={`nav-link ${location.pathname === "/" ? "active" : ""}`}
            >
              <Search size={20} />
              <span>Threat Analyzer</span>
            </Link>
            <Link
              to="/reports"
              className={`nav-link ${location.pathname === "/reports" ? "active" : ""}`}
            >
              <FileText size={20} />
              <span>My Reports</span>
            </Link>
            <Link
              to="/awareness"
              className={`nav-link ${location.pathname === "/awareness" ? "active" : ""}`}
            >
              <BookOpen size={20} />
              <span>Threat Awareness</span>
            </Link>
          </>
        )}

        {userRole === "official" && (
          <Link
            to="/dashboard"
            className={`nav-link ${location.pathname === "/dashboard" ? "active" : ""}`}
          >
            <LayoutDashboard size={20} />
            <span>Official Dashboard</span>
          </Link>
        )}

        <button
          onClick={onLogout}
          className="nav-link"
          style={{
            background: "transparent",
            border: "none",
            width: "100%",
            textAlign: "left",
            cursor: "pointer",
            marginTop: "auto",
          }}
        >
          <LogOut size={20} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
};

// Protected Route Wrapper
const ProtectedRoute = ({ children, isAllowed, redirectPath = "/login" }) => {
  if (!isAllowed) {
    return <Navigate to={redirectPath} replace />;
  }
  return children;
};

function AppContent() {
  // role can be null, 'user', or 'official'
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      // Restore role smoothly if we lost it in a page refresh
      if (user && !role) {
        if (user.email === "admin@gmail.com") {
          setRole("official");
        } else {
          setRole("user");
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [role]);

  const handleLogin = (assignedRole) => {
    setRole(assignedRole);
    if (assignedRole === "official") {
      navigate("/dashboard");
    } else {
      navigate("/");
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.error(e);
    }
    setRole(null);
    navigate("/login");
  };

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          height: "100vh",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span className="loader"></span>
      </div>
    );
  }

  // If not logged in, only show Routes without the sidebar container
  if (!role) {
    return (
      <Routes>
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <div className="app-container">
      <Sidebar userRole={role} onLogout={handleLogout} />
      <main className="main-content">
        <Routes>
          <Route
            path="/"
            element={
              role === "official" ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <ProtectedRoute
                  isAllowed={role === "user"}
                  redirectPath="/login"
                >
                  <ThreatAnalyzer />
                </ProtectedRoute>
              )
            }
          />
          <Route
            path="/reports"
            element={
              <ProtectedRoute
                isAllowed={role === "user"}
                redirectPath={role === "official" ? "/dashboard" : "/login"}
              >
                <UserReports />
              </ProtectedRoute>
            }
          />
          <Route
            path="/awareness"
            element={
              <ProtectedRoute
                isAllowed={role === "user"}
                redirectPath={role === "official" ? "/dashboard" : "/login"}
              >
                <Awareness />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute
                isAllowed={role === "official"}
                redirectPath={role === "user" ? "/" : "/login"}
              >
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="*"
            element={
              <Navigate to={role === "official" ? "/dashboard" : "/"} replace />
            }
          />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
