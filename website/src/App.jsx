
import { useEffect, useState } from "react";
import "./App.css";
import Dashboard from "./pages/dashboard";
import ReportProblem from "./pages/reportproblem";
import MyComplaints from "./pages/mycomplaints.jsx";
import AdminPage from "./pages/admin.jsx";
import { loadComplaints, saveComplaints } from "./data/complaints";
import {
  createComplaintApi,
  fetchComplaintsApi,
  loginUserApi,
  registerUserApi,
  updateApprovalApi,
  updateStatusApi,
} from "./api/client";
import ExploreComplaints from "./pages/explorecomplaints.jsx";
import MyProfile from "./myprofile.jsx";

function isAdminRoute() {
  const pathname = window.location.pathname.toLowerCase().replace(/\/+$/, "");
  const hash = window.location.hash.toLowerCase();
  return pathname === "/admin" || hash === "#admin" || hash === "#/admin";
}

function loadSavedUsers() {
  const users = [];
  try {
    const list = JSON.parse(localStorage.getItem("civicUsers") || "[]");
    if (Array.isArray(list)) {
      users.push(...list);
    }
    const legacy = JSON.parse(localStorage.getItem("civicUser") || "null");
    if (
      legacy &&
      legacy.email &&
      !users.some((u) => u.email === legacy.email.toLowerCase())
    ) {
      users.push({
        ...legacy,
        email: legacy.email.toLowerCase(),
      });
    }
  } catch {
    // Ignore malformed localStorage data.
  }
  return users;
}

function saveUserRecord(user) {
  try {
    const normalized = {
      ...user,
      email: String(user.email || "").trim().toLowerCase(),
    };
    const existing = loadSavedUsers();
    const index = existing.findIndex((u) => u.email === normalized.email);
    if (index >= 0) {
      existing[index] = { ...existing[index], ...normalized };
    } else {
      existing.push(normalized);
    }
    localStorage.setItem("civicUsers", JSON.stringify(existing));
    localStorage.setItem("civicUser", JSON.stringify(normalized));
  } catch {
    // Ignore storage errors.
  }
}

function App() {
  const [isRegister, setIsRegister] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [currentPage, setCurrentPage] = useState("dashboard");
  const [isAdminPage, setIsAdminPage] = useState(() => isAdminRoute());
  const [complaints, setComplaints] = useState(() => loadComplaints());
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("civicUser") || "null");
    } catch {
      return null;
    }
  });
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    const syncRoute = () => setIsAdminPage(isAdminRoute());

    const syncStorage = (e) => {
      if (e.key === "civicComplaints") {
        setComplaints(loadComplaints());
      }
    };

    window.addEventListener("popstate", syncRoute);
    window.addEventListener("hashchange", syncRoute);
    window.addEventListener("storage", syncStorage);

    fetchComplaintsApi()
      .then((remoteComplaints) => {
        if (Array.isArray(remoteComplaints) && remoteComplaints.length > 0) {
          setComplaints(remoteComplaints);
          saveComplaints(remoteComplaints);
        }
      })
      .catch(() => {
        // Keep localStorage fallback when backend server is offline.
      });

    return () => {
      window.removeEventListener("popstate", syncRoute);
      window.removeEventListener("hashchange", syncRoute);
      window.removeEventListener("storage", syncStorage);
    };
  }, []);

  const closeAdminPage = () => {
    if (isAdminRoute()) {
      window.history.pushState({}, "", "/");
    }
    setIsAdminPage(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const savedUsers = loadSavedUsers();

    if (isRegister) {
      const newUser = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password: password,
      };

      try {
        await registerUserApi(newUser);
        saveUserRecord(newUser);
      } catch (err) {
        if (err instanceof TypeError) {
          if (savedUsers.some((u) => u.email === newUser.email)) {
            setError("This email is already registered. Please login.");
            return;
          }
          saveUserRecord(newUser);
        } else {
          setError(err.message);
          return;
        }
      }

      alert("Registration successful! Please login.");

      setIsRegister(false);
      setName("");
      setEmail("");
      setPassword("");
    } else {
      const normalizedEmail = email.trim().toLowerCase();
      let loggedInUser;
      try {
        const user = await loginUserApi({
          email: normalizedEmail,
          password,
        });
        loggedInUser = { ...user, password };
        saveUserRecord(loggedInUser);
      } catch (err) {
        if (err instanceof TypeError) {
          const matchedUser = savedUsers.find(
            (u) => u.email === normalizedEmail && u.password === password
          );
          if (!matchedUser) {
            setError("Invalid email or password. Please register first.");
            return;
          }
          loggedInUser = matchedUser;
          localStorage.setItem("civicUser", JSON.stringify(matchedUser));
        } else {
          setError(err.message);
          return;
        }
      }

      setCurrentUser(loggedInUser);
      setIsLoggedIn(true);
      setCurrentPage("dashboard");
    }
  };

  const switchForm = () => {
    setIsRegister(!isRegister);
    setName("");
    setEmail("");
    setPassword("");
    setError("");
    setShowPassword(false);
  };

  const handleAddComplaint = (newComplaint) => {
    const savedUser = JSON.parse(localStorage.getItem("civicUser") || "null");
    const complaintWithUser = {
      ...newComplaint,
      userEmail: savedUser?.email || null,
    };

    setComplaints((prev) => {
      const updated = [complaintWithUser, ...prev];
      saveComplaints(updated);
      return updated;
    });

    createComplaintApi(complaintWithUser).catch(() => {
      // Keep localStorage copy if backend server is offline.
    });

    setCurrentPage("complaints");
  };

  const handleUpdateApproval = (complaintId, decision) => {
    setComplaints((prev) => {
      const updated = prev.map((item) => {
        if (item.id !== complaintId) return item;

        let nextStatus = item.status;

        if (decision === "Rejected") {
          nextStatus = "Rejected";
        } else if (decision === "Approved" && item.status === "Rejected") {
          nextStatus = "Pending";
        }

        return {
          ...item,
          approvalStatus: decision,
          status: nextStatus,
        };
      });

      saveComplaints(updated);
      return updated;
    });

    updateApprovalApi(complaintId, decision).catch(() => {
      // Keep localStorage update if backend server is offline.
    });
  };

  const handleUpdateStatus = (complaintId, nextStatus) => {
    setComplaints((prev) => {
      const updated = prev.map((item) => {
        if (item.id !== complaintId) return item;

        return {
          ...item,
          status: nextStatus,
        };
      });

      saveComplaints(updated);
      return updated;
    });

    updateStatusApi(complaintId, nextStatus).catch(() => {
      // Keep localStorage update if backend server is offline.
    });
  };

  if (isAdminPage) {
    return (
      <AdminPage
        complaints={complaints}
        onUpdateApproval={handleUpdateApproval}
        onUpdateStatus={handleUpdateStatus}
        onBackToCitizen={closeAdminPage}
      />
    );
  }

  if (isLoggedIn) {
    if (currentPage === "report") {
      return (
        <div>
          <button
            className="back-dashboard-btn"
            onClick={() => setCurrentPage("dashboard")}
          >
            ← Back to Dashboard
          </button>

          <ReportProblem onAddComplaint={handleAddComplaint} />
        </div>
      );
    }

    if (currentPage === "explore") {
      return (
        <div>
          <button
            className="back-dashboard-btn"
            onClick={() => setCurrentPage("dashboard")}
          >
            ← Back to Dashboard
          </button>

          <ExploreComplaints />
        </div>
      );
    }

    if (currentPage === "complaints") {
      return (
        <div>
          <button
            className="back-dashboard-btn"
            onClick={() => setCurrentPage("dashboard")}
          >
            ← Back to Dashboard
          </button>

          <MyComplaints complaints={complaints} />
        </div>
      );
    }

    if (currentPage === "profile") {
      return (
        <div>
          <button
            className="back-dashboard-btn"
            onClick={() => {
              try {
                setCurrentUser(
                  JSON.parse(localStorage.getItem("civicUser") || "null")
                );
              } catch {
                // Ignore storage errors.
              }
              setCurrentPage("dashboard");
            }}
          >
            ← Back to Dashboard
          </button>

          <MyProfile />
        </div>
      );
    }

    return (
      <Dashboard
        complaints={complaints}
        userName={currentUser?.name || currentUser?.email?.split("@")[0]}
        onReportProblem={() => setCurrentPage("report")}
        onMyComplaints={() => setCurrentPage("complaints")}
        onMyProfile={() => setCurrentPage("profile")}
      />
    );
  }

  return (
    <div className="app-container">
      <nav className="navbar">
        <div className="brand">
          <div className="brand-icon">C</div>
          <span>
            Civic<span className="brand-light">Pulse</span>
          </span>
        </div>

        <span className="nav-tagline">
          Smart City. Better Living.
        </span>
      </nav>

      <main className="main-section">
        <section className="welcome-section">
          <div className="welcome-label">
            WELCOME TO CIVICPULSE
          </div>

          <h1>
            Building Better
            <br />
            Communities Together.
          </h1>

          <p>
            Report civic issues, track progress and help make
            your city a better place to live.
          </p>

          <div className="feature-list">
            <div>✓ Easy complaint reporting</div>
            <div>✓ Transparent issue tracking</div>
            <div>✓ Better community participation</div>
          </div>
        </section>

        <section className="login-card">
          <div className="card-heading">
            <h2>
              {isRegister ? "Create Account" : "Welcome Back!"}
            </h2>

            <p>
              {isRegister
                ? "Join CivicPulse and make a difference."
                : "Sign in to continue to your account."}
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            {isRegister && (
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  minLength={3}
                />
              </div>
            )}

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>

              <div className="password-box">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={6}
                  required
                />

                <button
                  type="button"
                  className="show-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {error && (
              <p style={{ color: "red", fontSize: "13px" }}>
                {error}
              </p>
            )}

            <button type="submit" className="submit-btn">
              {isRegister ? "Create Account →" : "Login →"}
            </button>
          </form>

          <div className="switch-text">
            {isRegister
              ? "Already have an account?"
              : "Don't have an account?"}

            <button
              onClick={switchForm}
              className="switch-btn"
            >
              {isRegister ? "Login" : "Register"}
            </button>
          </div>

          <div className="secure-note">
            Your community. Your voice. Your city.
          </div>
        </section>
      </main>

      <footer>
        © 2026 CivicPulse. Building smarter communities.
      </footer>
    </div>
  );
}

export default App;
