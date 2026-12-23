const BASE_20_FRAMES = [
    ["ক্ল্যাসিক গ্রিন গোল্ড", "#053316", "#0b4a22", "#d4af37", "#ffffff", "#fef08a", "#fbbf24", "#053316", "✦ নির্বাচনী প্রচার ✦"],
    ["রয়্যাল মেরুন গোল্ড", "#3b0712", "#7f1d1d", "#fbbf24", "#ffffff", "#fde047", "#f59e0b", "#ffffff", "★ জনগণের মনোনীত ★"],
    ["পিপলস ডেমোক্রেটিক ব্লু", "#0f172a", "#1e3a8a", "#38bdf8", "#ffffff", "#93c5fd", "#2563eb", "#ffffff", "✦ উন্নয়নের প্রতীক ✦"],
    ["ভিআইপি গোল্ডেন লাক্সারি", "#030712", "#1e1b4b", "#fbbf24", "#fef08a", "#ffffff", "#d97706", "#ffffff", "⚜ সততা ও নিষ্ঠা ⚜"],
    ["বিজয়ী সবুজ ট্রাই-কালার", "#022c22", "#065f46", "#10b981", "#ffffff", "#6ee7b7", "#059669", "#ffffff", "❃ সেবা ও উন্নয়ন ❃"],
    ["পাবলিক চয়েস অরেঞ্জ", "#7c2d12", "#ea580c", "#fdba74", "#ffffff", "#ffedd5", "#c2410c", "#ffffff", "★ জনগণের ডাক ★"],
    ["ডিপ পার্পল রয়েল", "#2e1065", "#581c87", "#c084fc", "#ffffff", "#f3e8ff", "#7e22ce", "#ffffff", "✦ জনতার আস্থা ✦"],
    ["অমর একুশ থিম", "#111827", "#1f2937", "#dc2626", "#ef4444", "#ffffff", "#dc2626", "#ffffff", "✿ আমাদের অঙ্গীকার ✿"],
    ["শানদার গোল্ড বর্ডার", "#1e1b4b", "#312e81", "#d4af37", "#fcd34d", "#ffffff", "#b45309", "#ffffff", "❖ সৎ ও যোগ্য ❖"],
    ["পদ্মাবতী নেভি গোল্ড", "#032b43", "#054060", "#f59e0b", "#ffffff", "#93c5fd", "#0284c7", "#ffffff", "✦ নতুন দিন, নতুন আশা ✦"],
    ["উন্নয়ন অগ্রযাত্রা", "#064e3b", "#0f766e", "#34d399", "#ffffff", "#6ee7b7", "#0d9488", "#ffffff", "★ উন্নয়ন ও সমৃদ্ধি ★"],
    ["জাতীয় ঐক্য থিম", "#450a0a", "#064e3b", "#fbbf24", "#ffffff", "#fcd34d", "#047857", "#ffffff", "✦ একতা ও অগ্রগতি ✦"],
    ["গ্রাম-বাংলার ঐতিহ্য", "#14532d", "#166534", "#facc15", "#ffffff", "#fef08a", "#15803d", "#ffffff", "🌾 আমাদের মাটি, মানুষ 🌾"],
    ["ডিজিটাল সোনালী", "#78350f", "#b45309", "#fbbf24", "#fef08a", "#ffffff", "#d97706", "#ffffff", "✦ স্মার্ট ইউনিয়ন ✦"],
    ["প্রগতির সোপান", "#1e3a8a", "#0369a1", "#38bdf8", "#ffffff", "#7dd3fc", "#0284c7", "#ffffff", "✿ সততাই শক্তি ✿"],
    ["লাল-সবুজ চেতনা", "#052e16", "#064e3b", "#dc2626", "#ffffff", "#fca5a5", "#dc2626", "#ffffff", "★ বিজয়ী পথযাত্রায় ★"],
    ["উজ্জ্বল সূর্যমুখী", "#0c4a6e", "#0284c7", "#f59e0b", "#fef08a", "#ffffff", "#ea580c", "#ffffff", "✦ সম্ভাবনা ও প্রগতি ✦"],
    ["তরুণ প্রজন্মের প্রতীক", "#0f172a", "#1e293b", "#10b981", "#34d399", "#ffffff", "#059669", "#ffffff", "★ তারুণ্যের জয়গান ★"],
    ["মার্জিত ডার্ক গোল্ড", "#111827", "#1f2937", "#d4af37", "#ffffff", "#fcd34d", "#b45309", "#ffffff", "✦ জনগণের সেবক ✦"],
    ["প্রিমিয়াম ইলেকশন প্রো", "#14532d", "#064e3b", "#fbbf24", "#ffffff", "#fef08a", "#059669", "#ffffff", "✦ যোগ্য নেতৃত্ব ✦"]
].map((f, i) => ({
    id: `frame-${i + 1}`,
    name: f[0],
    category: "classic",
    layout: "banner",
    topColor: f[1],
    midColor: f[2],
    border: f[3],
    nameColor: f[4],
    titleColor: f[5],
    badgeBg: f[6],
    badgeText: f[7],
    ornament: f[8]
}));

const EXTRA_10_FRAMES = [
    // 5 Reference-inspired Poster Frames
    { id: "frame-21", name: "শুভরপুর পোস্টার গোল্ড", category: "poster", layout: "poster", topColor: "#fef9c3", midColor: "#fef08a", border: "#14532d", nameColor: "#ffffff", titleColor: "#15803d", badgeBg: "#b91c1c", badgeText: "#fff", ornament: "পোস্টার এডিশন", posterBg: ["#fef9c3", "#fef08a", "#dcfce7"], ringColor: "#14532d", ribbonBg: "#991b1b" },
    { id: "frame-22", name: "সবুজ পাতা পোস্টার", category: "poster", layout: "poster", topColor: "#ecfdf5", midColor: "#a7f3d0", border: "#065f46", nameColor: "#ffffff", titleColor: "#047857", badgeBg: "#065f46", badgeText: "#fff", ornament: "পোস্টার এডিশন", posterBg: ["#ecfdf5", "#d1fae5", "#bbf7d0"], ringColor: "#065f46", ribbonBg: "#064e3b" },
    { id: "frame-23", name: "রয়্যাল ক্রিম পোস্টার", category: "poster", layout: "poster", topColor: "#fffbeb", midColor: "#fde68a", border: "#92400e", nameColor: "#ffffff", titleColor: "#991b1b", badgeBg: "#7f1d1d", badgeText: "#fff", ornament: "পোস্টার এডিশন", posterBg: ["#fffbeb", "#fef3c7", "#fde68a"], ringColor: "#92400e", ribbonBg: "#7f1d1d" },
    { id: "frame-24", name: "নীল-সোনালী পোস্টার", category: "poster", layout: "poster", topColor: "#eff6ff", midColor: "#bfdbfe", border: "#1e3a8a", nameColor: "#ffffff", titleColor: "#1d4ed8", badgeBg: "#1e3a8a", badgeText: "#fff", ornament: "পোস্টার এডিশন", posterBg: ["#eff6ff", "#dbeafe", "#dcfce7"], ringColor: "#1e3a8a", ribbonBg: "#1e40af" },
    { id: "frame-25", name: "লাল-সবুজ পোস্টার", category: "poster", layout: "poster", topColor: "#fef2f2", midColor: "#fecaca", border: "#15803d", nameColor: "#ffffff", titleColor: "#b91c1c", badgeBg: "#b91c1c", badgeText: "#fff", ornament: "পোস্টার এডিশন", posterBg: ["#fef2f2", "#fef9c3", "#dcfce7"], ringColor: "#15803d", ribbonBg: "#991b1b" },

    // 5 Marka / Symbol Frames
    { id: "frame-26", name: "মার্কা ব্যাজ — সবুজ", category: "marka", layout: "marka", topColor: "#053316", midColor: "#065f46", border: "#fbbf24", nameColor: "#fff", titleColor: "#fef08a", badgeBg: "#fbbf24", badgeText: "#053316", ornament: "✦ মার্কা ও ভোটের আহ্বান ✦" },
    { id: "frame-27", name: "মার্কা ব্যাজ — মেরুন", category: "marka", layout: "marka", topColor: "#450a0a", midColor: "#7f1d1d", border: "#f59e0b", nameColor: "#fff", titleColor: "#fde047", badgeBg: "#f59e0b", badgeText: "#fff", ornament: "★ পছন্দের মার্কায় ভোট দিন ★" },
    { id: "frame-28", name: "মার্কা ব্যাজ — নেভি", category: "marka", layout: "marka", topColor: "#0f172a", midColor: "#1e3a8a", border: "#38bdf8", nameColor: "#fff", titleColor: "#bae6fd", badgeBg: "#38bdf8", badgeText: "#0f172a", ornament: "✦ উন্নয়নের মার্কায় ভোট ✦" },
    { id: "frame-29", name: "মার্কা ব্যাজ — গোল্ড", category: "marka", layout: "marka", topColor: "#451a03", midColor: "#92400e", border: "#fcd34d", nameColor: "#fef08a", titleColor: "#fff", badgeBg: "#fcd34d", badgeText: "#451a03", ornament: "❖ আস্থার মার্কায় ভোট ❖" },
    { id: "frame-30", name: "মার্কা ব্যাজ — পার্পল", category: "marka", layout: "marka", topColor: "#2e1065", midColor: "#581c87", border: "#e9d5ff", nameColor: "#fff", titleColor: "#f3e8ff", badgeBg: "#e9d5ff", badgeText: "#2e1065", ornament: "✿ পরিবর্তনের মার্কায় ভোট ✿" }
];

const FRAMES_DATA = [...BASE_20_FRAMES, ...EXTRA_10_FRAMES];