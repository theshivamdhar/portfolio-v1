export const personal = {
  name: "Shivam Dhar",
  location: "Delhi, India",
  email: "workwithshivamd@gmail.com",
  github: "github.com/theshivamdhar",
  githubHandle: "theshivamdhar",
  twitter: "x.com/theshivamdhar",
  twitterHandle: "theshivamdhar",
  university: "IILM University, Greater Noida",
  degree: "B.Tech Computer Science Engineering",
  /** International format without "+" or spaces. This is public in the built site. */
  whatsapp: "919716262251",
  whatsappMessage: "Hi Shivam, I saw your website and I would like to talk to you.",
  linkedin: "linkedin.com/in/shivam-dhar-3b43763a1",
  instagram: "instagram.com/theshivamdharr",
  /** Shown as a badge on the cover and contact page. Set to "" to hide it. */
  availability: "Open to web & software internships",
};

export interface Stat {
  value: number; label: string;
  decimals?: number; prefix?: string; suffix?: string; group?: boolean;
}

export const projects = [
  {
    n: "I",
    stats: [
      { value: 2009, group: false, label: 'trading since' },
      { value: 4, label: 'services' },
      { value: 2, label: 'offices' },
    ],
    accent: "#2F6B3F",
    edition: "ED. 01 / 07",
    tag: "Feature · the network one",
    name: "SPFM — Security & Facility Mgmt.",
    dek: "A family friend runs a security firm in Delhi-NCR. Their site didn't say 'we've done this since 2009.' So I built one that does.",
    status: "LIVE",
    body: [
      "Came through my network, not a stranger's inbox. SPFM has been running security and facility management across Delhi-NCR since 2009 — PSARA licensed, ISO 9001 certified — but their web presence didn't match the trust they'd actually earned.",
      "Rebuilt it in React and Next.js. Clean hero, certifications up front, click-to-call and WhatsApp baked into the fold. Nothing needed reinventing — it just needed to look as solid as the guards standing behind it.",
    ],
    tags: ["React", "Next.js", "Client Work", "Security & Facility", "Live"],
    stamp: "Live",
    media: "PROJECT.01 · HOMEPAGE",
    tone: "default" as const,
    link: "spfm.in",
    img: "/images/proj-spfm.jpg",
    shots: [
      { src: "/images/clients/spfm-1.jpg", label: "home page" },
      { src: "/images/clients/spfm-2.jpg", label: "who we are" },
      { src: "/images/clients/spfm-3.jpg", label: "photo gallery" },
      { src: "/images/clients/spfm-4.jpg", label: "about page" },
    ],
    featured: true,
    mobile: false,
    aside: "guards approved. probably.",
  },
  {
    n: "II",
    stats: [
      { value: 7, label: 'pages, live' },
      { value: 4, label: 'courses covered' },
      { value: 3, label: 'travel services' },
    ],
    accent: "#7A2E6B",
    edition: "ED. 02 / 07",
    tag: "Feature · the client one",
    name: "ICCSWO Website",
    dek: "A non-profit cultural organisation needed a website. They asked. I said yes.",
    status: "LIVE",
    body: [
      "Client work. A 7-page website for a non-profit cultural organisation, covering 4 courses and 3 travel services. HTML, CSS, JavaScript.",
      "Nothing fancy. It works. It's live. They're happy. Sometimes that's the whole job.",
    ],
    tags: ["HTML", "CSS", "JS", "Client Work", "Non-profit", "Live"],
    stamp: "Live",
    media: "PROJECT.02 · HOMEPAGE",
    tone: "crimson" as const,
    link: "iccswo.com",
    img: "/images/proj-iccswo.jpg",
    shots: [
      { src: "/images/clients/iccswo-1.jpg", label: "home page" },
      { src: "/images/clients/iccswo-2.jpg", label: "about the organisation" },
      { src: "/images/clients/iccswo-3.jpg", label: "cultural gallery" },
      { src: "/images/clients/iccswo-4.jpg", label: "travel page" },
    ],
    featured: false,
    mobile: false,
    aside: "someone needed it.",
  },
  {
    n: "III",
    accent: "#B7791F",
    edition: "ED. 03 / 07",
    tag: "Feature · the one I use",
    name: "Why Am I Broke",
    dek: "Google Sheets was boring and manual. So I fixed that.",
    status: "UNDER MAINTENANCE",
    body: [
      "I couldn't track my money without it feeling like homework. Every app was either too simple or too complicated. Google Sheets worked but felt like work. So I built something that didn't.",
      "Expense tracking with a real UI. Built for a hackathon, kept going after. FastAPI backend, React frontend, PostgreSQL. Android app too. We didn't win. Built something real anyway.",
    ],
    tags: ["React", "FastAPI", "PostgreSQL", "Android", "Hackathon", "Under Maintenance"],
    stamp: "Under Maintenance",
    worksStamp: true,
    media: "PROJECT.03 · APP VIEW",
    tone: "crimson" as const,
    link: "github.com/theshivamdhar/Brokers",
    img: "/images/proj-broke.jpg",
    featured: false,
    mobile: true,
    aside: "this one I actually use.",
  },
  {
    n: "IV",
    stats: [
      { value: 52000, label: 'files indexed per second' },
      { value: 1, prefix: '<', suffix: 'ms', label: 'to find any file' },
      { value: 232, label: 'test assertions' },
    ],
    accent: "#1F6F78",
    edition: "ED. 04 / 07",
    tag: "Feature · the ongoing one",
    name: "Velora",
    dek: "52,000 files indexed per second. Any file found in under 1ms.",
    status: "UNDER CONSTRUCTION",
    body: [
      "I have three Google accounts and a laptop with 45,000 files. Finding anything was a nightmare. So I built something that indexes your entire drive and finds any file before you finish typing.",
      "Built on Electron with React and SQLite FTS5. Adaptive threading. SHA-256 duplicate detection. Soft-delete with restore. 232 test assertions. This is the serious one. Still going.",
    ],
    tags: ["Electron", "React", "SQLite", "Desktop App", "Under Construction"],
    stamp: "Under Construction",
    worksStamp: true,
    media: "PROJECT.04 · HOME SCREEN",
    tone: "default" as const,
    link: null,
    img: "/images/proj-velora.jpg",
    featured: false,
    mobile: false,
    aside: "still going ↑",
  },
  {
    n: "V",
    stats: [
      { value: 96.4, decimals: 1, suffix: '%', label: 'accuracy' },
      { value: 3, label: 'classifiers compared' },
    ],
    accent: "#2B4A8B",
    edition: "ED. 05 / 07",
    tag: "Feature · the college one",
    name: "IoT Intrusion Detection",
    dek: "College project. XGBoost, Random Forest, Decision Tree. 96.4% accuracy on the Edge-IIoT dataset.",
    status: "SHIPPED",
    body: [
      "B.Tech minor project. Anomaly detection in IoT network traffic. Three classifiers, one dataset, one Streamlit dashboard.",
      "XGBoost won. 96.4% accuracy. Did the work. Learned a lot about ML pipelines I wouldn't have touched otherwise.",
    ],
    tags: ["Python", "sklearn", "XGBoost", "Streamlit", "B.Tech Project", "Shipped"],
    stamp: "Shipped",
    media: "PROJECT.05 · DASHBOARD VIEW",
    tone: "warm" as const,
    link: "github.com/theshivamdhar/Anomaly-Detection-in-IOT-Network-Traffic",
    img: "/images/proj-iot.jpg",
    featured: false,
    mobile: false,
    aside: "96.4%. not bad for a college project.",
  },
  {
    n: "VI",
    stats: [
      { value: 100, suffix: '%', label: 'of data stays on your device' },
      { value: 0, label: 'servers involved' },
    ],
    accent: "#C92A1C",
    edition: "ED. 06 / 07",
    tag: "Feature · where it started",
    name: "Chrome Screen Timer",
    dek: "Built before college started. Because I kept losing hours to YouTube.",
    status: "SHIPPED",
    body: [
      "Built this in 2024, the summer before college. I was losing hours online and had no idea where the time went. One day I opened my laptop at 11pm and it was suddenly 3am. So I built something to put the clock in my face.",
      "All data stays local. No servers. Just a number telling you where your time actually went. My first shipped thing. I was 18. I still use it.",
    ],
    tags: ["Chrome Extension", "JavaScript", "Privacy-first", "Shipped"],
    stamp: "Shipped",
    media: "PROJECT.06 · SCREEN CAPTURE",
    tone: "warm" as const,
    link: "github.com/theshivamdhar/ScreenTime",
    img: null,
    featured: false,
    mobile: false,
    aside: "built at 2am. obviously.",
  },
  {
    n: "VII",
    stats: [
      { value: 4, label: 'people on the team' },
    ],
    accent: "#4A4458",
    edition: "ED. 07 / 07",
    tag: "Feature · the research one",
    name: "Blockchain Banking System",
    dek: "A blockchain-based secure digital banking transaction system. My part: the research groundwork.",
    status: "MAJOR PROJECT",
    body: [
      "Major project, built around the idea of making digital banking transactions more secure with blockchain.",
      "I conducted the literature survey and the research gap analysis for our 4-member team.",
    ],
    tags: ["Blockchain", "Research", "Major Project", "Team of 4"],
    stamp: "Research",
    media: "PROJECT.07 · RESEARCH FILE",
    tone: "default" as const,
    link: null,
    img: null,
    card: {
      head: "Research file · major project",
      big: "Team of 4",
      sub: "secure digital banking transactions, on a blockchain.",
      rows: [["My part", "Literature survey"], ["My part", "Research gap analysis"]],
    },
    featured: false,
    mobile: false,
    aside: "read first. build second.",
  },
];

export const experience: Array<{
  reqLabel: string;
  org: string;
  role: string;
  period: string;
  status: 'active' | 'wrapped';
  note: string;
}> = [
  {
    reqLabel: "Requirement 01",
    org: "Thiranex",
    role: "Web development intern, remote",
    period: "Jul 2026 — Aug 2026",
    status: "wrapped",
    note: "4 projects in 30 days: a portfolio, a to-do app, a weather dashboard and a capstone.",
  },
  {
    reqLabel: "Requirement 02",
    org: "Scaler School of Technology",
    role: "Student intern, remote",
    period: "Apr 2024 — Jul 2024",
    status: "wrapped",
    note: "First real internship. Built a chatbot and the Screen Timer extension.",
  },
  {
    reqLabel: "Requirement 03",
    org: "Buildspace — Nights & Weekends S5",
    role: "Builder, cohort member",
    period: "Jun 2024 — Jul 2024",
    status: "wrapped",
    note: "Developed the concept for Ledger Bot, a tool to automate ledger management. Worth every nap.",
  },
];

export const education: Array<{
  reqLabel: string;
  org: string;
  degree: string;
  period: string;
  status: 'active' | 'wrapped';
  set?: string;
  note: string;
}> = [
  {
    reqLabel: "Venue 01",
    org: "IILM University, Greater Noida",
    degree: "B.Tech, Computer Science",
    period: "Aug 2024 — Present",
    status: "active",
    set: "Semester 5 of 8",
    note: "GPA is not on the receipt. Skipped some lectures. Built things instead.",
  },
  {
    reqLabel: "Venue 02",
    org: "Govt. Boys Sr. Sec. School, Delhi",
    degree: "Class XII — CBSE, PCM",
    period: "2024",
    status: "wrapped",
    note: "Survived. Moved on. Computers made more sense than physics formulas.",
  },
  {
    reqLabel: "Venue 03",
    org: "Vinay Nagar Bengali Sr. Sec. School",
    degree: "Class X — CBSE",
    period: "2022",
    status: "wrapped",
    note: "",
  },
];

export const tickerItems = [
  "Shivam Dhar",
  "CS Student",
  "IILM University",
  "Delhi",
  "2026",
  "github.com/theshivamdhar",
  "workwithshivamd@gmail.com",
];

export const tools = [
  "Claude Code", "Antigravity", "Lovable", "Python", "Canva",
  "Wix Studio", "ChatGPT", "Gemini", "Perplexity", "Shopify",
  "Figma", "Opencode", "React", "FastAPI", "Electron",
];

// Skills as listed on the CV.
export const skills = [
  { group: "Languages", items: ["JavaScript", "Python", "HTML5", "CSS3", "SQL"] },
  { group: "Build with", items: ["React", "Next.js", "FastAPI", "Electron", "GSAP", "Three.js", "Streamlit", "scikit-learn", "XGBoost", "PostgreSQL", "SQLite"] },
  { group: "Tools", items: ["Git", "GitHub", "VS Code", "Vercel", "Figma", "Canva", "Claude Code", "Antigravity", "Lovable", "Opencode", "Shopify", "Wix Studio"] },
  { group: "Concepts", items: ["REST APIs", "Responsive design", "Web accessibility", "Machine learning"] },
];

export const extras: Array<[string, string]> = [
  ["Hindi", "native"],
  ["English", "fluent"],
  ["Sarcasm", "first language"],
  ["Coffee. The real kind.", "required"],
  ["Interesting problems", "required"],
  ["Fast internet", "required"],
];
