import React, { useState } from "react";
import {
  BookOpen,
  Shield,
  Lock,
  EyeOff,
  AlertTriangle,
  ChevronRight,
  CheckCircle,
} from "lucide-react";

const MODULES = [
  {
    id: 1,
    title: "Phishing Essentials",
    icon: <AlertTriangle size={24} style={{ color: "var(--warning)" }} />,
    description: "Learn how to spot fake emails and fraudulent links.",
    content: (
      <div>
        <h3 style={{ marginBottom: "16px", color: "var(--text-primary)" }}>
          What is Phishing?
        </h3>
        <p
          style={{
            marginBottom: "16px",
            color: "var(--text-secondary)",
            lineHeight: "1.6",
          }}
        >
          Phishing is a type of social engineering where an attacker sends a
          fraudulent message designed to trick a person into revealing sensitive
          information or to deploy malicious software.
        </p>
        <h3 style={{ marginBottom: "16px", color: "var(--text-primary)" }}>
          How to Spot It
        </h3>
        <ul style={{ listStyleType: "none", padding: 0, marginBottom: "16px" }}>
          <li
            style={{
              marginBottom: "8px",
              display: "flex",
              gap: "8px",
              alignItems: "center",
            }}
          >
            <CheckCircle size={16} color="var(--accent-blue)" /> The sender
            address looks suspicious (e.g., support@paypa1.com).
          </li>
          <li
            style={{
              marginBottom: "8px",
              display: "flex",
              gap: "8px",
              alignItems: "center",
            }}
          >
            <CheckCircle size={16} color="var(--accent-blue)" /> The message
            creates a false sense of urgency.
          </li>
          <li
            style={{
              marginBottom: "8px",
              display: "flex",
              gap: "8px",
              alignItems: "center",
            }}
          >
            <CheckCircle size={16} color="var(--accent-blue)" /> It contains
            unexpected attachments or links.
          </li>
        </ul>
        <div
          style={{
            padding: "16px",
            background: "rgba(56, 189, 248, 0.1)",
            borderRadius: "8px",
            borderLeft: "4px solid var(--accent-blue)",
          }}
        >
          <strong>Pro Tip:</strong> Hover over links without clicking them to
          see exactly where they lead!
        </div>
      </div>
    ),
  },
  {
    id: 2,
    title: "Data Privacy Settings",
    icon: <EyeOff size={24} style={{ color: "var(--accent-blue)" }} />,
    description: "Secure your personal footprints on social media and the web.",
    content: (
      <div>
        <h3 style={{ marginBottom: "16px", color: "var(--text-primary)" }}>
          Why Data Privacy Matters
        </h3>
        <p
          style={{
            marginBottom: "16px",
            color: "var(--text-secondary)",
            lineHeight: "1.6",
          }}
        >
          Open social media accounts can be mined by attackers to guess security
          questions, craft highly personalized spear-phishing emails, or steal
          identities.
        </p>
        <p
          style={{
            marginBottom: "16px",
            color: "var(--text-secondary)",
            lineHeight: "1.6",
          }}
        >
          To protect yourself, audit your app permissions quarterly and ensure
          your default social sharing is set to "Friends Only". Use ThreatShield
          to scan dubious "friend requests" or messages from strangers.
        </p>
      </div>
    ),
  },
  {
    id: 3,
    title: "Password Security",
    icon: <Lock size={24} style={{ color: "var(--success)" }} />,
    description: "Best practices for creating unbreakable credentials.",
    content: (
      <div>
        <h3 style={{ marginBottom: "16px", color: "var(--text-primary)" }}>
          Ditch the Passwords, Use Passphrases
        </h3>
        <p
          style={{
            marginBottom: "16px",
            color: "var(--text-secondary)",
            lineHeight: "1.6",
          }}
        >
          A 12-character password like "Tr0ub4dour&3" is hard for humans to
          remember but easy for computers to crack in 2024. Instead, string
          random words together: "CorrectHorseBatteryStaple". It's easier to
          remember and mathematically harder to guess.
        </p>
        <h3 style={{ marginBottom: "16px", color: "var(--text-primary)" }}>
          Two-Factor Authentication (2FA)
        </h3>
        <p
          style={{
            marginBottom: "16px",
            color: "var(--text-secondary)",
            lineHeight: "1.6",
          }}
        >
          Always enable 2FA on important accounts. By requiring a second piece
          of evidence (like a code from your phone), attackers can't get in even
          if they steal your password.
        </p>
      </div>
    ),
  },
  {
    id: 4,
    title: "Malware & Ransomware",
    icon: <AlertTriangle size={24} style={{ color: "var(--danger)" }} />,
    description: "Understand malicious software and how to prevent infections.",
    content: (
      <div>
        <h3 style={{ marginBottom: "16px", color: "var(--text-primary)" }}>
          The Threat of Malware
        </h3>
        <p
          style={{
            marginBottom: "16px",
            color: "var(--text-secondary)",
            lineHeight: "1.6",
          }}
        >
          Malware (malicious software) includes viruses, trojans, spyware, and
          ransomware. It's designed to disrupt, damage, or gain unauthorized
          access to a computer system. Ransomware specifically encrypts your
          files and demands payment to unlock them.
        </p>
        <h3 style={{ marginBottom: "16px", color: "var(--text-primary)" }}>
          Defensive Measures
        </h3>
        <ul style={{ listStyleType: "none", padding: 0, marginBottom: "16px" }}>
          <li
            style={{
              marginBottom: "8px",
              display: "flex",
              gap: "8px",
              alignItems: "center",
            }}
          >
            <CheckCircle size={16} color="var(--accent-blue)" /> Never download
            attachments from unknown senders.
          </li>
          <li
            style={{
              marginBottom: "8px",
              display: "flex",
              gap: "8px",
              alignItems: "center",
            }}
          >
            <CheckCircle size={16} color="var(--accent-blue)" /> Keep your OS
            and all software updated automatically.
          </li>
          <li
            style={{
              marginBottom: "8px",
              display: "flex",
              gap: "8px",
              alignItems: "center",
            }}
          >
            <CheckCircle size={16} color="var(--accent-blue)" /> Avoid pirated
            software and unofficial app stores.
          </li>
        </ul>
      </div>
    ),
  },
  {
    id: 5,
    title: "How to use ThreatShield",
    icon: <Shield size={24} style={{ color: "var(--accent-blue)" }} />,
    description: "Your guide to utilizing our AI analyzer and reporting tools.",
    content: (
      <div>
        <h3 style={{ marginBottom: "16px", color: "var(--text-primary)" }}>
          Step 1: The Threat Analyzer
        </h3>
        <p
          style={{
            marginBottom: "16px",
            color: "var(--text-secondary)",
            lineHeight: "1.6",
          }}
        >
          Got a suspicious text, a weird email link, or a strange phone call?
          Head over to the primary <strong>Threat Analyzer</strong> page. Select
          the type of evidence (Text, Link, Phone, or Image Upload), paste it
          in, and click "Analyze Threat". Our AI will give you an instant Risk
          Score and explain exactly why it might be dangerous.
        </p>
        <h3 style={{ marginBottom: "16px", color: "var(--text-primary)" }}>
          Step 2: Sending a Report
        </h3>
        <p
          style={{
            marginBottom: "16px",
            color: "var(--text-secondary)",
            lineHeight: "1.6",
          }}
        >
          If the analyzer flags something as a high-risk Phishing or Scam
          attempt, you can click <strong>Send Report to Cyber Authority</strong>
          . This immediately pushes the evidence—along with your account's
          safely stored phone number—directly to official investigator
          dashboards.
        </p>
        <h3 style={{ marginBottom: "16px", color: "var(--text-primary)" }}>
          Step 3: Tracking Status
        </h3>
        <p
          style={{
            marginBottom: "16px",
            color: "var(--text-secondary)",
            lineHeight: "1.6",
          }}
        >
          Wondering if they caught the scammer? Go to your{" "}
          <strong>My Reports</strong> tab. Click on any report you've submitted
          to pull up the full details and see the live Protocol Status.
          Authorities update this from "Pending" to "Investigating" to
          "Resolved" in real-time.
        </p>
      </div>
    ),
  },
];

const Awareness = () => {
  const [activeModule, setActiveModule] = useState(MODULES[0]);

  return (
    <div
      className="animate-in"
      style={{
        display: "flex",
        gap: "24px",
        height: "100%",
        alignItems: "flex-start",
      }}
    >
      {/* Sidebar List */}
      <div
        style={{
          flex: "1",
          minWidth: "300px",
          maxWidth: "350px",
          display: "flex",
          flexDirection: "column",
          gap: "16px",
        }}
      >
        <header style={{ marginBottom: "1rem" }}>
          <h1 style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>
            Threat Awareness
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "1rem" }}>
            Master cyber defense incrementally.
          </p>
        </header>

        <div className="glass-panel" style={{ padding: "12px" }}>
          {MODULES.map((mod) => (
            <div
              key={mod.id}
              onClick={() => setActiveModule(mod)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "16px",
                padding: "16px",
                borderRadius: "8px",
                cursor: "pointer",
                background:
                  activeModule.id === mod.id
                    ? "var(--bg-secondary)"
                    : "transparent",
                borderLeft:
                  activeModule.id === mod.id
                    ? "3px solid var(--accent-blue)"
                    : "3px solid transparent",
                transition: "all 0.2s ease",
                marginBottom: "8px",
              }}
              className="hover-bg-subtle"
            >
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "8px",
                  background: "rgba(255,255,255,0.05)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {mod.icon}
              </div>
              <div style={{ flex: 1 }}>
                <h4
                  style={{
                    margin: "0 0 4px",
                    fontSize: "1rem",
                    color:
                      activeModule.id === mod.id
                        ? "var(--text-primary)"
                        : "var(--text-secondary)",
                  }}
                >
                  {mod.title}
                </h4>
                <p
                  style={{
                    margin: 0,
                    fontSize: "0.8rem",
                    color: "var(--text-secondary)",
                  }}
                >
                  {mod.description.substring(0, 40)}...
                </p>
              </div>
              <ChevronRight
                size={18}
                style={{
                  color:
                    activeModule.id === mod.id
                      ? "var(--accent-blue)"
                      : "transparent",
                  transition: "color 0.2s ease",
                }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      <div
        className="glass-panel"
        style={{
          flex: "2",
          padding: "40px",
          minHeight: "600px",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            marginBottom: "32px",
          }}
        >
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "12px",
              background: "rgba(255,255,255,0.05)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {activeModule.icon}
          </div>
          <div>
            <h2 style={{ fontSize: "2rem", margin: "0 0 4px" }}>
              {activeModule.title}
            </h2>
            <p style={{ color: "var(--text-secondary)", margin: 0 }}>
              {activeModule.description}
            </p>
          </div>
        </div>

        <div style={{ flex: 1 }}>{activeModule.content}</div>

        <div
          style={{
            marginTop: "32px",
            paddingTop: "24px",
            borderTop: "1px solid var(--border-color)",
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <button
            className="btn btn-primary"
            onClick={() => {
              const currentIndex = MODULES.findIndex(
                (m) => m.id === activeModule.id,
              );
              if (currentIndex < MODULES.length - 1) {
                setActiveModule(MODULES[currentIndex + 1]);
              } else {
                setActiveModule(MODULES[0]); // Loop back or show completion
              }
            }}
          >
            {activeModule.id === MODULES.length
              ? "Restart Curriculum"
              : "Next Module"}{" "}
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Awareness;
