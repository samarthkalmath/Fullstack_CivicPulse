
import "./mycomplaints.css";
import { getComplaintStats, INITIAL_COMPLAINTS } from "../data/complaints";

function MyComplaints({ complaints = INITIAL_COMPLAINTS }) {
  const stats = getComplaintStats(complaints);

  return (
    <div className="my-complaints-page">
      <div className="my-complaints-header">
        <div>
          <span className="complaints-tag">CITIZEN PORTAL</span>
          <h1>My Complaints</h1>
          <p>Track and manage your reported civic issues.</p>
        </div>
      </div>

      <div className="complaint-summary">
        <div className="summary-card">
          <span>Total Complaints</span>
          <h2>{stats.total}</h2>
        </div>

        <div className="summary-card">
          <span>Pending</span>
          <h2>{stats.pending}</h2>
        </div>

        <div className="summary-card">
          <span>In Progress</span>
          <h2>{stats.inProgress}</h2>
        </div>

        <div className="summary-card">
          <span>Resolved</span>
          <h2>{stats.resolved}</h2>
        </div>
      </div>

      <div className="complaints-table-card">
        <div className="complaints-table-heading">
          <div>
            <h2>Complaint History</h2>
            <p>All your submitted complaints in one place.</p>
          </div>
        </div>

        <div className="complaints-table-wrapper">
          <table className="my-complaints-table">
            <thead>
              <tr>
                <th>Complaint ID</th>
                <th>Problem</th>
                <th>Category</th>
                <th>Location</th>
                <th>Date</th>
                <th>Approval</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {complaints.map((item) => (
                <tr key={item.id}>
                  <td className="complaint-id">{item.id}</td>
                  <td>{item.title}</td>
                  <td>{item.category}</td>
                  <td>{item.location}</td>
                  <td>{item.date}</td>
                  <td>
                    <span
                      className={`complaint-status ${(
                        item.approvalStatus || "Pending Approval"
                      )
                        .toLowerCase()
                        .replace(/\s+/g, "-")}`}
                    >
                      {item.approvalStatus || "Pending Approval"}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`complaint-status ${item.status
                        .toLowerCase()
                        .replace(/\s+/g, "-")}`}
                    >
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default MyComplaints;
