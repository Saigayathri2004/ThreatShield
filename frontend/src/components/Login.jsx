import React, { useState } from "react";
import {
  Shield,
  User,
  Briefcase,
  Key,
  ArrowRight,
  UserPlus,
  Phone,
} from "lucide-react";
import {
  auth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  db,
  ref,
  set,
} from "../firebase";

const Login = ({ onLogin }) => {
  const [isOfficial, setIsOfficial] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Default credentials for demo purposes
  const DEMO_USER = "user@test.com";
  const DEMO_OFFICIAL = "admin@test.com";
  const DEMO_PASSWORD = "password123";

  // Quick fill helper for the user
  const handleDemoFill = () => {
    setEmail(isOfficial ? DEMO_OFFICIAL : DEMO_USER);
    setPassword(DEMO_PASSWORD);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isOfficial) {
        if (email !== "admin@gmail.com") {
          setError("Access Denied: Unrecognized official credential.");
          setLoading(false);
          return;
        }
        await signInWithEmailAndPassword(auth, email, password);
        onLogin("official");
      } else {
        if (isSignUp) {
          if (!phone) {
            setError("Phone number is required for sign up.");
            setLoading(false);
            return;
          }
          const userCredential = await createUserWithEmailAndPassword(
            auth,
            email,
            password,
          );
          // Save the phone number to the realtime database
          await set(ref(db, `users/${userCredential.user.uid}`), {
            email: email,
            phone: phone,
            createdAt: new Date().toISOString(),
          });
        } else {
          await signInWithEmailAndPassword(auth, email, password);
        }
        onLogin("user");
      }
    } catch (err) {
      console.error(err);
      if (err.code === "auth/email-already-in-use") {
        setError("Email is already in use. Please sign in instead.");
      } else if (
        err.code === "auth/wrong-password" ||
        err.code === "auth/user-not-found" ||
        err.code === "auth/invalid-credential"
      ) {
        setError("Invalid email or password. Please try again.");
      } else if (err.code === "auth/weak-password") {
        setError("Password should be at least 6 characters.");
      } else {
        setError("Authentication failed. Please check your credentials.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        className="glass-panel animate-in"
        style={{ width: "100%", maxWidth: "450px", padding: "40px" }}
      >
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <Shield
            style={{
              width: "48px",
              height: "48px",
              color: "var(--accent-blue)",
              margin: "0 auto 16px",
            }}
          />
          <h1 style={{ fontSize: "2rem", marginBottom: "8px" }}>
            ThreatShield
          </h1>
          <p style={{ color: "var(--text-secondary)" }}>
            Sign in to continue to the platform.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            gap: "8px",
            marginBottom: "24px",
            background: "var(--bg-secondary)",
            padding: "6px",
            borderRadius: "12px",
          }}
        >
          <button
            type="button"
            className={`btn ${!isOfficial ? "btn-primary" : "btn-secondary"}`}
            style={{
              flex: 1,
              border: "none",
              padding: "10px 8px",
              whiteSpace: "nowrap",
            }}
            onClick={() => {
              setIsOfficial(false);
              setError("");
              setEmail("");
              setPassword("");
              setPhone("");
            }}
          >
            <User size={18} /> User Access
          </button>
          <button
            type="button"
            className={`btn ${isOfficial ? "btn-primary" : "btn-secondary"}`}
            style={{
              flex: 1,
              border: "none",
              padding: "10px 8px",
              whiteSpace: "nowrap",
            }}
            onClick={() => {
              setIsOfficial(true);
              setIsSignUp(false); // Officials cannot sign up here
              setError("");
              setEmail("");
              setPassword("");
              setPhone("");
            }}
          >
            <Briefcase size={18} /> Official Portal
          </button>
        </div>

        {error && (
          <div
            style={{
              padding: "12px",
              background: "var(--danger-glow)",
              color: "#fca5a5",
              borderRadius: "8px",
              marginBottom: "20px",
              fontSize: "0.875rem",
              border: "1px solid rgba(239, 68, 68, 0.3)",
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label className="input-label">Email Address</label>
            <div style={{ position: "relative" }}>
              <User
                size={18}
                style={{
                  position: "absolute",
                  left: "16px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--text-secondary)",
                }}
              />
              <input
                type="email"
                required
                className="input-field"
                placeholder={
                  isOfficial ? "admin@threatshield.gov" : "you@example.com"
                }
                style={{ paddingLeft: "48px" }}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          {!isOfficial && isSignUp && (
            <div className="input-group">
              <label className="input-label">Phone Number</label>
              <div style={{ position: "relative" }}>
                <Phone
                  size={18}
                  style={{
                    position: "absolute",
                    left: "16px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "var(--text-secondary)",
                  }}
                />
                <input
                  type="tel"
                  required
                  className="input-field"
                  placeholder="+1 (555) 000-0000"
                  style={{ paddingLeft: "48px" }}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="input-group">
            <label className="input-label">Password</label>
            <div style={{ position: "relative" }}>
              <Key
                size={18}
                style={{
                  position: "absolute",
                  left: "16px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--text-secondary)",
                }}
              />
              <input
                type="password"
                required
                className="input-field"
                placeholder="••••••••"
                style={{ paddingLeft: "48px" }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: "100%", marginTop: "12px" }}
            disabled={loading}
          >
            {loading ? (
              <span className="loader"></span>
            ) : (
              <>
                {isSignUp ? <UserPlus size={20} /> : <ArrowRight size={20} />}{" "}
                {isSignUp ? "Sign Up" : "Sign In"}
              </>
            )}
          </button>

          {!isOfficial && (
            <div
              style={{
                textAlign: "center",
                marginTop: "16px",
                color: "var(--text-secondary)",
                fontSize: "0.875rem",
              }}
            >
              {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
              <button
                type="button"
                onClick={() => setIsSignUp(!isSignUp)}
                style={{
                  background: "none",
                  border: "none",
                  color: "var(--accent-blue)",
                  cursor: "pointer",
                  fontWeight: "600",
                }}
              >
                {isSignUp ? "Sign In" : "Sign Up"}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default Login;
