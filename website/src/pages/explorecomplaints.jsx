
import { useState } from "react";
import "./explorecomplaints.css";

function ExploreComplaints() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");

  const complaints = [
    {
      id: "CP001",
      title: "Road Damage",
      category: "Road",
      location: "Vidyanagar",
      date: "02 Dec 2026",
      status: "Pending",
      description: "Damaged road causing problems for commuters.",
      icon: "🚧",
    },
    {
      id: "CP002",
      title: "Garbage Overflow",
      category: "Garbage",
      location: "Gandhi Nagar",
      date: "01 Dec 2026",
      status: "In Progress",
      description: "Garbage bins are overflowing in the locality.",
      icon: "🗑️",
    },
    {
      id: "CP003",
      title: "Street Light Issue",
      category: "Electricity",
      location: "Saptapur",
      date: "30 Nov 2026",
      status: "Resolved",
      description: "Street lights were not working properly.",
      icon: "💡",
    },
    {
      id: "CP004",
      title: "Water Leakage",
      category: "Water",
      location: "Keshwapur",
      date: "29 Nov 2026",
      status: "Pending",
      description: "Continuous water leakage from a roadside pipe.",
      icon: "💧",
    },
  ];

  const filteredComplaints = complaints.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.location.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || item.category === category;

    const matchesStatus =
      status === "All" || item.status === status;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <div className="explore-page">
      <header className="explore-header">
        <div>
          <span className="explore-tag">COMMUNITY TRANSPARENCY</span>
          <h1>Explore Complaints</h1>
          <p>Discover civic issues reported by your community.</p>
        </div>
      </header>

      <section className="explore-stats">
        <div>
          <span>Total Issues</span>
          <h2>{complaints.length}</h2>
        </div>
        <div>
          <span>Pending</span>
          <h2>{complaints.filter(c => c.status === "Pending").length}</h2>
        </div>
        <div>
          <span>In Progress</span>
          <h2>{complaints.filter(c => c.status === "In Progress").length}</h2>
        </div>
        <div>
          <span>Resolved</span>
          <h2>{complaints.filter(c => c.status === "Resolved").length}</h2>
        </div>
      </section>

      <section className="explore-filters">
        <input
          type="text"
          placeholder="Search by problem or location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="All">All Categories</option>
          <option value="Road">Road</option>
          <option value="Garbage">Garbage</option>
          <option value="Electricity">Electricity</option>
          <option value="Water">Water</option>
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
        </select>
      </section>

      <section className="explore-results">
        <div className="explore-results-heading">
          <h2>Community Reports</h2>
          <span>{filteredComplaints.length} issues found</span>
        </div>

        <div className="explore-grid">
          {filteredComplaints.length > 0 ? (
            filteredComplaints.map((item) => (
              <article className="explore-card" key={item.id}>
                <div className="explore-card-top">
                  <span className="explore-icon">{item.icon}</span>
                  <span className={`explore-status ${item.status.toLowerCase().replace(" ", "-")}`}>
                    {item.status}
                  </span>
                </div>

                <span className="explore-category">{item.category}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>

                <div className="explore-card-footer">
                  <span>📍 {item.location}</span>
                  <span>{item.date}</span>
                </div>

                <div className="explore-id">
                  Complaint ID: {item.id}
                </div>
              </article>
            ))
          ) : (
            <div className="no-complaints">
              <h3>No complaints found</h3>
              <p>Try changing your search or filters.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default ExploreComplaints;
