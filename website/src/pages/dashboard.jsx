import "./dashboard.css";
import { getComplaintStats, INITIAL_COMPLAINTS } from "../data/complaints";

function getStoredUserName() {
  try {
    const savedUser = JSON.parse(localStorage.getItem("civicUser") || "null");
    return savedUser?.name || savedUser?.email?.split("@")[0] || "";
  } catch {
    return "";
  }
}

function Dashboard({
  complaints = INITIAL_COMPLAINTS,
  userName,
  onReportProblem,
  onMyComplaints,
  onMyProfile,
}) {
  const stats = getComplaintStats(complaints);
  const recentComplaints = complaints.slice(0, 3);
  const formatCount = (count) => String(count).padStart(2, "0");
  const displayName = (userName || getStoredUserName()).trim() || "Citizen";
  const avatarInitial = displayName.charAt(0).toUpperCase();

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <h2>Civic<span>Pulse</span></h2>

        <p className="menu-title">MAIN MENU</p>

        <nav>
          <a className="active" href="#dashboard">Dashboard</a>

          <button className="sidebar-link" onClick={onReportProblem}>
            Report a Problem
          </button>

          <button className="sidebar-link" onClick={onMyComplaints}>
            My Complaints
          </button>

          <button className="sidebar-link" onClick={onMyProfile}>
            My Profile
          </button>
        </nav>

        <div className="sidebar-bottom">
          <button
            className="sidebar-link"
            onClick={() => window.location.reload()}
          >
            Logout
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="topbar">
          <div>
            <h2>Dashboard</h2>
            <p>Welcome back! Here's your city overview.</p>
          </div>

          <div className="user-profile">
            <div className="avatar">{avatarInitial}</div>
            <span>{displayName}</span>
          </div>
        </header>

        <section className="welcome-banner">
          <div>
            <h1>Hello, {displayName}! 👋</h1>
            <p>
              Together, let's make our city cleaner,
              safer and better.
            </p>
          </div>

          <button
            className="report-button"
            onClick={onReportProblem}
          >
            + Report New Issue
          </button>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <p>Total Complaints</p>
            <h2>{formatCount(stats.total)}</h2>
            <span>All reported issues</span>
          </div>

          <div className="stat-card">
            <p>Pending</p>
            <h2>{formatCount(stats.pending)}</h2>
            <span>Waiting for action</span>
          </div>

          <div className="stat-card">
            <p>In Progress</p>
            <h2>{formatCount(stats.inProgress)}</h2>
            <span>Currently being solved</span>
          </div>

          <div className="stat-card">
            <p>Resolved</p>
            <h2>{formatCount(stats.resolved)}</h2>
            <span>Successfully completed</span>
          </div>
        </section>

        <section className="complaints-section" id="complaints">
          <div className="section-heading">
            <div>
              <h2>Recent Complaints</h2>
              <p>Latest reported civic issues</p>
            </div>

            <button className="view-btn" onClick={onMyComplaints}>
              View All
            </button>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Complaint ID</th>
                  <th>Problem</th>
                  <th>Location</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {recentComplaints.map((item) => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td>{item.title}</td>
                    <td>{item.location}</td>
                    <td>{item.date}</td>
                    <td>
                      <span
                        className={`status ${item.status
                          .toLowerCase()
                          .replace(" ", "-")}`}
                      >
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;