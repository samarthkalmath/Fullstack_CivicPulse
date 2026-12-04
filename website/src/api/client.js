const API_BASE =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error || `Request failed (${response.status})`);
  }
  return data;
}

export function fetchComplaintsApi() {
  return request("/api/complaints");
}

export function createComplaintApi(complaint) {
  return request("/api/complaints", {
    method: "POST",
    body: JSON.stringify(complaint),
  });
}

export function updateApprovalApi(id, decision) {
  return request(`/api/complaints/${encodeURIComponent(id)}/approval`, {
    method: "PATCH",
    body: JSON.stringify({ decision }),
  });
}

export function updateStatusApi(id, status) {
  return request(`/api/complaints/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function registerUserApi({ name, email, password }) {
  return request("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
}

export function loginUserApi({ email, password }) {
  return request("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}
