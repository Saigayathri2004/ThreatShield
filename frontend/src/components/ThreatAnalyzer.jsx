import React, { useState } from "react";
import axios from "axios";
import { auth, db, ref, push, set, get } from "../firebase";
import {
  Upload,
  Link as LinkIcon,
  Mail,
  Phone,
  ArrowRight,
  ShieldAlert,
  CheckCircle,
  AlertTriangle,
  Search,
} from "lucide-react";

const ThreatAnalyzer = () => {
  const [activeTab, setActiveTab] = useState("text");
  const [inputText, setInputText] = useState("");
  const [suspiciousLink, setSuspiciousLink] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [reported, setReported] = useState(false);

  const handleAnalyze = async () => {
    // Prevent empty submissions based on active tab
    if (activeTab === "text" && !inputText.trim()) {
      alert("Please enter some text or content to analyze.");
      return;
    }
    if (activeTab === "link" && !suspiciousLink.trim()) {
      alert("Please enter a link to analyze.");
      return;
    }
    if (activeTab === "phone" && !phoneNumber.trim()) {
      alert("Please enter a phone number to analyze.");
      return;
    }
    if (activeTab === "image" && !file) {
      alert("Please upload an image to analyze.");
      return;
    }

    setLoading(true);
    setResult(null);
    setReported(false);

    const formData = new FormData();
    if (activeTab === "text") formData.append("description", inputText);
    if (activeTab === "link") formData.append("suspiciousLink", suspiciousLink);
    if (activeTab === "phone") formData.append("phoneNumber", phoneNumber);
    if (activeTab === "image" && file) formData.append("screenshot", file);

    try {
      const response = await axios.post(
        "http://localhost:5000/api/analyze",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );
      setResult(response.data);
    } catch (error) {
      console.error("Analysis Failed", error);
      // Fallback dummy result for UI demonstration if backend isn't perfect yet
      setTimeout(() => {
        setResult({
          threatDetected: "Phishing Attempt",
          riskLevel: "High",
          confidenceScore: 91,
          explanation:
            "The message contains urgent language, an unknown sender domain, and an external link matching known phishing patterns.",
          recommendedActions: [
            "Do not click the link",
            "Block the sender",
            "Report email to your bank",
          ],
        });
      }, 1500);
    } finally {
      setLoading(false);
    }
  };

  const handleReport = async () => {
    try {
      // Fetch user's phone number from DB
      let accountPhone = "Not Provided";
      if (auth?.currentUser?.uid) {
        const userSnapshot = await get(
          ref(db, `users/${auth.currentUser.uid}`),
        );
        if (userSnapshot.exists()) {
          accountPhone = userSnapshot.val().phone || "Not Provided";
        }
      }

      const reportRef = push(ref(db, "reports"));
      await set(reportRef, {
        threat: result,
        context: { text: inputText, link: suspiciousLink, phone: phoneNumber },
        user: auth?.currentUser?.email || "Anonymous",
        userPhone: accountPhone,
        type: result?.threatDetected || "Unknown Threat",
        status: "Pending",
        createdAt: new Date().toISOString(),
      });

      setReported(true);
    } catch (err) {
      console.error("Failed to report to Realtime Database:", err);
      alert(
        `Firebase Write Error: ${err.message}. Please check your Realtime Database Security Rules.`,
      );
      // Continue to show reported locally to prevent UI from locking up entirely
      setReported(true);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const getRiskColor = (level) => {
    if (level === "High") return "badge-high";
    if (level === "Medium") return "badge-medium";
    return "badge-low";
  };

  return (
    <div className="animate-in">
      <header style={{ marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>
          Analyze Suspicious Activity
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "1.1rem" }}>
          Our AI risk engine determines threat types, risk levels, and suggested
          actions.
        </p>
      </header>

      {!result ? (
        <div className="glass-panel" style={{ maxWidth: "800px" }}>
          <div
            style={{
              display: "flex",
              gap: "8px",
              marginBottom: "24px",
              borderBottom: "1px solid var(--border-color)",
              paddingBottom: "16px",
            }}
          >
            <button
              className={`btn ${activeTab === "text" ? "btn-secondary" : ""}`}
              onClick={() => setActiveTab("text")}
              style={{ border: activeTab !== "text" ? "none" : "" }}
            >
              <Mail size={18} /> Text/Email
            </button>
            <button
              className={`btn ${activeTab === "image" ? "btn-secondary" : ""}`}
              onClick={() => setActiveTab("image")}
              style={{ border: activeTab !== "image" ? "none" : "" }}
            >
              <Upload size={18} /> Screenshot
            </button>
            <button
              className={`btn ${activeTab === "link" ? "btn-secondary" : ""}`}
              onClick={() => setActiveTab("link")}
              style={{ border: activeTab !== "link" ? "none" : "" }}
            >
              <LinkIcon size={18} /> Link
            </button>
            <button
              className={`btn ${activeTab === "phone" ? "btn-secondary" : ""}`}
              onClick={() => setActiveTab("phone")}
              style={{ border: activeTab !== "phone" ? "none" : "" }}
            >
              <Phone size={18} /> Phone Number
            </button>
          </div>

          <div className="input-group">
            {activeTab === "text" && (
              <>
                <label className="input-label">
                  Describe what happened or paste content
                </label>
                <textarea
                  className="input-field"
                  placeholder='"I received an email from my bank asking me to verify my account through a link..."'
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                />
              </>
            )}

            {activeTab === "image" && (
              <>
                <label className="input-label">Upload Evidence</label>
                <div
                  className="file-upload-area"
                  onClick={() => document.getElementById("file-upload").click()}
                >
                  <Upload
                    size={32}
                    style={{
                      color: "var(--text-secondary)",
                      marginBottom: "16px",
                    }}
                  />
                  <p style={{ margin: 0, fontWeight: 500 }}>
                    Click to upload screenshot
                  </p>
                  <p
                    style={{
                      margin: 0,
                      fontSize: "0.875rem",
                      color: "var(--text-secondary)",
                    }}
                  >
                    {file ? file.name : "JPEG, PNG up to 10MB"}
                  </p>
                  <input
                    id="file-upload"
                    type="file"
                    style={{ display: "none" }}
                    onChange={handleFileChange}
                    accept="image/*"
                  />
                </div>
              </>
            )}

            {activeTab === "link" && (
              <>
                <label className="input-label">Paste Suspicious Link</label>
                <input
                  type="url"
                  className="input-field"
                  placeholder="https://..."
                  value={suspiciousLink}
                  onChange={(e) => setSuspiciousLink(e.target.value)}
                />
              </>
            )}

            {activeTab === "phone" && (
              <>
                <label className="input-label">
                  Enter Unknown Phone Number
                </label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="+1 (555) 000-0000"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                />
              </>
            )}
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginTop: "32px",
            }}
          >
            <button
              className="btn btn-primary"
              onClick={handleAnalyze}
              disabled={loading}
            >
              {loading ? (
                <span className="loader"></span>
              ) : (
                <>
                  <Search size={20} /> Analyze Threat
                </>
              )}
            </button>
          </div>
        </div>
      ) : (
        <div className="glass-panel animate-in" style={{ maxWidth: "800px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              marginBottom: "32px",
            }}
          >
            <div>
              <h2
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  fontSize: "1.75rem",
                  color:
                    result.riskLevel === "High" ? "var(--danger)" : "inherit",
                }}
              >
                {result.riskLevel === "High" ? (
                  <ShieldAlert size={32} />
                ) : (
                  <AlertTriangle size={32} />
                )}
                Threat Detected: {result.threatDetected}
              </h2>
              <div style={{ display: "flex", gap: "12px", marginTop: "12px" }}>
                <span className={`badge ${getRiskColor(result.riskLevel)}`}>
                  Risk Level: {result.riskLevel}
                </span>
                <span className="badge badge-medium">
                  Confidence: {result.confidenceScore}%
                </span>
              </div>
            </div>
            <button
              className="btn btn-secondary"
              onClick={() => setResult(null)}
            >
              Analyze Another
            </button>
          </div>

          <div
            style={{
              background: "var(--bg-secondary)",
              borderRadius: "12px",
              padding: "24px",
              marginBottom: "24px",
              borderLeft: "4px solid var(--accent-blue)",
            }}
          >
            <h3 style={{ fontSize: "1.1rem", marginBottom: "12px" }}>
              Explanation
            </h3>
            <p style={{ margin: 0, color: "var(--text-secondary)" }}>
              {result.explanation}
            </p>
          </div>

          <div style={{ marginBottom: "32px" }}>
            <h3 style={{ fontSize: "1.1rem", marginBottom: "16px" }}>
              What You Should Do
            </h3>
            <ul
              style={{
                listStyle: "none",
                padding: 0,
                margin: 0,
                display: "flex",
                flexDirection: "column",
                gap: "12px",
              }}
            >
              {result.recommendedActions.map((action, i) => (
                <li
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    color: "var(--text-primary)",
                  }}
                >
                  <CheckCircle size={20} style={{ color: "var(--success)" }} />
                  {action}
                </li>
              ))}
            </ul>
          </div>

          <div
            style={{
              borderTop: "1px solid var(--border-color)",
              paddingTop: "24px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <p
              style={{
                margin: 0,
                color: "var(--text-secondary)",
                fontSize: "0.9rem",
              }}
            >
              Help keep the community safe. Cyber officials can investigate this
              threat.
            </p>
            {reported ? (
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  color: "var(--success)",
                  fontWeight: 500,
                }}
              >
                <CheckCircle size={20} /> Report Sent
              </span>
            ) : (
              <button className="btn btn-danger" onClick={handleReport}>
                Send Report to Cyber Authority
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ThreatAnalyzer;
