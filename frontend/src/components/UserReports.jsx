import React, { useState, useEffect } from "react";
import {
  auth,
  db,
  ref,
  onValue,
  query,
  orderByChild,
  equalTo,
} from "../firebase";
import {
  Shield,
  Clock,
  CheckCircle,
  Search,
  AlertTriangle,
  X,
  Mail,
  Phone,
  Calendar,
  Activity,
} from "lucide-react";

const UserReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState(null);

  useEffect(() => {
    let unsubscribe = () => {};

    const fetchUserReports = async () => {
      try {
        const currentUserEmail = auth?.currentUser?.email;
        if (!currentUserEmail) {
          setLoading(false);
          return;
        }

        // We orderBy "user" and use equalTo to fetch only this user's reports
        // Note: For complex queries in RTDB, sometimes it's easier to fetch and filter locally if indexes aren't set,
        // but this works natively if indexed, or implicitly filters locally by the SDK.
        const reportsRef = query(
          ref(db, "reports"),
          orderByChild("user"),
          equalTo(currentUserEmail),
        );

        unsubscribe = onValue(
          reportsRef,
          (snapshot) => {
            const fetchedReports = [];
            snapshot.forEach((childSnapshot) => {
              fetchedReports.push({
                id: childSnapshot.key,
                ...childSnapshot.val(),
              });
            });

            // Sort by date descending (newest first)
            fetchedReports.sort(
              (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
            );

            setReports(fetchedReports);
            setLoading(false);
          },
          (err) => {
            console.error("Firebase DB Error:", err);
            setLoading(false);
          },
        );
      } catch (err) {
        console.error("Failed to setup reports stream", err);
        setLoading(false);
      }
    };

    fetchUserReports();

    return () => unsubscribe();
  }, [auth?.currentUser?.email]);

  const getStatusBadge = (status) => {
    switch (status) {
      case "Pending":
        return "badge-high";
      case "Investigating":
        return "badge-warning";
      case "Resolved":
        return "badge-low";
      default:
        return "badge-medium";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "Pending":
        return <Clock size={16} className="text-danger" />;
      case "Investigating":
        return <AlertTriangle size={16} className="text-warning" />;
      case "Resolved":
        return <CheckCircle size={16} className="text-success" />;
      default:
        return <Clock size={16} />;
    }
  };

  return (
    <div className="animate-in">
      <header
        style={{
          marginBottom: "2rem",
        }}
      >
        <h1 style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>
          My Reports
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "1.1rem" }}>
          Track the status of the threats you have submitted.
        </p>
      </header>

      <div className="glass-panel" style={{ padding: 0, overflow: "hidden" }}>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            textAlign: "left",
          }}
        >
          <thead>
            <tr
              style={{
                borderBottom: "1px solid var(--border-color)",
                backgroundColor: "rgba(255,255,255,0.02)",
              }}
            >
              <th
                style={{
                  padding: "16px 24px",
                  color: "var(--text-secondary)",
                  fontWeight: 500,
                }}
              >
                Report ID
              </th>
              <th
                style={{
                  padding: "16px 24px",
                  color: "var(--text-secondary)",
                  fontWeight: 500,
                }}
              >
                Threat Type
              </th>
              <th
                style={{
                  padding: "16px 24px",
                  color: "var(--text-secondary)",
                  fontWeight: 500,
                }}
              >
                Submission Date
              </th>
              <th
                style={{
                  padding: "16px 24px",
                  color: "var(--text-secondary)",
                  fontWeight: 500,
                }}
              >
                Current Status
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan="4"
                  style={{ padding: "48px", textAlign: "center" }}
                >
                  <span className="loader"></span>
                </td>
              </tr>
            ) : reports.length === 0 ? (
              <tr>
                <td
                  colSpan="4"
                  style={{
                    padding: "48px",
                    textAlign: "center",
                    color: "var(--text-secondary)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "12px",
                    }}
                  >
                    <Search
                      size={48}
                      style={{ color: "var(--border-color)" }}
                    />
                    <span>You haven't submitted any reports yet.</span>
                  </div>
                </td>
              </tr>
            ) : (
              reports.map((report) => (
                <tr
                  key={report.id}
                  style={{
                    borderBottom: "1px solid var(--border-color)",
                    cursor: "pointer",
                  }}
                  className="hover-bg-subtle"
                  onClick={() => setSelectedReport(report)}
                >
                  <td style={{ padding: "16px 24px", fontWeight: 600 }}>
                    #{report.id?.substring(0, 8) || report.id}
                  </td>
                  <td style={{ padding: "16px 24px" }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      <Shield
                        size={16}
                        style={{
                          color: report.type?.includes("Phishing")
                            ? "var(--warning)"
                            : "var(--danger)",
                        }}
                      />
                      {report.type}
                    </div>
                  </td>
                  <td
                    style={{
                      padding: "16px 24px",
                      color: "var(--text-secondary)",
                    }}
                  >
                    {new Date(report.createdAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  <td style={{ padding: "16px 24px" }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      {getStatusIcon(report.status)}
                      <span
                        className={`badge ${getStatusBadge(report.status)}`}
                      >
                        {report.status}
                      </span>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selectedReport && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.6)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "20px",
          }}
        >
          <div
            className="glass-panel animate-in"
            style={{
              width: "100%",
              maxWidth: "600px",
              maxHeight: "90vh",
              overflowY: "auto",
              position: "relative",
              margin: "auto",
            }}
          >
            <button
              onClick={() => setSelectedReport(null)}
              style={{
                position: "absolute",
                top: "20px",
                right: "20px",
                background: "transparent",
                border: "none",
                color: "var(--text-secondary)",
                cursor: "pointer",
              }}
            >
              <X size={24} />
            </button>

            <h2
              style={{
                fontSize: "1.5rem",
                marginBottom: "24px",
                color: "var(--text-primary)",
                textAlign: "center",
              }}
            >
              My Report: #
              {selectedReport.id?.substring(0, 8) || selectedReport.id}
            </h2>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "16px",
                marginBottom: "24px",
              }}
            >
              <div
                style={{
                  background: "var(--bg-secondary)",
                  padding: "16px",
                  borderRadius: "8px",
                }}
              >
                <p
                  style={{
                    margin: "0 0 8px",
                    color: "var(--text-secondary)",
                    fontSize: "0.875rem",
                  }}
                >
                  Contact Info Sent
                </p>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    marginBottom: "4px",
                  }}
                >
                  <Mail size={16} color="var(--accent-blue)" />
                  <span>{selectedReport.user}</span>
                </div>
                <div
                  style={{ display: "flex", alignItems: "center", gap: "8px" }}
                >
                  <Phone size={16} color="var(--success)" />
                  <span>{selectedReport.userPhone || "Not Provided"}</span>
                </div>
              </div>
              <div
                style={{
                  background: "var(--bg-secondary)",
                  padding: "16px",
                  borderRadius: "8px",
                }}
              >
                <p
                  style={{
                    margin: "0 0 8px",
                    color: "var(--text-secondary)",
                    fontSize: "0.875rem",
                  }}
                >
                  Timeline & Threat
                </p>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    marginBottom: "4px",
                  }}
                >
                  <Calendar size={16} color="var(--warning)" />
                  <span>
                    {new Date(
                      selectedReport.createdAt || selectedReport.date,
                    ).toLocaleString()}
                  </span>
                </div>
                <div
                  style={{ display: "flex", alignItems: "center", gap: "8px" }}
                >
                  <Shield size={16} color="var(--danger)" />
                  <span>{selectedReport.type}</span>
                </div>
              </div>
            </div>

            <div style={{ marginBottom: "24px" }}>
              <h3
                style={{
                  fontSize: "1rem",
                  marginBottom: "12px",
                  borderBottom: "1px solid var(--border-color)",
                  paddingBottom: "8px",
                }}
              >
                Information Submitted
              </h3>
              {selectedReport.context?.text && (
                <p
                  style={{
                    background: "rgba(255,255,255,0.02)",
                    padding: "12px",
                    borderRadius: "8px",
                    fontSize: "0.9rem",
                    fontStyle: "italic",
                    whiteSpace: "pre-wrap",
                  }}
                >
                  "{selectedReport.context.text}"
                </p>
              )}
              {selectedReport.context?.link && (
                <p
                  style={{
                    background: "rgba(255,255,255,0.02)",
                    padding: "12px",
                    borderRadius: "8px",
                    fontSize: "0.9rem",
                  }}
                >
                  <strong>Link:</strong> {selectedReport.context.link}
                </p>
              )}
            </div>

            <div style={{ marginBottom: "24px" }}>
              <h3
                style={{
                  fontSize: "1rem",
                  marginBottom: "12px",
                  borderBottom: "1px solid var(--border-color)",
                  paddingBottom: "8px",
                }}
              >
                AI Analysis Results
              </h3>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  marginBottom: "12px",
                }}
              >
                <div
                  style={{
                    padding: "8px 16px",
                    background: "var(--bg-secondary)",
                    borderRadius: "8px",
                    fontWeight: "bold",
                    fontSize: "1.2rem",
                    color:
                      selectedReport.threat?.riskLevel === "High"
                        ? "var(--danger)"
                        : "var(--warning)",
                  }}
                >
                  Confidence Score:{" "}
                  {selectedReport.threat?.confidenceScore || 0}/100
                </div>
              </div>
              <p
                style={{
                  lineHeight: "1.6",
                  color: "var(--text-secondary)",
                  fontSize: "0.95rem",
                }}
              >
                {selectedReport.threat?.explanation ||
                  "No explanation provided."}
              </p>
            </div>

            <div
              style={{
                borderTop: "1px solid var(--border-color)",
                paddingTop: "24px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "12px",
              }}
            >
              <div
                style={{ display: "flex", alignItems: "center", gap: "12px" }}
              >
                <Activity size={20} color="var(--text-secondary)" />
                <span style={{ fontWeight: 500 }}>
                  Current Protocol Status:
                </span>
                <span
                  className={`badge ${getStatusBadge(selectedReport.status)}`}
                >
                  {selectedReport.status}
                </span>
              </div>
              <p
                style={{
                  fontSize: "0.85rem",
                  color: "var(--text-secondary)",
                  textAlign: "center",
                }}
              >
                Cyber Authorities will update this status as they investigate
                your report.
              </p>
            </div>

            <div style={{ marginTop: "24px", textAlign: "center" }}>
              <button
                className="btn btn-secondary"
                style={{
                  padding: "12px 32px",
                  width: "100%",
                  fontWeight: "bold",
                }}
                onClick={() => setSelectedReport(null)}
              >
                Close Report Viewer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserReports;
