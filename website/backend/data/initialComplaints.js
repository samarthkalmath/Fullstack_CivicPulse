function escapeXml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function getCategoryTheme(category) {
  const lower = String(category || "").toLowerCase();
  if (lower.includes("road")) {
    return { bg1: "#1e3a5f", bg2: "#2c5282", accent: "#f6ad55", label: "ROAD & INFRASTRUCTURE" };
  }
  if (lower.includes("garbage") || lower.includes("clean")) {
    return { bg1: "#1d4044", bg2: "#285e61", accent: "#68d391", label: "SANITATION & WASTE" };
  }
  if (lower.includes("light") || lower.includes("electric")) {
    return { bg1: "#2a2d43", bg2: "#3b4266", accent: "#fbd38d", label: "STREET LIGHTING" };
  }
  if (lower.includes("water")) {
    return { bg1: "#1a365d", bg2: "#2b6cb0", accent: "#63b3ed", label: "WATER SUPPLY" };
  }
  return { bg1: "#234e52", bg2: "#319795", accent: "#81e6d9", label: "DRAINAGE & CIVIC" };
}

function buildSamplePhotoUrl(complaint) {
  const theme = getCategoryTheme(complaint.category);
  const title = escapeXml(complaint.title);
  const location = escapeXml(complaint.location);
  const id = escapeXml(complaint.id);
  const category = escapeXml(theme.label);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${theme.bg1}"/>
        <stop offset="100%" stop-color="${theme.bg2}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="450" fill="url(#g)"/>
    <circle cx="690" cy="95" r="110" fill="${theme.accent}" fill-opacity="0.14"/>
    <circle cx="110" cy="370" r="140" fill="#ffffff" fill-opacity="0.06"/>
    <rect x="44" y="42" width="712" height="366" rx="18" fill="none" stroke="#ffffff" stroke-opacity="0.22" stroke-width="2"/>
    <rect x="72" y="72" width="120" height="34" rx="17" fill="${theme.accent}"/>
    <text x="132" y="94" font-family="Arial, sans-serif" font-size="15" font-weight="bold" fill="#142746" text-anchor="middle">${id}</text>
    <text x="210" y="94" font-family="Arial, sans-serif" font-size="14" font-weight="bold" letter-spacing="2" fill="${theme.accent}">${category}</text>
    <text x="72" y="210" font-family="Arial, sans-serif" font-size="36" font-weight="bold" fill="#ffffff">${title}</text>
    <text x="72" y="258" font-family="Arial, sans-serif" font-size="22" fill="#e2e8f0">Location: ${location}</text>
    <rect x="72" y="318" width="290" height="48" rx="10" fill="#ffffff" fill-opacity="0.14"/>
    <text x="92" y="348" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="#ffffff">CivicPulse Field Report Photo</text>
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const RAW_INITIAL_COMPLAINTS = [
  {
    id: "CP001",
    title: "Road Damage",
    category: "Road & Transport",
    location: "Vidyanagar",
    date: "02 Dec 2026",
    status: "Pending",
    approvalStatus: "Pending Approval",
    description: "Deep potholes near the main junction causing traffic slowdowns.",
  },
  {
    id: "CP002",
    title: "Garbage Overflow",
    category: "Cleanliness",
    location: "Gandhi Nagar",
    date: "01 Dec 2026",
    status: "In Progress",
    approvalStatus: "Approved",
    description: "Community waste bin has been overflowing for two days.",
  },
  {
    id: "CP003",
    title: "Street Light Issue",
    category: "Electricity",
    location: "Saptapur",
    date: "30 Nov 2026",
    status: "Resolved",
    approvalStatus: "Approved",
    description: "Three street lights along the residential lane were non-functional.",
  },
  {
    id: "CP004",
    title: "Water Pipe Leakage",
    category: "Water Leakage",
    location: "Keshwapur",
    date: "29 Nov 2026",
    status: "Pending",
    approvalStatus: "Pending Approval",
    description: "Continuous clean water leakage near the corner supply line.",
  },
  {
    id: "CP005",
    title: "Blocked Storm Drain",
    category: "Drainage",
    location: "Navanagar",
    date: "28 Nov 2026",
    status: "In Progress",
    approvalStatus: "Approved",
    description: "Stormwater grate blocked with debris and plastic waste.",
  },
  {
    id: "CP006",
    title: "Potholes Near Bus Stop",
    category: "Road Damage",
    location: "Unkal Cross",
    date: "27 Nov 2026",
    status: "Pending",
    approvalStatus: "Pending Approval",
    description: "Multiple potholes right in front of the passenger waiting area.",
  },
  {
    id: "CP007",
    title: "Broken Street Lamp",
    category: "Street Light",
    location: "Deshpande Nagar",
    date: "26 Nov 2026",
    status: "Resolved",
    approvalStatus: "Approved",
    description: "Damaged lamp fixture replaced on 4th Cross Road.",
  },
  {
    id: "CP008",
    title: "Uncollected Waste Bins",
    category: "Garbage",
    location: "Gokul Road",
    date: "25 Nov 2026",
    status: "In Progress",
    approvalStatus: "Approved",
    description: "Commercial lane waste bins awaiting pickup schedule update.",
  },
  {
    id: "CP009",
    title: "Sewer Overflow on Main Street",
    category: "Drainage",
    location: "Shantinagar",
    date: "24 Nov 2026",
    status: "Pending",
    approvalStatus: "Pending Approval",
    description: "Drainage backup causing foul odor and slippery road surface.",
  },
  {
    id: "CP010",
    title: "Damaged Footpath Tiles",
    category: "Road Damage",
    location: "Jayanagar",
    date: "23 Nov 2026",
    status: "In Progress",
    approvalStatus: "Approved",
    description: "Loose paving blocks creating tripping hazards for pedestrians.",
  },
  {
    id: "CP011",
    title: "Low Water Pressure",
    category: "Water Leakage",
    location: "Rajnagar",
    date: "22 Nov 2026",
    status: "Resolved",
    approvalStatus: "Approved",
    description: "Pressure valve adjusted and normal supply restored.",
  },
  {
    id: "CP012",
    title: "Flickering Park Lights",
    category: "Street Light",
    location: "Tolankere",
    date: "21 Nov 2026",
    status: "In Progress",
    approvalStatus: "Approved",
    description: "Wiring inspection underway for walkway lighting poles.",
  },
  {
    id: "CP013",
    title: "Open Garbage Dumping",
    category: "Garbage",
    location: "Shirur Park",
    date: "20 Nov 2026",
    status: "Pending",
    approvalStatus: "Pending Approval",
    description: "Illegal dumping beside the empty plot near park entrance.",
  },
  {
    id: "CP014",
    title: "Clogged Roadside Gutter",
    category: "Drainage",
    location: "Akshay Park",
    date: "19 Nov 2026",
    status: "In Progress",
    approvalStatus: "Approved",
    description: "Desilting crew assigned to clear roadside drainage channel.",
  },
  {
    id: "CP015",
    title: "Cracked Speed Breaker",
    category: "Road Damage",
    location: "Nrupatunga Betta",
    date: "18 Nov 2026",
    status: "Resolved",
    approvalStatus: "Approved",
    description: "Speed breaker resurfaced and painted with reflective strips.",
  },
  {
    id: "CP016",
    title: "Burst Supply Valve",
    category: "Water Leakage",
    location: "Hosur",
    date: "17 Nov 2026",
    status: "Pending",
    approvalStatus: "Pending Approval",
    description: "Valve chamber flooding onto the street during morning supply.",
  },
  {
    id: "CP017",
    title: "Dark Alleyway Pole",
    category: "Street Light",
    location: "Kalyan Nagar",
    date: "16 Nov 2026",
    status: "In Progress",
    approvalStatus: "Approved",
    description: "New LED fixture requested for pole #14.",
  },
  {
    id: "CP018",
    title: "Overflowing Market Dumpster",
    category: "Garbage",
    location: "APMC Yard",
    date: "15 Nov 2026",
    status: "Resolved",
    approvalStatus: "Approved",
    description: "Extra collection trip completed and area sanitized.",
  },
  {
    id: "CP019",
    title: "Waterlogging After Rain",
    category: "Drainage",
    location: "Madhavpur",
    date: "14 Nov 2026",
    status: "In Progress",
    approvalStatus: "Approved",
    description: "Clearing outlet pipe to stop standing water on cross road.",
  },
  {
    id: "CP020",
    title: "Uneven Asphalt Patch",
    category: "Road Damage",
    location: "Bhairidevarakoppa",
    date: "13 Nov 2026",
    status: "Pending",
    approvalStatus: "Pending Approval",
    description: "Road patch sank after utility trenching work.",
  },
  {
    id: "CP021",
    title: "Leaking Overhead Tank Valve",
    category: "Water Leakage",
    location: "Ashok Nagar",
    date: "12 Nov 2026",
    status: "In Progress",
    approvalStatus: "Approved",
    description: "Plumbing team scheduled to replace worn gasket.",
  },
  {
    id: "CP022",
    title: "Faulty Junction Light",
    category: "Street Light",
    location: "Chennamma Circle",
    date: "11 Nov 2026",
    status: "Resolved",
    approvalStatus: "Approved",
    description: "High-mast lamp timer replaced and verified.",
  },
  {
    id: "CP023",
    title: "Missed Door-to-Door Pickup",
    category: "Garbage",
    location: "Sattur",
    date: "10 Nov 2026",
    status: "Pending",
    approvalStatus: "Pending Approval",
    description: "Waste collection vehicle skipped 2nd Cross for three days.",
  },
  {
    id: "CP024",
    title: "Broken Manhole Cover",
    category: "Drainage",
    location: "Old Hubballi",
    date: "09 Nov 2026",
    status: "In Progress",
    approvalStatus: "Approved",
    description: "Barricaded and awaiting heavy-duty concrete cover replacement.",
  },
  {
    id: "CP025",
    title: "Private Driveway Repaint Request",
    category: "Other",
    location: "Keshwapur",
    date: "08 Nov 2026",
    status: "Rejected",
    approvalStatus: "Rejected",
    description: "Request falls under private residential property maintenance rather than municipal jurisdiction.",
  },
  {
    id: "CP026",
    title: "Duplicate Street Light Ticket",
    category: "Street Light",
    location: "Saptapur",
    date: "07 Nov 2026",
    status: "Rejected",
    approvalStatus: "Rejected",
    description: "Duplicate report of an already resolved fixture issue (see CP003).",
  },
];

const INITIAL_COMPLAINTS = RAW_INITIAL_COMPLAINTS.map((item) => ({
  ...item,
  photoName: `${item.id.toLowerCase()}-report.svg`,
  photoUrl: buildSamplePhotoUrl(item),
}));

module.exports = { INITIAL_COMPLAINTS };
