import { useEffect, useState } from "react";
import "./admin.css";
import { getComplaintStats, INITIAL_COMPLAINTS } from "../data/complaints";

const ADMIN_AUTH_KEY = "civicAdminAuth";

// Private admin credentials (only for admin access at /admin)
const ADMIN_CREDENTIALS = {
  username: "admin",
  email: "admin@civicpulse.com",
  password: "CivicAdmin@2026",
};

const APPROVAL_SECTIONS = [
  { key: "Pending Approval", label: "Pending Approvals" },
  { key: "Approved", label: "Accepted Approvals" },
  { key: "Rejected", label: "Rejected Approvals" },
  { key: "All", label: "All Complaints" },
];

function getApprovalLabel(approvalStatus) {
  if (approvalStatus === "Approved" || approvalStatus === "Accepted") {
    return "Accepted";
  }
  if (approvalStatus === "Rejected") {
    return "Rejected";
  }
  return "Pending Approval";
}

function AdminPage({
  complaints = INITIAL_COMPLAINTS,
  onUpdateApproval,
  onUpdateStatus,
  onBackToCitizen,
}) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      return sessionStorage.getItem(ADMIN_AUTH_KEY) === "true";
    } catch {
      return false;
    }
  });
  const [adminUsername, setAdminUsername] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");
  const [filter, setFilter] = useState("Pending Approval");
  const [search, setSearch] = useState("");
  const [selectedComplaintId, setSelectedComplaintId] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [failedPhotoUrls, setFailedPhotoUrls] = useState({});

  useEffect(() => {
    if (!selectedComplaintId) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setSelectedComplaintId(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedComplaintId]);

  const handleAdminLogin = (e) => {
    e.preventDefault();
    setAuthError("");

    const enteredUser = adminUsername.trim().toLowerCase();
    const validUser =
      enteredUser === ADMIN_CREDENTIALS.username ||
      enteredUser === ADMIN_CREDENTIALS.email;

    if (!validUser || adminPassword !== ADMIN_CREDENTIALS.password) {
      setAuthError("Invalid admin username or password. Access denied.");
      return;
    }

    try {
      sessionStorage.setItem(ADMIN_AUTH_KEY, "true");
    } catch {
      // Ignore storage availability errors.
    }
    setIsAuthenticated(true);
    setAdminPassword("");
  };

  const handleAdminLogout = () => {
    try {
      sessionStorage.removeItem(ADMIN_AUTH_KEY);
    } catch {
      // Ignore storage availability errors.
    }
    setIsAuthenticated(false);
    setAdminUsername("");
    setAdminPassword("");
    setAuthError("");
  };

  if (!isAuthenticated) {
    return (
      <div className="admin-login-page">
        <div className="admin-login-card">
          <div className="admin-login-header">
            <span className="admin-role-pill">RESTRICTED ACCESS</span>
            <h1>
              Civic<span>Pulse</span> Admin
            </h1>
            <p>Sign in with your administrator credentials to review complaints.</p>
          </div>

          <form onSubmit={handleAdminLogin} className="admin-login-form">
            <div className="admin-form-group">
              <label>Username</label>
              <input
                type="text"
                placeholder="Enter admin username"
                value={adminUsername}
                onChange={(e) => setAdminUsername(e.target.value)}
                required
              />
            </div>

            <div className="admin-form-group">
              <label>Password</label>
              <div className="admin-password-box">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter admin password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="admin-show-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {authError && <p className="admin-auth-error">{authError}</p>}

            <button type="submit" className="admin-login-submit">
              Sign In to Admin Panel →
            </button>
          </form>

          <button
            type="button"
            className="admin-login-back"
            onClick={onBackToCitizen}
          >
            ← Back to Website
          </button>
        </div>
      </div>
    );
  }

  const stats = getComplaintStats(complaints);
  const query = search.trim().toLowerCase();

  const filteredComplaints = complaints.filter((item) => {
    const approval = item.approvalStatus || "Pending Approval";
    const matchesFilter = filter === "All" || approval === filter;
    if (!matchesFilter) return false;
    if (!query) return true;

    return (
      String(item.id || "").toLowerCase().includes(query) ||
      String(item.title || "").toLowerCase().includes(query) ||
      String(item.category || "").toLowerCase().includes(query) ||
      String(item.location || "").toLowerCase().includes(query)
    );
  });

  const getBadgeClass = (value) =>
    String(value || "").toLowerCase().replace(/\s+/g, "-");

  const handleApprovalAction = (complaintId, decision) => {
    if (onUpdateApproval) {
      onUpdateApproval(complaintId, decision);
    }
    const label = decision === "Approved" ? "Accepted" : "Rejected";
    setFeedback(`Complaint ${complaintId} has been ${label}.`);
  };

  const selectedComplaint =
    complaints.find((item) => item.id === selectedComplaintId) || null;

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <h2>
            Civic<span>Pulse</span>
          </h2>
          <span className="admin-role-pill">ADMIN PANEL</span>
        </div>

        <p className="admin-menu-title">APPROVAL QUEUE</p>

        <nav className="admin-nav">
          <button
            type="button"
            className={`admin-nav-btn ${
              filter === "Pending Approval" ? "active" : ""
            }`}
            onClick={() => setFilter("Pending Approval")}
          >
            <span>Pending Approvals</span>
            <span className="admin-nav-count">{stats.pendingApproval}</span>
          </button>

          <button
            type="button"
            className={`admin-nav-btn ${filter === "Approved" ? "active" : ""}`}
            onClick={() => setFilter("Approved")}
          >
            <span>Accepted Approvals</span>
            <span className="admin-nav-count">{stats.approved}</span>
          </button>

          <button
            type="button"
            className={`admin-nav-btn ${filter === "Rejected" ? "active" : ""}`}
            onClick={() => setFilter("Rejected")}
          >
            <span>Rejected Approvals</span>
            <span className="admin-nav-count">{stats.rejectedApproval}</span>
          </button>

          <button
            type="button"
            className={`admin-nav-btn ${filter === "All" ? "active" : ""}`}
            onClick={() => setFilter("All")}
          >
            <span>All Complaints</span>
            <span className="admin-nav-count">{stats.total}</span>
          </button>
        </nav>

        <div className="admin-sidebar-bottom">
          <button
            type="button"
            className="admin-back-btn"
            onClick={onBackToCitizen}
          >
            ← Back to Website
          </button>

          <button
            type="button"
            className="admin-logout-btn"
            onClick={handleAdminLogout}
          >
            Logout Admin
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-tag">ADMINISTRATION</span>
            <h1>Complaint Approvals</h1>
            <p>
              Review submitted civic complaints and approve or reject them.
            </p>
          </div>

          <div className="admin-profile">
            <div className="admin-avatar">A</div>
            <span>Admin</span>
          </div>
        </header>

        <section className="admin-stats-grid">
          <div className="admin-stat-card">
            <p>Total Complaints</p>
            <h2>{stats.total}</h2>
            <span>All submissions</span>
          </div>

          <div className="admin-stat-card pending-accent">
            <p>Pending Approvals</p>
            <h2>{stats.pendingApproval}</h2>
            <span>Awaiting admin decision</span>
          </div>

          <div className="admin-stat-card approved-accent">
            <p>Accepted Approvals</p>
            <h2>{stats.approved}</h2>
            <span>Accepted for resolution</span>
          </div>

          <div className="admin-stat-card rejected-accent">
            <p>Rejected Approvals</p>
            <h2>{stats.rejectedApproval}</h2>
            <span>Declined complaints</span>
          </div>
        </section>

        <section className="admin-table-card">
          <div className="admin-table-toolbar">
            <div className="admin-filter-tabs">
              {APPROVAL_SECTIONS.map((section) => (
                <button
                  key={section.key}
                  type="button"
                  className={`admin-filter-tab ${
                    filter === section.key ? "active" : ""
                  }`}
                  onClick={() => setFilter(section.key)}
                >
                  {section.label}
                </button>
              ))}
            </div>

            <input
              type="text"
              className="admin-search"
              placeholder="Search by ID, problem, or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {feedback && (
            <div className="admin-feedback-banner" role="status">
              <span>{feedback}</span>
              <button
                type="button"
                className="admin-feedback-close"
                onClick={() => setFeedback("")}
                aria-label="Dismiss message"
              >
                ×
              </button>
            </div>
          )}

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Problem</th>
                  <th>Location &amp; Date</th>
                  <th>Approval &amp; Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredComplaints.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="admin-empty-row">
                      No complaints match this filter.
                    </td>
                  </tr>
                ) : (
                  filteredComplaints.map((item) => {
                    const approval = item.approvalStatus || "Pending Approval";
                    const approvalLabel = getApprovalLabel(approval);
                    const workStatus = item.status || "Pending";
                    const isPending = approval === "Pending Approval";

                    return (
                      <tr
                        key={item.id}
                        className="admin-row-clickable"
                        onClick={() => setSelectedComplaintId(item.id)}
                      >
                        <td className="admin-complaint-id">
                          <button
                            type="button"
                            className="admin-link-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedComplaintId(item.id);
                            }}
                          >
                            {item.id}
                          </button>
                        </td>
                        <td className="admin-problem-cell">
                          <button
                            type="button"
                            className="admin-title-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedComplaintId(item.id);
                            }}
                          >
                            {item.title}
                          </button>
                          <div className="admin-problem-meta">
                            {item.category || "General"}
                            {item.photoName || item.photoUrl ? " • Photo attached" : ""}
                          </div>
                        </td>
                        <td>
                          <div className="admin-location-text">{item.location}</div>
                          <div className="admin-date-text">{item.date}</div>
                        </td>
                        <td>
                          <div className="admin-badges-stack">
                            <span
                              className={`approval-badge ${getBadgeClass(
                                approval
                              )}`}
                            >
                              {approvalLabel}
                            </span>
                            <span
                              className={`work-status-badge ${getBadgeClass(
                                workStatus
                              )}`}
                            >
                              {workStatus}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className="admin-action-btns">
                            <button
                              type="button"
                              className="view-detail-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedComplaintId(item.id);
                              }}
                            >
                              View Details
                            </button>

                            {isPending && (
                              <>
                                <button
                                  type="button"
                                  className="approve-btn"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleApprovalAction(item.id, "Approved");
                                  }}
                                >
                                  Accept
                                </button>

                                <button
                                  type="button"
                                  className="reject-btn"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleApprovalAction(item.id, "Rejected");
                                  }}
                                >
                                  Reject
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {selectedComplaint && (
        <div
          className="admin-modal-backdrop"
          onClick={() => setSelectedComplaintId(null)}
        >
          <div
            className="admin-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-header">
              <div>
                <span className="admin-complaint-id">
                  {selectedComplaint.id}
                </span>
                <h2>{selectedComplaint.title}</h2>
              </div>

              <button
                type="button"
                className="admin-modal-close"
                onClick={() => setSelectedComplaintId(null)}
                aria-label="Close complaint details"
              >
                ×
              </button>
            </div>

            <div className="admin-modal-meta">
              <div className="admin-meta-item">
                <span>Complaint ID</span>
                <strong>{selectedComplaint.id}</strong>
              </div>

              <div className="admin-meta-item">
                <span>Category</span>
                <strong>{selectedComplaint.category || "General"}</strong>
              </div>

              <div className="admin-meta-item">
                <span>Location</span>
                <strong>{selectedComplaint.location}</strong>
              </div>

              <div className="admin-meta-item">
                <span>Date of Submission</span>
                <strong>{selectedComplaint.date}</strong>
              </div>

              <div className="admin-meta-item">
                <span>Current Approval Status</span>
                <span
                  className={`approval-badge ${getBadgeClass(
                    selectedComplaint.approvalStatus
                  )}`}
                >
                  {getApprovalLabel(selectedComplaint.approvalStatus)}
                </span>
              </div>

              <div className="admin-meta-item">
                <span>Work Status</span>
                {selectedComplaint.approvalStatus === "Approved" &&
                onUpdateStatus ? (
                  <select
                    className="admin-status-select"
                    value={selectedComplaint.status}
                    onChange={(e) =>
                      onUpdateStatus(selectedComplaint.id, e.target.value)
                    }
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                ) : (
                  <span
                    className={`work-status-badge ${getBadgeClass(
                      selectedComplaint.status
                    )}`}
                  >
                    {selectedComplaint.status}
                  </span>
                )}
              </div>
            </div>

            <div className="admin-modal-section">
              <h3>Complaint Description</h3>
              <p>
                {selectedComplaint.description ||
                  "No detailed description provided."}
              </p>
            </div>

            <div className="admin-modal-section">
              <h3>Uploaded Complaint Photo</h3>
              {selectedComplaint.photoUrl &&
              !failedPhotoUrls[selectedComplaint.photoUrl] ? (
                <div className="admin-photo-frame">
                  <img
                    src={selectedComplaint.photoUrl}
                    alt={selectedComplaint.title}
                    className="admin-modal-photo"
                    onError={() =>
                      setFailedPhotoUrls((prev) => ({
                        ...prev,
                        [selectedComplaint.photoUrl]: true,
                      }))
                    }
                  />
                  {selectedComplaint.photoName && (
                    <p className="admin-photo-caption">
                      File: {selectedComplaint.photoName}
                    </p>
                  )}
                </div>
              ) : (
                <div className="admin-photo-empty">
                  {selectedComplaint.photoName
                    ? `Uploaded file: ${selectedComplaint.photoName} — Image data wasn't saved for this older submission. Submit a new complaint with a photo to preview it here.`
                    : "No photo uploaded for this complaint."}
                </div>
              )}
            </div>

            <div className="admin-modal-footer">
              {selectedComplaint.approvalStatus === "Pending Approval" && (
                <>
                  <button
                    type="button"
                    className="approve-btn"
                    onClick={() =>
                      handleApprovalAction(selectedComplaint.id, "Approved")
                    }
                  >
                    Accept Complaint
                  </button>

                  <button
                    type="button"
                    className="reject-btn"
                    onClick={() =>
                      handleApprovalAction(selectedComplaint.id, "Rejected")
                    }
                  >
                    Reject Complaint
                  </button>
                </>
              )}

              <button
                type="button"
                className="admin-modal-cancel"
                onClick={() => setSelectedComplaintId(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPage;
