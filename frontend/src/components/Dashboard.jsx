import React, { useState, useEffect } from "react";
import axios from "axios";
import { db, ref, onValue, query, orderByChild, set } from "../firebase";
import {
  Shield,
  AlertTriangle,
  Clock,
  CheckCircle,
  Search,
  Filter,
  X,
  Phone,
  Mail,
  Calendar,
  Activity,
} from "lucide-react";

const Dashboard = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    let unsubscribe = () => {};

    const fetchReports = async () => {
      try {
        // Fallback to demo local server if Firebase keys aren't set
        if (db.app.options.apiKey === "YOUR_API_KEY") {
          const res = await axios.get("http://localhost:5000/api/reports");
          setReports(res.data.reports || []);
          setLoading(false);
          return;
        }

        // Setup real-time listener for reports
        const reportsRef = query(ref(db, "reports"), orderByChild("createdAt"));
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
            setReports(fetchedReports.reverse()); // Reverse to get newest first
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

    fetchReports();

    return () => unsubscribe();
  }, []);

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

  const handleStatusChange = async (newStatus) => {
    if (!selectedReport) return;
    setUpdatingStatus(true);
    try {
      await set(ref(db, `reports/${selectedReport.id}/status`), newStatus);
      // Update local state to reflect change immediately in the modal
      setSelectedReport({ ...selectedReport, status: newStatus });
    } catch (err) {
      console.error("Failed to update status", err);
      alert("Error updating status. Check your permissions.");
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <div className="animate-in">
      <header
        style={{
          marginBottom: "2rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <h1 style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>
            Cyber Official Dashboard
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "1.1rem" }}>
            Review and manage incoming threat reports from users.
          </p>
        </div>
        <div style={{ display: "flex", gap: "12px" }}>
          <div style={{ position: "relative" }}>
            <Search
              size={18}
              style={{
                position: "absolute",
                left: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--text-secondary)",
              }}
            />
            <input
              type="text"
              className="input-field"
              placeholder="Search ID or User..."
              style={{ paddingLeft: "40px", width: "250px" }}
            />
          </div>
          <button className="btn btn-secondary">
            <Filter size={18} /> Filter
          </button>
        </div>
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
                Reporter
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
                Status
              </th>
              <th
                style={{
                  padding: "16px 24px",
                  color: "var(--text-secondary)",
                  fontWeight: 500,
                }}
              >
                Date
              </th>
              <th
                style={{
                  padding: "16px 24px",
                  color: "var(--text-secondary)",
                  fontWeight: 500,
                }}
              >
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan="6"
                  style={{ padding: "48px", textAlign: "center" }}
                >
                  <span className="loader"></span>
                </td>
              </tr>
            ) : reports.length === 0 ? (
              <tr>
                <td
                  colSpan="6"
                  style={{
                    padding: "48px",
                    textAlign: "center",
                    color: "var(--text-secondary)",
                  }}
                >
                  No reports active right now.
                </td>
              </tr>
            ) : (
              reports.map((report) => (
                <tr
                  key={report.id}
                  style={{ borderBottom: "1px solid var(--border-color)" }}
                >
                  <td style={{ padding: "16px 24px", fontWeight: 600 }}>
                    #{report.id?.substring(0, 8) || report.id}
                  </td>
                  <td style={{ padding: "16px 24px" }}>{report.user}</td>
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
                        className={
                          report.type?.includes("Malware") ||
                          report.type?.includes("Scam")
                            ? "danger-icon"
                            : ""
                        }
                        style={{
                          color:
                            report.type === "Phishing"
                              ? "var(--warning)"
                              : "var(--danger)",
                        }}
                      />
                      {report.type}
                    </div>
                  </td>
                  <td style={{ padding: "16px 24px" }}>
                    <span className={`badge ${getStatusBadge(report.status)}`}>
                      {report.status}
                    </span>
                  </td>
                  <td
                    style={{
                      padding: "16px 24px",
                      color: "var(--text-secondary)",
                    }}
                  >
                    {new Date(
                      report.createdAt || report.date,
                    ).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                    })}
                  </td>
                  <td style={{ padding: "16px 24px" }}>
                    <button
                      className="btn btn-secondary"
                      style={{ padding: "6px 12px", fontSize: "0.875rem" }}
                      onClick={() => setSelectedReport(report)}
                    >
                      Open Case
                    </button>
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
              Case Details: #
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
                  Reporter
                </p>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    marginBottom: "4px",
                  }}
                >
                  <Mail size={16} color="var(--accent-blue)" />{" "}
                  <span>{selectedReport.user}</span>
                </div>
                <div
                  style={{ display: "flex", alignItems: "center", gap: "8px" }}
                >
                  <Phone size={16} color="var(--success)" />{" "}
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
                  <Shield size={16} color="var(--danger)" />{" "}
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
                Threat Context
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
                AI Analysis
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
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div
                style={{ display: "flex", alignItems: "center", gap: "12px" }}
              >
                <Activity size={20} color="var(--text-secondary)" />
                <span style={{ fontWeight: 500 }}>Update Status:</span>
              </div>

              <select
                className="input-field"
                style={{ width: "200px" }}
                value={selectedReport.status}
                disabled={updatingStatus}
                onChange={(e) => handleStatusChange(e.target.value)}
              >
                <option value="Pending">Pending</option>
                <option value="Investigating">Investigating</option>
                <option value="Resolved">Resolved</option>
              </select>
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
                Close Case Window
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
