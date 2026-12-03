import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  addDoc,
  deleteDoc,
  increment,
  serverTimestamp,
  query,
  where,
  getDocs,
  orderBy,
  writeBatch,
  setDoc,
  getDoc,
  arrayUnion,
  arrayRemove,
} from "firebase/firestore";
import { db, auth } from "./firebase.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendEmailVerification,
} from "firebase/auth";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  ResponsiveContainer,
} from "recharts";

/* ── Constants ─────────────────────────────────────────────────── */
const PRIMARY = "#6D3A75"; // plum (screenshot)
const PURPLE = "#4E2958"; // dark plum (headings)
const GOLD = "#F9A825";
const DARK = "#4E2958";
const MED = "#6A7282"; // soft gray text
const LIGHT = "#9CA3AF";
const SUCCESS = "#2E7D32";
const WARN = "#E65100";
const DANGER = "#E7000B";
const INFO = "#1565C0";
const GRAD = `linear-gradient(135deg,#7B4784 0%,${PRIMARY} 55%,#5A2D63 100%)`;
const GLASS = "#FFFFFF";
const BLUR = "none";
const ADMIN_EMAIL = "afifa.anjum3@gmail.com";

const CATS = {
  jewelry: {
    emoji: "💍",
    subs: [
      "Bangles",
      "Earrings",
      "Finger Ring",
      "Payel",
      "Necklace",
      "Nosepin",
      "Waist Band",
      "Hair Accessories",
    ],
  },
  crafts: {
    emoji: "🏺",
    subs: [
      "Mandala",
      "Canvas Paint",
      "Painted Glass Jar",
      "Wall Hanging",
      "Candle",
      "Clay Art",
      "Other",
    ],
  },
  clothing: {
    emoji: "👗",
    groups: {
      Women: [
        "Saree",
        "Tops",
        "Skirt",
        "Salwar Kameez",
        "Kurti",
        "Lehenga",
        "Other",
      ],
      Men: ["Panjabi", "T-Shirt", "Shirt", "Pant", "Fotua", "Other"],
      Child: ["Baby Boy", "Baby Girl"],
    },
  },
};

const COLOR_MAP = {
  red: "#E53935",
  crimson: "#DC143C",
  scarlet: "#FF2400",
  blue: "#1E88E5",
  navy: "#1A237E",
  skyblue: "#87CEEB",
  "sky blue": "#87CEEB",
  cobalt: "#0047AB",
  green: "#43A047",
  "dark green": "#1B5E20",
  lime: "#76FF03",
  olive: "#827717",
  emerald: "#50C878",
  pink: "#E91E63",
  hotpink: "#FF1493",
  "light pink": "#FFB6C1",
  lightpink: "#FFB6C1",
  blush: "#DE5D83",
  purple: "#8E24AA",
  violet: "#7F00FF",
  indigo: "#3F51B5",
  lavender: "#9575CD",
  yellow: "#FDD835",
  golden: "#FFD700",
  lemon: "#FFF176",
  mustard: "#FFDB58",
  orange: "#FB8C00",
  peach: "#FFAB91",
  coral: "#FF7043",
  salmon: "#FA8072",
  black: "#212121",
  white: "#FAFAFA",
  grey: "#757575",
  gray: "#757575",
  silver: "#BDBDBD",
  beige: "#F5F5DC",
  cream: "#FFF8E1",
  ivory: "#FFFFF0",
  gold: "#F9A825",
  bronze: "#CD7F32",
  copper: "#B87333",
  brown: "#795548",
  chocolate: "#D2691E",
  maroon: "#880E4F",
  burgundy: "#800020",
  teal: "#00796B",
  cyan: "#00BCD4",
  turquoise: "#40E0D0",
  aqua: "#00BCD4",
  mint: "#98FF98",
  magenta: "#E91E8F",
  fuchsia: "#FF00FF",
  rose: "#FF007F",
};

const monthlyData = [
  { month: "Nov", revenue: 28400, orders: 18 },
  { month: "Dec", revenue: 45200, orders: 31 },
  { month: "Jan", revenue: 32100, orders: 22 },
  { month: "Feb", revenue: 38700, orders: 26 },
  { month: "Mar", revenue: 41300, orders: 29 },
  { month: "Apr", revenue: 52800, orders: 37 },
];
const catRevData = [
  { name: "Jewelry", value: 68000 },
  { name: "Crafts", value: 54000 },
  { name: "Clothing", value: 62000 },
];
const PIE_COLORS = [PRIMARY, PURPLE, GOLD];

const T = {
  en: {
    shopName: "Kakonbala",
    tagline: "Handmade Jewelry, Crafts & Clothing",
    welcome: "Welcome to Kakonbala!",
    welcomeSub: "Every piece handcrafted with tradition and love 🌸",
    allItems: "✨ All Items",
    jewelry: "💍 Jewelry",
    crafts: "🏺 Crafts",
    clothing: "👗 Clothing",
    addCart: "🛒 Add to Cart",
    outOfStock: "Out of Stock",
    inStock: "in stock",
    left: "left",
    shop: "🛍 Shop",
    dashboard: "📊 Dashboard",
    inventory: "📦 Inventory",
    orders: "📋 Orders",
    cart: "🛒 Cart",
    cartEmpty: "Your cart is empty",
    proceedCheckout: "Proceed to Checkout →",
    total: "Total",
    delivery: "Delivery",
    free: "Free 💝",
    yourCart: "Your Cart",
    dashTitle: "Business Dashboard",
    totalRevenue: "Total Revenue",
    allOrders: "All Orders",
    products: "Products",
    totalStock: "Total Stock",
    lowStockAlert: "⚠ Low Stock — restock soon",
    monthlyRev: "Monthly Revenue (৳)",
    catRevenue: "Revenue by Category",
    orderTrend: "Monthly Order Trend",
    invTitle: "Stock Inventory",
    invSub: "All changes sync live to Firestore",
    addProduct: "+ Add Product",
    cancel: "✕ Cancel",
    saveDb: "✓ Save to Database",
    productName: "Product Name *",
    price: "Price (৳) *",
    stockQty: "Stock Qty *",
    category: "Category *",
    description: "Description",
    photo: "📸 Photos (up to 5)",
    totalProducts: "Total Products",
    totalStockUnits: "Total Stock Units",
    lowStockItems: "Low Stock Items",
    ordersTitle: "Order History",
    ordersLive: "orders · Live",
    paid: "Paid",
    processing: "Processing",
    shipped: "Shipped",
    pendingPay: "Pending Payment",
    orderId: "Order ID",
    date: "Date",
    customer: "Customer",
    phone: "Phone",
    items: "Items",
    totalRevAll: "Total revenue (all orders)",
    noOrders: "No orders yet",
    completeOrder: "Complete Your Order",
    fullName: "Full Name *",
    phoneNum: "Phone *",
    email: "Email",
    address: "Delivery Address",
    payNow: "Pay via SSLCommerz",
    redirecting: "Redirecting...",
    securePayment: "🔒 bKash · Nagad · Visa · MasterCard",
    adjust: "Adjust",
    status: "Status",
    lowStock: "Low Stock",
    noStock: "Out of Stock",
    inStockLabel: "In Stock",
    addedToCart: "added to cart!",
  },
  bn: {
    shopName: "কাঁকনবালা",
    tagline: "হাতে তৈরি গহনা, ক্রাফট ও পোশাক",
    welcome: "কাঁকনবালায় স্বাগতম!",
    welcomeSub: "প্রতিটি পণ্য হাতে তৈরি, ভালোবাসায় মোড়ানো 🌸",
    allItems: "✨ সব পণ্য",
    jewelry: "💍 গহনা",
    crafts: "🏺 ক্রাফট",
    clothing: "👗 পোশাক",
    addCart: "🛒 কার্টে যোগ করুন",
    outOfStock: "স্টক নেই",
    inStock: "স্টকে",
    left: "বাকি",
    shop: "🛍 শপ",
    dashboard: "📊 ড্যাশবোর্ড",
    inventory: "📦 ইনভেন্টরি",
    orders: "📋 অর্ডার",
    cart: "🛒 কার্ট",
    cartEmpty: "কার্ট খালি আছে",
    proceedCheckout: "অর্ডার করুন →",
    total: "মোট",
    delivery: "ডেলিভারি",
    free: "বিনামূল্যে 💝",
    yourCart: "আপনার কার্ট",
    dashTitle: "ব্যবসার সারসংক্ষেপ",
    totalRevenue: "মোট আয়",
    allOrders: "অর্ডার",
    products: "পণ্য",
    totalStock: "মোট স্টক",
    lowStockAlert: "⚠ কম স্টক — দ্রুত রিস্টক করুন",
    monthlyRev: "মাসিক আয় (৳)",
    catRevenue: "ক্যাটাগরি অনুযায়ী আয়",
    orderTrend: "মাসিক অর্ডার ট্রেন্ড",
    invTitle: "স্টক ম্যানেজমেন্ট",
    invSub: "সব পরিবর্তন Firestore-এ সাথে সাথে সেভ হয়",
    addProduct: "+ নতুন পণ্য যোগ করুন",
    cancel: "✕ বাতিল",
    saveDb: "✓ ডেটাবেসে সেভ করুন",
    productName: "পণ্যের নাম *",
    price: "মূল্য (৳) *",
    stockQty: "স্টক পরিমাণ *",
    category: "ক্যাটাগরি *",
    description: "বিবরণ",
    photo: "📸 ছবি (সর্বোচ্চ ৫টি)",
    totalProducts: "মোট পণ্য",
    totalStockUnits: "মোট স্টক ইউনিট",
    lowStockItems: "কম স্টক পণ্য",
    ordersTitle: "অর্ডার হিস্ট্রি",
    ordersLive: "টি অর্ডার · লাইভ",
    paid: "পেইড",
    processing: "প্রক্রিয়াধীন",
    shipped: "পাঠানো হয়েছে",
    pendingPay: "পেমেন্ট বাকি",
    orderId: "অর্ডার ID",
    date: "তারিখ",
    customer: "কাস্টমার",
    phone: "ফোন",
    items: "পণ্য",
    totalRevAll: "মোট আয় (সব অর্ডার)",
    noOrders: "এখনো কোনো অর্ডার নেই",
    completeOrder: "অর্ডার সম্পন্ন করুন",
    fullName: "পুরো নাম *",
    phoneNum: "ফোন নম্বর *",
    email: "ইমেইল",
    address: "ডেলিভারি ঠিকানা",
    payNow: "SSLCommerz-এ পেমেন্ট করুন",
    redirecting: "পেমেন্ট পেজে যাচ্ছে...",
    securePayment: "🔒 bKash · Nagad · Visa · MasterCard",
    adjust: "স্টক পরিবর্তন",
    status: "অবস্থা",
    lowStock: "কম স্টক",
    noStock: "স্টক নেই",
    inStockLabel: "স্টকে আছে",
    addedToCart: "কার্টে যোগ হয়েছে!",
  },
};

/* ── Styles ─────────────────────────────────────────────────────── */
const btn = {
  background: GRAD,
  color: "#FFF",
  border: "none",
  padding: "10px 22px",
  borderRadius: 20,
  cursor: "pointer",
  fontSize: 13,
  fontWeight: 700,
  fontFamily: "inherit",
  boxShadow: `0 4px 15px rgba(109,58,117,0.35)`,
};
const inp = {
  width: "100%",
  padding: "9px 12px",
  border: `1.5px solid #E3D3E4`,
  borderRadius: 10,
  fontSize: 13,
  fontFamily: "inherit",
  background: "#FFFFFF",
  color: DARK,
  boxSizing: "border-box",
  marginTop: 2,
};
const glass = {
  background: GLASS,
  backdropFilter: BLUR,
  WebkitBackdropFilter: BLUR,
  border: "1px solid #F1E4F1",
  borderRadius: 18,
  boxShadow: "0 4px 20px rgba(78,41,88,0.08)",
};
const TH = {
  textAlign: "left",
  padding: "10px 14px",
  background: "#F6EDF7",
  color: PURPLE,
  fontWeight: 700,
  borderBottom: "1px solid #E8D8E8",
  fontSize: 12,
};
const TD = {
  padding: "10px 14px",
  borderBottom: "1px solid #F1E6F1",
  verticalAlign: "middle",
};
const qBtnS = {
  width: 30,
  height: 30,
  background: "rgba(246,237,247,0.8)",
  border: `1px solid rgba(109,58,117,0.2)`,
  borderRadius: 6,
  cursor: "pointer",
  fontSize: 14,
  color: PURPLE,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
};

function catBadge(cat) {
  const builtin = cat === "jewelry" || cat === "crafts" || cat === "clothing";
  let hue = 0;
  for (const ch of String(cat)) hue = (hue * 31 + ch.charCodeAt(0)) % 360;
  const bg =
    cat === "jewelry"
      ? "rgba(252,228,236,0.9)"
      : cat === "crafts"
        ? "rgba(243,229,245,0.9)"
        : builtin
          ? "rgba(237,231,246,0.9)"
          : "hsla(" + hue + ",70%,92%,0.95)";
  const color =
    cat === "jewelry" ? PRIMARY : cat === "crafts" ? PURPLE : builtin ? "#4527A0" : "hsl(" + hue + ",55%,32%)";
  return {
    display: "inline-block",
    fontSize: 10,
    padding: "2px 8px",
    borderRadius: 10,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 4,
    background: bg,
    color,
  };
}
function stockTag(n) {
  return {
    fontSize: 11,
    padding: "2px 8px",
    borderRadius: 10,
    fontWeight: 700,
    background: n <= 5 ? "rgba(255,235,238,0.9)" : "rgba(232,245,233,0.9)",
    color: n <= 5 ? DANGER : SUCCESS,
  };
}
function statusBadge(s) {
  const isPaid = s === "paid" || s === "delivered";
  const isShipped = s === "shipped";
  const isPending = s === "pending_payment";
  return {
    display: "inline-block",
    fontSize: 11,
    padding: "3px 10px",
    borderRadius: 10,
    fontWeight: 600,
    background: isPaid
      ? "rgba(232,245,233,0.85)"
      : isShipped
        ? "rgba(227,242,253,0.85)"
        : isPending
          ? "rgba(255,235,238,0.85)"
          : "rgba(255,243,224,0.85)",
    color: isPaid ? SUCCESS : isShipped ? INFO : isPending ? DANGER : WARN,
  };
}
function metCard(c) {
  return {
    ...glass,
    padding: "16px 20px",
    borderLeft: `4px solid ${c || PRIMARY}`,
  };
}

/* ── Bangladesh Address Data ── */
const BD_ADDRESS = {
  Dhaka: {
    "Old Dhaka": {
      Kotwali: ["Kotwali - 1100", "Islampur - 1100", "Patuatuly - 1100", "Shankhari Bazar - 1100", "Tanti Bazar - 1100"],
      Sutrapur: ["Sutrapur - 1100", "Farashganj - 1100", "Narinda - 1100", "Wari - 1203", "Tipu Sultan Road - 1203"],
      Bangshal: ["Bangshal - 1100", "Nazirabazar - 1100", "Rahmatganj - 1100"],
      Chawkbazar: ["Chawkbazar - 1211", "Begum Bazar - 1211", "Mitford Road - 1100"],
      Lalbagh: ["Lalbagh - 1211", "Lalbagh Fort - 1211", "Kalunagar - 1211"],
      Gandaria: ["Gandaria - 1204", "Goran - 1219", "Dholpur - 1204"],
      Wari: ["Wari - 1203", "Gopibagh - 1203", "Tikatuli - 1203"],
      Hazaribagh: ["Hazaribagh - 1209", "Rayerbazar - 1209", "Nimtoli - 1209"],
      Kamrangirchar: ["Kamrangirchar - 1211", "North Kamrangirchar - 1211", "South Kamrangirchar - 1211"],
    },
    Dhanmondi: {
      Dhanmondi: ["Dhanmondi - 1205", "Dhanmondi HO - 1209", "Road-27 - 1209", "Jigatola - 1209", "Satmasjid Road - 1207"],
      Kalabagan: ["Kalabagan - 1205", "Green Road - 1205", "Panthapath - 1205"],
      "New Market": ["New Market - 1205", "Elephant Road - 1205", "Nilkhet - 1205", "Azimpur - 1205"],
      Lalbagh: ["Lalbagh - 1211", "Azimpur - 1205"],
    },
    Mohammadpur: {
      Mohammadpur: ["Mohammadpur - 1207", "Town Hall - 1207", "Adabor - 1207", "Basila - 1207", "Nurjahan Road - 1207"],
      Adabor: ["Adabor - 1207", "Shaymoli - 1207", "Ring Road - 1207", "Amin Bazar - 1216"],
      "Sher-e-Bangla Nagar": ["Sher-e-Bangla Nagar - 1207", "Agargaon - 1207", "BRTC - 1207", "Bijoy Sarani - 1000"],
      Shyamoli: ["Shyamoli - 1207", "Mirpur Road - 1207", "Shamoli - 1207"],
    },
    Tejgaon: {
      Tejgaon: ["Tejgaon - 1215", "Farmgate - 1215", "Kawran Bazar - 1215", "Indira Road - 1215"],
      "Tejgaon I/A": ["Tejgaon I/A - 1208", "Nakhalpara - 1215", "Bijoy Nagar - 1000"],
      Ramna: ["Ramna - 1000", "Kakrail - 1000", "Rajarbagh - 1217"],
      Shahbag: ["Shahbag - 1000", "TSC - 1000", "Nilkhet - 1205"],
      Paltan: ["Paltan - 1000", "Nayapaltan - 1000", "Bijoynagar - 1000", "Purana Paltan - 1000"],
      Motijheel: ["Motijheel - 1000", "Arambagh - 1000", "Fakirapool - 1000", "Dilkusha - 1000", "Topkhana Road - 1000"],
    },
    Mirpur: {
      Mirpur: ["Mirpur-1 - 1216", "Mirpur-2 - 1216", "Mirpur-6 - 1216", "Mirpur-7 - 1216", "Mirpur-10 - 1216", "Mirpur-11 - 1216", "Mirpur-12 - 1216", "Mirpur-13 - 1216", "Mirpur-14 - 1206"],
      Pallabi: ["Pallabi - 1216", "Section-11 - 1216", "Section-12 - 1216", "Duaripara - 1216"],
      Kafrul: ["Kafrul - 1215", "Taltola - 1215", "Ibrahimpur - 1215", "Chairmanbari - 1215"],
      "Shah Ali": ["Shah Ali - 1216", "Rupnagar - 1216", "Baunia - 1216", "Mirpur DOHS - 1216"],
      "Darus Salam": ["Darus Salam - 1216", "Sheorapara - 1216", "Kazipara - 1216", "Beribadh - 1216"],
      Paikpara: ["Paikpara - 1216", "Shewrapara - 1216", "Senpara Parbata - 1216"],
      Kalyanpur: ["Kalyanpur - 1207", "Gabtoli - 1207", "Technical - 1207", "Bus Terminal - 1207"],
      Rupnagar: ["Rupnagar - 1216", "Pirerbag - 1216", "East Rupnagar - 1216"],
    },
    Uttara: {
      "Uttara East": ["Uttara Sector-1 - 1230", "Uttara Sector-3 - 1230", "Uttara Sector-5 - 1230", "Uttara Sector-7 - 1230", "Uttara Sector-9 - 1230"],
      "Uttara West": ["Uttara Sector-4 - 1230", "Uttara Sector-6 - 1230", "Uttara Sector-8 - 1230", "Uttara Sector-10 - 1230"],
      "Uttara Central": ["Uttara Sector-11 - 1230", "Uttara Sector-12 - 1230", "Uttara Sector-13 - 1230", "Uttara Sector-14 - 1230"],
      Turag: ["Turag - 1230", "Diabari - 1230", "Baunia - 1230", "Khasdobir - 1230"],
      Dakshinkhan: ["Dakshinkhan - 1230", "Ashkona - 1229", "Uttar Khan - 1230", "Nikunja-1 - 1229", "Nikunja-2 - 1229"],
      Khilkhet: ["Khilkhet - 1229", "Nikunja - 1229", "Airport Road - 1229", "Kurmitola - 1229"],
      "Biman Bandar": ["Hazrat Shahjalal Airport - 1229", "Kuralia - 1229", "Boalmari - 1230"],
    },
    Gulshan: {
      Gulshan: ["Gulshan-1 - 1212", "Gulshan-2 - 1212", "Baridhara - 1212", "Niketon - 1212", "DOHS Baridhara - 1206", "Gulshan Avenue - 1212"],
      Banani: ["Banani - 1213", "Mohakhali - 1212", "Chairmanbari - 1213", "Banani DOHS - 1206"],
      Badda: ["Badda - 1212", "Rampura - 1219", "Beraid - 1212", "Satarkul - 1212", "Middle Badda - 1212"],
      Vatara: ["Vatara - 1212", "Boro Beraid - 1212", "Norda - 1212", "Shahjadpur - 1212"],
      Cantonment: ["Cantonment - 1206", "DOHS Mirpur - 1216", "ECB Chattar - 1206", "CMH - 1206"],
    },
    Khilgaon: {
      Khilgaon: ["Khilgaon - 1219", "Taltola - 1219", "Khilgaon Chowdhurypara - 1219"],
      Basabo: ["Basabo - 1214", "West Basabo - 1214", "East Basabo - 1214", "Middle Basabo - 1214"],
      Maniknagar: ["Maniknagar - 1203", "North Maniknagar - 1203", "South Maniknagar - 1203"],
      Sabujbagh: ["Sabujbagh - 1214", "Manda - 1214", "Goran - 1219", "Amulia - 1214"],
      Mugda: ["Mugda - 1214", "North Mugda - 1214", "South Mugda - 1214", "Mugdapara - 1214"],
    },
    Jatrabari: {
      Jatrabari: ["Jatrabari - 1204", "Sasyapur - 1236", "Shonir Akhra - 1236"],
      Shyampur: ["Shyampur - 1204", "Pagla - 1204", "Katherpool - 1204"],
      Kadamtali: ["Kadamtali - 1204", "Rayerbag - 1204", "Matuail - 1362"],
      Demra: ["Demra - 1361", "Sarulia - 1361", "Matuail - 1362", "Siddirganj - 1430"],
    },
    Savar: {
      Savar: ["Savar - 1340", "Savar Bazar - 1340", "Savar Cantt - 1340", "Hemayetpur - 1340"],
      Ashulia: ["Ashulia - 1341", "Birulia - 1341", "Jamgora - 1341", "Baipail - 1342"],
      Keraniganj: ["Keraniganj - 1310", "Aganagar - 1311", "Zinjira - 1310", "Bochila - 1311", "Shubadya - 1312"],
      Dhamrai: ["Dhamrai - 1350", "Sombhag - 1351", "Dhamsona - 1350", "Sanora - 1352"],
      Dohar: ["Dohar - 1330", "Noapara - 1331", "Muksudpur - 1332", "Sutarpar - 1333"],
      Nawabganj: ["Nawabganj - 1320", "Bansa - 1321", "Kaliakoir - 1322", "Bakshinagar - 1321"],
    },
  },
  Gazipur: {
    "Gazipur Sadar": {
      "Gazipur Sadar": ["Gazipur - 1700", "Tongi - 1712", "Pubail - 1724"],
      Tongi: ["Tongi - 1712", "Bhulta - 1460"],
    },
    Kaliakair: { Kaliakair: ["Kaliakair - 1750", "Chandra - 1751"] },
    Kapasia: { Kapasia: ["Kapasia - 1730", "Ghagutia - 1732"] },
  },
  Narayanganj: {
    "Narayanganj Sadar": {
      Narayanganj: ["Narayanganj - 1400", "Siddhirganj - 1401"],
      Fatullah: ["Fatullah - 1421", "Enayetnagar - 1421"],
    },
    Araihazar: { Araihazar: ["Araihazar - 1450", "Gouripur - 1452"] },
    Rupganj: { Rupganj: ["Rupganj - 1460", "Bhulta - 1460", "Kanchan - 1461"] },
  },
  Chittagong: {
    "Chittagong Sadar": {
      Kotwali: [
        "Chittagong HO - 4000",
        "Anderkilla - 4000",
        "Chawk Bazar - 4000",
      ],
      "Double Mooring": ["Double Mooring - 4100", "Patenga - 4204"],
      Pahartali: ["Pahartali - 4202", "Baizid Bostami - 4210"],
    },
    Hathazari: { Hathazari: ["Hathazari - 4330", "Meorazari - 4332"] },
    Chandgaon: { Chandgaon: ["Chandgaon - 4212", "Nasirabad - 4210"] },
    Sitakunda: { Sitakunda: ["Sitakunda - 4310", "Bhatiyari - 4311"] },
  },
  "Cox's Bazar": {
    "Cox's Bazar Sadar": {
      "Cox's Bazar": ["Cox's Bazar - 4700", "Kolatoli - 4700"],
    },
    Ukhia: { Ukhia: ["Ukhia - 4730", "Teknaf - 4761"] },
    Teknaf: { Teknaf: ["Teknaf - 4761", "Shah Porir Dwip - 4762"] },
  },
  Sylhet: {
    "Sylhet Sadar": {
      Sylhet: ["Sylhet HO - 3100", "Ambarkhana - 3100", "Zindabazar - 3100"],
      Kotwali: ["Kotwali - 3100", "Bondor Bazar - 3100"],
    },
    Golapganj: { Golapganj: ["Golapganj - 3170", "Fulbari - 3172"] },
    Beanibazar: { Beanibazar: ["Beanibazar - 3150", "Mograbajar - 3152"] },
  },
  Rajshahi: {
    "Rajshahi Sadar": {
      Rajshahi: [
        "Rajshahi HO - 6000",
        "Shaheb Bazar - 6000",
        "Uposhahar - 6202",
      ],
      Boalia: ["Boalia - 6100", "Rajpara - 6000"],
    },
    Godagari: { Godagari: ["Godagari - 6280", "Paba - 6240"] },
    Puthia: { Puthia: ["Puthia - 6250", "Belpukur - 6252"] },
  },
  Khulna: {
    "Khulna Sadar": {
      Khulna: ["Khulna HO - 9000", "Boyra - 9000", "Daulatpur - 9210"],
      Sonadanga: ["Sonadanga - 9000", "Khalishpur - 9000"],
    },
    Batiaghata: { Batiaghata: ["Batiaghata - 9351", "Surkhali - 9352"] },
    Rupsha: { Rupsha: ["Rupsha - 9221", "Alaipur - 9220"] },
  },
  Barisal: {
    "Barisal Sadar": {
      Barisal: ["Barisal HO - 8200", "Nathullabad - 8201", "Rupatali - 8202"],
      Kotwali: ["Kotwali - 8200", "Band Road - 8200"],
    },
    Bakerganj: { Bakerganj: ["Bakerganj - 8210", "Vadra - 8213"] },
    Wazirpur: { Wazirpur: ["Wazirpur - 8260", "Bambaria - 8261"] },
  },
  Rangpur: {
    "Rangpur Sadar": {
      Rangpur: ["Rangpur HO - 5400", "Dhap - 5400", "Modern - 5401"],
      Kotwali: ["Kotwali - 5400", "Shapla Chattar - 5400"],
    },
    Mithapukur: { Mithapukur: ["Mithapukur - 5460", "Parbatipur - 5250"] },
    Pirganj: { Pirganj: ["Pirganj - 5450", "Misripara - 5451"] },
  },
  Mymensingh: {
    "Mymensingh Sadar": {
      Mymensingh: [
        "Mymensingh HO - 2200",
        "Brahmaputra - 2200",
        "Ganginarpar - 2201",
      ],
      Kotwali: ["Kotwali - 2200", "Kewatkhali - 2201"],
    },
    Trishal: { Trishal: ["Trishal - 2240", "Dhanikhola - 2241"] },
    Muktagachha: { Muktagachha: ["Muktagachha - 2210", "Bhabkhali - 2211"] },
  },
  Comilla: {
    "Comilla Sadar": {
      Comilla: [
        "Comilla HO - 3500",
        "Kandirpar - 3500",
        "Tomsom Bridge - 3500",
      ],
      Kotwali: ["Kotwali - 3500", "Laksham Road - 3500"],
    },
    Brahmanpara: { Brahmanpara: ["Brahmanpara - 3540", "Siddhi - 3542"] },
    Chandina: { Chandina: ["Chandina - 3510", "Maijchar - 3511"] },
  },
  Bogra: {
    "Bogra Sadar": {
      Bogra: ["Bogra HO - 5800", "Sherpur Road - 5800", "Malopara - 5800"],
      Kotwali: ["Kotwali - 5800", "Station Road - 5800"],
    },
    Sherpur: { Sherpur: ["Sherpur - 5840", "Bheluripara - 5841"] },
  },
  Jessore: {
    "Jessore Sadar": {
      Jessore: [
        "Jessore HO - 7400",
        "Chanchra - 7400",
        "Monirampur Road - 7400",
      ],
      Kotwali: ["Kotwali - 7400", "Boro Bazar - 7400"],
    },
    Benapole: { Benapole: ["Benapole - 7431", "Sharsha - 7430"] },
    Jhikargachha: { Jhikargachha: ["Jhikargachha - 7420", "Godkhali - 7421"] },
  },
  Dinajpur: {
    "Dinajpur Sadar": {
      Dinajpur: ["Dinajpur HO - 5200", "Munshipara - 5200", "Ful Bari - 5200"],
    },
    Birampur: { Birampur: ["Birampur - 5220", "Nandoil - 5221"] },
  },
  Faridpur: {
    "Faridpur Sadar": { Faridpur: ["Faridpur HO - 7800", "Alipur - 7800"] },
    Bhanga: { Bhanga: ["Bhanga - 7810", "Charbhadrasan - 7840"] },
  },
  Tangail: {
    "Tangail Sadar": {
      Tangail: ["Tangail HO - 1900", "Akur Takur Para - 1900"],
    },
    Ghatail: { Ghatail: ["Ghatail - 1980", "Dhopakandi - 1981"] },
    Sakhipur: { Sakhipur: ["Sakhipur - 1960", "Kakraid - 1961"] },
  },
  Narsingdi: {
    "Narsingdi Sadar": { Narsingdi: ["Narsingdi HO - 1600", "Shibpur - 1620"] },
    Palash: { Palash: ["Palash - 1610", "Ghoda Shail - 1611"] },
  },
  Manikganj: {
    "Manikganj Sadar": { Manikganj: ["Manikganj HO - 1800", "Ghior - 1840"] },
    Singair: { Singair: ["Singair - 1820", "Bayra - 1821"] },
  },
  Munshiganj: {
    "Munshiganj Sadar": {
      Munshiganj: ["Munshiganj HO - 1500", "Mirkadim - 1501"],
    },
    Srinagar: { Srinagar: ["Srinagar - 1540", "Shyamside - 1541"] },
  },
  Madaripur: {
    "Madaripur Sadar": {
      Madaripur: ["Madaripur HO - 7900", "Kalikapur - 7900"],
    },
    Shibchar: { Shibchar: ["Shibchar - 7910", "Bandhabari - 7912"] },
  },
  Shariatpur: {
    "Shariatpur Sadar": {
      Shariatpur: ["Shariatpur HO - 8000", "Palong - 8021"],
    },
    Damudya: { Damudya: ["Damudya - 8010", "Rudrakar - 8011"] },
  },
  Gopalganj: {
    "Gopalganj Sadar": {
      Gopalganj: ["Gopalganj HO - 8100", "Kashiani - 8120"],
    },
    Kotalipara: { Kotalipara: ["Kotalipara - 8110", "Ratail - 8111"] },
  },
  Kishoreganj: {
    "Kishoreganj Sadar": {
      Kishoreganj: ["Kishoreganj HO - 2300", "Kuliarchar - 2310"],
    },
    Bajitpur: { Bajitpur: ["Bajitpur - 2330", "Saraswati - 2332"] },
  },
  Netrokona: {
    "Netrokona Sadar": {
      Netrokona: ["Netrokona HO - 2400", "Mohanganj - 2440"],
    },
    Kendua: { Kendua: ["Kendua - 2420", "Baro Sona - 2421"] },
  },
  Jamalpur: {
    "Jamalpur Sadar": {
      Jamalpur: ["Jamalpur HO - 2000", "Sarishabari - 2040"],
    },
    Melandaha: { Melandaha: ["Melandaha - 2020", "Jhaugara - 2021"] },
  },
  Sherpur: {
    "Sherpur Sadar": { Sherpur: ["Sherpur HO - 2100", "Jhenaigati - 2120"] },
    Nakla: { Nakla: ["Nakla - 2110", "Urfa - 2111"] },
  },
  Pabna: {
    "Pabna Sadar": { Pabna: ["Pabna HO - 6600", "Santhia - 6640"] },
    Chatmohar: { Chatmohar: ["Chatmohar - 6620", "Faridpur - 6621"] },
  },
  Natore: {
    "Natore Sadar": { Natore: ["Natore HO - 6400", "Baraigram - 6430"] },
    Lalpur: { Lalpur: ["Lalpur - 6420", "Duaria - 6421"] },
  },
  Naogaon: {
    "Naogaon Sadar": { Naogaon: ["Naogaon HO - 6500", "Manda - 6530"] },
    Raninagar: { Raninagar: ["Raninagar - 6560", "Abhaynagar - 6561"] },
  },
  Chapainawabganj: {
    "Chapainawabganj Sadar": {
      Chapainawabganj: ["Chapainawabganj HO - 6300", "Shibganj - 6310"],
    },
    Gomastapur: { Gomastapur: ["Gomastapur - 6320", "Nachol - 6330"] },
  },
  Joypurhat: {
    "Joypurhat Sadar": {
      Joypurhat: ["Joypurhat HO - 5900", "Akkelpur - 5910"],
    },
    Panchbibi: { Panchbibi: ["Panchbibi - 5930", "Atapur - 5931"] },
  },
  Sirajganj: {
    "Sirajganj Sadar": { Sirajganj: ["Sirajganj HO - 6700", "Kazipur - 6730"] },
    Ullapara: { Ullapara: ["Ullapara - 6720", "Hatikumrul - 6721"] },
  },
  Kushtia: {
    "Kushtia Sadar": { Kushtia: ["Kushtia HO - 7000", "Kumarkhali - 7020"] },
    Khoksa: { Khoksa: ["Khoksa - 7010", "Jagati - 7011"] },
  },
  Chuadanga: {
    "Chuadanga Sadar": {
      Chuadanga: ["Chuadanga HO - 7200", "Alamdanga - 7210"],
    },
    Damurhuda: { Damurhuda: ["Damurhuda - 7220", "Jibanpur - 7221"] },
  },
  Meherpur: {
    "Meherpur Sadar": { Meherpur: ["Meherpur HO - 7100", "Gangni - 7110"] },
    Mujibnagar: { Mujibnagar: ["Mujibnagar - 7120", "Bahadurpur - 7121"] },
  },
  Jhenaidah: {
    "Jhenaidah Sadar": {
      Jhenaidah: ["Jhenaidah HO - 7300", "Kaliganj - 7340"],
    },
    Shailkupa: { Shailkupa: ["Shailkupa - 7320", "Durbachara - 7321"] },
  },
  Magura: {
    "Magura Sadar": { Magura: ["Magura HO - 7600", "Shalikha - 7620"] },
    Mohammadpur: { Mohammadpur: ["Mohammadpur - 7610", "Binodpur - 7611"] },
  },
  Narail: {
    "Narail Sadar": { Narail: ["Narail HO - 7500", "Lohagara - 7530"] },
    Kalia: { Kalia: ["Kalia - 7520", "Naragati - 7521"] },
  },
  Satkhira: {
    "Satkhira Sadar": { Satkhira: ["Satkhira HO - 9400", "Tala - 9420"] },
    Kaliganj: { Kaliganj: ["Kaliganj - 9410", "Nalta - 9411"] },
  },
  Bagerhat: {
    "Bagerhat Sadar": { Bagerhat: ["Bagerhat HO - 9300", "Kachua - 9320"] },
    Mongla: { Mongla: ["Mongla - 9350", "Rampal - 9360"] },
  },
  Patuakhali: {
    "Patuakhali Sadar": {
      Patuakhali: ["Patuakhali HO - 8600", "Bauphal - 8620"],
    },
    Kalapara: { Kalapara: ["Kalapara - 8640", "Nil Ganj - 8641"] },
  },
  Barguna: {
    "Barguna Sadar": { Barguna: ["Barguna HO - 8700", "Amtali - 8710"] },
    Betagi: { Betagi: ["Betagi - 8720", "Bamna - 8730"] },
  },
  Bhola: {
    "Bhola Sadar": { Bhola: ["Bhola HO - 8300", "Lalmohan - 8320"] },
    "Char Fasson": {
      "Char Fasson": ["Char Fasson - 8340", "Daulatkhan - 8310"],
    },
  },
  Pirojpur: {
    "Pirojpur Sadar": { Pirojpur: ["Pirojpur HO - 8500", "Nazirpur - 8510"] },
    Bhandaria: { Bhandaria: ["Bhandaria - 8520", "Patharghata - 8540"] },
  },
  Jhalokati: {
    "Jhalokati Sadar": {
      Jhalokati: ["Jhalokati HO - 8400", "Nalchity - 8420"],
    },
    Kathalia: { Kathalia: ["Kathalia - 8410", "Rajapur - 8430"] },
  },
  Feni: {
    "Feni Sadar": { Feni: ["Feni HO - 3900", "Daganbhuiyan - 3940"] },
    Chhagalnaiya: {
      Chhagalnaiya: ["Chhagalnaiya - 3920", "Subarna Char - 3941"],
    },
  },
  Noakhali: {
    "Noakhali Sadar": {
      Noakhali: ["Noakhali HO - 3800", "Maijdee - 3800", "Begumganj - 3820"],
    },
    Chatkhil: { Chatkhil: ["Chatkhil - 3840", "Sonaimuri - 3860"] },
  },
  Lakshmipur: {
    "Lakshmipur Sadar": {
      Lakshmipur: ["Lakshmipur HO - 3700", "Raipur - 3740"],
    },
    Ramganj: { Ramganj: ["Ramganj - 3720", "Ramgati - 3750"] },
  },
  Chandpur: {
    "Chandpur Sadar": { Chandpur: ["Chandpur HO - 3600", "Faridganj - 3630"] },
    Hajiganj: { Hajiganj: ["Hajiganj - 3610", "Kachua - 3620"] },
  },
  Brahmanbaria: {
    "Brahmanbaria Sadar": {
      Brahmanbaria: ["Brahmanbaria HO - 3400", "Nabinagar - 3430"],
    },
    Kasba: { Kasba: ["Kasba - 3410", "Akhaura - 3440"] },
  },
  Habiganj: {
    "Habiganj Sadar": {
      Habiganj: ["Habiganj HO - 3300", "Chunarughat - 3320"],
    },
    Madhabpur: { Madhabpur: ["Madhabpur - 3310", "Shayestaganj - 3330"] },
  },
  Moulvibazar: {
    "Moulvibazar Sadar": {
      Moulvibazar: ["Moulvibazar HO - 3200", "Srimangal - 3210"],
    },
    Barlekha: { Barlekha: ["Barlekha - 3230", "Kulaura - 3220"] },
  },
  Sunamganj: {
    "Sunamganj Sadar": {
      Sunamganj: ["Sunamganj HO - 3000", "Tahirpur - 3030"],
    },
    Dharmapasha: { Dharmapasha: ["Dharmapasha - 3040", "Jagannathpur - 3060"] },
  },
  Kurigram: {
    "Kurigram Sadar": { Kurigram: ["Kurigram HO - 5600", "Nageshwari - 5640"] },
    Ulipur: { Ulipur: ["Ulipur - 5620", "Chilmari - 5630"] },
  },
  Gaibandha: {
    "Gaibandha Sadar": {
      Gaibandha: ["Gaibandha HO - 5700", "Gobindaganj - 5740"],
    },
    Palashbari: { Palashbari: ["Palashbari - 5720", "Fulchari - 5730"] },
  },
  Nilphamari: {
    "Nilphamari Sadar": {
      Nilphamari: ["Nilphamari HO - 5300", "Saidpur - 5310"],
    },
    Jaldhaka: { Jaldhaka: ["Jaldhaka - 5320", "Domar - 5330"] },
  },
  Lalmonirhat: {
    "Lalmonirhat Sadar": {
      Lalmonirhat: ["Lalmonirhat HO - 5500", "Aditmari - 5510"],
    },
    Kaliganj: { Kaliganj: ["Kaliganj - 5520", "Hatibandha - 5530"] },
  },
  Panchagarh: {
    "Panchagarh Sadar": {
      Panchagarh: ["Panchagarh HO - 5010", "Tetulia - 5020"],
    },
    Boda: { Boda: ["Boda - 5030", "Atwari - 5040"] },
  },
  Thakurgaon: {
    "Thakurgaon Sadar": {
      Thakurgaon: ["Thakurgaon HO - 5100", "Pirganj - 5110"],
    },
    Baliadangi: { Baliadangi: ["Baliadangi - 5120", "Haripur - 5130"] },
  },
  Rajbari: {
    "Rajbari Sadar": { Rajbari: ["Rajbari HO - 7700", "Pangsha - 7720"] },
    Kalukhali: { Kalukhali: ["Kalukhali - 7710", "Baliakandi - 7730"] },
  },
  Khagrachhari: {
    "Khagrachhari Sadar": {
      Khagrachhari: ["Khagrachhari HO - 4400", "Mahalchhari - 4410"],
    },
    Ramgarh: { Ramgarh: ["Ramgarh - 4420", "Matiranga - 4430"] },
  },
  Rangamati: {
    "Rangamati Sadar": { Rangamati: ["Rangamati HO - 4500", "Kaptai - 4530"] },
    Barkal: { Barkal: ["Barkal - 4540", "Belaichhari - 4550"] },
  },
  Bandarban: {
    "Bandarban Sadar": { Bandarban: ["Bandarban HO - 4600", "Lama - 4620"] },
    Ruma: { Ruma: ["Ruma - 4630", "Rowangchhari - 4640"] },
  },
};
const BD_DISTRICTS = Object.keys(BD_ADDRESS).sort();

function getAreas(district) {
  return district ? Object.keys(BD_ADDRESS[district] || {}).sort() : [];
}
function getThanas(district, area) {
  return district && area
    ? Object.keys((BD_ADDRESS[district] || {})[area] || {}).sort()
    : [];
}
function getPostOffices(district, area, thana) {
  return district && area && thana
    ? ((BD_ADDRESS[district] || {})[area] || {})[thana] || []
    : [];
}

/* ── Validation helpers ── */
function validatePhone(phone) {
  const clean = phone.replace(/\s+/g, "");
  // Accept: 01XXXXXXXXX (11 digits) or +8801XXXXXXXXX (14 chars)
  const local = /^01[3-9]\d{8}$/;
  const intl = /^\+8801[3-9]\d{8}$/;
  return local.test(clean) || intl.test(clean);
}
function formatPhone(val) {
  // Only allow digits and leading +
  return val.replace(/[^\d+]/g, "").slice(0, 14);
}
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

/* ── Error Boundary ── */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(e) {
    return { error: e.message || String(e) };
  }
  componentDidCatch(e, info) {
    console.error("Caught:", e, info);
  }
  render() {
    if (this.state.error) {
      return (
        <div
          style={{
            padding: 24,
            margin: 16,
            background: "rgba(255,235,238,0.95)",
            borderRadius: 14,
            border: "2px solid #E57373",
            color: "#C62828",
          }}
        >
          <div style={{ fontWeight: 800, marginBottom: 8, fontSize: 15 }}>
            ⚠ Something went wrong — please screenshot this and share
          </div>
          <div
            style={{
              fontSize: 11,
              fontFamily: "monospace",
              wordBreak: "break-all",
              background: "rgba(255,255,255,0.8)",
              padding: 10,
              borderRadius: 8,
              marginBottom: 12,
            }}
          >
            {this.state.error}
          </div>
          <button
            onClick={() => this.setState({ error: null })}
            style={{
              padding: "7px 16px",
              background: "#C62828",
              color: "#FFF",
              border: "none",
              borderRadius: 8,
              cursor: "pointer",
              fontWeight: 700,
            }}
          >
            Dismiss
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

/* ── TagInput Component ─────────────────────────────────────────── */
function TagInput({ values, onChange, placeholder }) {
  const vals = values || [];
  const ph = placeholder || "Type & press Enter";
  const [inp2, setInp2] = useState("");
  function addTag() {
    const v = inp2.trim().replace(/,$/, "");
    if (v && !vals.includes(v)) onChange([...vals, v]);
    setInp2("");
  }
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: 6,
        padding: "6px 8px",
        border: "1.5px solid rgba(109,58,117,0.25)",
        borderRadius: 10,
        background: "rgba(255,255,255,0.85)",
        minHeight: 38,
        alignItems: "center",
      }}
    >
      {vals.map((v) => (
        <span
          key={v}
          style={{
            background: "rgba(109,58,117,0.1)",
            color: "#6D3A75",
            borderRadius: 20,
            padding: "2px 10px",
            fontSize: 12,
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            gap: 4,
          }}
        >
          {v}
          <button
            onClick={() => onChange(vals.filter((x) => x !== v))}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "#6D3A75",
              fontSize: 14,
              lineHeight: 1,
              padding: 0,
              fontWeight: 700,
            }}
          >
            ×
          </button>
        </span>
      ))}
      <input
        value={inp2}
        onChange={(e) => setInp2(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            addTag();
          }
        }}
        onBlur={addTag}
        placeholder={vals.length === 0 ? ph : ""}
        style={{
          border: "none",
          outline: "none",
          background: "transparent",
          fontSize: 12,
          minWidth: 80,
          flex: 1,
        }}
      />
    </div>
  );
}

/* ── Carousel (product card thumbnails - simple auto-play) ── */
function Carousel({ images, emoji, height, primaryImage }) {
  const imgs = images || [];
  const em = emoji || "💍";
  const h = height || 220;
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const baseImgs = primaryImage
    ? [primaryImage, ...imgs.filter((u) => u && u !== primaryImage)]
    : imgs;
  const valid = baseImgs.filter(Boolean);

  useEffect(() => {
    if (valid.length <= 1 || paused) return;
    const timer = setInterval(
      () => setIdx((i) => (i + 1) % valid.length),
      2800,
    );
    return () => clearInterval(timer);
  }, [valid.length, paused]);

  if (!valid.length) {
    return (
      <div
        style={{
          width: "100%",
          height: h,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "rgba(255,255,255,0.3)",
        }}
      >
        <span style={{ fontSize: 60 }}>{em}</span>
      </div>
    );
  }

  function handlePrev(e) {
    e.stopPropagation();
    setPaused(true);
    setIdx((i) => (i - 1 + valid.length) % valid.length);
  }
  function handleNext(e) {
    e.stopPropagation();
    setPaused(true);
    setIdx((i) => (i + 1) % valid.length);
  }

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: h,
        overflow: "hidden",
        background: "rgba(255,255,255,0.3)",
      }}
    >
      <img
        src={valid[idx]}
        alt="product"
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
          padding: 0,
          transition: "opacity 0.3s",
        }}
        onError={(e) => {
          e.target.style.display = "none";
        }}
      />
      {valid.length > 1 && (
        <>
          <button
            onClick={handlePrev}
            style={{
              position: "absolute",
              left: 4,
              top: "50%",
              transform: "translateY(-50%)",
              background: "rgba(255,255,255,0.8)",
              border: "none",
              borderRadius: "50%",
              width: 28,
              height: 28,
              cursor: "pointer",
              fontSize: 16,
              fontWeight: 700,
              color: "#6D3A75",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 3,
            }}
          >
            ‹
          </button>
          <button
            onClick={handleNext}
            style={{
              position: "absolute",
              right: 4,
              top: "50%",
              transform: "translateY(-50%)",
              background: "rgba(255,255,255,0.8)",
              border: "none",
              borderRadius: "50%",
              width: 28,
              height: 28,
              cursor: "pointer",
              fontSize: 16,
              fontWeight: 700,
              color: "#6D3A75",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 3,
            }}
          >
            ›
          </button>
          <div
            style={{
              position: "absolute",
              bottom: 6,
              left: "50%",
              transform: "translateX(-50%)",
              display: "flex",
              gap: 5,
              zIndex: 3,
            }}
          >
            {valid.map((_, i) => (
              <div
                key={i}
                onClick={(e) => {
                  e.stopPropagation();
                  setPaused(true);
                  setIdx(i);
                }}
                style={{
                  width: i === idx ? 14 : 6,
                  height: 6,
                  borderRadius: 3,
                  cursor: "pointer",
                  background: i === idx ? "#6D3A75" : "rgba(255,255,255,0.7)",
                  transition: "all 0.3s",
                }}
              />
            ))}
          </div>
          <div
            style={{
              position: "absolute",
              top: 6,
              right: 6,
              background: "rgba(109,58,117,0.75)",
              color: "#FFF",
              borderRadius: 10,
              padding: "1px 7px",
              fontSize: 9,
              fontWeight: 700,
            }}
          >
            {idx + 1}/{valid.length}
          </div>
        </>
      )}
    </div>
  );
}

/* ── ZoomableCarousel (product detail modal - zoom + pan + manual nav) ── */
function ZoomableCarousel({ images, emoji, height, primaryImage }) {
  const imgs = images || [];
  const em = emoji || "💍";
  const h = height || 300;
  const baseImgs = primaryImage
    ? [primaryImage, ...imgs.filter((u) => u && u !== primaryImage)]
    : imgs;
  const valid = baseImgs.filter(Boolean);

  const [idx, setIdx] = useState(0);
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [manualNav, setManualNav] = useState(false);
  const containerRef = useRef(null);

  // Reset pan when image changes
  useEffect(() => {
    setPan({ x: 0, y: 0 });
    setScale(1);
  }, [idx]);
  // Reset idx when primaryImage changes
  useEffect(() => {
    setIdx(0);
  }, [primaryImage]);

  function resetZoom() {
    setScale(1);
    setPan({ x: 0, y: 0 });
  }

  function goPrev(e) {
    e.stopPropagation();
    setManualNav(true);
    resetZoom();
    setIdx((i) => (i - 1 + valid.length) % valid.length);
  }
  function goNext(e) {
    e.stopPropagation();
    setManualNav(true);
    resetZoom();
    setIdx((i) => (i + 1) % valid.length);
  }
  function goDot(i, e) {
    e.stopPropagation();
    setManualNav(true);
    resetZoom();
    setIdx(i);
  }

  function onWheel(e) {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    setScale((s) => {
      const ns = Math.max(1, Math.min(4, s + delta));
      if (ns === 1) setPan({ x: 0, y: 0 });
      return ns;
    });
  }

  function onMouseDown(e) {
    if (scale > 1) {
      e.preventDefault();
      setDragging(true);
      setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  }
  function onMouseMove(e) {
    if (!dragging) return;
    setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  }
  function onMouseUp() {
    setDragging(false);
  }

  // Touch events for mobile
  const lastTouchDist = useRef(null);
  function onTouchStart(e) {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      lastTouchDist.current = Math.sqrt(dx * dx + dy * dy);
    }
  }
  function onTouchMove(e) {
    if (e.touches.length === 2 && lastTouchDist.current) {
      e.preventDefault();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const ratio = dist / lastTouchDist.current;
      lastTouchDist.current = dist;
      setScale((s) => Math.max(1, Math.min(4, s * ratio)));
    }
  }
  function onTouchEnd() {
    lastTouchDist.current = null;
  }

  if (!valid.length) {
    return (
      <div
        style={{
          width: "100%",
          height: h,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "rgba(248,238,247,0.4)",
        }}
      >
        <span style={{ fontSize: 90 }}>{em}</span>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      style={{
        position: "relative",
        width: "100%",
        height: h,
        overflow: "hidden",
        background: "rgba(255,255,255,0.35)",
        cursor: scale > 1 ? (dragging ? "grabbing" : "grab") : "default",
      }}
      onWheel={onWheel}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {/* Image */}
      <img
        src={valid[idx]}
        alt="product"
        draggable={false}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "contain",
          transform:
            "scale(" +
            scale +
            ") translate(" +
            pan.x / scale +
            "px," +
            pan.y / scale +
            "px)",
          transition: dragging ? "none" : "transform 0.15s",
          userSelect: "none",
          pointerEvents: "none",
        }}
        onError={(e) => {
          e.target.style.display = "none";
        }}
      />

      {/* Prev / Next arrows */}
      {valid.length > 1 && (
        <>
          <button
            onClick={goPrev}
            style={{
              position: "absolute",
              left: 10,
              top: "50%",
              transform: "translateY(-50%)",
              background: "rgba(255,255,255,0.9)",
              border: "none",
              borderRadius: "50%",
              width: 40,
              height: 40,
              cursor: "pointer",
              fontSize: 22,
              fontWeight: 700,
              color: "#6D3A75",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 5,
              boxShadow: "0 2px 10px rgba(0,0,0,0.2)",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => (e.target.style.background = "#FFF")}
            onMouseLeave={(e) =>
              (e.target.style.background = "rgba(255,255,255,0.9)")
            }
          >
            ‹
          </button>
          <button
            onClick={goNext}
            style={{
              position: "absolute",
              right: 10,
              top: "50%",
              transform: "translateY(-50%)",
              background: "rgba(255,255,255,0.9)",
              border: "none",
              borderRadius: "50%",
              width: 40,
              height: 40,
              cursor: "pointer",
              fontSize: 22,
              fontWeight: 700,
              color: "#6D3A75",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 5,
              boxShadow: "0 2px 10px rgba(0,0,0,0.2)",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => (e.target.style.background = "#FFF")}
            onMouseLeave={(e) =>
              (e.target.style.background = "rgba(255,255,255,0.9)")
            }
          >
            ›
          </button>
        </>
      )}

      {/* Dot indicators */}
      {valid.length > 1 && (
        <div
          style={{
            position: "absolute",
            bottom: 10,
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            gap: 6,
            zIndex: 5,
          }}
        >
          {valid.map((_, i) => (
            <div
              key={i}
              onClick={(e) => goDot(i, e)}
              style={{
                width: i === idx ? 18 : 8,
                height: 8,
                borderRadius: 4,
                cursor: "pointer",
                background: i === idx ? "#6D3A75" : "rgba(255,255,255,0.75)",
                transition: "all 0.3s",
                boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
              }}
            />
          ))}
        </div>
      )}

      {/* Zoom controls */}
      <div
        style={{
          position: "absolute",
          top: 10,
          right: 10,
          display: "flex",
          gap: 5,
          zIndex: 5,
          alignItems: "center",
        }}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            setScale((s) => Math.min(4, Math.round((s + 0.5) * 10) / 10));
          }}
          style={{
            background: "rgba(255,255,255,0.92)",
            border: "1px solid rgba(109,58,117,0.3)",
            borderRadius: 8,
            width: 30,
            height: 30,
            cursor: "pointer",
            fontSize: 16,
            fontWeight: 700,
            color: "#6D3A75",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
          }}
        >
          +
        </button>
        <span
          style={{
            background: "rgba(255,255,255,0.92)",
            borderRadius: 8,
            padding: "0 7px",
            fontSize: 11,
            fontWeight: 700,
            color: "#4E2958",
            height: 30,
            display: "flex",
            alignItems: "center",
            minWidth: 40,
            justifyContent: "center",
            boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
          }}
        >
          {Math.round(scale * 100)}%
        </span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            setScale((s) => {
              const ns = Math.max(1, Math.round((s - 0.5) * 10) / 10);
              if (ns === 1) setPan({ x: 0, y: 0 });
              return ns;
            });
          }}
          style={{
            background: "rgba(255,255,255,0.92)",
            border: "1px solid rgba(109,58,117,0.3)",
            borderRadius: 8,
            width: 30,
            height: 30,
            cursor: "pointer",
            fontSize: 16,
            fontWeight: 700,
            color: "#6D3A75",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
          }}
        >
          −
        </button>
        {scale > 1 && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              resetZoom();
            }}
            style={{
              background: "rgba(255,255,255,0.92)",
              border: "1px solid rgba(109,58,117,0.2)",
              borderRadius: 8,
              padding: "0 9px",
              height: 30,
              cursor: "pointer",
              fontSize: 11,
              fontWeight: 600,
              color: "#6A7282",
              boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
            }}
          >
            Reset
          </button>
        )}
      </div>

      {/* Hint */}
      <div
        style={{
          position: "absolute",
          bottom: 10,
          left: 10,
          background: "rgba(255,255,255,0.75)",
          borderRadius: 6,
          padding: "2px 8px",
          fontSize: 9,
          color: "#6A7282",
          zIndex: 5,
        }}
      >
        {scale > 1
          ? "🖱️ Drag to pan · Scroll to zoom"
          : "🔍 +/− or scroll to zoom"}
      </div>

      {/* Image counter */}
      {valid.length > 1 && (
        <div
          style={{
            position: "absolute",
            top: 10,
            left: 10,
            background: "rgba(109,58,117,0.7)",
            color: "#FFF",
            borderRadius: 10,
            padding: "2px 9px",
            fontSize: 10,
            fontWeight: 700,
            zIndex: 5,
          }}
        >
          {idx + 1} / {valid.length}
        </div>
      )}
    </div>
  );
}

/* ── Pack Option Input ── */
function PackOptionInput({ options, onChange }) {
  const opts = options || [];
  const [lbl, setLbl] = useState("");
  const [prc, setPrc] = useState("");
  function addOpt() {
    if (!lbl.trim() || !prc) return;
    onChange([...opts, { label: lbl.trim(), price: Number(prc) }]);
    setLbl("");
    setPrc("");
  }
  return (
    <div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 6,
          marginBottom: 8,
        }}
      >
        {opts.map((o, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              background: "rgba(109,58,117,0.06)",
              borderRadius: 8,
              padding: "6px 10px",
            }}
          >
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: "#6D3A75",
                flex: 1,
              }}
            >
              {o.label}
            </span>
            <span style={{ fontSize: 12, fontWeight: 800, color: "#4E2958" }}>
              ৳{o.price}
            </span>
            <button
              onClick={() => onChange(opts.filter((_, k) => k !== i))}
              style={{
                background: "none",
                border: "none",
                color: "#C62828",
                cursor: "pointer",
                fontSize: 14,
                fontWeight: 700,
                padding: 0,
                lineHeight: 1,
              }}
            >
              ×
            </button>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <input
          value={lbl}
          onChange={(e) => setLbl(e.target.value)}
          placeholder="e.g. 1pc / Set of 3"
          style={{
            flex: 2,
            padding: "7px 10px",
            border: "1.5px solid rgba(109,58,117,0.25)",
            borderRadius: 8,
            fontSize: 12,
            fontFamily: "inherit",
            background: "rgba(255,255,255,0.85)",
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addOpt();
            }
          }}
        />
        <input
          value={prc}
          onChange={(e) => setPrc(e.target.value)}
          placeholder="৳ Price"
          type="number"
          style={{
            flex: 1,
            padding: "7px 10px",
            border: "1.5px solid rgba(109,58,117,0.25)",
            borderRadius: 8,
            fontSize: 12,
            fontFamily: "inherit",
            background: "rgba(255,255,255,0.85)",
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addOpt();
            }
          }}
        />
        <button
          onClick={addOpt}
          style={{
            padding: "7px 14px",
            background: "linear-gradient(135deg,#6D3A75,#4E2958)",
            color: "#FFF",
            border: "none",
            borderRadius: 8,
            cursor: "pointer",
            fontSize: 12,
            fontWeight: 700,
            fontFamily: "inherit",
            whiteSpace: "nowrap",
          }}
        >
          + Add
        </button>
      </div>
      <div style={{ fontSize: 10, color: "#9CA3AF", marginTop: 4 }}>
        Each pack size can have a different price
      </div>
    </div>
  );
}

/* ── Color Image Mapper ── */
function ColorImageMapper({ colors, colorImages, onChange }) {
  const imgs = colorImages || {};
  const [expanded, setExpanded] = useState(null);
  const cmap = {
    red: "#E53935",
    blue: "#1E88E5",
    green: "#43A047",
    pink: "#E91E63",
    purple: "#8E24AA",
    yellow: "#FDD835",
    orange: "#FB8C00",
    black: "#212121",
    white: "#FAFAFA",
    gold: "#F9A825",
    silver: "#BDBDBD",
    grey: "#757575",
    brown: "#795548",
    maroon: "#880E4F",
    teal: "#00796B",
    coral: "#FF7043",
    navy: "#1A237E",
    lavender: "#9575CD",
    rose: "#FF007F",
    cream: "#FFF8E1",
    peach: "#FFAB91",
    mint: "#98FF98",
  };
  if (!colors || colors.length === 0) return null;
  return (
    <div
      style={{
        border: "1.5px solid rgba(109,58,117,0.2)",
        borderRadius: 10,
        padding: 12,
        background: "rgba(255,255,255,0.6)",
      }}
    >
      <div
        style={{
          fontSize: 11,
          color: "#6A7282",
          fontWeight: 700,
          marginBottom: 8,
        }}
      >
        Link each color to a photo — customer sees this image when selecting
        that color
      </div>
      {colors.map((color) => {
        const hex = cmap[color.toLowerCase()];
        return (
          <div key={color} style={{ marginBottom: 8 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                cursor: "pointer",
              }}
              onClick={() =>
                setExpanded((prev) => (prev === color ? null : color))
              }
            >
              <div
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: "50%",
                  background: hex || "linear-gradient(135deg,#6D3A75,#4E2958)",
                  border: "2px solid rgba(0,0,0,0.12)",
                  flexShrink: 0,
                }}
              />
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: "#4E2958",
                  flex: 1,
                }}
              >
                {color}
              </span>
              {imgs[color] && (
                <span
                  style={{ fontSize: 10, color: "#2E7D32", fontWeight: 600 }}
                >
                  ✓
                </span>
              )}
              <span style={{ fontSize: 11, color: "#6A7282" }}>
                {expanded === color ? "▲" : "▼"}
              </span>
            </div>
            {expanded === color && (
              <div
                style={{
                  marginTop: 6,
                  display: "flex",
                  gap: 8,
                  alignItems: "center",
                }}
              >
                <input
                  type="text"
                  placeholder={"Image URL for " + color}
                  value={imgs[color] || ""}
                  onChange={(e) =>
                    onChange({ ...imgs, [color]: e.target.value })
                  }
                  style={{
                    flex: 1,
                    padding: "6px 10px",
                    border: "1.5px solid rgba(109,58,117,0.2)",
                    borderRadius: 8,
                    fontSize: 11,
                    fontFamily: "inherit",
                    background: "rgba(255,255,255,0.85)",
                  }}
                />
                {imgs[color] && (
                  <img
                    src={imgs[color]}
                    alt={color}
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                    style={{
                      width: 36,
                      height: 36,
                      objectFit: "cover",
                      borderRadius: 6,
                      border: "1px solid rgba(109,58,117,0.2)",
                      flexShrink: 0,
                    }}
                  />
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ── Main App ───────────────────────────────────────────────────── */

/* ── Promotion popup: themes, helpers and the card customers (and the admin preview) see ── */
const PROMO_THEMES = {
  pink:  { label: "Plum",        a: "#6D3A75", b: "#4E2958" },
  gold:  { label: "Gold",        a: "#F9A825", b: "#E65100" },
  green: { label: "Emerald",     a: "#2E7D32", b: "#00695C" },
  red:   { label: "Festive Red", a: "#D32F2F", b: "#8E0000" },
  blue:  { label: "Royal Blue",  a: "#1565C0", b: "#283593" },
  dark:  { label: "Midnight",    a: "#2D0A3F", b: "#4A148C" },
};
const PROMO_TARGETS = [
  { value: "shop",        label: "All products" },
  { value: "jewelry",     label: "Jewelry" },
  { value: "crafts",      label: "Crafts" },
  { value: "clothing",    label: "Clothing" },
  { value: "collections", label: "Collections" },
  { value: "none",        label: "No button" },
];
const EMPTY_PROMO_DRAFT = {
  title: "", message: "", image: "", tag: "", code: "",
  ctaLabel: "Shop Now", ctaTarget: "shop", color: "pink", terms: "",
};


/* ── Categories the admin can extend (saved in settings/categories) ──
   category  ->  type (2nd level, e.g. Handmade / Readymade)  ->  subcategory (e.g. Bangles)
   Clothing already has its own 2nd level (Women / Men / Child). */
const BUILTIN_CAT_KEYS = ["jewelry", "crafts", "clothing"];
const uniqList = (arr) => Array.from(new Set((arr || []).filter(Boolean)));

function normGroupMap(g) {
  const out = {};
  if (g && typeof g === "object" && !Array.isArray(g)) {
    Object.keys(g).forEach((k) => {
      const name = String(k).trim();
      if (name) out[name] = uniqList(Array.isArray(g[k]) ? g[k] : []);
    });
  }
  return out;
}
function normalizeCatConfig(data) {
  const cats = data && Array.isArray(data.categories) ? data.categories : [];
  const extraGroups = {};
  if (data && data.extraGroups && typeof data.extraGroups === "object") {
    Object.keys(data.extraGroups).forEach((k) => { extraGroups[k] = normGroupMap(data.extraGroups[k]); });
  }
  const images = {};
  if (data && data.images && typeof data.images === "object") {
    Object.keys(data.images).forEach((k) => { if (typeof data.images[k] === "string" && data.images[k]) images[k] = data.images[k]; });
  }
  return {
    categories: cats
      .filter((c) => c && typeof c.name === "string" && c.name.trim())
      .map((c) => ({ name: c.name.trim(), emoji: c.emoji || "🛍", subs: uniqList(c.subs), groups: normGroupMap(c.groups) })),
    extraSubs: data && data.extraSubs && typeof data.extraSubs === "object" ? data.extraSubs : {},
    extraGroups,
    images,
  };
}
// letters (any language), marks, numbers, spaces, & ' - only
const NAME_OK = /^[\p{L}\p{M}\p{N} &'\-]+$/u;
// Returns "" when the name is fine, otherwise a message for the admin
function categoryNameProblem(name, cfg) {
  const n = (name || "").trim();
  if (!n) return "Type a category name";
  if (n.length > 30) return "Keep the name under 30 letters";
  if (!NAME_OK.test(n)) return "Use letters, numbers, spaces, & or - only";
  const low = n.toLowerCase();
  if (BUILTIN_CAT_KEYS.includes(low) || low === "all") return '"' + n + '" already exists';
  if (cfg.categories.some((c) => c.name.toLowerCase() === low)) return '"' + n + '" already exists';
  return "";
}
function subsForCategory(key, cfg) {
  if (key === "jewelry" || key === "crafts") return uniqList([...CATS[key].subs, ...(cfg.extraSubs[key] || [])]);
  const custom = cfg.categories.find((c) => c.name === key);
  return custom ? custom.subs : [];
}
function clothingGroupsFor(cfg) {
  const out = {};
  Object.entries(CATS.clothing.groups).forEach(([g, subs]) => {
    out[g] = uniqList([...subs, ...(cfg.extraSubs["clothing:" + g] || [])]);
  });
  return out;
}
// the types (2nd level) of jewelry, crafts or a category the admin added: { typeName: [subcategories] }
function groupsOf(key, cfg) {
  if (key === "jewelry" || key === "crafts") return cfg.extraGroups[key] || {};
  const c = cfg.categories.find((x) => x.name === key);
  return c ? c.groups || {} : {};
}
function groupProblem(name, key, cfg) {
  const n = (name || "").trim();
  if (!n) return "Type a name for the type";
  if (n.length > 30) return "Keep the type name under 30 letters";
  if (!NAME_OK.test(n)) return "Use letters, numbers, spaces, & or - only";
  const low = n.toLowerCase();
  if (Object.keys(groupsOf(key, cfg)).some((g) => g.toLowerCase() === low)) return '"' + n + '" already exists here';
  return "";
}
function cfgAddCategory(cfg, cat) {
  return { ...cfg, categories: [...cfg.categories, { name: cat.name.trim(), emoji: cat.emoji || "🛍", subs: uniqList(cat.subs), groups: normGroupMap(cat.groups) }] };
}
function cfgDeleteCategory(cfg, name) {
  const images = { ...cfg.images };
  delete images[name];
  return { ...cfg, categories: cfg.categories.filter((c) => c.name !== name), images };
}
// slot = "jewelry" | "crafts" | "clothing:Women" | <new category>  (subcategories)
//      | "jewelry>Handmade" | "<new category>>Handmade"             (subcategories of one type)
function splitSlot(slot) {
  const i = slot.indexOf(">");
  return i < 0 ? [slot, null] : [slot.slice(0, i), slot.slice(i + 1)];
}
function setGroupSubs(cfg, key, group, fn) {
  if (cfg.categories.some((c) => c.name === key)) {
    return { ...cfg, categories: cfg.categories.map((c) => (c.name === key ? { ...c, groups: { ...c.groups, [group]: fn((c.groups || {})[group] || []) } } : c)) };
  }
  const mine = cfg.extraGroups[key] || {};
  return { ...cfg, extraGroups: { ...cfg.extraGroups, [key]: { ...mine, [group]: fn(mine[group] || []) } } };
}
function cfgAddGroup(cfg, key, group, startSubs) {
  return setGroupSubs(cfg, key, group.trim(), () => uniqList(startSubs || []));
}
function cfgRemoveGroup(cfg, key, group) {
  if (cfg.categories.some((c) => c.name === key)) {
    return { ...cfg, categories: cfg.categories.map((c) => { if (c.name !== key) return c; const g = { ...c.groups }; delete g[group]; return { ...c, groups: g }; }) };
  }
  const eg = { ...cfg.extraGroups };
  const mine = { ...(eg[key] || {}) };
  delete mine[group];
  if (Object.keys(mine).length) eg[key] = mine; else delete eg[key];
  return { ...cfg, extraGroups: eg };
}
function cfgAddSubs(cfg, slot, subs) {
  const parts = uniqList((subs || []).map((s) => String(s).trim()));
  const [key, group] = splitSlot(slot);
  if (group) return setGroupSubs(cfg, key, group, (old) => uniqList([...old, ...parts]));
  if (cfg.categories.some((c) => c.name === slot)) {
    return { ...cfg, categories: cfg.categories.map((c) => (c.name === slot ? { ...c, subs: uniqList([...c.subs, ...parts]) } : c)) };
  }
  return { ...cfg, extraSubs: { ...cfg.extraSubs, [slot]: uniqList([...(cfg.extraSubs[slot] || []), ...parts]) } };
}
function cfgRemoveSub(cfg, slot, sub) {
  const [key, group] = splitSlot(slot);
  if (group) return setGroupSubs(cfg, key, group, (old) => old.filter((s) => s !== sub));
  if (cfg.categories.some((c) => c.name === slot)) {
    return { ...cfg, categories: cfg.categories.map((c) => (c.name === slot ? { ...c, subs: c.subs.filter((s) => s !== sub) } : c)) };
  }
  return { ...cfg, extraSubs: { ...cfg.extraSubs, [slot]: (cfg.extraSubs[slot] || []).filter((s) => s !== sub) } };
}
function cfgSetImage(cfg, key, url) {
  const images = { ...cfg.images };
  if (url) images[key] = url; else delete images[key];
  return { ...cfg, images };
}
function subInUse(products, slot, sub) {
  if (slot.startsWith("clothing:")) {
    const g = slot.slice("clothing:".length);
    return (products || []).filter((p) => p.category === "clothing" && p.clothingGroup === g && p.subcategory === sub).length;
  }
  const [key, group] = splitSlot(slot);
  if (group) return (products || []).filter((p) => p.category === key && p.typeGroup === group && p.subcategory === sub).length;
  return (products || []).filter((p) => p.category === slot && p.subcategory === sub).length;
}
function groupInUse(products, key, group) {
  return (products || []).filter((p) => p.category === key && p.typeGroup === group).length;
}

/* ── Picture upload (ImgBB). Needs a free key saved as VITE_IMGBB_KEY in Vercel. ── */
function imgbbKey() {
  try { return import.meta.env.VITE_IMGBB_KEY || ""; } catch (e) { return ""; }
}
async function uploadImageToImgBB(file) {
  const key = imgbbKey();
  if (!key) throw new Error("Picture upload is not set up yet");
  const fd = new FormData();
  fd.append("image", file);
  const res = await fetch("https://api.imgbb.com/1/upload?key=" + encodeURIComponent(key), { method: "POST", body: fd });
  let json = null;
  try { json = await res.json(); } catch (e) {}
  if (!res.ok || !json || !json.success || !json.data) {
    throw new Error((json && json.error && json.error.message) || "ImgBB did not accept the picture");
  }
  return json.data.display_url || json.data.url;
}

/* ── Finding one customer's orders (admin) and notification-page helpers ── */
const orderEmail = (o) => String(o.customerEmail || (o.customer && o.customer.email) || "").toLowerCase();
const orderPhone = (o) => String((o.customer && o.customer.phone) || o.customerPhone || "").replace(/\D/g, "").slice(-10);
const orderSecs = (o) => (o.createdAt && o.createdAt.seconds) || 0;

// Matches by account, email OR phone, so a person's guest orders and logged-in orders end up together
function ordersOfCustomer(orders, ref) {
  const email = String(ref.email || "").toLowerCase();
  const phone = String(ref.phone || "").replace(/\D/g, "").slice(-10);
  return (orders || [])
    .filter((o) => (ref.uid && o.userId === ref.uid) || (email && orderEmail(o) === email) || (phone.length === 10 && orderPhone(o) === phone))
    .sort((a, b) => orderSecs(b) - orderSecs(a));
}
function customerSummary(list) {
  const active = list.filter((o) => o.status !== "cancelled");
  const spent = active.reduce((s, o) => s + (Number(o.total) || 0), 0);
  const times = list.map(orderSecs).filter(Boolean);
  return {
    orders: active.length,
    cancelled: list.length - active.length,
    delivered: list.filter((o) => o.status === "delivered").length,
    spent,
    avg: active.length ? Math.round(spent / active.length) : 0,
    firstAt: times.length ? Math.min(...times) * 1000 : 0,
    lastAt: times.length ? Math.max(...times) * 1000 : 0,
  };
}
function notifKind(n) {
  if (n.type === "promo") return "offers";
  if (n.type === "order" || n.type === "order_update") return "orders";
  return "news";
}
function notifIcon(n) {
  return n.type === "promo" ? "🎁" : n.type === "order_update" ? "📦" : n.type === "order" ? "🛒" : n.type === "broadcast" ? "📢" : "🔔";
}
function relTime(secs, nowMs) {
  if (!secs) return "";
  const d = Math.max(0, (nowMs || Date.now()) / 1000 - secs);
  if (d < 60) return "just now";
  if (d < 3600) return Math.floor(d / 60) + " min ago";
  if (d < 86400) return Math.floor(d / 3600) + " hr ago";
  if (d < 172800) return "yesterday";
  return Math.floor(d / 86400) + " days ago";
}

const APP_VERSION = "v12 · responsive layout";

// A slide whose picture already has its own words should be shown as-is
function slideHasText(s) { return !!(s.tagline || s.headline || s.sub || s.promoCode); }
function slideIsPictureOnly(s) {
  if (!s || !s.image) return false;
  return s.pictureOnly === undefined || s.pictureOnly === null ? !slideHasText(s) : !!s.pictureOnly;
}

function promoCodeLabel(p) {
  if (!p) return "";
  return p.type === "percentage" ? p.value + "% OFF" : "৳" + p.value + " OFF";
}
// "live" | "scheduled" (not started yet) | "expired" | "inactive" | "missing"
function promoStatus(p, nowMs) {
  const t = nowMs || Date.now();
  if (!p) return "missing";
  if (p.active === false) return "inactive";
  if (p.startsAt && p.startsAt > t) return "scheduled";
  if (p.expiresAt && p.expiresAt < t) return "expired";
  return "live";
}
function promoIsLive(p) { return promoStatus(p) === "live"; }
// A code can be reserved for specific customers (audienceUids). Empty = open to everyone.
function promoAudienceOk(p, uid) {
  if (!p || !p.audienceUids || p.audienceUids.length === 0) return true;
  return !!uid && p.audienceUids.includes(uid);
}
const fmtDate = (ms) => new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/* ── Customer segments (built from order history) ── */
const AUDIENCE_KINDS = [
  { value: "everyone",      label: "Everyone (customers and guests)" },
  { value: "top_orders",    label: "Most orders",              nLabel: "How many customers", nDefault: 10 },
  { value: "top_spend",     label: "Highest spenders",         nLabel: "How many customers", nDefault: 10 },
  { value: "latest",        label: "Ordered most recently",    nLabel: "How many customers", nDefault: 10 },
  { value: "last_days",     label: "Ordered in the last ... days", nLabel: "Days", nDefault: 7 },
  { value: "inactive_days", label: "Haven't ordered for ... days", nLabel: "Days", nDefault: 30 },
  { value: "one_time",      label: "One-time buyers" },
  { value: "pick",          label: "Pick customers myself" },
];

function buildCustomerStats(orders, extraEmailToUid) {
  const live = (orders || []).filter((o) => o.status !== "cancelled");
  const emailToUid = { ...(extraEmailToUid || {}) };
  live.forEach((o) => {
    const e = (o.customerEmail || (o.customer && o.customer.email) || "").toLowerCase();
    if (o.userId && e) emailToUid[e] = o.userId;
  });
  const map = {};
  live.forEach((o) => {
    const email = (o.customerEmail || (o.customer && o.customer.email) || "").toLowerCase();
    const phone = (o.customer && o.customer.phone) || o.customerPhone || "";
    const uid = o.userId || (email && emailToUid[email]) || "";
    const key = uid || email || phone || o.id;
    const t = ((o.createdAt && o.createdAt.seconds) || 0) * 1000;
    const e = map[key] || (map[key] = { key, uid, name: "", email, phone, orders: 0, spent: 0, lastAt: 0 });
    if (uid && !e.uid) e.uid = uid;
    e.orders += 1;
    e.spent += Number(o.total) || 0;
    if (t >= e.lastAt) { e.lastAt = t; e.name = (o.customer && o.customer.name) || e.name; }
  });
  return Object.values(map);
}

function pickAudience(stats, kind, n, nowMs) {
  const t = nowMs || Date.now();
  const num = Math.max(0, Number(n) || 0);
  const s = [...stats];
  if (kind === "top_orders") return s.sort((a, b) => b.orders - a.orders || b.spent - a.spent).slice(0, num);
  if (kind === "top_spend")  return s.sort((a, b) => b.spent - a.spent).slice(0, num);
  if (kind === "latest")     return s.sort((a, b) => b.lastAt - a.lastAt).slice(0, num);
  if (kind === "last_days")  return s.filter((x) => x.lastAt >= t - num * 86400000).sort((a, b) => b.lastAt - a.lastAt);
  if (kind === "inactive_days") return s.filter((x) => x.lastAt < t - num * 86400000).sort((a, b) => a.lastAt - b.lastAt);
  if (kind === "one_time")   return s.filter((x) => x.orders === 1).sort((a, b) => b.lastAt - a.lastAt);
  if (kind === "pick")       return s.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
  return s; // "everyone" is not segment-based
}
function formatCountdown(ms) {
  if (ms <= 0) return null;
  const s = Math.floor(ms / 1000);
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60), sec = s % 60;
  const pad = (x) => String(x).padStart(2, "0");
  return (d > 0 ? d + "d " : "") + pad(h) + ":" + pad(m) + ":" + pad(sec);
}


/* ── Colours: any shade the admin picks becomes a theme (main colour + a darker partner) ── */
function hexToRgb(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || "");
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgbToHex(r, g, b) {
  return "#" + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
}
function hsvToRgb(h, s, v) {
  const c = v * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = v - c;
  let r = 0, g = 0, b = 0;
  if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; } else if (h < 180) { g = c; b = x; }
  else if (h < 240) { g = x; b = c; } else if (h < 300) { r = x; b = c; } else { r = c; b = x; }
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}
function rgbToHsv(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d) {
    if (max === r) h = 60 * (((g - b) / d) % 6);
    else if (max === g) h = 60 * ((b - r) / d + 2);
    else h = 60 * ((r - g) / d + 4);
  }
  if (h < 0) h += 360;
  return [h, max ? d / max : 0, max];
}
function shadeOf(hex) {
  const rgb = hexToRgb(hex);
  if (!rgb) return "#4E2958";
  const [h, s, v] = rgbToHsv(rgb[0], rgb[1], rgb[2]);
  const o = hsvToRgb((h + 18) % 360, Math.min(1, s * 1.05), Math.max(0.25, v * 0.62));
  return rgbToHex(o[0], o[1], o[2]);
}
// key is either one of the named themes ("pink", "gold"...) or any "#rrggbb" colour
function resolveTheme(key) {
  if (PROMO_THEMES[key]) return PROMO_THEMES[key];
  const rgb = typeof key === "string" && key[0] === "#" ? hexToRgb(key) : null;
  if (rgb) {
    const a = rgbToHex(rgb[0], rgb[1], rgb[2]);
    return { label: "Custom", a, b: shadeOf(a) };
  }
  return PROMO_THEMES.pink;
}

// A colour circle: hue around the circle, saturation towards the middle, plus a brightness bar
function ColorWheel({ value, onChange, size = 150 }) {
  const canvasRef = React.useRef(null);
  const dragging = React.useRef(false);
  const barRef = React.useRef(null);
  const barDrag = React.useRef(false);
  const current = resolveTheme(value).a;
  const [hsv, setHsv] = useState(() => rgbToHsv(...hexToRgb(current)));
  const [hexText, setHexText] = useState(current);

  // follow outside changes (like a preset click) without fighting a drag
  useEffect(() => {
    const mine = rgbToHex(...hsvToRgb(hsv[0], hsv[1], hsv[2]));
    if (mine !== current) setHsv(rgbToHsv(...hexToRgb(current)));
    setHexText(current);
  }, [current]);

  // paint the wheel at the current brightness
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    const img = ctx.createImageData(size, size);
    const r0 = size / 2;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = x + 0.5 - r0, dy = y + 0.5 - r0, dist = Math.hypot(dx, dy);
        if (dist > r0) continue;
        const hue = ((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360;
        const rgb = hsvToRgb(hue, Math.min(1, dist / r0), hsv[2]);
        const i = (y * size + x) * 4;
        img.data[i] = rgb[0]; img.data[i + 1] = rgb[1]; img.data[i + 2] = rgb[2]; img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }, [hsv[2], size]);

  const commit = (next) => { setHsv(next); onChange(rgbToHex(...hsvToRgb(next[0], next[1], next[2]))); };
  const pickWheel = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2, y = e.clientY - rect.top - rect.height / 2;
    const r0 = rect.width / 2;
    commit([((Math.atan2(y, x) * 180) / Math.PI + 360) % 360, Math.min(r0, Math.hypot(x, y)) / r0, hsv[2]]);
  };
  const pickBar = (e) => {
    const rect = barRef.current.getBoundingClientRect();
    const v = Math.max(0.08, Math.min(1, (e.clientX - rect.left) / rect.width));
    commit([hsv[0], hsv[1], v]);
  };
  const r0 = size / 2;
  const mx = r0 + Math.cos((hsv[0] * Math.PI) / 180) * hsv[1] * r0;
  const my = r0 + Math.sin((hsv[0] * Math.PI) / 180) * hsv[1] * r0;
  const full = rgbToHex(...hsvToRgb(hsv[0], hsv[1], 1));

  return (
    <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "flex-start" }}>
      <div style={{ position: "relative", width: size, height: size, flexShrink: 0, touchAction: "none" }}>
        <canvas ref={canvasRef} width={size} height={size}
          style={{ borderRadius: "50%", cursor: "crosshair", display: "block", boxShadow: "0 2px 10px rgba(0,0,0,0.25)" }}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); dragging.current = true; pickWheel(e); }}
          onPointerMove={(e) => { if (dragging.current) pickWheel(e); }}
          onPointerUp={() => { dragging.current = false; }} />
        <div style={{ position: "absolute", left: mx - 8, top: my - 8, width: 16, height: 16, borderRadius: "50%", border: "3px solid #FFF", boxShadow: "0 0 0 1.5px rgba(0,0,0,0.5)", background: current, pointerEvents: "none" }} />
      </div>
      <div style={{ flex: 1, minWidth: 150 }}>
        <div style={{ fontSize: 10, fontWeight: 700, color: MED, marginBottom: 4 }}>Brightness</div>
        <div ref={barRef} style={{ position: "relative", height: 14, borderRadius: 8, background: "linear-gradient(90deg,#000," + full + ")", cursor: "pointer", touchAction: "none", marginBottom: 12 }}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); barDrag.current = true; pickBar(e); }}
          onPointerMove={(e) => { if (barDrag.current) pickBar(e); }}
          onPointerUp={() => { barDrag.current = false; }}>
          <div style={{ position: "absolute", top: -3, left: "calc(" + hsv[2] * 100 + "% - 10px)", width: 20, height: 20, borderRadius: "50%", background: "#FFF", border: "2px solid " + DARK, boxShadow: "0 1px 4px rgba(0,0,0,0.3)", pointerEvents: "none" }} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <div style={{ width: 34, height: 34, borderRadius: "50%", background: "linear-gradient(135deg," + current + "," + resolveTheme(value).b + ")", border: "2px solid #FFF", boxShadow: "0 1px 6px rgba(0,0,0,0.3)", flexShrink: 0 }} />
          <input value={hexText} maxLength={7} spellCheck={false}
            onChange={(e) => {
              let v = e.target.value.trim();
              if (v && v[0] !== "#") v = "#" + v;
              setHexText(v);
              if (/^#[0-9a-f]{6}$/i.test(v)) { const rgb = hexToRgb(v); setHsv(rgbToHsv(rgb[0], rgb[1], rgb[2])); onChange(v.toLowerCase()); }
            }}
            style={{ ...inp, width: 100, fontFamily: "monospace", fontSize: 13 }} />
        </div>
        <div style={{ fontSize: 10, fontWeight: 700, color: MED, marginBottom: 4 }}>Quick colours</div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {Object.entries(PROMO_THEMES).map(([key, t]) => (
            <button key={key} type="button" title={t.label} onClick={() => onChange(key)}
              style={{ width: 26, height: 26, borderRadius: "50%", cursor: "pointer", background: "linear-gradient(135deg," + t.a + "," + t.b + ")", border: value === key ? "3px solid " + DARK : "3px solid transparent", padding: 0 }} />
          ))}
        </div>
      </div>
    </div>
  );
}

function PromoCard({ title, message, promo, codeInfo, inWallet, onSave, onCta, preview, isGuest, eligible = true }) {
  const theme = resolveTheme(promo.color);
  const grad = "linear-gradient(135deg, " + theme.a + ", " + theme.b + ")";
  const [imgOk, setImgOk] = useState(true);
  useEffect(() => { setImgOk(true); }, [promo.image]);

  const expiresAt = codeInfo && codeInfo.expiresAt ? codeInfo.expiresAt : null;
  const startsAt = codeInfo && codeInfo.startsAt ? codeInfo.startsAt : null;
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!expiresAt && !startsAt) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [expiresAt, startsAt]);

  const status = promo.code ? promoStatus(codeInfo, now) : "live";
  const unavailable = !!promo.code && status !== "live";
  const countdown =
    status === "live" && expiresAt ? formatCountdown(expiresAt - now)
    : status === "scheduled" && startsAt ? formatCountdown(startsAt - now)
    : null;
  const blocked = unavailable || !eligible;
  const hasImage = !!promo.image && imgOk;

  return (
    <div style={{
      borderRadius: 18, overflow: "hidden", background: "#FFF", marginBottom: 14,
      border: "1px solid rgba(109,58,117,0.12)", boxShadow: "0 8px 28px rgba(52,24,58,0.12)",
    }}>
      {/* Hero: promotion image + discount tag */}
      <div style={{ position: "relative", height: hasImage ? 190 : 140, background: grad, overflow: "hidden" }}>
        {hasImage && (
          <img src={promo.image} alt="" onError={() => setImgOk(false)}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
        )}
        {hasImage && (
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.35), transparent 55%)" }} />
        )}
        {promo.tag && hasImage && (
          <div style={{
            position: "absolute", top: 14, left: 14, background: grad, color: "#FFF",
            fontWeight: 900, fontSize: 16, padding: "7px 14px", borderRadius: 10,
            letterSpacing: 0.5, transform: "rotate(-3deg)", boxShadow: "0 4px 14px rgba(0,0,0,0.35)",
          }}>{promo.tag}</div>
        )}
        {!hasImage && (
          <div style={{
            position: "absolute", inset: 0, display: "flex", alignItems: "center",
            justifyContent: "center", color: "#FFF", textAlign: "center", padding: 12,
          }}>
            <div style={{ fontSize: promo.tag ? 42 : 56, fontWeight: 900, textShadow: "0 3px 14px rgba(0,0,0,0.3)", lineHeight: 1.1 }}>
              {promo.tag || "🎁"}
            </div>
          </div>
        )}
      </div>

      <div style={{ padding: "16px 18px 18px" }}>
        <div style={{ fontSize: 19, fontWeight: 900, color: DARK, lineHeight: 1.25 }}>{title}</div>
        {message ? (
          <div style={{ fontSize: 13, color: MED, lineHeight: 1.65, marginTop: 6, whiteSpace: "pre-line" }}>{message}</div>
        ) : null}

        {/* Promo code "coupon" - tapping it saves the code to the customer's wallet */}
        {promo.code ? (
          <button type="button" disabled={blocked || preview}
            onClick={() => { if (!preview && onSave) onSave(); }}
            style={{
              width: "100%", marginTop: 14, display: "flex", alignItems: "center",
              justifyContent: "space-between", gap: 10, padding: "11px 14px", borderRadius: 12,
              textAlign: "left", fontFamily: "inherit",
              border: "2px dashed " + (blocked ? "#BDBDBD" : inWallet ? SUCCESS : theme.a),
              background: blocked ? "#F5F5F5" : inWallet ? "rgba(46,125,50,0.07)" : theme.a + "12",
              cursor: blocked || preview ? "default" : "pointer",
            }}>
            <div>
              <div style={{ fontSize: 9.5, fontWeight: 800, letterSpacing: 1.5, color: blocked ? "#9E9E9E" : theme.a }}>✂ PROMO CODE</div>
              <div style={{ fontFamily: "monospace", fontSize: 22, fontWeight: 900, letterSpacing: 3, color: blocked ? "#9E9E9E" : DARK }}>{promo.code}</div>
            </div>
            <div style={{
              fontSize: 11, fontWeight: 800, padding: "6px 12px", borderRadius: 20, color: "#FFF", whiteSpace: "nowrap",
              background: blocked ? "#9E9E9E" : inWallet ? SUCCESS : grad,
            }}>
              {status === "scheduled" ? "Coming soon"
                : unavailable ? "Offer ended"
                : !eligible ? "Reserved offer"
                : inWallet ? "✓ In wallet"
                : isGuest ? "Sign up to use"
                : "Tap to save"}
            </div>
          </button>
        ) : null}

        {promo.code && codeInfo ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 14px", marginTop: 8, fontSize: 11, color: MED }}>
            <span>🛒 {codeInfo.minOrder ? "Min order ৳" + codeInfo.minOrder : "No minimum order"}</span>
            {status === "scheduled" && startsAt ? <span>📅 Starts {fmtDate(startsAt)}</span> : null}
            {expiresAt ? <span>📅 Valid until {fmtDate(expiresAt)}</span> : null}
          </div>
        ) : null}
        {countdown ? (
          <div style={{ marginTop: 8, fontSize: 12, fontWeight: 800, color: theme.a }}>
            {status === "scheduled" ? "🗓 Starts in " : "⏳ Ends in "}{countdown}
          </div>
        ) : null}

        {promo.ctaTarget && promo.ctaTarget !== "none" ? (
          <button type="button" onClick={() => { if (!preview && onCta) onCta(promo.ctaTarget); }}
            style={{
              width: "100%", marginTop: 14, padding: "13px", border: "none", borderRadius: 12,
              background: grad, color: "#FFF", fontWeight: 800, fontSize: 15, fontFamily: "inherit",
              cursor: preview ? "default" : "pointer", boxShadow: "0 6px 18px " + theme.a + "55",
            }}>
            {promo.ctaLabel || "Shop Now"} →
          </button>
        ) : null}
        {promo.terms ? (
          <div style={{ marginTop: 10, fontSize: 10, color: LIGHT, lineHeight: 1.5 }}>{promo.terms}</div>
        ) : null}
      </div>
    </div>
  );
}

export default function App() {
  const [lang, setLang] = useState("bn");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [priceRange, setPriceRange] = useState([0, 10000]);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [sortBy, setSortBy] = useState("default");
  const [showFilters, setShowFilters] = useState(false);
  const [wishlist, setWishlist] = useState([]);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [expandedMenu, setExpandedMenu] = useState(null);
  const [tab, setTab] = useState(() => { try { return localStorage.getItem("kk_tab")||"home"; } catch{return "home";} });
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [myOrders, setMyOrders] = useState([]);
  const [cart, setCart] = useState(() => { try { return JSON.parse(localStorage.getItem("kk_cart"))||[]; } catch{return [];} });
  const [catFilter, setCatFilter] = useState("all");
  const [subFilter, setSubFilter] = useState("all");
  const [clothingGroup, setClothingGroup] = useState("all");
  const [cartOpen, setCartOpen] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [editProduct, setEditProduct] = useState(null);
  const [checkoutModal, setCheckoutModal] = useState(false);
  const [payLoading, setPayLoading] = useState(false);
  const [notif, setNotif] = useState(null);
  const [selSize, setSelSize] = useState("");
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [selColor, setSelColor] = useState("");
  const [selPiece, setSelPiece] = useState("");
  const [zoom, setZoom] = useState(1);
  const [user, setUser] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [authTab, setAuthTab] = useState("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [authError, setAuthError] = useState("");
  const [authWorking, setAuthWorking] = useState(false);
  const [newP, setNewP] = useState({
    name: "",
    category: "jewelry",
    price: "",
    stock: "",
    desc: "",
    imageUrls: [""],
    subcategory: "",
    clothingGroup: "",
  typeGroup: "",
    sizes: [],
    colors: [],
    pieceCounts: [],
    packOptions: [],
    colorImages: {},
  });
  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    phone: "",
    district: "",
    area: "",
    thana: "",
    postOffice: "",
    houseRoad: "",
    city: "",
  });
  const [promoCode, setPromoCode] = useState("");
  const [promoApplied, setPromoApplied] = useState(null);
  const [payMethod, setPayMethod] = useState("cod");
  const [useCustomAddress, setUseCustomAddress] = useState(false);
  const [transactionId, setTransactionId] = useState("");
  const [selectedGateway, setSelectedGateway] = useState("bKash");
  const [showProfile, setShowProfile] = useState(false);
  const [profileData, setProfileData] = useState({ name:"",phone:"",email:"",district:"",area:"",thana:"",postOffice:"",houseRoad:"" });
  const [heroSlide, setHeroSlide] = useState(0);
  const [bannerImages, setBannerImages] = useState(["","","",""]);
  const [showBannerMgr, setShowBannerMgr] = useState(false);
  const [heroCfg, setHeroCfg] = useState(null);   // admin-edited slides (null = defaults)
  const [heroDraft, setHeroDraft] = useState([]);
  const [savingHero, setSavingHero] = useState(false);
  const [announcementText, setAnnouncementText] = useState("");
  const [showAnnounceMgr, setShowAnnounceMgr] = useState(false);
  const [editAnnounce, setEditAnnounce] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const [showSendNotif, setShowSendNotif] = useState(false);
  const [notifMsg, setNotifMsg] = useState("");
  const [notifTarget, setNotifTarget] = useState("all");
  const [myOrdersLoading, setMyOrdersLoading] = useState(false);
  const [notifToast, setNotifToast] = useState(null);
  const [popupNotifs, setPopupNotifs] = useState([]); // customer "what's new" modal
  const [readIds, setReadIds] = useState(new Set()); // notifications THIS person has read
  const readIdsRef = React.useRef(new Set());
  const [panelNewIds, setPanelNewIds] = useState(new Set()); // highlighted while the bell panel is open
  const notifToastTimer = React.useRef(null);
  const [orderSuccessMsg, setOrderSuccessMsg] = useState(null); // {type:"cod"|"online", gateway?}
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewFilter, setReviewFilter] = useState("pending");
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [reviewProduct, setReviewProduct] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [reviewImage, setReviewImage] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);
  const [productReviews, setProductReviews] = useState([]);
  const [allReviews, setAllReviews] = useState([]); // admin
  const [publishedReviews, setPublishedReviews] = useState([]); // all published
  const [promoCodes, setPromoCodes] = useState([]);
  const promoCodesRef = React.useRef([]);
  promoCodesRef.current = promoCodes;
  const [wallet, setWallet] = useState([]); // promo codes this customer saved
  const [showPromoComposer, setShowPromoComposer] = useState(false);
  const [promoDraft, setPromoDraft] = useState(EMPTY_PROMO_DRAFT);
  const [sendingPromo, setSendingPromo] = useState(false);
  const [audKind, setAudKind] = useState("everyone");
  const [audN, setAudN] = useState(10);
  const [audOverride, setAudOverride] = useState({}); // uid -> ticked / unticked by hand
  const [audSearch, setAudSearch] = useState("");
  const [audExclusive, setAudExclusive] = useState(false);
  const [audAlsoHero, setAudAlsoHero] = useState(false);
  const [adminCustomerMap, setAdminCustomerMap] = useState({}); // email -> account id (admin only)
  const [catCfg, setCatCfg] = useState(() => normalizeCatConfig(null)); // categories the admin added
  const [showCatMgr, setShowCatMgr] = useState(false);
  const [custDetail, setCustDetail] = useState(null);   // customer the admin is looking at
  const [custProfile, setCustProfile] = useState(null); // that customer's saved profile (if they have an account)
  const [notifFilter, setNotifFilter] = useState("all");
  const [openNotifId, setOpenNotifId] = useState(null);
  const [catForm, setCatForm] = useState({ name: "", emoji: "🛍", subs: "", types: "" });
  const [typeSel, setTypeSel] = useState({ cat: "", type: "all" }); // which type (2nd level) is picked in the shop
  const [groupDraft, setGroupDraft] = useState({});                 // category -> { name, copy } for "add a type"
  const [imgDraft, setImgDraft] = useState({});                     // category -> pasted banner link
  const [uploadingCat, setUploadingCat] = useState("");
  const [subDraft, setSubDraft] = useState({});
  const [showPromoMgr, setShowPromoMgr] = useState(false);
  const [newPromo, setNewPromo] = useState({
    code: "",
    type: "percentage",
    value: "",
    minOrder: "",
    startsAt: "",
    expiresAt: "",
    active: true,
  });

  const t = T[lang];
  const isAdmin = user && user.email === ADMIN_EMAIL;

  /* ── Firebase listeners ── */
  useEffect(() => {
    try {
      const unsub = onAuthStateChanged(auth, async (u) => {
        setUser(u);
        if (u) {
          // Load orders by userId + email merged
          try {
            const q1=query(collection(db,"orders"),where("userId","==",u.uid));
            const s1=await getDocs(q1);
            const byUid=s1.docs.map(d=>({id:d.id,...d.data()}));
            const q2=query(collection(db,"orders"),where("customerEmail","==",u.email));
            const s2=await getDocs(q2);
            const byEmail=s2.docs.map(d=>({id:d.id,...d.data()}));
            const allIds=new Set();
            const merged=[...byUid,...byEmail].filter(o=>{
              if(allIds.has(o.id))return false; allIds.add(o.id); return true;
            });
            setMyOrders(merged.sort((a,b)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0)));
          } catch(e) { console.warn("My orders:", e.message); }
          try {
            const snap = await getDoc(doc(db, "customers", u.uid));
            if (snap.exists()) {
              const d = snap.data();
              const { readNotifIds: _skip, walletPromos: _skip2, ...profileOnly } = d;
              setProfileData(profileOnly);
              setCustomer((c) => ({
                ...c,
                name: d.name || c.name,
                phone: d.phone || c.phone,
                email: d.email || c.email,
                district: d.district || c.district,
                area: d.area || c.area,
                thana: d.thana || c.thana,
                postOffice: d.postOffice || c.postOffice,
                houseRoad: d.houseRoad || c.houseRoad,
                city: d.district || c.city,
              }));
            }
          } catch (e) {
            console.warn("Profile:", e.message);
          }
        }
      });
      return () => {
        try {
          unsub();
        } catch (e) {}
      };
    } catch (e) {
      console.warn("Auth:", e.message);
    }
  }, []);

  useEffect(() => {
    // Load banner images from Firestore
getDoc(doc(db,"settings","banners")).then(snap=>{
      if(snap.exists()&&snap.data().images){setBannerImages(snap.data().images);}
      if(snap.exists()&&snap.data().announcement){setAnnouncementText(snap.data().announcement);}
      if(snap.exists()&&Array.isArray(snap.data().slides)&&snap.data().slides.length){setHeroCfg(snap.data().slides);}
    }).catch(()=>{});
  }, []);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "products"), (snap) =>
      setProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    );
    return unsub;
  }, []);

  useEffect(() => {
    const q = query(collection(db, "orders"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) =>
      setOrders(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    );
    return unsub;
  }, []);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "promoCodes"), (snap) =>
      setPromoCodes(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    );
    return unsub;
  }, []);

  const jewelryImg = products.find(p=>p.category==="jewelry"&&p.imageUrl)?.imageUrl;
  const craftsImg  = products.find(p=>p.category==="crafts"&&p.imageUrl)?.imageUrl;
  const clothingImg= products.find(p=>p.category==="clothing"&&p.imageUrl)?.imageUrl;
  const defaultHeroSlides = [
    { image: bannerImages[0] || "/banner.png", tagline: "🌸 Handmade with Love", headline: "Where Every Piece", sub: "Tells a Story", btn1Label: "Shop Now", btn1Target: "shop", btn2Label: "Collections", btn2Target: "collections", promoCode: "", theme: "pink" },
    { image: bannerImages[1] || jewelryImg || "", tagline: "💍 Bangles · Rings · Earrings", headline: "Handcrafted Jewelry", sub: "for Every Occasion", btn1Label: "Shop Jewelry", btn1Target: "jewelry", btn2Label: "View All", btn2Target: "shop", promoCode: "", theme: "pink" },
    { image: bannerImages[2] || craftsImg || "", tagline: "🏺 Mandala · Canvas · Clay", headline: "Artisan Crafts", sub: "Made with Passion", btn1Label: "Shop Crafts", btn1Target: "crafts", btn2Label: "View All", btn2Target: "shop", promoCode: "", theme: "dark" },
    { image: bannerImages[3] || clothingImg || "", tagline: "👗 Saree · Tops · Panjabi", headline: "Elegant Clothing", sub: "Tradition Meets Style", btn1Label: "Shop Clothing", btn1Target: "clothing", btn2Label: "View All", btn2Target: "shop", promoCode: "", theme: "red" },
  ];
  const heroSlidesRaw = heroCfg && heroCfg.length ? heroCfg : defaultHeroSlides;
  // A slide that carries a promo code disappears by itself when that offer is over (or hasn't started)
  const heroVisible = heroSlidesRaw.filter((sl) => {
    if (!sl.promoCode || promoCodes.length === 0) return true;
    return promoIsLive(promoCodes.find((p) => p.code === sl.promoCode));
  });
  const heroSlides = heroVisible.length ? heroVisible : defaultHeroSlides;
  const heroLenRef = React.useRef(4);
  const heroTouch = React.useRef(0);
  heroLenRef.current = heroSlides.length;
  useEffect(() => {
    const t = setInterval(() => setHeroSlide((s) => (s + 1) % (heroLenRef.current || 1)), 4000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (heroSlide >= heroSlides.length) setHeroSlide(0);
  }, [heroSlides.length]);

  // Notifications: public offers (everyone, guests too) + this person's own + admin alerts.
  // Three narrow queries, so nobody can read anything that isn't meant for them.
  useEffect(() => {
    const uid = user ? user.uid : null;
    const userIsAdmin = !!user && user.email === "afifa.anjum3@gmail.com";
    const dismissedKey = "kk_dismissed_" + (uid || "guest");
    const col = collection(db, "notifications");
    const sources = [{ key: "all", q: query(col, where("target", "==", "all")) }];
    if (uid) sources.push({ key: "mine", q: query(col, where("userId", "==", uid)) });
    if (userIsAdmin) sources.push({ key: "admin", q: query(col, where("target", "==", "admin")) });

    let cancelled = false;
    let ready = false;
    const unsubs = [];
    const bySource = {};
    const gotFirst = {};
    const seen = new Set();

    setNotifications([]);
    setPopupNotifs([]);

    const ts = (n) => (n.createdAt && n.createdAt.seconds) ? n.createdAt.seconds : Date.now() / 1000;
    const isDeadPromo = (n) => {
      if (n.type !== "promo" || !n.promo || !n.promo.code) return false;
      const p = promoCodesRef.current.find((x) => x.code === n.promo.code);
      return !!p && ["expired", "inactive"].includes(promoStatus(p));
    };

    const handle = () => {
      const ids = new Set();
      const merged = [];
      Object.keys(bySource).forEach((k) => bySource[k].forEach((n) => {
        if (!ids.has(n.id)) { ids.add(n.id); merged.push(n); }
      }));
      merged.sort((a, b) => ts(b) - ts(a));
      setNotifications(merged.slice(0, 100));

      // IDs this person already closed (remembered on this device)
      let dismissed = new Set();
      try { dismissed = new Set(JSON.parse(localStorage.getItem(dismissedKey)) || []); } catch (e) {}

      if (!ready) {
        // wait until every source has answered once
        if (!sources.every((s) => gotFirst[s.key])) return;
        ready = true;
        merged.forEach((n) => seen.add(n.id));
        if (!userIsAdmin) {
          const cutoff = Date.now() / 1000 - 14 * 86400;
          const pending = merged
            .filter((n) => !dismissed.has(n.id) && n.read !== true && !readIdsRef.current.has(n.id) && ts(n) >= cutoff && !isDeadPromo(n))
            .slice(0, 5);
          console.log("[kakonbala] popup on load:", pending.length, "item(s)", uid ? "(logged in)" : "(guest)");
          setPopupNotifs(pending);
        }
      } else {
        merged.forEach((n) => {
          if (seen.has(n.id)) return;
          seen.add(n.id);
          console.log("[kakonbala] NEW notification:", n.title);
          if (userIsAdmin) {
            setNotifToast({ title: n.title, message: n.message, link: n.link });
            clearTimeout(notifToastTimer.current);
            notifToastTimer.current = setTimeout(() => setNotifToast(null), 7000);
          } else if (!dismissed.has(n.id) && !readIdsRef.current.has(n.id) && !isDeadPromo(n)) {
            setPopupNotifs((prev) => prev.some((p) => p.id === n.id) ? prev : [n, ...prev]);
          }
        });
      }
    };

    (async () => {
      // What has THIS person already read? Logged in: stored on their account. Guest: on this device.
      let ids = new Set();
      try {
        if (uid) {
          const mine = await getDoc(doc(db, "customers", uid));
          ids = new Set((mine.exists() && mine.data().readNotifIds) || []);
        } else {
          ids = new Set(JSON.parse(localStorage.getItem("kk_read_guest")) || []);
        }
      } catch (e) { console.warn("[kakonbala] could not load read state:", e.message); }
      readIdsRef.current = ids;
      setReadIds(ids);
      if (cancelled) return;
      console.log("[kakonbala] notification listener v5 started for", user ? user.email : "guest");
      sources.forEach((s) => {
        const un = onSnapshot(
          s.q,
          (snap) => {
            bySource[s.key] = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            gotFirst[s.key] = true;
            handle();
          },
          (err) => {
            console.error("[kakonbala] notifications (" + s.key + ") ERROR:", err.code, err.message);
            bySource[s.key] = bySource[s.key] || [];
            gotFirst[s.key] = true;
            handle();
          }
        );
        unsubs.push(un);
      });
    })();
    return () => { cancelled = true; unsubs.forEach((u) => u()); };
  }, [user]);

  useEffect(() => {
    if (!showPromoComposer || !isAdmin) return;
    let cancelled = false;
    getDocs(collection(db, "customers"))
      .then((s) => {
        if (cancelled) return;
        const m = {};
        s.docs.forEach((d) => { const e = ((d.data().email) || "").toLowerCase(); if (e) m[e] = d.id; });
        setAdminCustomerMap(m);
      })
      .catch((e) => console.warn("[kakonbala] customers list:", e.message));
    return () => { cancelled = true; };
  }, [showPromoComposer, isAdmin]);

  // Categories added by the admin (public, so guests see them too)
  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, "settings", "categories"),
      (s) => setCatCfg(normalizeCatConfig(s.exists() ? s.data() : null)),
      (e) => console.warn("[kakonbala] categories:", e.message)
    );
    return unsub;
  }, []);

  // "What They Say": the 5 newest approved reviews, sliding by themselves
  const latestReviews = [...publishedReviews]
    .sort((a, b) => ((b.createdAt && b.createdAt.seconds) || 0) - ((a.createdAt && a.createdAt.seconds) || 0))
    .slice(0, 5);
  const reviewsRef = React.useRef(null);
  const reviewsPaused = React.useRef(false);
  const reviewStep = () => {
    const el = reviewsRef.current;
    const card = el && el.firstElementChild;
    return card ? card.offsetWidth + 16 : 300;
  };
  const slideReviews = (dir) => {
    const el = reviewsRef.current;
    if (!el) return;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
    const atStart = el.scrollLeft <= 4;
    let left = el.scrollLeft + dir * reviewStep();
    if (dir > 0 && atEnd) left = 0;
    if (dir < 0 && atStart) left = el.scrollWidth;
    el.scrollTo({ left, behavior: "smooth" });
  };
  useEffect(() => {
    if (!reviewsRef.current || latestReviews.length < 2) return;
    const id = setInterval(() => { if (!reviewsPaused.current) slideReviews(1); }, 4000);
    return () => clearInterval(id);
  }, [latestReviews.length, tab]);

  // A promo the person tapped as a guest is saved to their wallet once they are logged in
  useEffect(() => {
    if (!user || promoCodes.length === 0) return;
    let pending = null;
    try { pending = localStorage.getItem("kk_pending_promo"); localStorage.removeItem("kk_pending_promo"); } catch (e) {}
    if (pending) saveToWallet(pending);
  }, [user, promoCodes]);

  // Saved promos ("wallet") live on this person's own account record
  useEffect(() => {
    if (!user) { setWallet([]); return; }
    const unsub = onSnapshot(
      doc(db, "customers", user.uid),
      (s) => setWallet(s.exists() ? (s.data().walletPromos || []) : []),
      (e) => console.warn("[kakonbala] wallet:", e.message)
    );
    return unsub;
  }, [user]);

  useEffect(() => { try { localStorage.setItem("kk_tab", tab); } catch{} }, [tab]);
  useEffect(() => { try { localStorage.setItem("kk_cart", JSON.stringify(cart)); } catch{} }, [cart]);

  // Load all published reviews (for product cards)
  useEffect(() => {
    const unsub = onSnapshot(
      query(collection(db, "reviews"), where("status", "==", "published")),
      snap => setPublishedReviews(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    );
    return unsub;
  }, []);

  // Load all reviews for admin
  useEffect(() => {
    if (!isAdmin) return;
    const unsub = onSnapshot(
      query(collection(db, "reviews"), orderBy("createdAt", "desc")),
      snap => setAllReviews(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    );
    return unsub;
  }, [isAdmin]);

  useEffect(() => {
    if (selectedProduct) {
      setSelSize("");
      setSelColor("");
      setSelPiece(selectedProduct.packOptions?.[0]?.label || "");
      setZoom(1);
      setActiveImgIdx(0);
      setPan({ x: 0, y: 0 });
    }
  }, [selectedProduct]);

  /* ── Derived ── */
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const cartTotal = cart.reduce((s, i) => s + i.product.price * i.qty, 0);
  const lowStock = products.filter((p) => p.stock <= 5);
  const totalStock = products.reduce((s, p) => s + p.stock, 0);
  const totalRev = monthlyData.reduce((s, m) => s + m.revenue, 0);
  const realIncome = orders
    .filter((o) => o.status === "delivered" || o.status === "paid")
    .reduce((s, o) => s + (o.total || 0), 0);
  const pendingIncome = orders
    .filter(
      (o) =>
        o.status === "processing" ||
        o.status === "in_packaging" ||
        o.status === "shipped",
    )
    .reduce((s, o) => s + (o.total || 0), 0);



  const ORDER_TIMELINE = [
    { status:"pending_payment", label:"Payment Pending", icon:"⏳", color:"#F59E0B" },
    { status:"processing",      label:"Order Confirmed", icon:"✅", color:"#2E7D32" },
    { status:"in_packaging",    label:"Being Packaged",  icon:"📦", color:"#1565C0" },
    { status:"shipped",         label:"On the Way",      icon:"🚚", color:"#6A1B9A" },
    { status:"delivered",       label:"Delivered",       icon:"🎉", color:"#6D3A75" },
  ];
  const getTrackingStep = (status) => {
    const idx = ORDER_TIMELINE.findIndex(t => t.status === status);
    return idx >= 0 ? idx : (status === "cancelled" ? -1 : 0);
  };

  const sendOrderEmail = async (orderType, orderDetails) => {
    // Uses EmailJS - set up at emailjs.com (free 200/month)
    // Replace SERVICE_ID, TEMPLATE_ID, PUBLIC_KEY with your EmailJS credentials
    const SERVICE_ID = "YOUR_SERVICE_ID";
    const TEMPLATE_ID_COD = "YOUR_COD_TEMPLATE_ID";
    const TEMPLATE_ID_ONLINE = "YOUR_ONLINE_TEMPLATE_ID";
    const PUBLIC_KEY = "YOUR_PUBLIC_KEY";
    if (SERVICE_ID === "YOUR_SERVICE_ID") return; // not configured yet
    try {
      await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body: JSON.stringify({
          service_id: SERVICE_ID,
          template_id: orderType==="cod" ? TEMPLATE_ID_COD : TEMPLATE_ID_ONLINE,
          user_id: PUBLIC_KEY,
          template_params: {
            to_email: orderDetails.email,
            to_name: orderDetails.name,
            order_total: "৳"+orderDetails.total,
            order_items: orderDetails.items,
            payment_method: orderDetails.paymentMethod,
            gateway: orderDetails.gateway||"",
          }
        })
      });
    } catch(e) { console.warn("Email send failed:", e.message); }
  };

  const createNotification = async (target, userId, type, title, message, link="", promo=null) => {
    try {
      await addDoc(collection(db,"notifications"), {
        target, userId: userId||"", type, title, message, link,
        ...(promo ? { promo } : {}),
        read: false, createdAt: serverTimestamp()
      });
      return true;
    } catch(e) { console.warn("Notif:", e.message); return false; }
  };

  // Unread = this person has not read it. (Old docs already marked read:true stay read.)
  const isUnread = (n) => n.read !== true && !readIds.has(n.id);
  const markIdsRead = async (ids) => {
    if (!ids.length) return;
    const next = new Set(readIdsRef.current); ids.forEach(id => next.add(id));
    readIdsRef.current = next; setReadIds(next);            // update the screen instantly
    if (!user) {                                            // guest: remember on this device
      try { localStorage.setItem("kk_read_guest", JSON.stringify(Array.from(next).slice(-200))); } catch (e) {}
      return;
    }
    try {
      await setDoc(doc(db, "customers", user.uid), { readNotifIds: arrayUnion(...ids) }, { merge: true });
    } catch (e) { console.warn("[kakonbala] could not save read state:", e.message); }
  };
  const markAllRead = () => markIdsRead(notifications.filter(isUnread).map(n => n.id));
  const openNotifPanel = () => {
    setPanelNewIds(new Set(notifications.filter(isUnread).map(n => n.id)));
    markAllRead();
    setShowNotifPanel(true);
  };
  const getProductRating = (productId) => {
    const reviews = publishedReviews.filter(r => r.productId === productId);
    if (!reviews.length) return null;
    const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
    return { avg: avg.toFixed(1), count: reviews.length };
  };
  const allSizes = [...new Set(products.flatMap((p) => p.sizes || []))].sort();

  const visible = products
    .filter((p) => {
      if (catFilter !== "all" && p.category !== catFilter) return false;
      if (
        catFilter === "clothing" &&
        clothingGroup !== "all" &&
        p.clothingGroup !== clothingGroup
      )
        return false;
      if (subFilter !== "all" && p.subcategory !== subFilter) return false;
    if (catFilter !== "all" && catFilter !== "clothing") {
      const tf = typeSel.cat === catFilter ? typeSel.type : "all";
      if (tf !== "all" && (p.typeGroup || "") !== tf) return false;
    }
      // Price filter
      const pPrice =
        p.packOptions && p.packOptions.length > 0
          ? Math.min(...p.packOptions.map((o) => o.price))
          : p.price;
      if (pPrice < priceRange[0] || pPrice > priceRange[1]) return false;
      // Size filter
      if (
        selectedSizes.length > 0 &&
        !(p.sizes || []).some((s) => selectedSizes.includes(s))
      )
        return false;
      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          (p.name || "").toLowerCase().includes(q) ||
          (p.desc || "").toLowerCase().includes(q) ||
          (p.category || "").toLowerCase().includes(q) ||
          (p.subcategory || "").toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => {
      const pa =
        a.packOptions && a.packOptions.length > 0
          ? Math.min(...a.packOptions.map((o) => o.price))
          : a.price;
      const pb =
        b.packOptions && b.packOptions.length > 0
          ? Math.min(...b.packOptions.map((o) => o.price))
          : b.price;
      if (sortBy === "price_asc") return pa - pb;
      if (sortBy === "price_desc") return pb - pa;
      if (sortBy === "name_asc")
        return (a.name || "").localeCompare(b.name || "");
      return 0;
    });

  function closePopupNotifs() {
    try {
      const key = "kk_dismissed_" + (user ? user.uid : "guest");
      const old = JSON.parse(localStorage.getItem(key)) || [];
      const merged = Array.from(new Set([...old, ...popupNotifs.map(n => n.id)])).slice(-200);
      localStorage.setItem(key, JSON.stringify(merged));
    } catch (e) {}
    markIdsRead(popupNotifs.map(n => n.id));
    setPopupNotifs([]);
  }

  function notify(msg) {
    setNotif(msg);
    setTimeout(() => setNotif(null), 3000);
  }

  /* ── Auth functions ── */
  async function handleSignup() {
    if (!authName || !authEmail || !authPassword)
      return setAuthError("Please fill all fields");
    if (authPassword.length < 6)
      return setAuthError("Password must be at least 6 characters");
    setAuthWorking(true);
    setAuthError("");
    try {
      const result = await createUserWithEmailAndPassword(
        auth,
        authEmail,
        authPassword,
      );
      await sendEmailVerification(result.user);
      await signOut(auth);
      setShowAuth(false);
      setAuthEmail("");
      setAuthPassword("");
      setAuthName("");
      setAuthError("");
      notify(
        "📧 Verification email sent! Please check your inbox before logging in.",
      );
    } catch (e) {
      setAuthError(
        e.message.replace("Firebase: ", "").replace(/\(auth.*\)/, ""),
      );
    }
    setAuthWorking(false);
  }

  async function handleLogin() {
    if (!authEmail || !authPassword)
      return setAuthError("Please fill all fields");
    setAuthWorking(true);
    setAuthError("");
    try {
      const loginResult = await signInWithEmailAndPassword(
        auth,
        authEmail,
        authPassword,
      );
      if (
        !loginResult.user.emailVerified &&
        loginResult.user.email !== ADMIN_EMAIL
      ) {
        await signOut(auth);
        setAuthError(
          "⚠ Please verify your email first. Check your inbox for the verification link.",
        );
        setAuthWorking(false);
        return;
      }
      setShowAuth(false);
      setAuthEmail("");
      setAuthPassword("");
      notify("✓ Logged in!");
    } catch (e) {
      setAuthError(
        e.message.replace("Firebase: ", "").replace(/\(auth.*\)/, ""),
      );
    }
    setAuthWorking(false);
  }

  async function handleLogout() {
    await signOut(auth);
    setTab("shop");
    notify("✓ Logged out");
  }

  /* ── Cart functions ── */
  function addToCart(product, opts) {
    const o = opts || {};
    if (product.stock === 0) return;
    const cKey = `${product.id}_${o.size || ""}_${o.color || ""}_${o.piece || ""}`;
    setCart((prev) => {
      const ex = prev.find((i) => i.cKey === cKey);
      if (ex)
        return prev.map((i) =>
          i.cKey === cKey ? { ...i, qty: i.qty + 1 } : i,
        );
      return [
        ...prev,
        {
          product,
          qty: 1,
          cKey,
          size: o.size || "",
          color: o.color || "",
          piece: o.piece || "",
        },
      ];
    });
    const optStr = [o.size, o.color, o.piece].filter(Boolean).join(" · ");
    notify(
      `✓ ${product.name}${optStr ? " (" + optStr + ")" : ""} ${t.addedToCart}`,
    );
  }

  function adjustCart(cKey, delta) {
    setCart((prev) =>
      prev
        .map((i) => (i.cKey === cKey ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0),
    );
  }

  /* ── Product CRUD ── */
  async function addProduct() {
    if (!newP.name || !newP.price || !newP.stock)
      return notify("⚠ Fill all required fields");
    const validUrls = (newP.imageUrls || []).filter(Boolean);
    await addDoc(collection(db, "products"), {
      name: newP.name,
      category: newP.category,
      subcategory: newP.subcategory || "",
      clothingGroup: newP.clothingGroup || "",
      typeGroup: newP.typeGroup || "",
      price: Number(newP.price),
      stock: Number(newP.stock),
      desc: newP.desc,
      emoji: catEmojiOf(newP.category),
      imageUrl: validUrls[0] || "",
      imageUrls: validUrls,
      sizes: newP.sizes || [],
      colors: newP.colors || [],
      pieceCounts: newP.pieceCounts || [],
      packOptions: newP.packOptions || [],
      colorImages: newP.colorImages || {},
      createdAt: serverTimestamp(),
    });
    setNewP({
      name: "",
      category: "jewelry",
      price: "",
      stock: "",
      desc: "",
      imageUrls: [""],
      subcategory: "",
      clothingGroup: "",
      typeGroup: "",
      sizes: [],
      colors: [],
      pieceCounts: [],
    });
    setShowForm(false);
    notify("✓ Product added!");
  }

  async function saveEdit() {
    if (!editProduct.name || !editProduct.price || !editProduct.stock)
      return notify("⚠ Fill all required fields");
    const base =
      editProduct.imageUrls && editProduct.imageUrls.length
        ? [...editProduct.imageUrls]
        : [editProduct.imageUrl || ""];
    const validUrls = base.filter(Boolean);
    await updateDoc(doc(db, "products", editProduct.id), {
      name: editProduct.name,
      category: editProduct.category,
      subcategory: editProduct.subcategory || "",
      clothingGroup: editProduct.clothingGroup || "",
      typeGroup: editProduct.typeGroup || "",
      price: Number(editProduct.price),
      stock: Number(editProduct.stock),
      desc: editProduct.desc,
      imageUrl: validUrls[0] || "",
      imageUrls: validUrls,
      sizes: editProduct.sizes || [],
      colors: editProduct.colors || [],
      pieceCounts: editProduct.pieceCounts || [],
      packOptions: editProduct.packOptions || [],
      colorImages: editProduct.colorImages || {},
    });
    setEditProduct(null);
    notify("✓ Product updated!");
  }

  async function deleteProduct(id, name) {
    if (!window.confirm(`Delete "${name}"?`)) return;
    await deleteDoc(doc(db, "products", id));
    notify("✓ Deleted!");
  }

  async function adjustStock(id, delta) {
    await updateDoc(doc(db, "products", id), { stock: increment(delta) });
  }

  function deliveryCharge() {
    const dist = (customer.district || customer.city || "").toLowerCase();
    if (!dist) return 0;
    if (dist.includes("dhaka")) return 80;
    return 150;
  }

  function finalTotal() {
    const disc = promoApplied ? Math.min(promoApplied.discount, cartTotal) : 0;
    return Math.max(0, cartTotal + (deliveryCharge()||0) - disc);
  }

  /* ── Home banner editor ── */
  function openHeroMgr() {
    setHeroDraft(JSON.parse(JSON.stringify(heroSlidesRaw)));
    setShowBannerMgr(true);
  }
  async function saveHeroSlides() {
    if (heroDraft.length === 0) { notify("⚠ Keep at least one slide (or use Reset to defaults)"); return; }
    for (const s of heroDraft) {
      if (s.image && !/^(https?:\/\/|\/)/i.test(s.image.trim())) { notify("⚠ Image links must start with https://"); return; }
    }
    setSavingHero(true);
    try {
      await setDoc(doc(db, "settings", "banners"), { slides: heroDraft, updatedAt: serverTimestamp() }, { merge: true });
      setHeroCfg(heroDraft);
      setHeroSlide(0);
      notify("✓ Home banner updated!");
      setShowBannerMgr(false);
    } catch (e) { notify("⚠ " + e.message); }
    setSavingHero(false);
  }
  async function resetHeroSlides() {
    if (!window.confirm("Go back to the original 4 banner slides?")) return;
    try {
      await setDoc(doc(db, "settings", "banners"), { slides: [], updatedAt: serverTimestamp() }, { merge: true });
      setHeroCfg(null);
      setHeroSlide(0);
      notify("✓ Banner reset to the defaults");
      setShowBannerMgr(false);
    } catch (e) { notify("⚠ " + e.message); }
  }

  function openCustomerDetail(o) {
    const ref = {
      uid: o.userId || "",
      email: orderEmail(o),
      phone: (o.customer && o.customer.phone) || o.customerPhone || "",
      name: (o.customer && o.customer.name) || "",
    };
    setCustProfile(null);
    setCustDetail(ref);
    if (ref.uid) {
      getDoc(doc(db, "customers", ref.uid)).then((s) => { if (s.exists()) setCustProfile(s.data()); }).catch(() => {});
    }
  }

  /* ── Wallet: saved promos ── */
  const walletAll = wallet.map((code) => {
    const p = promoCodes.find((x) => (x.code || "").toUpperCase() === code.toUpperCase());
    if (!p) return null; // code was deleted
    let state = "ok";
    let note = p.minOrder ? "Min order ৳" + p.minOrder : "No minimum order";
    if (p.active === false) { state = "inactive"; note = "No longer available"; }
    else if (p.startsAt && p.startsAt > Date.now()) { state = "scheduled"; note = "Starts " + fmtDate(p.startsAt); }
    else if (p.expiresAt && p.expiresAt < Date.now()) { state = "expired"; note = "Expired"; }
    else if (!promoAudienceOk(p, user && user.uid)) { state = "inactive"; note = "Reserved for other customers"; }
    else if (p.minOrder && cartTotal < Number(p.minOrder)) {
      state = "min";
      note = "Add ৳" + (Number(p.minOrder) - cartTotal) + " more to use this (min ৳" + p.minOrder + ")";
    }
    return { code: p.code, label: promoCodeLabel(p), state, note, expiresAt: p.expiresAt || null };
  }).filter(Boolean);
  const walletOffers = walletAll.filter((w) => w.state === "ok" || w.state === "min");

  // Guest taps a promo code: remember it, ask them to sign up, save it to the wallet after they log in
  function rememberPendingPromo(code) {
    try { localStorage.setItem("kk_pending_promo", (code || "").toUpperCase()); } catch (e) {}
  }
  function handlePromoCodeTap(code) {
    if (!user) {
      rememberPendingPromo(code);
      setAuthTab("signup");
      setShowAuth(true);
      notify("🎟 Sign up to save " + (code || "").toUpperCase() + " and use it at checkout");
      return;
    }
    saveToWallet(code);
  }

  async function saveToWallet(code) {
    if (!user) { notify("⚠ Please log in to save promos"); return false; }
    const cc = (code || "").toUpperCase();
    const p = promoCodes.find((x) => (x.code || "").toUpperCase() === cc);
    if (promoStatus(p) === "scheduled") { notify("⚠ This offer starts on " + fmtDate(p.startsAt)); return false; }
    if (!promoIsLive(p)) { notify("⚠ This offer is no longer available"); return false; }
    if (!promoAudienceOk(p, user.uid)) { notify("⚠ This offer is reserved for selected customers"); return false; }
    if (wallet.includes(cc)) { notify("✓ Already in your wallet — use it at checkout"); return true; }
    setWallet((prev) => [...prev, cc]); // show it instantly
    try {
      await setDoc(doc(db, "customers", user.uid), { walletPromos: arrayUnion(cc) }, { merge: true });
      notify("✓ " + cc + " saved to your wallet! Use it at checkout 🎟");
      return true;
    } catch (e) {
      setWallet((prev) => prev.filter((x) => x !== cc));
      notify("⚠ Could not save: " + e.message);
      return false;
    }
  }

  async function removeFromWallet(code) {
    if (!user) return;
    setWallet((prev) => prev.filter((x) => x !== code));
    try {
      await setDoc(doc(db, "customers", user.uid), { walletPromos: arrayRemove(code) }, { merge: true });
    } catch (e) { notify("⚠ " + e.message); }
  }

  function goPromoTarget(target) {
    if (target === "collections") { setTab("collections"); return; }
    setSubFilter("all");
    setCatFilter(allCatKeys.includes(target) ? target : "all");
    if (target === "clothing") setClothingGroup("all");
    setTab("shop");
  }

  function getAudience() {
    const stats = buildCustomerStats(orders, adminCustomerMap);
    const matched = audKind === "everyone" ? [] : pickAudience(stats, audKind, audN);
    const isOn = (m) => !!m.uid && (audOverride[m.uid] !== undefined ? audOverride[m.uid] : audKind !== "pick");
    return { matched, recipients: matched.filter(isOn), unreachable: matched.filter((m) => !m.uid).length, isOn };
  }

  async function sendPromoPopup() {
    const d = promoDraft;
    if (!d.title.trim()) { notify("⚠ Add a headline"); return; }
    if (d.image.trim() && !/^https?:\/\//i.test(d.image.trim())) {
      notify("⚠ Image link must start with https://"); return;
    }
    if (d.code && !["live", "scheduled"].includes(promoStatus(promoCodes.find((x) => x.code === d.code)))) {
      notify("⚠ That promo code is not active any more"); return;
    }
    const everyone = audKind === "everyone";
    let recipients = [];
    if (!everyone) {
      recipients = getAudience().recipients;
      if (recipients.length === 0) {
        notify("⚠ No customers selected. Only customers with an account can receive an offer."); return;
      }
    }
    setSendingPromo(true);
    const extra = {
      image: d.image.trim(), tag: d.tag.trim(), code: d.code,
      ctaLabel: d.ctaLabel.trim() || "Shop Now", ctaTarget: d.ctaTarget,
      color: d.color, terms: d.terms.trim(),
    };
    const title = d.title.trim();
    const message = d.message.trim() || d.tag.trim() || "Tap to view this offer";
    let ok = false;
    try {
      if (everyone) {
        ok = await createNotification("all", "", "promo", title, message, "", extra);
      } else {
        // one notification per chosen customer, written in batches
        for (let i = 0; i < recipients.length; i += 400) {
          const batch = writeBatch(db);
          recipients.slice(i, i + 400).forEach((r) => {
            batch.set(doc(collection(db, "notifications")), {
              target: "user", userId: r.uid, type: "promo", title, message, link: "",
              promo: extra, read: false, createdAt: serverTimestamp(),
            });
          });
          await batch.commit();
        }
        ok = true;
        if (audExclusive && d.code) {
          const codeDoc = promoCodes.find((x) => x.code === d.code);
          if (codeDoc) await updateDoc(doc(db, "promoCodes", codeDoc.id), { audienceUids: recipients.map((r) => r.uid) });
        }
      }
    } catch (e) {
      console.error("[kakonbala] send promo failed:", e.code, e.message);
      ok = false;
    }

    let heroNote = "";
    if (ok && everyone && audAlsoHero) {
      try {
        const slide = {
          image: d.image.trim(), tagline: d.tag.trim(), headline: title, sub: d.message.trim().slice(0, 80),
          btn1Label: d.ctaTarget !== "none" ? (d.ctaLabel.trim() || "Shop Now") : "", btn1Target: d.ctaTarget,
          btn2Label: "", btn2Target: "none", promoCode: d.code, theme: d.color,
        };
        const base = heroCfg && heroCfg.length ? heroCfg : defaultHeroSlides;
        const next = [slide, ...base].slice(0, 6);
        await setDoc(doc(db, "settings", "banners"), { slides: next, updatedAt: serverTimestamp() }, { merge: true });
        setHeroCfg(next);
        setHeroSlide(0);
        heroNote = " and added to the home banner";
      } catch (e) { heroNote = " (but could not add it to the home banner: " + e.message + ")"; }
    }

    setSendingPromo(false);
    if (ok) {
      notify("✓ Promotion sent to " + (everyone ? "everyone" : recipients.length + " customer(s)") + heroNote + "!");
      setShowPromoComposer(false);
      setPromoDraft(EMPTY_PROMO_DRAFT);
      setAudKind("everyone"); setAudOverride({}); setAudSearch(""); setAudExclusive(false); setAudAlsoHero(false);
    } else {
      notify("⚠ Could not send. Check the Firestore rules for notifications.");
    }
  }

  async function applyPromo(codeArg) {
    const code = (typeof codeArg === "string" ? codeArg : promoCode).trim().toUpperCase();
    if (!code) return;
    // Guests must sign up before they can use a promo code
    if (!user) {
      rememberPendingPromo(code);
      setCheckoutModal(false);
      setAuthTab("signup");
      setShowAuth(true);
      notify("🎟 Please sign up first to use promo codes. Your cart is saved!");
      return;
    }
    const promo = promoCodes.find((p) => p.code?.toUpperCase() === code);
    const st = promoStatus(promo);
    if (st === "missing" || st === "inactive") {
      notify("⚠ Invalid or expired promo code");
      return;
    }
    if (st === "scheduled") {
      notify("⚠ This promo starts on " + fmtDate(promo.startsAt));
      return;
    }
    if (st === "expired") {
      notify("⚠ This promo code has expired");
      return;
    }
    if (!promoAudienceOk(promo, user.uid)) {
      notify("⚠ This promo is reserved for selected customers");
      return;
    }
    if (promo.minOrder && cartTotal < Number(promo.minOrder)) {
      notify(`⚠ Min order ৳${promo.minOrder} required for this code`);
      return;
    }
    const disc =
      promo.type === "percentage"
        ? Math.round((cartTotal * Number(promo.value)) / 100)
        : Number(promo.value);
    setPromoApplied({
      code,
      discount: disc,
      label:
        promo.type === "percentage"
          ? `${promo.value}% off`
          : `৳${promo.value} off`,
    });
    notify(`✓ Promo "${code}" applied! You save ৳${disc}`);
  }

  async function savePromo() {
    if (!newPromo.code || !newPromo.value)
      return notify("⚠ Fill code and value");
    if (newPromo.startsAt && newPromo.expiresAt && newPromo.expiresAt < newPromo.startsAt)
      return notify("⚠ The end date is before the start date");
    await addDoc(collection(db, "promoCodes"), {
      code: newPromo.code.toUpperCase().trim(),
      type: newPromo.type,
      value: Number(newPromo.value),
      minOrder: Number(newPromo.minOrder) || 0,
      startsAt: newPromo.startsAt
        ? new Date(newPromo.startsAt + "T00:00:00").getTime()
        : null,
      expiresAt: newPromo.expiresAt
        ? new Date(newPromo.expiresAt + "T23:59:59").getTime()
        : null,
      active: true,
    });
    setNewPromo({
      code: "",
      type: "percentage",
      value: "",
      minOrder: "",
      startsAt: "",
      expiresAt: "",
      active: true,
    });
    notify("✓ Promo code created!");
  }

  async function togglePromo(id, current) {
    await updateDoc(doc(db, "promoCodes", id), { active: !current });
  }

  async function openPromoToAll(id) {
    await updateDoc(doc(db, "promoCodes", id), { audienceUids: [] });
    notify("✓ This code is now open to everyone");
  }

  async function deletePromo(id) {
    await deleteDoc(doc(db, "promoCodes", id));
    notify("✓ Promo deleted");
  }

  function toggleWishlist(productId) {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId],
    );
  }

  // All possible order statuses
  const ORDER_STATUSES = [
    {
      value: "processing",
      label: "🔄 Processing",
      color: "#E65100",
      bg: "rgba(255,243,224,0.9)",
    },
    {
      value: "in_packaging",
      label: "📦 In Packaging",
      color: "#1565C0",
      bg: "rgba(227,242,253,0.9)",
    },
    {
      value: "shipped",
      label: "🚚 Shipped",
      color: "#6A1B9A",
      bg: "rgba(237,231,246,0.9)",
    },
    {
      value: "delivered",
      label: "✅ Delivered",
      color: "#2E7D32",
      bg: "rgba(232,245,233,0.9)",
    },
    {
      value: "payment_due",
      label: "💳 Payment Due",
      color: "#C62828",
      bg: "rgba(255,235,238,0.9)",
    },
    {
      value: "cancelled",
      label: "❌ Cancelled",
      color: "#757575",
      bg: "rgba(245,245,245,0.9)",
    },
    {
      value: "pending_payment",
      label: "⏳ Pending Pay",
      color: "#E65100",
      bg: "rgba(255,243,224,0.9)",
    },
  ];

  async function updateOrderStatus(orderId, newStatus) {
    try {
      if (newStatus === "cancelled") {
        const oSnap = await getDoc(doc(db, "orders", orderId));
        if (oSnap.exists() && oSnap.data().status !== "cancelled") {
          const ob = writeBatch(db);
          (oSnap.data().items || []).forEach(item => {
            if (item.id) ob.update(doc(db,"products",item.id),{stock:increment(item.qty||1)});
          });
          ob.update(doc(db,"orders",orderId),{status:"cancelled",updatedAt:serverTimestamp(),stockRestored:true});
          await ob.commit();
          notify("✓ Order cancelled — stock restored automatically.");
          return;
        }
      }
      const oRef = await getDoc(doc(db,"orders",orderId));
      await updateDoc(doc(db, "orders", orderId), {
        status: newStatus,
        updatedAt: serverTimestamp(),
      });
      // Notify customer
      if (oRef.exists() && oRef.data().userId) {
        const STATUS_MSGS = {
          processing: "✅ Your order has been confirmed!",
          in_packaging: "📦 Your order is being packaged.",
          shipped: "🚚 Your order is on the way!",
          delivered: "🎉 Your order has been delivered!",
          cancelled: "❌ Your order has been cancelled.",
        };
        const msg = STATUS_MSGS[newStatus];
        if (msg) await createNotification("user", oRef.data().userId, "order_update", "Order Update", msg, "profile");
      }
      notify("✓ Order status updated to: " + newStatus.replace("_", " "));
    } catch(e) { notify("⚠ " + e.message); }
  }

  async function clearDashboard() {
    if (
      !window.confirm(
        "Clear dashboard stats? This won't delete orders, just resets the static chart data.",
      )
    )
      return;
    notify("✓ Dashboard cleared");
  }

  async function handleCheckout() {
    if (!customer.name) {
      notify("⚠ Please enter your name");
      return;
    }
    if (!customer.phone || !validatePhone(customer.phone)) {
      notify("⚠ Enter valid BD phone: 01XXXXXXXXX");
      return;
    }
    if (customer.email && !validateEmail(customer.email)) {
      notify("⚠ Enter a valid email address");
      return;
    }
    if (
      !customer.district ||
      !customer.area ||
      !customer.thana ||
      !customer.postOffice ||
      !customer.houseRoad
    ) {
      notify("⚠ Please complete all address fields");
      return;
    }
    const dc = deliveryCharge();
    const disc = promoApplied ? promoApplied.discount : 0;
    const total = cartTotal + dc - disc;
    const orderData = {
      customer,
      customerEmail: customer.email||"",
      customerPhone: customer.phone||"",
      userId: user ? user.uid : "",
      items: cart.map((i) => ({
        id: i.product.id,
        name: i.product.name,
        qty: i.qty,
        price: i.product.price,
      })),
      subtotal: cartTotal,
      deliveryCharge: dc,
      discount: disc,
      promoCode: promoApplied?.code || "",
      total,
      paymentMethod: payMethod,
      createdAt: serverTimestamp(),
    };

    if (payMethod === "cod") {
      if (dc === 150) {
        notify(
          "⚠ Outside Dhaka orders must pay online. Please select Online Payment.",
        );
        return;
      }
      // Batch: create order + deduct stock atomically
      const batch = writeBatch(db);
      const orderRef = doc(collection(db, "orders"));
      batch.set(orderRef, { ...orderData, status: "processing" });
      for (const item of cart) {
        batch.update(doc(db, "products", item.product.id), {
          stock: increment(-item.qty),
        });
      }
      await batch.commit();
      setCart([]);
      setCheckoutModal(false);
      setPromoApplied(null);
      setPromoCode("");
      // Refresh customer orders
      try {
        const ordQ = query(
          collection(db, "orders"),
          where("customer.email", "==", customer.email),
        );
        const ordSnap = await getDocs(ordQ);
        setMyOrders(ordSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (e) {}
      sendOrderEmail("cod",{email:customer.email,name:customer.name,total,items:(cart.map(i=>i.product.name+"×"+i.qty).join(", ")),paymentMethod:"Cash on Delivery"});
      await createNotification("admin","","order","🛒 New Order!","COD order from "+customer.name+" — ৳"+total,"orders");
      setOrderSuccessMsg({type:"cod"});
      return;
    }

    // Mobile payment (bKash/Nagad/Rocket)
    if (!transactionId.trim()) {
      notify("⚠ Please send payment first, then enter Transaction ID");
      return;
    }
    if (transactionId.trim().length < 6) {
      notify("⚠ Transaction ID too short. Please check again.");
      return;
    }
    setPayLoading(true);
    try {
      const ob = writeBatch(db);
      const oRef = doc(collection(db, "orders"));
      ob.set(oRef, { ...orderData, status:"pending_payment", transactionId:transactionId.trim(), paymentGateway:selectedGateway });
      for (const item of cart) {
        if (item.product?.id) ob.update(doc(db,"products",item.product.id),{stock:increment(-item.qty)});
      }
      await ob.commit();
      if (user && user.uid) {
        await setDoc(
          doc(db, "customers", user.uid),
          {
            name: customer.name,
            phone: customer.phone,
            email: customer.email || "",
            district: customer.district,
            area: customer.area,
            thana: customer.thana,
            postOffice: customer.postOffice,
            houseRoad: customer.houseRoad,
            updatedAt: serverTimestamp(),
          },
          { merge: true },
        );
      }
      setCart([]);
      setCheckoutModal(false);
      setPromoApplied(null);
      setPromoCode("");
      const usedTxId = transactionId.trim();
      setTransactionId("");
      // Refresh customer orders
      try {
        const ordQ = query(
          collection(db, "orders"),
          where("customer.email", "==", customer.email),
        );
        const ordSnap = await getDocs(ordQ);
        setMyOrders(ordSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (e) {}
      sendOrderEmail("online",{email:customer.email,name:customer.name,total,items:(cart.map(i=>i.product.name+"×"+i.qty).join(", ")),paymentMethod:selectedGateway,gateway:selectedGateway});
      await createNotification("admin","","order","📱 New Online Order!","Payment via "+selectedGateway+" from "+customer.name+" — ৳"+total+" (TX: "+usedTxId+")","orders");
      setOrderSuccessMsg({type:"online", gateway:selectedGateway});
    } catch (e) {
      notify("⚠ " + e.message);
    }
    setPayLoading(false);
  }

  /* ── Categories (built-in + the ones the admin added) ── */
  const customCatList = catCfg.categories;
  const allCatKeys = [...BUILTIN_CAT_KEYS, ...customCatList.map((cc) => cc.name)];
  const isCustomCat = (k) => customCatList.some((cc) => cc.name === k);
  const subsFor = (k) => subsForCategory(k, catCfg);
  const clothingGroups = clothingGroupsFor(catCfg);
  const catEmojiOf = (k) =>
    ({ jewelry: "💍", crafts: "🏺", clothing: "👗" }[k]) ||
    (customCatList.find((cc) => cc.name === k) || {}).emoji || "🛍";
  const groupNamesOf = (k) => (k === "clothing" ? [] : Object.keys(groupsOf(k, catCfg)));
  const typeFilter = typeSel.cat === catFilter ? typeSel.type : "all";
  const shopSubs = (k) => {
    const g = groupsOf(k, catCfg)[typeFilter];
    return typeFilter !== "all" && g ? g : subsFor(k);
  };
  const subPill = (active) => ({
    background: active ? "rgba(109,58,117,0.15)" : GLASS,
    color: active ? PRIMARY : MED,
    border: active ? "1px solid rgba(109,58,117,0.4)" : "1px solid rgba(255,255,255,0.5)",
    padding: "4px 14px", borderRadius: 15, cursor: "pointer", fontSize: 12, fontFamily: "inherit", fontWeight: 600,
  });
  const renderMenuGroups = (key) => groupNamesOf(key).map((g) => (
    <div key={"g-" + g}>
      <button
        onClick={() => { setCatFilter(key); setTypeSel({ cat: key, type: g }); setSubFilter("all"); setTab("shop"); setMobileMenu(false); }}
        style={{ width: "100%", textAlign: "left", padding: "8px 18px", background: "transparent", border: "none", cursor: "pointer", fontSize: 12, fontWeight: 700, color: PRIMARY, fontFamily: "inherit" }}
      >▸ {g}</button>
      {groupsOf(key, catCfg)[g].map((s) => (
        <button key={s}
          onClick={() => { setCatFilter(key); setTypeSel({ cat: key, type: g }); setSubFilter(s); setTab("shop"); setMobileMenu(false); }}
          style={{ width: "100%", textAlign: "left", padding: "6px 18px 6px 34px", background: "transparent", border: "none", cursor: "pointer", fontSize: 12, color: MED, fontFamily: "inherit" }}
        >{s}</button>
      ))}
    </div>
  ));
  const promoTargets = [
    ...PROMO_TARGETS.slice(0, 4),
    ...customCatList.map((cc) => ({ value: cc.name, label: cc.name })),
    ...PROMO_TARGETS.slice(4),
  ];

  async function persistCatCfg(next, okMsg) {
    try {
      // no "merge": we always write the whole block, so removed items really disappear
      await setDoc(doc(db, "settings", "categories"), {
        categories: next.categories, extraSubs: next.extraSubs,
        extraGroups: next.extraGroups, images: next.images, updatedAt: serverTimestamp(),
      });
      setCatCfg(next);
      if (okMsg) notify(okMsg);
      return true;
    } catch (e) {
      notify("⚠ " + e.message);
      return false;
    }
  }
  async function addCategory() {
    const problem = categoryNameProblem(catForm.name, catCfg);
    if (problem) { notify("⚠ " + problem); return; }
    const subs = catForm.subs.split(",").map((s) => s.trim()).filter(Boolean);
    const typeNames = uniqList(catForm.types.split(",").map((s) => s.trim()).filter(Boolean));
    const bad = typeNames.map((tn) => groupProblem(tn, "__new__", { categories: [], extraGroups: {} })).find(Boolean);
    if (bad) { notify("⚠ " + bad); return; }
    const groups = {};
    typeNames.forEach((tn) => { groups[tn] = subs; }); // each type starts with the same subcategories
    const ok = await persistCatCfg(
      cfgAddCategory(catCfg, { name: catForm.name, emoji: catForm.emoji.trim() || "🛍", subs, groups }),
      "✓ Category “" + catForm.name.trim() + "” added"
    );
    if (ok) setCatForm({ name: "", emoji: "🛍", subs: "", types: "" });
  }
  async function addSubcategory(slot) {
    const parts = (subDraft[slot] || "").split(",").map((s) => s.trim()).filter(Boolean);
    if (parts.length === 0) return;
    const ok = await persistCatCfg(cfgAddSubs(catCfg, slot, parts), "✓ Added");
    if (ok) setSubDraft((prev) => ({ ...prev, [slot]: "" }));
  }
  async function addGroup(key) {
    const d = groupDraft[key] || {};
    const names = uniqList(String(d.name || "").split(",").map((s) => s.trim()).filter(Boolean));
    if (names.length === 0) return;
    let next = catCfg;
    const startWith = d.copy === false ? [] : subsFor(key);
    for (const n of names) {
      const problem = groupProblem(n, key, next);
      if (problem) { notify("⚠ " + problem); return; }
      next = cfgAddGroup(next, key, n, startWith);
    }
    const ok = await persistCatCfg(next, "✓ Type added");
    if (ok) setGroupDraft((prev) => ({ ...prev, [key]: { ...(prev[key] || {}), name: "" } }));
  }
  async function removeGroup(key, group) {
    const n = groupInUse(products, key, group);
    if (n > 0) { notify("⚠ " + n + " product(s) are in the type “" + group + "”. Change those products first."); return; }
    if (!window.confirm("Remove the type “" + group + "”?")) return;
    if (typeSel.cat === key && typeSel.type === group) setTypeSel({ cat: key, type: "all" });
    await persistCatCfg(cfgRemoveGroup(catCfg, key, group), "✓ Type removed");
  }
  async function handleCatImageFile(key, file, inputEl) {
    if (inputEl) inputEl.value = "";
    if (!file) return;
    if (!/^image\//.test(file.type || "")) { notify("⚠ Please choose a picture file"); return; }
    if (file.size > 5 * 1024 * 1024) { notify("⚠ That picture is over 5 MB. Please choose a smaller one"); return; }
    if (!imgbbKey()) { notify("⚠ Upload is not set up yet. Paste an image link instead (see the note in the window)"); return; }
    setUploadingCat(key);
    try {
      const url = await uploadImageToImgBB(file);
      await persistCatCfg(cfgSetImage(catCfg, key, url), "✓ Banner picture updated");
    } catch (e) {
      notify("⚠ Upload failed: " + e.message);
    }
    setUploadingCat("");
  }
  async function saveCatImageLink(key) {
    const url = (imgDraft[key] || "").trim();
    if (!/^https?:\/\//i.test(url)) { notify("⚠ The link must start with https://"); return; }
    const ok = await persistCatCfg(cfgSetImage(catCfg, key, url), "✓ Banner picture updated");
    if (ok) setImgDraft((prev) => ({ ...prev, [key]: "" }));
  }
  async function removeSubcategory(slot, sub) {
    const n = subInUse(products, slot, sub);
    if (n > 0) { notify("⚠ " + n + " product(s) use “" + sub + "”. Change those products first."); return; }
    await persistCatCfg(cfgRemoveSub(catCfg, slot, sub), "✓ Removed");
  }
  async function removeCategory(name) {
    const n = products.filter((p) => p.category === name).length;
    if (n > 0) { notify("⚠ " + n + " product(s) are in “" + name + "”. Move or delete them first."); return; }
    if (!window.confirm("Delete the category “" + name + "”?")) return;
    if (catFilter === name) setCatFilter("all");
    await persistCatCfg(cfgDeleteCategory(catCfg, name), "✓ Category deleted");
  }

  /* ── Sub-category helpers ── */
  function getSubOptions(cat, cg, tg) {
    if (cat === "clothing") return cg ? clothingGroups[cg] || [] : [];
    if (tg && groupsOf(cat, catCfg)[tg]) return groupsOf(cat, catCfg)[tg];
    return subsFor(cat); // jewelry, crafts and the categories the admin added
  }

  function getDisplayPrice(product, selPieceArg) {
    if (selPieceArg && product.packOptions && product.packOptions.length > 0) {
      const opt = product.packOptions.find((o) => o.label === selPieceArg);
      if (opt) return opt.price;
    }
    return product.price;
  }

  /* ── Photo URL helpers ── */
  function updatePhotoUrl(arr, i, val, setter) {
    const next = [...arr];
    next[i] = val;
    setter((p) => ({ ...p, imageUrls: next, imageUrl: next[0] || "" }));
  }
  function removePhoto(arr, i, setter) {
    const next = arr.filter((_, idx) => idx !== i);
    setter((p) => ({ ...p, imageUrls: next, imageUrl: next[0] || "" }));
  }
  function addPhotoSlot(arr, setter) {
    setter((p) => ({ ...p, imageUrls: [...arr, ""] }));
  }

  /* ── Render ─────────────────────────────────────────────────────── */
  return (
    <div
      style={{
        fontFamily: "'Hind Siliguri','Segoe UI',Arial,sans-serif",
        background:
          "#FFF9FB",
        minHeight: "100vh",
        color: DARK,
      }}
    >
      {/* ══ SIDE MENU DRAWER ══ */}
      {mobileMenu && (
        <div
          onClick={() => setMobileMenu(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(10,0,20,0.6)",
            zIndex: 300,
            backdropFilter: "blur(3px)",
          }}
        />
      )}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          bottom: 0,
          width: 300,
          background: "#FFF",
          zIndex: 301,
          transform: mobileMenu ? "translateX(0)" : "translateX(-100%)",
          transition: "transform 0.35s cubic-bezier(0.4,0,0.2,1)",
          boxShadow: mobileMenu ? "8px 0 40px rgba(0,0,0,0.2)" : "none",
          display: "flex",
          flexDirection: "column",
          overflowY: "auto",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "20px 20px 16px",
            borderBottom: `1px solid rgba(109,58,117,0.12)`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <img
              src="/logo.jpg"
              alt="logo"
              style={{
                width: 36,
                height: 36,
                borderRadius: "50%",
                objectFit: "cover",
                border: `1.5px solid rgba(109,58,117,0.3)`,
              }}
            />
            <div
              style={{
                fontSize: 16,
                fontWeight: 900,
                background: GRAD,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              কাঁকনবালা
            </div>
          </div>
          <button
            onClick={() => setMobileMenu(false)}
            style={{
              background: "none",
              border: "none",
              fontSize: 22,
              cursor: "pointer",
              color: DARK,
              lineHeight: 1,
            }}
          >
            ✕
          </button>
        </div>

        {/* Menu items */}
        <div style={{ flex: 1, padding: "8px 0" }}>
          {/* Home */}
          {[
            ["home", "🏠 Home"],
            ["shop", "🛍 Shop"],
            ["collections", "📦 Collections"],
            ["wishlist", "❤️ Wishlist"],
            ["notifications", "🔔 Notifications"],
          ].map(([key, label]) => (
            <button
              key={key}
              onClick={() => {
                setTab(key);
                setMobileMenu(false);
              }}
              style={{
                width: "100%",
                textAlign: "left",
                padding: "13px 22px",
                background:
                  tab === key ? "rgba(109,58,117,0.06)" : "transparent",
                border: "none",
                cursor: "pointer",
                fontSize: 14,
                fontWeight: tab === key ? 700 : 500,
                color: tab === key ? PRIMARY : DARK,
                fontFamily: "inherit",
                borderLeft:
                  tab === key
                    ? `3px solid ${PRIMARY}`
                    : "3px solid transparent",
                transition: "all 0.15s",
              }}
            >
              {label}
            </button>
          ))}

          <div
            style={{
              height: 1,
              background: "rgba(109,58,117,0.1)",
              margin: "8px 20px",
            }}
          />

          {/* Collections expandable */}
          <div style={{ padding: "4px 0" }}>
            <div
              style={{
                padding: "10px 22px 6px",
                fontSize: 10,
                color: LIGHT,
                fontWeight: 700,
                letterSpacing: 2,
                textTransform: "uppercase",
              }}
            >
              Shop by Category
            </div>

            {/* Jewelry */}
            <div>
              <button
                onClick={() =>
                  setExpandedMenu((e) => (e === "jewelry" ? null : "jewelry"))
                }
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: "11px 22px",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  fontSize: 13,
                  fontWeight: 600,
                  color: DARK,
                  fontFamily: "inherit",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span>💍 Jewelry / গহনা</span>
                <span
                  style={{
                    fontSize: 12,
                    transition: "transform 0.2s",
                    transform:
                      expandedMenu === "jewelry"
                        ? "rotate(90deg)"
                        : "rotate(0deg)",
                  }}
                >
                  ›
                </span>
              </button>
              {expandedMenu === "jewelry" && (
                <div
                  style={{
                    background: "rgba(109,58,117,0.03)",
                    borderLeft: `2px solid rgba(109,58,117,0.15)`,
                    marginLeft: 22,
                  }}
                >
                  {subsFor("jewelry").map((s) => (
                    <button
                      key={s}
                      onClick={() => {
                        setCatFilter("jewelry");
                        setSubFilter(s);
                        setTab("shop");
                        setMobileMenu(false);
                      }}
                      style={{
                        width: "100%",
                        textAlign: "left",
                        padding: "8px 18px",
                        background: "transparent",
                        border: "none",
                        cursor: "pointer",
                        fontSize: 12,
                        color: MED,
                        fontFamily: "inherit",
                        transition: "color 0.15s",
                      }}
                      onMouseEnter={(e) => (e.target.style.color = PRIMARY)}
                      onMouseLeave={(e) => (e.target.style.color = MED)}
                    >
                      {s}
                    </button>
                  ))}
                  {renderMenuGroups("jewelry")}
                </div>
              )}
            </div>

            {/* Crafts */}
            <div>
              <button
                onClick={() =>
                  setExpandedMenu((e) => (e === "crafts" ? null : "crafts"))
                }
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: "11px 22px",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  fontSize: 13,
                  fontWeight: 600,
                  color: DARK,
                  fontFamily: "inherit",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span>🏺 Crafts / ক্রাফট</span>
                <span
                  style={{
                    fontSize: 12,
                    transition: "transform 0.2s",
                    transform:
                      expandedMenu === "crafts"
                        ? "rotate(90deg)"
                        : "rotate(0deg)",
                  }}
                >
                  ›
                </span>
              </button>
              {expandedMenu === "crafts" && (
                <div
                  style={{
                    background: "rgba(78,41,88,0.03)",
                    borderLeft: `2px solid rgba(78,41,88,0.15)`,
                    marginLeft: 22,
                  }}
                >
                  {subsFor("crafts").map((s) => (
                    <button
                      key={s}
                      onClick={() => {
                        setCatFilter("crafts");
                        setSubFilter(s);
                        setTab("shop");
                        setMobileMenu(false);
                      }}
                      style={{
                        width: "100%",
                        textAlign: "left",
                        padding: "8px 18px",
                        background: "transparent",
                        border: "none",
                        cursor: "pointer",
                        fontSize: 12,
                        color: MED,
                        fontFamily: "inherit",
                      }}
                      onMouseEnter={(e) => (e.target.style.color = PURPLE)}
                      onMouseLeave={(e) => (e.target.style.color = MED)}
                    >
                      {s}
                    </button>
                  ))}
                  {renderMenuGroups("crafts")}
                </div>
              )}
            </div>

            {/* Clothing */}
            <div>
              <button
                onClick={() =>
                  setExpandedMenu((e) => (e === "clothing" ? null : "clothing"))
                }
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: "11px 22px",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  fontSize: 13,
                  fontWeight: 600,
                  color: DARK,
                  fontFamily: "inherit",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span>👗 Clothing / পোশাক</span>
                <span
                  style={{
                    fontSize: 12,
                    transition: "transform 0.2s",
                    transform:
                      expandedMenu === "clothing"
                        ? "rotate(90deg)"
                        : "rotate(0deg)",
                  }}
                >
                  ›
                </span>
              </button>
              {expandedMenu === "clothing" && (
                <div
                  style={{
                    background: "rgba(249,168,37,0.04)",
                    borderLeft: `2px solid rgba(249,168,37,0.3)`,
                    marginLeft: 22,
                  }}
                >
                  {Object.entries(clothingGroups).map(([group, subs]) => (
                    <div key={group}>
                      <button
                        onClick={() =>
                          setExpandedMenu((e) => (e === group ? null : group))
                        }
                        style={{
                          width: "100%",
                          textAlign: "left",
                          padding: "8px 18px",
                          background: "transparent",
                          border: "none",
                          cursor: "pointer",
                          fontSize: 12,
                          fontWeight: 700,
                          color: "#B8860B",
                          fontFamily: "inherit",
                          display: "flex",
                          justifyContent: "space-between",
                        }}
                      >
                        <span>
                          {group === "Women"
                            ? "👩 Women"
                            : group === "Men"
                              ? "👨 Men"
                              : "👶 Child"}
                        </span>
                        <span style={{ fontSize: 11 }}>
                          {expandedMenu === group ? "▲" : "▼"}
                        </span>
                      </button>
                      {expandedMenu === group && (
                        <div style={{ paddingLeft: 12 }}>
                          {subs.map((s) => (
                            <button
                              key={s}
                              onClick={() => {
                                setCatFilter("clothing");
                                setClothingGroup(group);
                                setSubFilter(s);
                                setTab("shop");
                                setMobileMenu(false);
                                setExpandedMenu(null);
                              }}
                              style={{
                                width: "100%",
                                textAlign: "left",
                                padding: "7px 18px",
                                background: "transparent",
                                border: "none",
                                cursor: "pointer",
                                fontSize: 11,
                                color: MED,
                                fontFamily: "inherit",
                              }}
                              onMouseEnter={(e) =>
                                (e.target.style.color = "#B8860B")
                              }
                              onMouseLeave={(e) => (e.target.style.color = MED)}
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Categories added by the admin */}
            {customCatList.map((cc) => (
              <div key={cc.name}>
                <button
                  onClick={() => setExpandedMenu((e) => (e === "cat:" + cc.name ? null : "cat:" + cc.name))}
                  style={{ width: "100%", textAlign: "left", padding: "11px 22px", background: "transparent", border: "none", cursor: "pointer", fontSize: 13, fontWeight: 600, color: DARK, fontFamily: "inherit", display: "flex", justifyContent: "space-between", alignItems: "center" }}
                >
                  <span>{cc.emoji} {cc.name}</span>
                  <span style={{ fontSize: 12, transition: "transform 0.2s", transform: expandedMenu === "cat:" + cc.name ? "rotate(90deg)" : "rotate(0deg)" }}>›</span>
                </button>
                {expandedMenu === "cat:" + cc.name && (
                  <div style={{ background: "rgba(109,58,117,0.03)", borderLeft: "2px solid rgba(109,58,117,0.15)", marginLeft: 22 }}>
                    {["", ...cc.subs].map((s) => (
                      <button
                        key={s || "__all"}
                        onClick={() => { setCatFilter(cc.name); setSubFilter(s || "all"); setTab("shop"); setMobileMenu(false); }}
                        style={{ width: "100%", textAlign: "left", padding: "8px 18px", background: "transparent", border: "none", cursor: "pointer", fontSize: 12, color: MED, fontFamily: "inherit" }}
                      >
                        {s || "All " + cc.name}
                      </button>
                    ))}
                    {renderMenuGroups(cc.name)}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div
            style={{
              height: 1,
              background: "rgba(109,58,117,0.1)",
              margin: "8px 20px",
            }}
          />

          <button
            onClick={() => setLang((l) => (l === "en" ? "bn" : "en"))}
            style={{ width: "100%", textAlign: "left", padding: "11px 22px", background: "transparent", border: "none", cursor: "pointer", fontSize: 13, fontWeight: 600, color: DARK, fontFamily: "inherit" }}
          >
            🌐 {lang === "en" ? "বাংলায় দেখুন" : "View in English"}
          </button>

          {/* About & Contact */}
          <button
            onClick={() => {
              setTab("home");
              setMobileMenu(false);
              setTimeout(
                () =>
                  document
                    .getElementById("about")
                    ?.scrollIntoView({ behavior: "smooth" }),
                300,
              );
            }}
            style={{
              width: "100%",
              textAlign: "left",
              padding: "13px 22px",
              background: "transparent",
              border: "none",
              cursor: "pointer",
              fontSize: 14,
              fontWeight: 500,
              color: DARK,
              fontFamily: "inherit",
            }}
          >
            🌸 About Us
          </button>
          <a
            href="https://wa.me/8801920895985"
            target="_blank"
            rel="noreferrer"
            style={{
              display: "block",
              padding: "13px 22px",
              textDecoration: "none",
              fontSize: 14,
              fontWeight: 500,
              color: DARK,
            }}
          >
            📱 WhatsApp Us
          </a>
          <a
            href="mailto:kakonbala.official@gmail.com"
            style={{
              display: "block",
              padding: "13px 22px",
              textDecoration: "none",
              fontSize: 14,
              fontWeight: 500,
              color: DARK,
            }}
          >
            📧 Email Us
          </a>
        </div>

        {/* Auth at bottom */}
        <div
          style={{
            borderTop: `1px solid rgba(109,58,117,0.12)`,
            padding: "16px 22px",
          }}
        >
          {user ? (
            <div>
              <div style={{ fontSize: 12, color: MED, marginBottom: 8 }}>
                <button
                  onClick={() => {
                    setShowProfile(true);
                    setMobileMenu(false);
                  }}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: "10px 14px",
                    background: "rgba(109,58,117,0.06)",
                    border: "1px solid rgba(109,58,117,0.15)",
                    borderRadius: 10,
                    cursor: "pointer",
                    fontFamily: "inherit",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <span style={{ fontSize: 18 }}>👤</span>
                  <div>
                    <div
                      style={{ fontSize: 12, fontWeight: 700, color: PRIMARY }}
                    >
                      {isAdmin ? "👑 Admin" : user.email.split("@")[0]}
                    </div>
                    <div style={{ fontSize: 10, color: LIGHT }}>My Account</div>
                  </div>
                </button>
              </div>
              <button
                onClick={() => {
                  handleLogout();
                  setMobileMenu(false);
                }}
                style={{
                  width: "100%",
                  padding: "10px",
                  background: "rgba(255,235,238,0.8)",
                  border: `1px solid rgba(198,40,40,0.2)`,
                  color: DANGER,
                  borderRadius: 10,
                  cursor: "pointer",
                  fontSize: 13,
                  fontWeight: 700,
                  fontFamily: "inherit",
                }}
              >
                Logout
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                setShowAuth(true);
                setMobileMenu(false);
              }}
              style={{
                width: "100%",
                padding: "12px",
                ...btn,
                borderRadius: 10,
                fontSize: 14,
              }}
            >
              Login / Sign Up
            </button>
          )}
        </div>
      </div>

      <style>{`
        /* ═══ Responsive layer (phone ≤640 · tablet 641–1023 · laptop 1024–1439 · desktop 1440+ · large 1800+) ═══ */
        *, *::before, *::after { box-sizing: border-box; }
        html { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
        body { overflow-x: hidden; margin: 0; font-size: clamp(14px, 1.1vw, 17px); }
        img { max-width: 100%; }
        input, select, textarea { min-width: 0; max-width: 100%; }
        h1 { font-size: clamp(22px, 5vw, 44px); }
        h2 { font-size: clamp(18px, 3.5vw, 28px); }

        /* page width grows with the screen; the header lines up with the content */
        :root { --kk-w: 1140px; }
        @media (min-width: 1440px) { :root { --kk-w: 1320px; } }
        @media (min-width: 1800px) { :root { --kk-w: 1560px; } }
        @media (min-width: 2300px) { :root { --kk-w: 1900px; } }
        main { max-width: var(--kk-w) !important; }
        .kk-header { padding-left: max(32px, calc((100% - var(--kk-w)) / 2 + 32px)) !important; padding-right: max(32px, calc((100% - var(--kk-w)) / 2 + 32px)) !important; }
        @media (min-width: 1440px) { [style*="minmax(180px, 1fr)"] { grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)) !important; } }

        /* admin tab strip (the long admin menu cannot fit in the header on small screens) */
        .kk-subnav { display: none; }
        .kk-subnav::-webkit-scrollbar { display: none; }
        @media (max-width: 1099px) {
          .kk-nav-admin { display: none !important; }
          .kk-subnav { display: flex; gap: 6px; overflow-x: auto; padding: 8px 14px; background: #FFFFFF; border-bottom: 1px solid #F1E4F1; scrollbar-width: none; -webkit-overflow-scrolling: touch; }
          .kk-subnav button { flex: 0 0 auto; white-space: nowrap; }
        }

        /* windows (checkout, login, product, admin pop-ups…) never exceed the screen */
        [style*="position: fixed"][style*="translate(-50%"] { max-width: calc(100vw - 16px) !important; max-height: calc(100vh - 16px) !important; max-height: calc(100dvh - 16px) !important; }
        [style*="position: fixed"][style*="width: 300px"] { max-width: 86vw !important; }
        [style*="position: fixed"][style*="width: 360px"] { max-width: calc(100vw - 16px) !important; }

        /* tables scroll inside their own box instead of widening the page */
        .kk-tablewrap { overflow-x: auto; -webkit-overflow-scrolling: touch; max-width: 100%; }
        .kk-tablewrap > table { min-width: 560px; }

        /* hero banner */
        .kk-hero { height: clamp(200px, 40vw, 400px) !important; }
        @media (min-width: 1025px) { .kk-hero { height: clamp(340px, 30vw, 520px) !important; } }

        @media (max-width: 900px) { [style*="right: -20px"] { right: 0 !important; } [style*="left: -20px"] { left: 0 !important; } }
        /* an opened order row stays as wide as the screen (not as wide as the whole table) */
        @media (max-width: 900px) {
          .kk-tablewrap td[colspan] > div { position: sticky; left: 0; width: calc(100vw - 56px); max-width: calc(100vw - 56px); }
          .kk-tablewrap td[colspan] [style*="grid-template-columns: 1fr 1fr 1fr"] { grid-template-columns: 1fr !important; }
        }

        /* ── TABLET (641–1023) ── */
        @media (min-width: 641px) and (max-width: 1023px) {
          main { padding: 16px 20px !important; }
          .kk-header { padding-left: 16px !important; padding-right: 16px !important; }
          .kk-hero { height: clamp(260px, 42vw, 360px) !important; }
          .kk-hero-content { padding: 30px 64px !important; max-width: 80% !important; }
          [style*="grid-template-columns: repeat(4, 1fr)"]:not(.kk-stats), [style*="grid-template-columns: repeat(4,1fr)"]:not(.kk-stats) { grid-template-columns: repeat(2, 1fr) !important; }
          .kk-grid-3 { grid-template-columns: repeat(2, 1fr) !important; }
          .kk-reviews, .kk-about, .kk-dash-grid { grid-template-columns: repeat(2, 1fr) !important; }
          [style*="font-size: 9px"], [style*="font-size: 10px"] { font-size: 11px !important; }
        }
        @media (max-width: 760px) {
          /* the product window: picture on top, details below */
          [style*="position: fixed"][style*="translate(-50%"][style*="grid-template-columns: 1fr 1fr"] { grid-template-columns: 1fr !important; }
          [style*="min-height: 500px"] { min-height: 0 !important; border-radius: 20px 20px 0 0 !important; }
          [style*="height: 420px"] { height: min(300px, 70vw) !important; }
        }

        /* ── PHONE (≤640) ── */
        @media (max-width: 640px) {
          main { padding: 10px 12px !important; }
          .kk-header { padding-left: 10px !important; padding-right: 10px !important; height: 56px !important; }
          .kk-nav, .kk-lang, .kk-tagline-text, .kk-user-name { display: none !important; }
          .kk-header img[alt="logo"] { width: 34px !important; height: 34px !important; }
          .kk-brand { font-size: 17px !important; }
          .kk-hright { gap: 4px !important; }
          .kk-icon { width: 34px !important; height: 34px !important; font-size: 15px !important; }
          .kk-bell { padding: 4px !important; }
          .kk-login { padding: 7px 12px !important; }
          .kk-cart-btn { padding: 7px 11px !important; }
          header input[placeholder="Search products..."] { width: 96px !important; }
          /* centered windows use the whole width */
          [style*="position: fixed"][style*="translate(-50%"] { width: calc(100vw - 16px) !important; }
          [style*="position: fixed"][style*="width: 360px"] { width: calc(100vw - 16px) !important; left: 8px !important; right: 8px !important; }
          .kk-modal { width: 100vw !important; max-height: 100vh !important; border-radius: 0 !important; top: 0 !important; left: 0 !important; transform: none !important; }
          /* grids */
          [style*="grid-template-columns: repeat(4, 1fr)"], [style*="grid-template-columns: repeat(4,1fr)"] { grid-template-columns: repeat(2, 1fr) !important; }
          [style*="grid-template-columns: 2fr 1fr"] { grid-template-columns: 1fr !important; }
          [style*="grid-template-columns: 1fr 1fr 1fr"] { grid-template-columns: 1fr 1fr !important; }
          .kk-grid-3 { grid-template-columns: repeat(2, 1fr) !important; gap: 10px !important; }
          .kk-stats { grid-template-columns: repeat(2, 1fr) !important; }
          .kk-reviews, .kk-about { grid-template-columns: 1fr !important; }
          .kk-dash-grid, .kk-why, .kk-features { grid-template-columns: repeat(2, 1fr) !important; }
          /* banner */
          .kk-hero { height: clamp(190px, 54vw, 260px) !important; }
          .kk-hero-arrow { display: none !important; }
          .kk-hero-content { padding: 18px 18px !important; max-width: 100% !important; }
          /* readable text */
          [style*="font-size: 9px"], [style*="font-size: 9.5px"], [style*="font-size: 10px"], [style*="font-size: 10.5px"], [style*="font-size: 11px"] { font-size: 12px !important; }
        }
        @media (max-width: 440px) { .kk-brandtext { display: none !important; } }
        @media (max-width: 340px) { .kk-wish { display: none !important; } }

        /* finger-friendly controls on touch screens */
        @media (pointer: coarse) {
          button:not([style*="padding: 0px"]):not([style*="border-radius: 50%"]):not([aria-label^="Slide"]) { min-height: 36px; min-width: 32px; }
          [style*="width: 28px"][style*="height: 28px"][style*="border-radius: 50%"] { width: 34px !important; height: 34px !important; }
          select, input:not([type="checkbox"]):not([type="radio"]):not([type="file"]):not([type="range"]) { min-height: 38px; }
        }
      `}</style>
      {/* ANNOUNCEMENT BAR */}
      <div
        style={{
          background: GRAD,
          color: "#FFF",
          fontSize: 12,
          fontWeight: 600,
          padding: "7px 0",
          textAlign: "center",
          position: "sticky",
          top: 0,
          zIndex: 60,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            gap: 40,
            animation: "ticker 20s linear infinite",
            whiteSpace: "nowrap",
          }}
        >
          {(announcementText || "🌸 Handmade with Love  •  🚚 Free Delivery in Dhaka over ৳1500  •  🎁 Gift Wrapping Available  •  ✨ New Arrivals Every Week  •  💎 100% Authentic Handmade").split("  •  ").concat((announcementText || "🌸 Handmade with Love  •  🚚 Free Delivery in Dhaka over ৳1500  •  🎁 Gift Wrapping Available  •  ✨ New Arrivals Every Week  •  💎 100% Authentic Handmade").split("  •  ")).map((item,i)=>(
            <span key={i} style={{ marginRight:40 }}>{item}</span>
          ))}
        </div>
        <style>{`@keyframes ticker{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}`}</style>
      </div>

      {/* MAIN HEADER */}
      <header
        className="kk-header"
        style={{
          background: "rgba(255,255,255,0.88)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(109,58,117,0.1)",
          padding: "0 32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 68,
          position: "sticky",
          top: 36,
          zIndex: 50,
          boxShadow: "0 2px 20px rgba(109,58,117,0.08)",
        }}
      >
        {/* Hamburger */}
        <button
          onClick={() => setMobileMenu(true)}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            fontSize: 22,
            color: DARK,
            padding: "4px 8px",
            display: "flex",
            flexDirection: "column",
            gap: 5,
            justifyContent: "center",
            marginRight: 8,
          }}
        >
          <span
            style={{
              display: "block",
              width: 22,
              height: 2,
              background: DARK,
              borderRadius: 2,
            }}
          />
          <span
            style={{
              display: "block",
              width: 22,
              height: 2,
              background: DARK,
              borderRadius: 2,
            }}
          />
          <span
            style={{
              display: "block",
              width: 22,
              height: 2,
              background: DARK,
              borderRadius: 2,
            }}
          />
        </button>

        {/* Logo */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            cursor: "pointer",
          }}
          onClick={() => setTab("home")}
        >
          <img
            src="/logo.jpg"
            alt="logo"
            style={{
              width: 48,
              height: 48,
              borderRadius: "50%",
              border: "2px solid rgba(109,58,117,0.35)",
              objectFit: "cover",
            }}
          />
          <div className="kk-brandtext">
            <div
              className="kk-brand"
              style={{
                fontSize: 20,
                fontWeight: 900,
                background: GRAD,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                lineHeight: 1.1,
              }}
            >
              {t.shopName}
            </div>
            <div
              className="kk-tagline-text"
              style={{
                fontSize: 9,
                color: MED,
                letterSpacing: 1.5,
                textTransform: "uppercase",
              }}
            >
              {t.tagline}
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className={"kk-nav" + (isAdmin ? " kk-nav-admin" : "")} style={{ display: "flex", gap: 2, alignItems: "center" }}>
          {(isAdmin
            ? [
                ["home", "Home"],
                ["shop", "Shop"],
                ["collections", "Collections"],
                ["dashboard", "Dashboard"],
                ["inventory", "Inventory"],
                ["orders", "Orders"],
              ["reviews", "Reviews 🌟"],
              ]
            : [
                ["home", "Home"],
                ["shop", "Shop"],
                ["collections", "Collections"],
              ]
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              style={{
                background: "transparent",
                color: tab === key ? PRIMARY : DARK,
                border: "none",
                padding: "8px 14px",
                cursor: "pointer",
                fontSize: 13,
                fontFamily: "inherit",
                fontWeight: tab === key ? 700 : 500,
                borderBottom:
                  tab === key
                    ? `2px solid ${PRIMARY}`
                    : "2px solid transparent",
                transition: "all 0.2s",
                borderRadius: 0,
              }}
            >
              {label}
            </button>
          ))}
        </nav>

        {/* Right icons */}
        <div className="kk-hright" style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {/* 🔔 Notification Bell */}
          {(
            <button className="kk-bell" onClick={()=>{ if (showNotifPanel) setShowNotifPanel(false); else openNotifPanel(); }}
              style={{ position:"relative",background:"none",border:"none",cursor:"pointer",fontSize:20,padding:"4px 6px",display:"flex",alignItems:"center" }}>
              🔔
              {notifications.filter(isUnread).length>0&&(
                <span style={{ position:"absolute",top:-2,right:-2,background:DANGER,color:"#FFF",borderRadius:"50%",width:16,height:16,fontSize:9,fontWeight:800,display:"flex",alignItems:"center",justifyContent:"center" }}>
                  {notifications.filter(isUnread).length>9?"9+":notifications.filter(isUnread).length}
                </span>
              )}
            </button>
          )}
          {/* Search */}
          {searchOpen ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                background: "rgba(255,255,255,0.9)",
                border: `1.5px solid rgba(109,58,117,0.3)`,
                borderRadius: 20,
                padding: "4px 12px",
              }}
            >
              <span style={{ fontSize: 14 }}>🔍</span>
              <input
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setSearchOpen(false);
                    setSearchQuery("");
                  }
                  if (e.key === "Enter" && searchQuery.trim()) {
                    setTab("shop");
                  }
                }}
                placeholder="Search products..."
                style={{
                  border: "none",
                  outline: "none",
                  background: "transparent",
                  fontSize: 13,
                  width: 160,
                  fontFamily: "inherit",
                  color: DARK,
                }}
              />
              <button
                onClick={() => {
                  setSearchOpen(false);
                  setSearchQuery("");
                }}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: MED,
                  fontSize: 16,
                  lineHeight: 1,
                }}
              >
                ✕
              </button>
            </div>
          ) : (
            <button
              className="kk-icon"
              onClick={() => setSearchOpen(true)}
              style={{
                background: "rgba(255,255,255,0.5)",
                border: `1px solid rgba(109,58,117,0.2)`,
                borderRadius: "50%",
                width: 36,
                height: 36,
                cursor: "pointer",
                fontSize: 16,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              title="Search"
            >
              🔍
            </button>
          )}
          {/* Wishlist */}
          <button
            className="kk-icon kk-wish"
            onClick={() => setTab("wishlist")}
            style={{
              background: "rgba(255,255,255,0.5)",
              border: `1px solid rgba(109,58,117,0.2)`,
              borderRadius: "50%",
              width: 36,
              height: 36,
              cursor: "pointer",
              fontSize: 16,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
            }}
            title="Wishlist"
          >
            ❤️
            {wishlist.length > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: -2,
                  right: -2,
                  background: PRIMARY,
                  color: "#FFF",
                  borderRadius: "50%",
                  width: 16,
                  height: 16,
                  fontSize: 9,
                  fontWeight: 800,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {wishlist.length}
              </span>
            )}
          </button>
          {/* Lang */}
          <button
            className="kk-lang"
            onClick={() => setLang((l) => (l === "en" ? "bn" : "en"))}
            style={{
              background: "rgba(255,255,255,0.5)",
              border: `1px solid rgba(109,58,117,0.2)`,
              borderRadius: 16,
              padding: "5px 12px",
              cursor: "pointer",
              fontSize: 11,
              fontWeight: 700,
              fontFamily: "inherit",
              color: MED,
            }}
          >
            {lang === "en" ? "বাং" : "EN"}
          </button>
          {/* Auth */}
          {user ? (
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span
                className="kk-user-name"
                style={{
                  fontSize: 11,
                  color: MED,
                  maxWidth: 80,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {isAdmin ? "👑" : ""}
                {user.email.split("@")[0]}
              </span>
              <button
                onClick={handleLogout}
                style={{
                  background: "rgba(255,255,255,0.5)",
                  border: `1px solid rgba(109,58,117,0.2)`,
                  color: MED,
                  padding: "5px 12px",
                  borderRadius: 16,
                  cursor: "pointer",
                  fontSize: 11,
                  fontWeight: 600,
                  fontFamily: "inherit",
                }}
              >
                Logout
              </button>
            </div>
          ) : (
            <button
              className="kk-login"
              onClick={() => {
                setShowAuth(true);
                setAuthError("");
              }}
              style={{ ...btn, padding: "7px 16px", fontSize: 12 }}
            >
              Login
            </button>
          )}
          {/* Cart */}
          <button
            className="kk-cart-btn"
            onClick={() => setCartOpen(true)}
            style={{
              ...btn,
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 16px",
              fontSize: 13,
            }}
          >
            🛒{" "}
            {cartCount > 0 && (
              <span
                style={{
                  background: GOLD,
                  color: DARK,
                  borderRadius: 10,
                  padding: "1px 7px",
                  fontSize: 11,
                  fontWeight: 800,
                }}
              >
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>
      {isAdmin && (
        <div className="kk-subnav">
          {[["home","Home"],["shop","Shop"],["collections","Collections"],["dashboard","Dashboard"],["inventory","Inventory"],["orders","Orders"],["reviews","Reviews 🌟"]].map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)}
              style={{ border: "1px solid " + (tab === key ? PRIMARY : "#E8D8E8"), background: tab === key ? PRIMARY : "#FFF", color: tab === key ? "#FFF" : DARK, padding: "7px 16px", borderRadius: 20, fontSize: 13, fontWeight: 600, fontFamily: "inherit", cursor: "pointer" }}>
              {label}
            </button>
          ))}
        </div>
      )}

      {/* TOAST */}
      {notif && (
        <div
          style={{
            position: "fixed",
            top: 80,
            right: 24,
            background: GRAD,
            color: "#FFF",
            padding: "12px 22px",
            borderRadius: 12,
            zIndex: 600,
            fontSize: 13,
            fontWeight: 600,
            boxShadow: "0 4px 20px rgba(109,58,117,0.4)",
          }}
        >
          {notif}
        </div>
      )}

      {/* 🔔 CUSTOMER "WHAT'S NEW" MODAL - stays until closed with the cross */}
      {popupNotifs.length > 0 && !isAdmin && (
        <>
          <div style={{ position: "fixed", inset: 0, background: "rgba(52,24,58,0.65)", zIndex: 450, backdropFilter: "blur(4px)" }} />
          <div style={{
            position: "fixed", top: "50%", left: "50%", transform: "translate(-50%,-50%)",
            width: "min(460px, 94vw)", maxHeight: "85vh", overflowY: "auto",
            background: "#FFF", borderRadius: 22, zIndex: 451,
            boxShadow: "0 24px 80px rgba(109,58,117,0.4)",
          }}>
            <div style={{
              background: GRAD, padding: "18px 22px", display: "flex",
              justifyContent: "space-between", alignItems: "center",
              borderRadius: "22px 22px 0 0", position: "sticky", top: 0,
            }}>
              <div style={{ color: "#FFF", fontSize: 17, fontWeight: 800 }}>
                {popupNotifs.every(n => n.type === "promo" && n.promo)
                  ? (popupNotifs.length > 1 ? "🎁 Special offers for you" : "🎁 Special offer for you")
                  : "🔔 What's new for you"}
              </div>
              <button onClick={closePopupNotifs} aria-label="Close"
                style={{ background: "rgba(255,255,255,0.25)", border: "none", color: "#FFF", width: 34, height: 34, borderRadius: "50%", cursor: "pointer", fontSize: 18, fontWeight: 700 }}>✕</button>
            </div>
            <div style={{ padding: 18 }}>
              {popupNotifs.map(n => (
                n.type === "promo" && n.promo ? (
                  <PromoCard
                    key={n.id}
                    title={n.title}
                    message={n.message}
                    promo={n.promo}
                    codeInfo={promoCodes.find(p => p.code === n.promo.code) || null}
                    inWallet={wallet.includes((n.promo.code || "").toUpperCase())}
                    isGuest={!user}
                    eligible={promoAudienceOk(promoCodes.find(p => p.code === n.promo.code), user && user.uid)}
                    onSave={() => handlePromoCodeTap(n.promo.code)}
                    onCta={(target) => { closePopupNotifs(); goPromoTarget(target); }}
                  />
                ) : (
                <div key={n.id} style={{
                  padding: "14px 16px", marginBottom: 12, borderRadius: 14,
                  background: "rgba(255,249,251,0.9)", border: "1px solid rgba(109,58,117,0.12)",
                  borderLeft: `5px solid ${n.type === "order_update" ? "#1565C0" : PRIMARY}`,
                }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: DARK, marginBottom: 4 }}>
                    {n.type === "order_update" ? "📦 " : "🎟 "}{n.title}
                  </div>
                  <div style={{ fontSize: 13, color: MED, lineHeight: 1.6 }}>{n.message}</div>
                  <div style={{ fontSize: 10, color: LIGHT, marginTop: 6 }}>
                    {n.createdAt && n.createdAt.seconds ? new Date(n.createdAt.seconds * 1000).toLocaleString("en-BD") : ""}
                  </div>
                </div>
                )
              ))}
            </div>
          </div>
        </>
      )}

      {/* 🔔 NOTIFICATION POPUP */}
      {notifToast && (
        <div
          onClick={() => { openNotifPanel(); setNotifToast(null); }}
          style={{
            position: "fixed", top: 80, right: 16, width: "min(340px, calc(100vw - 32px))",
            background: "#FFF", borderRadius: 14, zIndex: 350, cursor: "pointer",
            padding: "14px 16px", borderLeft: `5px solid ${PRIMARY}`,
            boxShadow: "0 8px 32px rgba(109,58,117,0.35)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: DARK }}>🔔 {notifToast.title}</div>
            <button onClick={(e) => { e.stopPropagation(); setNotifToast(null); }}
              style={{ background: "none", border: "none", cursor: "pointer", color: MED, fontSize: 14 }}>✕</button>
          </div>
          <div style={{ fontSize: 12, color: MED, marginTop: 4, lineHeight: 1.5 }}>{notifToast.message}</div>
        </div>
      )}

      <main
        style={{
          padding: "28px 32px",
          maxWidth: 1140,
          margin: "0 auto",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* HOME TAB */}
        {tab === "home" && (
          <div>
            {/* ── HERO SLIDER ── */}
            <div style={{ marginBottom:0,position:"relative" }}>
              <div style={{ background:"rgba(255,255,255,0.95)",backdropFilter:"blur(20px)",padding:"16px 20px",borderRadius:"20px 20px 0 0",border:"1px solid rgba(109,58,117,0.1)",borderBottom:"none" }}>
                <div style={{ display:"flex",gap:0,borderRadius:14,overflow:"hidden",border:`2px solid ${PRIMARY}`,boxShadow:`0 4px 20px rgba(109,58,117,0.2)` }}>
                  <select onChange={e=>{setCatFilter(e.target.value);setSubFilter("all");if(e.target.value!=="all")setTab("shop");}} style={{ padding:"13px 14px",border:"none",borderRight:`1px solid rgba(109,58,117,0.2)`,background:"rgba(109,58,117,0.06)",color:DARK,fontSize:13,fontFamily:"inherit",fontWeight:600,cursor:"pointer",outline:"none",minWidth:130 }}>
                    <option value="all">All Items</option>
                    <option value="jewelry">💍 Jewelry</option>
                    <option value="crafts">🏺 Crafts</option>
                    <option value="clothing">👗 Clothing</option>
                    {customCatList.map((cc) => (<option key={cc.name} value={cc.name}>{cc.emoji} {cc.name}</option>))}
                  </select>
                  <input value={searchQuery} onChange={e=>setSearchQuery(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&searchQuery.trim())setTab("shop");}} placeholder="Search products, categories, styles..." style={{ flex:1,padding:"13px 16px",border:"none",outline:"none",fontSize:14,fontFamily:"inherit",background:"#FFF",color:DARK }} />
                  <button onClick={()=>{if(searchQuery.trim())setTab("shop");}} style={{ ...btn,borderRadius:0,padding:"13px 24px",fontSize:14,boxShadow:"none" }}>🔍 Search</button>
                </div>
                <div style={{ display:"flex",gap:8,marginTop:10,flexWrap:"wrap",alignItems:"center" }}>
                  <span style={{ fontSize:11,color:LIGHT,fontWeight:600 }}>Popular:</span>
                  {["Bangles","Mandala","Saree","Rings","Earrings","Canvas Paint"].map(tag=>(
                    <button key={tag} onClick={()=>{setSearchQuery(tag);setTab("shop");}} style={{ fontSize:11,color:PRIMARY,background:"rgba(109,58,117,0.06)",border:"1px solid rgba(109,58,117,0.15)",borderRadius:20,padding:"3px 10px",cursor:"pointer",fontFamily:"inherit",fontWeight:600 }}>{tag}</button>
                  ))}
                </div>
              </div>
              <div className="kk-hero" onTouchStart={(e)=>{heroTouch.current=e.touches[0].clientX;}} onTouchEnd={(e)=>{const dx=e.changedTouches[0].clientX-heroTouch.current;if(Math.abs(dx)>40)setHeroSlide((s)=>(s+(dx<0?1:heroSlides.length-1))%heroSlides.length);}} style={{ position:"relative",overflow:"hidden",height:400,borderRadius:"0 0 20px 20px",boxShadow:"0 12px 40px rgba(109,58,117,0.2)" }}>
                {heroSlides.map((slide,i)=>{
                  const theme = resolveTheme(slide.theme);
                  const active = heroSlide === i;
                  const code = slide.promoCode ? slide.promoCode.toUpperCase() : "";
                  const layer = { position:"absolute",inset:0,zIndex:active?2:1,opacity:active?1:0,transition:"opacity 0.7s ease",pointerEvents:active?"auto":"none" };
                  if (slideIsPictureOnly(slide)) {
                    // the picture already carries its own words: show all of it, nothing on top
                    const go = slide.btn1Target && slide.btn1Target !== "none" ? slide.btn1Target : "";
                    return (
                      <div key={i} onClick={go ? ()=>goPromoTarget(go) : undefined} style={{ ...layer, cursor: go ? "pointer" : "default", background:"#1a0a24" }}>
                        <img src={slide.image} alt="" aria-hidden="true" style={{ position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover",filter:"blur(18px)",transform:"scale(1.12)",opacity:0.55 }}/>
                        <img src={slide.image} alt={slide.headline || "Banner"} style={{ position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"contain" }}/>
                      </div>
                    );
                  }
                  return (
                  <div key={i} style={layer}>
                    {slide.image
                      ? <img src={slide.image} alt="" style={{ position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover",objectPosition:"center" }}/>
                      : <div style={{ position:"absolute",inset:0,background:"linear-gradient(135deg,"+theme.a+","+theme.b+")" }}/>
                    }
                    <div style={{ position:"absolute",inset:0,background:"linear-gradient(90deg,rgba(52,24,58,0.75) 0%,rgba(52,24,58,0.3) 55%,transparent 100%)" }}/>
                    <div className="kk-hero-content" style={{ position:"relative",zIndex:2,padding:"50px 72px",height:"100%",display:"flex",flexDirection:"column",justifyContent:"center",maxWidth:"60%" }}>
                      {slide.tagline ? <div style={{ fontSize:11,color:"rgba(255,255,255,0.85)",letterSpacing:3,textTransform:"uppercase",fontWeight:600,marginBottom:10 }}>{slide.tagline}</div> : null}
                      {slide.headline ? <h1 style={{ fontSize:"clamp(22px,4vw,44px)",fontWeight:900,color:"#FFF",lineHeight:1.15,margin:"0 0 6px",textShadow:"0 2px 12px rgba(0,0,0,0.3)" }}>{slide.headline}</h1> : null}
                      {slide.sub ? <h2 style={{ fontSize:"clamp(20px,3.5vw,42px)",fontWeight:900,background:"linear-gradient(90deg,#F4DDF6,#FFF0FA)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",margin:"0 0 20px",lineHeight:1.15 }}>{slide.sub}</h2> : null}
                      {code ? (
                        <button type="button" onClick={()=>handlePromoCodeTap(code)}
                          style={{ alignSelf:"flex-start",marginBottom:18,display:"flex",alignItems:"center",gap:10,padding:"8px 14px",borderRadius:12,border:"2px dashed rgba(255,255,255,0.9)",background:"rgba(255,255,255,0.15)",backdropFilter:"blur(6px)",color:"#FFF",cursor:"pointer",fontFamily:"inherit" }}>
                          <span style={{ fontSize:9,letterSpacing:1.5,fontWeight:800 }}>✂ CODE</span>
                          <span style={{ fontFamily:"monospace",fontSize:18,fontWeight:900,letterSpacing:2 }}>{code}</span>
                          <span style={{ fontSize:11,fontWeight:800,background:"#FFF",color:PRIMARY,borderRadius:12,padding:"3px 10px" }}>
                            {wallet.includes(code) ? "✓ Saved" : !user ? "Sign up to use" : "Tap to save"}
                          </span>
                        </button>
                      ) : null}
                      <div style={{ display:"flex",gap:12,flexWrap:"wrap" }}>
                        {slide.btn1Label && slide.btn1Target !== "none" ? (
                          <button onClick={()=>goPromoTarget(slide.btn1Target)} style={{ ...btn,padding:"11px 24px",fontSize:13,background:"#FFF",color:PRIMARY,boxShadow:"0 4px 15px rgba(255,255,255,0.4)" }}>{slide.btn1Label}</button>
                        ) : null}
                        {slide.btn2Label && slide.btn2Target !== "none" ? (
                          <button onClick={()=>goPromoTarget(slide.btn2Target)} style={{ border:"2px solid rgba(255,255,255,0.7)",color:"#FFF",background:"rgba(255,255,255,0.12)",backdropFilter:"blur(8px)",padding:"11px 24px",fontSize:13,borderRadius:20,cursor:"pointer",fontFamily:"inherit",fontWeight:700 }}>{slide.btn2Label}</button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                  );
                })}
                <div style={{ position:"absolute",bottom:4,left:"50%",transform:"translateX(-50%)",display:"flex",gap:0,zIndex:5 }}>
                  {heroSlides.map((_,i)=>(<button key={i} aria-label={"Slide "+(i+1)} onClick={()=>setHeroSlide(i)} style={{ background:"none",border:"none",padding:"10px 6px",cursor:"pointer",display:"flex",alignItems:"center" }}><span style={{ display:"block",width:i===heroSlide?28:8,height:8,borderRadius:4,background:i===heroSlide?"#FFF":"rgba(255,255,255,0.4)",transition:"all 0.3s" }}/></button>))}
                </div>
                <button className="kk-hero-arrow" onClick={()=>setHeroSlide(s=>(s+heroSlides.length-1)%heroSlides.length)} style={{ position:"absolute",left:14,top:"50%",transform:"translateY(-50%)",background:"rgba(255,255,255,0.2)",border:"1px solid rgba(255,255,255,0.4)",color:"#FFF",width:40,height:40,borderRadius:"50%",cursor:"pointer",fontSize:20,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",zIndex:5 }}>‹</button>
                <button className="kk-hero-arrow" onClick={()=>setHeroSlide(s=>(s+1)%heroSlides.length)} style={{ position:"absolute",right:14,top:"50%",transform:"translateY(-50%)",background:"rgba(255,255,255,0.2)",border:"1px solid rgba(255,255,255,0.4)",color:"#FFF",width:40,height:40,borderRadius:"50%",cursor:"pointer",fontSize:20,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",zIndex:5 }}>›</button>
              </div>
              <div className="kk-stats" style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",background:"rgba(255,255,255,0.92)",backdropFilter:"blur(12px)",borderRadius:"0 0 16px 16px",padding:"12px 0",marginBottom:40,boxShadow:"0 4px 20px rgba(109,58,117,0.08)" }}>
                {[[products.length+"+","Products"],["500+","Customers"],["5★","Rating"],["Free","Dhaka Delivery"]].map(([val,label],i)=>(
                  <div key={i} style={{ textAlign:"center",borderRight:i<3?"1px solid rgba(109,58,117,0.1)":"none",padding:"4px 0" }}>
                    <div style={{ fontSize:20,fontWeight:900,background:GRAD,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent" }}>{val}</div>
                    <div style={{ fontSize:11,color:MED,fontWeight:600 }}>{label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ marginBottom:48 }}>
              <h2 style={{ fontSize:"clamp(18px,3vw,24px)",fontWeight:800,color:DARK,marginBottom:6 }}>Shop by Category</h2>
              <p style={{ color: MED, fontSize: 14, marginBottom: 24 }}>
                Explore our handcrafted collections
              </p>
              <div
                className="kk-grid-3"
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3,1fr)",
                  gap: 18,
                }}
              >
                {allCatKeys.map((cat) => {
                  const catProduct = products.find(
                    (p) => p.category === cat && p.imageUrl,
                  );
                  const bannerImg = catCfg.images[cat] || (catProduct && catProduct.imageUrl) || "";
                  const labelMap = {
                    jewelry: "Jewelry / গহনা",
                    crafts: "Crafts / ক্রাফট",
                    clothing: "Clothing / পোশাক",
                  };
                  const subMap = {
                    jewelry: "Bangles, Rings & more",
                    crafts: "Mandala, Canvas & more",
                    clothing: "Saree, Tops & more",
                  };
                  const emojiMap = {
                    jewelry: "💍",
                    crafts: "🏺",
                    clothing: "👗",
                  };
                  return (
                    <div
                      key={cat}
                      onClick={() => {
                        setCatFilter(cat);
                        setTab("shop");
                      }}
                      style={{
                        position: "relative",
                        borderRadius: 20,
                        overflow: "hidden",
                        cursor: "pointer",
                        height: 300,
                        boxShadow: "0 8px 30px rgba(109,58,117,0.18)",
                      }}
                    >
                      {bannerImg ? (
                        <img
                          src={bannerImg}
                          alt={cat}
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            display: "block",
                            transition: "transform 0.4s",
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            width: "100%",
                            height: "100%",
                            background:
                              "linear-gradient(135deg,rgba(109,58,117,0.15),rgba(78,41,88,0.15))",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 80,
                          }}
                        >
                          {emojiMap[cat] || catEmojiOf(cat)}
                        </div>
                      )}
                      <div
                        style={{
                          position: "absolute",
                          inset: 0,
                          background:
                            "linear-gradient(to top,rgba(20,0,30,0.82) 0%,rgba(20,0,30,0.1) 55%,transparent 100%)",
                        }}
                      />
                      <div
                        style={{
                          position: "absolute",
                          bottom: 0,
                          left: 0,
                          right: 0,
                          padding: "18px 20px",
                          zIndex: 2,
                        }}
                      >
                        <div
                          style={{
                            fontSize: 19,
                            fontWeight: 900,
                            color: "#FFF",
                            textTransform: "uppercase",
                            letterSpacing: 0.8,
                          }}
                        >
                          {emojiMap[cat] || catEmojiOf(cat)} {labelMap[cat] || cat}
                        </div>
                        <div
                          style={{
                            fontSize: 11,
                            color: "rgba(255,255,255,0.7)",
                            marginTop: 3,
                          }}
                        >
                          {subMap[cat] || (subsFor(cat).slice(0, 3).join(", ") + (subsFor(cat).length > 3 ? " & more" : "")) || "Explore"}
                        </div>
                        <div
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            color: "rgba(255,255,255,0.9)",
                            marginTop: 8,
                          }}
                        >
                          Shop Now →
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* New Arrivals - latest 6 products */}
            <div style={{ marginBottom: 48 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 24,
                }}
              >
                <div>
                  <h2
                    style={{
                      fontSize: 26,
                      fontWeight: 800,
                      color: DARK,
                      margin: 0,
                    }}
                  >
                    New Arrivals
                  </h2>
                  <p style={{ color: MED, fontSize: 14, margin: "4px 0 0" }}>
                    Fresh handmade pieces just for you
                  </p>
                </div>
                <button
                  onClick={() => setTab("shop")}
                  style={{
                    background: "transparent",
                    border: `2px solid ${PRIMARY}`,
                    color: PRIMARY,
                    padding: "8px 20px",
                    borderRadius: 20,
                    cursor: "pointer",
                    fontSize: 13,
                    fontWeight: 700,
                    fontFamily: "inherit",
                  }}
                >
                  View All →
                </button>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3,1fr)",
                  gap: 18,
                }}
              >
                {[...products].slice(0, 6).map((p) => (
                  <div
                    key={p.id}
                    style={{
                      ...glass,
                      overflow: "hidden",
                      cursor: "pointer",
                      transition: "transform 0.2s",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.transform = "translateY(-4px)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.transform = "translateY(0)")
                    }
                    onClick={() => setSelectedProduct(p)}
                  >
                    <div
                      style={{
                        height: 220,
                        position: "relative",
                        overflow: "hidden",
                      }}
                    >
                      <Carousel
                        images={
                          p.imageUrls && p.imageUrls.length
                            ? p.imageUrls
                            : [p.imageUrl]
                        }
                        emoji={p.emoji}
                        height={220}
                      />
                      <button
                        onClick={(ev) => {
                          ev.stopPropagation();
                          toggleWishlist(p.id);
                        }}
                        style={{
                          position: "absolute",
                          top: 8,
                          right: 8,
                          background: "rgba(255,255,255,0.85)",
                          border: "none",
                          borderRadius: "50%",
                          width: 30,
                          height: 30,
                          cursor: "pointer",
                          fontSize: 14,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          zIndex: 3,
                        }}
                      >
                        {wishlist.includes(p.id) ? "❤️" : "🤍"}
                      </button>
                    </div>
                    <div style={{ padding: "10px 12px" }}>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 700,
                          color: DARK,
                          marginBottom: 2,
                        }}
                      >
                        {p.name}
                      </div>
                      {getProductRating(p.id)&&(
                        <div style={{ display:"flex",alignItems:"center",gap:2,marginBottom:4 }}>
                          {[1,2,3,4,5].map(j=><span key={j} style={{ fontSize:10,color:j<=Math.round(Number(getProductRating(p.id).avg))?"#F59E0B":"#DDD" }}>★</span>)}
                          <span style={{ fontSize:10,color:MED,marginLeft:2 }}>({getProductRating(p.id).count})</span>
                        </div>
                      )}
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <span
                          style={{
                            fontSize: 15,
                            fontWeight: 800,
                            background: GRAD,
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                          }}
                        >
                          ৳
                          {(p.packOptions && p.packOptions.length > 0
                            ? Math.min(...p.packOptions.map((o) => o.price))
                            : p.price
                          ).toLocaleString()}
                        </span>
                        <span
                          style={{
                            fontSize: 10,
                            color: p.stock <= 5 ? DANGER : SUCCESS,
                            fontWeight: 700,
                          }}
                        >
                          {p.stock <= 5 ? "⚠ Low" : p.stock + " left"}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Wishlist section */}
            {wishlist.length > 0 && (
              <div style={{ marginBottom: 48 }}>
                <h2
                  style={{
                    fontSize: 22,
                    fontWeight: 800,
                    color: DARK,
                    marginBottom: 20,
                  }}
                >
                  ❤️ Your Wishlist ({wishlist.length})
                </h2>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3,1fr)",
                    gap: 18,
                  }}
                >
                  {products
                    .filter((p) => wishlist.includes(p.id))
                    .map((p) => (
                      <div
                        key={p.id}
                        style={{
                          ...glass,
                          overflow: "hidden",
                          cursor: "pointer",
                        }}
                        onClick={() => setSelectedProduct(p)}
                      >
                        <div style={{ height: 120, position: "relative" }}>
                          <Carousel
                            images={
                              p.imageUrls && p.imageUrls.length
                                ? p.imageUrls
                                : [p.imageUrl]
                            }
                            emoji={p.emoji}
                            height={180}
                          />
                          <button
                            onClick={(ev) => {
                              ev.stopPropagation();
                              toggleWishlist(p.id);
                            }}
                            style={{
                              position: "absolute",
                              top: 6,
                              right: 6,
                              background: "rgba(255,255,255,0.85)",
                              border: "none",
                              borderRadius: "50%",
                              width: 26,
                              height: 26,
                              cursor: "pointer",
                              fontSize: 13,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              zIndex: 3,
                            }}
                          >
                            ❤️
                          </button>
                        </div>
                        <div style={{ padding: "8px 12px" }}>
                          <div
                            style={{
                              fontSize: 12,
                              fontWeight: 700,
                              color: DARK,
                            }}
                          >
                            {p.name}
                          </div>
                      {getProductRating(p.id)&&(
                        <div style={{ display:"flex",alignItems:"center",gap:2,marginBottom:4 }}>
                          {[1,2,3,4,5].map(j=><span key={j} style={{ fontSize:10,color:j<=Math.round(Number(getProductRating(p.id).avg))?"#F59E0B":"#DDD" }}>★</span>)}
                          <span style={{ fontSize:10,color:MED,marginLeft:2 }}>({getProductRating(p.id).count})</span>
                        </div>
                      )}
                          <div
                            style={{
                              fontSize: 13,
                              fontWeight: 800,
                              color: PRIMARY,
                            }}
                          >
                            ৳{p.price.toLocaleString()}
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}


            {/* ── TESTIMONIALS: the latest 5 approved reviews, auto-sliding ── */}
            <div style={{ marginBottom:48 }}>
              <style>{".kk-hide-sb::-webkit-scrollbar{display:none}"}</style>
              <div style={{ textAlign:"center",marginBottom:28 }}>
                <div style={{ display:"inline-block",background:"rgba(109,58,117,0.08)",border:"1px solid rgba(109,58,117,0.2)",borderRadius:20,padding:"4px 14px",fontSize:12,color:PRIMARY,fontWeight:700,marginBottom:10 }}>⭐ Happy Customers</div>
                <h2 style={{ fontSize:"clamp(20px,3vw,26px)",fontWeight:800,color:DARK,margin:0 }}>What They Say</h2>
              </div>
              {latestReviews.length === 0 ? (
                <div style={{ ...glass,padding:28,textAlign:"center",color:MED,fontSize:14,lineHeight:1.7 }}>
                  No reviews yet. Bought something you love? Open the product and tap “Write a Review”. Yours could be the first one shown here 🌸
                </div>
              ) : (
                <div>
                  <div ref={reviewsRef} className="kk-hide-sb"
                    onMouseEnter={()=>{reviewsPaused.current=true;}} onMouseLeave={()=>{reviewsPaused.current=false;}}
                    onTouchStart={()=>{reviewsPaused.current=true;}} onTouchEnd={()=>{setTimeout(()=>{reviewsPaused.current=false;},3000);}}
                    style={{ display:"flex",gap:16,overflowX:"auto",scrollSnapType:"x mandatory",scrollbarWidth:"none",padding:"4px 2px 12px" }}>
                    {latestReviews.map((r)=>(
                      <div key={r.id} style={{ ...glass,flex:"0 0 min(340px, 86%)",scrollSnapAlign:"start",padding:22,display:"flex",flexDirection:"column" }}>
                        <div style={{ display:"flex",gap:2,marginBottom:10 }}>
                          {[1,2,3,4,5].map(j=><span key={j} style={{ fontSize:16,color:j<=r.rating?"#F59E0B":"#DDD" }}>★</span>)}
                        </div>
                        <p title={r.text} style={{ fontSize:13,color:MED,lineHeight:1.7,margin:"0 0 12px",fontStyle:"italic",display:"-webkit-box",WebkitLineClamp:6,WebkitBoxOrient:"vertical",overflow:"hidden" }}>“{r.text}”</p>
                        {r.imageUrl ? (
                          <img src={r.imageUrl} alt="review" onClick={()=>window.open(r.imageUrl,"_blank")}
                            style={{ width:64,height:64,objectFit:"cover",borderRadius:10,border:"1px solid rgba(109,58,117,0.15)",cursor:"pointer",marginBottom:12 }}
                            onError={(ev)=>{ev.target.style.display="none";}} />
                        ) : null}
                        {r.productName ? <div style={{ fontSize:11,color:PRIMARY,fontWeight:700,marginBottom:10 }}>on {r.productName}</div> : null}
                        <div style={{ display:"flex",alignItems:"center",gap:8,marginTop:"auto" }}>
                          <div style={{ width:36,height:36,borderRadius:"50%",background:GRAD,display:"flex",alignItems:"center",justifyContent:"center",color:"#FFF",fontWeight:800,fontSize:14,flexShrink:0 }}>{(r.userName||"C")[0].toUpperCase()}</div>
                          <div>
                            <div style={{ fontSize:13,fontWeight:700,color:DARK }}>{r.userName||"Customer"}</div>
                            <div style={{ fontSize:11,color:LIGHT }}>{r.createdAt&&r.createdAt.seconds?new Date(r.createdAt.seconds*1000).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}):""}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  {latestReviews.length > 1 ? (
                    <div style={{ display:"flex",justifyContent:"center",gap:10,marginTop:4 }}>
                      <button onClick={()=>slideReviews(-1)} aria-label="Previous review" style={{ width:34,height:34,borderRadius:"50%",border:"1px solid rgba(109,58,117,0.3)",background:"#FFF",color:PRIMARY,cursor:"pointer",fontSize:18,fontWeight:700 }}>‹</button>
                      <button onClick={()=>slideReviews(1)} aria-label="Next review" style={{ width:34,height:34,borderRadius:"50%",border:"1px solid rgba(109,58,117,0.3)",background:"#FFF",color:PRIMARY,cursor:"pointer",fontSize:18,fontWeight:700 }}>›</button>
                    </div>
                  ) : null}
                </div>
              )}
            </div>

            {/* ── ABOUT US SECTION ── */}
            <div id="about" style={{ marginBottom: 48 }}>
              {/* Section heading */}
              <div style={{ textAlign: "center", marginBottom: 40 }}>
                <div
                  style={{
                    display: "inline-block",
                    background: "rgba(109,58,117,0.08)",
                    border: "1px solid rgba(109,58,117,0.2)",
                    borderRadius: 20,
                    padding: "4px 16px",
                    fontSize: 12,
                    color: PRIMARY,
                    fontWeight: 600,
                    marginBottom: 12,
                  }}
                >
                  🌸 Our Story
                </div>
                <h2
                  style={{
                    fontSize: 32,
                    fontWeight: 900,
                    color: DARK,
                    margin: "0 0 12px",
                  }}
                >
                  About{" "}
                  <span
                    style={{
                      background: GRAD,
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    কাঁকনবালা
                  </span>
                </h2>
                <div
                  style={{
                    width: 60,
                    height: 3,
                    background: GRAD,
                    borderRadius: 4,
                    margin: "0 auto",
                  }}
                />
              </div>

              {/* Story + image grid */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 48,
                  alignItems: "center",
                  marginBottom: 48,
                }}
              >
                <div>
                  <h3
                    style={{
                      fontSize: 22,
                      fontWeight: 800,
                      color: DARK,
                      marginBottom: 16,
                    }}
                  >
                    Handcrafted with Love, Rooted in Tradition
                  </h3>
                  <p
                    style={{
                      color: MED,
                      fontSize: 14,
                      lineHeight: 1.9,
                      marginBottom: 16,
                    }}
                  >
                    কাঁকনবালা was born from a deep love for Bangladesh's rich
                    artisan heritage. Every piece in our collection is lovingly
                    handcrafted by skilled artisans who pour their heart and
                    soul into their craft.
                  </p>
                  <p
                    style={{
                      color: MED,
                      fontSize: 14,
                      lineHeight: 1.9,
                      marginBottom: 20,
                    }}
                  >
                    We believe that handmade is not just a product — it's a
                    story, a tradition, and a connection between the maker and
                    the wearer. Each purchase you make directly supports local
                    artisans and helps preserve traditional craftsmanship for
                    future generations.
                  </p>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 12,
                    }}
                  >
                    {[
                      [
                        "🌸",
                        "Our Mission",
                        "To celebrate handmade culture and connect artisans with customers who appreciate genuine craftsmanship.",
                      ],
                      [
                        "💎",
                        "Our Promise",
                        "Every product is 100% authentic, handmade with premium quality materials and finished with care.",
                      ],
                      [
                        "🤝",
                        "Our Community",
                        "By shopping with us, you support local artisans and help sustain traditional art forms in Bangladesh.",
                      ],
                    ].map(([icon, title, desc]) => (
                      <div
                        key={title}
                        style={{
                          display: "flex",
                          gap: 14,
                          alignItems: "flex-start",
                          padding: "14px 16px",
                          background: "rgba(109,58,117,0.04)",
                          borderRadius: 12,
                          border: "1px solid rgba(109,58,117,0.12)",
                        }}
                      >
                        <span style={{ fontSize: 22, flexShrink: 0 }}>
                          {icon}
                        </span>
                        <div>
                          <div
                            style={{
                              fontSize: 14,
                              fontWeight: 700,
                              color: DARK,
                              marginBottom: 3,
                            }}
                          >
                            {title}
                          </div>
                          <div
                            style={{
                              fontSize: 12,
                              color: MED,
                              lineHeight: 1.6,
                            }}
                          >
                            {desc}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div style={{ position: "relative" }}>
                  <div
                    style={{
                      borderRadius: 24,
                      overflow: "hidden",
                      boxShadow: "0 20px 60px rgba(109,58,117,0.2)",
                    }}
                  >
                    <img
                      src="/banner.png"
                      alt="About Kakonbala"
                      style={{ width: "100%", height: 380, objectFit: "cover" }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        background: "rgba(109,58,117,0.08)",
                        borderRadius: 24,
                      }}
                    />
                  </div>
                  {/* Stats badge */}
                  <div
                    style={{
                      position: "absolute",
                      bottom: -20,
                      right: -20,
                      background: "#FFF",
                      borderRadius: 16,
                      padding: "16px 22px",
                      boxShadow: "0 8px 30px rgba(109,58,117,0.2)",
                      border: `1px solid rgba(109,58,117,0.15)`,
                    }}
                  >
                    <div style={{ display: "flex", gap: 20 }}>
                      {[
                        ["100+", "Products"],
                        ["500+", "Happy Customers"],
                        ["5★", "Reviews"],
                      ].map(([num, label]) => (
                        <div key={label} style={{ textAlign: "center" }}>
                          <div
                            style={{
                              fontSize: 18,
                              fontWeight: 900,
                              background: GRAD,
                              WebkitBackgroundClip: "text",
                              WebkitTextFillColor: "transparent",
                            }}
                          >
                            {num}
                          </div>
                          <div
                            style={{
                              fontSize: 10,
                              color: MED,
                              fontWeight: 600,
                            }}
                          >
                            {label}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Why Choose Us */}
              <div style={{ marginBottom: 40 }}>
                <h3
                  style={{
                    fontSize: 22,
                    fontWeight: 800,
                    color: DARK,
                    textAlign: "center",
                    marginBottom: 24,
                  }}
                >
                  Why Choose কাঁকনবালা?
                </h3>
                <div
                  className="kk-why"
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(4,1fr)",
                    gap: 18,
                  }}
                >
                  {[
                    {
                      icon: "🚚",
                      title: "Fast Delivery",
                      desc: "Reliable delivery across Bangladesh",
                      color: "rgba(109,58,117,0.06)",
                    },
                    {
                      icon: "💎",
                      title: "Premium Quality",
                      desc: "Every product is carefully handcrafted",
                      color: "rgba(78,41,88,0.06)",
                    },
                    {
                      icon: "🎁",
                      title: "Gift Ready",
                      desc: "Beautiful packaging for every order",
                      color: "rgba(249,168,37,0.08)",
                    },
                    {
                      icon: "✨",
                      title: "Unique Designs",
                      desc: "Exclusive handmade collections you won't find elsewhere",
                      color: "rgba(46,125,50,0.06)",
                    },
                  ].map((f) => (
                    <div
                      key={f.title}
                      style={{
                        ...glass,
                        padding: "28px 20px",
                        textAlign: "center",
                        background: f.color,
                        transition: "all 0.25s",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "translateY(-6px)";
                        e.currentTarget.style.boxShadow =
                          "0 16px 40px rgba(109,58,117,0.18)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "translateY(0)";
                        e.currentTarget.style.boxShadow = "";
                      }}
                    >
                      <div
                        style={{
                          width: 56,
                          height: 56,
                          borderRadius: "50%",
                          background: "rgba(109,58,117,0.1)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 26,
                          margin: "0 auto 16px",
                        }}
                      >
                        {f.icon}
                      </div>
                      <div
                        style={{
                          fontSize: 15,
                          fontWeight: 800,
                          color: DARK,
                          marginBottom: 8,
                        }}
                      >
                        {f.title}
                      </div>
                      <div
                        style={{ fontSize: 12, color: MED, lineHeight: 1.6 }}
                      >
                        {f.desc}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Contact strip */}
              <div
                style={{
                  ...glass,
                  background: GRAD,
                  borderRadius: 20,
                  padding: "36px 40px",
                  textAlign: "center",
                }}
              >
                <h3
                  style={{
                    fontSize: 22,
                    fontWeight: 800,
                    color: "#FFF",
                    margin: "0 0 8px",
                  }}
                >
                  Get in Touch
                </h3>
                <p
                  style={{
                    color: "rgba(255,255,255,0.85)",
                    fontSize: 14,
                    margin: "0 0 28px",
                  }}
                >
                  Have a question or want a custom order? We'd love to hear from
                  you!
                </p>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    gap: 14,
                    flexWrap: "wrap",
                  }}
                >
                  {/* WhatsApp */}
                  <a
                    href="https://wa.me/8801920895985"
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      background: "#25D366",
                      borderRadius: 14,
                      padding: "12px 20px",
                      textDecoration: "none",
                      cursor: "pointer",
                      boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
                      transition: "all 0.2s",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.transform = "translateY(-3px)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.transform = "translateY(0)")
                    }
                  >
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="white"
                    >
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                      <path d="M12 0C5.373 0 0 5.373 0 12c0 2.125.558 4.126 1.532 5.864L.057 23.929l6.233-1.635A11.935 11.935 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.818 9.818 0 01-5.013-1.378l-.36-.214-3.7.971.989-3.614-.234-.373A9.77 9.77 0 012.18 12C2.18 6.58 6.58 2.18 12 2.18c5.42 0 9.818 4.4 9.818 9.82 0 5.42-4.398 9.818-9.818 9.818z" />
                    </svg>
                    <div style={{ textAlign: "left" }}>
                      <div
                        style={{
                          fontSize: 10,
                          color: "rgba(255,255,255,0.8)",
                          fontWeight: 600,
                        }}
                      >
                        WhatsApp
                      </div>
                      <div
                        style={{ fontSize: 12, color: "#FFF", fontWeight: 700 }}
                      >
                        +8801920895985
                      </div>
                    </div>
                  </a>

                  {/* Email */}
                  <a
                    href="mailto:kakonbala.official@gmail.com"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      background: "#EA4335",
                      borderRadius: 14,
                      padding: "12px 20px",
                      textDecoration: "none",
                      cursor: "pointer",
                      boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
                      transition: "all 0.2s",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.transform = "translateY(-3px)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.transform = "translateY(0)")
                    }
                  >
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="white"
                    >
                      <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
                    </svg>
                    <div style={{ textAlign: "left" }}>
                      <div
                        style={{
                          fontSize: 10,
                          color: "rgba(255,255,255,0.8)",
                          fontWeight: 600,
                        }}
                      >
                        Email
                      </div>
                      <div
                        style={{ fontSize: 11, color: "#FFF", fontWeight: 700 }}
                      >
                        kakonbala.official@gmail.com
                      </div>
                    </div>
                  </a>

                  {/* Facebook */}
                  <a
                    href="https://facebook.com/kakonbala.official"
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      background: "#1877F2",
                      borderRadius: 14,
                      padding: "12px 20px",
                      textDecoration: "none",
                      cursor: "pointer",
                      boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
                      transition: "all 0.2s",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.transform = "translateY(-3px)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.transform = "translateY(0)")
                    }
                  >
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="white"
                    >
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                    </svg>
                    <div style={{ textAlign: "left" }}>
                      <div
                        style={{
                          fontSize: 10,
                          color: "rgba(255,255,255,0.8)",
                          fontWeight: 600,
                        }}
                      >
                        Facebook
                      </div>
                      <div
                        style={{ fontSize: 12, color: "#FFF", fontWeight: 700 }}
                      >
                        @kakonbala.official
                      </div>
                    </div>
                  </a>

                  {/* Instagram */}
                  <a
                    href="https://instagram.com/kako_nbala"
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      background:
                        "linear-gradient(45deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)",
                      borderRadius: 14,
                      padding: "12px 20px",
                      textDecoration: "none",
                      cursor: "pointer",
                      boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
                      transition: "all 0.2s",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.transform = "translateY(-3px)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.transform = "translateY(0)")
                    }
                  >
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="white"
                    >
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                    </svg>
                    <div style={{ textAlign: "left" }}>
                      <div
                        style={{
                          fontSize: 10,
                          color: "rgba(255,255,255,0.8)",
                          fontWeight: 600,
                        }}
                      >
                        Instagram
                      </div>
                      <div
                        style={{ fontSize: 12, color: "#FFF", fontWeight: 700 }}
                      >
                        @kako_nbala
                      </div>
                    </div>
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* COLLECTIONS TAB */}
        {tab === "collections" && (
          <div>
            <h1
              style={{
                fontSize: 28,
                fontWeight: 800,
                margin: "0 0 6px",
                background: GRAD,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Collections
            </h1>
            <p style={{ color: MED, fontSize: 14, marginBottom: 28 }}>
              Browse by category and find your perfect piece
            </p>
            {Object.entries({
              jewelry: {
                emoji: "💍",
                label: "Jewelry / গহনা",
                subs: subsFor("jewelry"),
              },
              crafts: {
                emoji: "🏺",
                label: "Crafts / ক্রাফট",
                subs: subsFor("crafts"),
              },
              clothing: {
                emoji: "👗",
                label: "Clothing / পোশাক",
                subs: ["Women", "Men", "Child"],
              },
              ...Object.fromEntries(
                customCatList.map((cc) => [cc.name, { emoji: cc.emoji, label: cc.name, subs: cc.subs }]),
              ),
            }).map(([cat, info]) => {
              const catProducts = products.filter((p) => p.category === cat);
              if (!catProducts.length) return null;
              return (
                <div key={cat} style={{ marginBottom: 36 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 16,
                    }}
                  >
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 10 }}
                    >
                      <span style={{ fontSize: 28 }}>{info.emoji}</span>
                      <div>
                        <h2
                          style={{
                            fontSize: 20,
                            fontWeight: 800,
                            color: DARK,
                            margin: 0,
                          }}
                        >
                          {info.label}
                        </h2>
                        <div
                          style={{
                            display: "flex",
                            gap: 6,
                            marginTop: 4,
                            flexWrap: "wrap",
                          }}
                        >
                          {info.subs.slice(0, 5).map((s) => (
                            <span
                              key={s}
                              onClick={() => {
                                setCatFilter(cat);
                                setSubFilter(s);
                                setTab("shop");
                              }}
                              style={{
                                fontSize: 10,
                                padding: "2px 10px",
                                borderRadius: 10,
                                background: "rgba(109,58,117,0.08)",
                                color: PRIMARY,
                                cursor: "pointer",
                                fontWeight: 600,
                              }}
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setCatFilter(cat);
                        setSubFilter("all");
                        setTab("shop");
                      }}
                      style={{
                        background: "transparent",
                        border: `1.5px solid ${PRIMARY}`,
                        color: PRIMARY,
                        padding: "6px 16px",
                        borderRadius: 20,
                        cursor: "pointer",
                        fontSize: 12,
                        fontWeight: 700,
                        fontFamily: "inherit",
                      }}
                    >
                      View All →
                    </button>
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        "repeat(auto-fill,minmax(180px,1fr))",
                      gap: 14,
                    }}
                  >
                    {catProducts.slice(0, 4).map((p) => (
                      <div
                        key={p.id}
                        style={{
                          ...glass,
                          overflow: "hidden",
                          cursor: "pointer",
                          transition: "transform 0.2s",
                        }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.transform = "translateY(-4px)")
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.transform = "translateY(0)")
                        }
                        onClick={() => setSelectedProduct(p)}
                      >
                        <div style={{ height: 200, overflow:"hidden" }}>
                          <Carousel
                            images={
                              p.imageUrls && p.imageUrls.length
                                ? p.imageUrls
                                : [p.imageUrl]
                            }
                            emoji={p.emoji}
                            height={200}
                          />
                        </div>
                        <div style={{ padding: "8px 12px" }}>
                          <div
                            style={{
                              fontSize: 12,
                              fontWeight: 700,
                              color: DARK,
                              marginBottom: 2,
                            }}
                          >
                            {p.name}
                          </div>
                      {getProductRating(p.id)&&(
                        <div style={{ display:"flex",alignItems:"center",gap:2,marginBottom:4 }}>
                          {[1,2,3,4,5].map(j=><span key={j} style={{ fontSize:10,color:j<=Math.round(Number(getProductRating(p.id).avg))?"#F59E0B":"#DDD" }}>★</span>)}
                          <span style={{ fontSize:10,color:MED,marginLeft:2 }}>({getProductRating(p.id).count})</span>
                        </div>
                      )}
                          <div
                            style={{
                              fontSize: 13,
                              fontWeight: 800,
                              color: PRIMARY,
                            }}
                          >
                            ৳
                            {(p.packOptions && p.packOptions.length > 0
                              ? Math.min(...p.packOptions.map((o) => o.price))
                              : p.price
                            ).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* WISHLIST TAB */}
        {tab === "wishlist" && (
          <div>
            <h1
              style={{
                fontSize: 24,
                fontWeight: 800,
                margin: "0 0 22px",
                background: GRAD,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              ❤️ Wishlist ({wishlist.length})
            </h1>
            {wishlist.length === 0 ? (
              <div
                style={{
                  ...glass,
                  textAlign: "center",
                  padding: "60px 0",
                  color: MED,
                }}
              >
                <div style={{ fontSize: 50, marginBottom: 12 }}>🤍</div>
                <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>
                  Your wishlist is empty
                </div>
                <button
                  onClick={() => setTab("shop")}
                  style={{ ...btn, marginTop: 8 }}
                >
                  Browse Products
                </button>
              </div>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3,1fr)",
                  gap: 22,
                }}
              >
                {products
                  .filter((p) => wishlist.includes(p.id))
                  .map((p) => (
                    <div
                      key={p.id}
                      style={{
                        ...glass,
                        overflow: "hidden",
                        cursor: "pointer",
                        transition: "transform 0.2s",
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.transform = "translateY(-4px)")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.transform = "translateY(0)")
                      }
                      onClick={() => setSelectedProduct(p)}
                    >
                      <div style={{ height: 160, position: "relative" }}>
                        <Carousel
                          images={
                            p.imageUrls && p.imageUrls.length
                              ? p.imageUrls
                              : [p.imageUrl]
                          }
                          emoji={p.emoji}
                          height={220}
                        />
                        <button
                          onClick={(ev) => {
                            ev.stopPropagation();
                            toggleWishlist(p.id);
                          }}
                          style={{
                            position: "absolute",
                            top: 8,
                            right: 8,
                            background: "rgba(255,255,255,0.85)",
                            border: "none",
                            borderRadius: "50%",
                            width: 30,
                            height: 30,
                            cursor: "pointer",
                            fontSize: 14,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            zIndex: 3,
                          }}
                        >
                          ❤️
                        </button>
                      </div>
                      <div style={{ padding: "12px 14px" }}>
                        <div
                          style={{
                            fontSize: 14,
                            fontWeight: 700,
                            color: DARK,
                            marginBottom: 4,
                          }}
                        >
                          {p.name}
                        </div>
                      {getProductRating(p.id)&&(
                        <div style={{ display:"flex",alignItems:"center",gap:2,marginBottom:4 }}>
                          {[1,2,3,4,5].map(j=><span key={j} style={{ fontSize:10,color:j<=Math.round(Number(getProductRating(p.id).avg))?"#F59E0B":"#DDD" }}>★</span>)}
                          <span style={{ fontSize:10,color:MED,marginLeft:2 }}>({getProductRating(p.id).count})</span>
                        </div>
                      )}
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: 10,
                          }}
                        >
                          <span
                            style={{
                              fontSize: 16,
                              fontWeight: 800,
                              color: PRIMARY,
                            }}
                          >
                            ৳{p.price.toLocaleString()}
                          </span>
                          <span style={stockTag(p.stock)}>
                            {p.stock <= 5 ? "⚠ Low" : p.stock + " left"}
                          </span>
                        </div>
                        <button
                          onClick={(ev) => {
                            ev.stopPropagation();
                            addToCart(p);
                          }}
                          disabled={p.stock === 0}
                          style={{
                            ...btn,
                            width: "100%",
                            padding: "9px",
                            fontSize: 13,
                            opacity: p.stock === 0 ? 0.45 : 1,
                          }}
                        >
                          {p.stock === 0 ? t.outOfStock : t.addCart}
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* SHOP TAB */}
        {tab === "shop" && (
          <div>
            {/* Banner */}
            <div
              style={{
                borderRadius: 20,
                marginBottom: 28,
                overflow: "hidden",
                position: "relative",
                minHeight: 180,
                backgroundImage: "url('" + ((catFilter !== "all" && catCfg.images[catFilter]) || "/banner.png") + "')",
                backgroundSize: "cover",
                backgroundPosition: "center",
                boxShadow: "0 8px 32px rgba(109,58,117,0.25)",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "rgba(248,238,247,0.45)",
                }}
              />
              <div
                style={{
                  position: "relative",
                  zIndex: 2,
                  padding: "32px 40px",
                  minHeight: 180,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    color: "#7B1FA2",
                    letterSpacing: 3,
                    textTransform: "uppercase",
                    marginBottom: 8,
                    fontWeight: 700,
                  }}
                >
                  হাতে তৈরি &nbsp;·&nbsp; HANDMADE &nbsp;✦
                </div>
                <h1
                  style={{
                    fontSize: 34,
                    fontWeight: 900,
                    color: "#4A0030",
                    margin: 0,
                    textShadow: "0 1px 6px rgba(255,255,255,0.9)",
                  }}
                >
                  {t.welcome}
                </h1>
                <p
                  style={{
                    color: "#6A1B4D",
                    fontSize: 14,
                    margin: "8px 0 0",
                    fontWeight: 600,
                    textShadow: "0 1px 4px rgba(255,255,255,0.8)",
                  }}
                >
                  {t.welcomeSub}
                </p>
                <div
                  style={{
                    marginTop: 16,
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <div
                    style={{
                      height: 1.5,
                      width: 45,
                      background: "rgba(180,120,30,0.7)",
                    }}
                  />
                  <span style={{ color: "#B8860B", fontSize: 14 }}>✦</span>
                  <div
                    style={{
                      height: 1.5,
                      width: 45,
                      background: "rgba(180,120,30,0.7)",
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Category Filters */}
            <div style={{ marginBottom: 18 }}>
              <div
                style={{
                  display: "flex",
                  gap: 8,
                  flexWrap: "wrap",
                  marginBottom: 10,
                }}
              >
                {[
                  ["all", t.allItems],
                  ["jewelry", t.jewelry],
                  ["crafts", t.crafts],
                  ["clothing", t.clothing],
                  ...customCatList.map((cc) => [cc.name, cc.name]),
                ].map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => {
                      setCatFilter(key);
                      setSubFilter("all");
                      setClothingGroup("all");
                    }}
                    style={{
                      background: catFilter === key ? GRAD : GLASS,
                      color: catFilter === key ? "#FFF" : DARK,
                      border:
                        catFilter === key
                          ? "none"
                          : `1.5px solid rgba(255,255,255,0.5)`,
                      padding: "7px 20px",
                      borderRadius: 20,
                      cursor: "pointer",
                      fontSize: 13,
                      fontFamily: "inherit",
                      fontWeight: 600,
                      backdropFilter: BLUR,
                      boxShadow:
                        catFilter === key
                          ? `0 2px 10px rgba(109,58,117,0.4)`
                          : "none",
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {catFilter !== "all" && catFilter !== "clothing" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {groupNamesOf(catFilter).length > 0 && (
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", paddingLeft: 8, alignItems: "center" }}>
                      <span style={{ fontSize: 11, color: LIGHT, fontWeight: 700 }}>Type:</span>
                      {["all", ...groupNamesOf(catFilter)].map((g) => (
                        <button key={g} onClick={() => { setTypeSel({ cat: catFilter, type: g }); setSubFilter("all"); }} style={subPill(typeFilter === g)}>
                          {g === "all" ? "All types" : g}
                        </button>
                      ))}
                    </div>
                  )}
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", paddingLeft: 8 }}>
                    {["all", ...shopSubs(catFilter)].map((s) => (
                      <button key={s} onClick={() => setSubFilter(s)} style={subPill(subFilter === s)}>
                        {s === "all" ? "All" : s}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {catFilter === "clothing" && (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 8,
                    paddingLeft: 8,
                  }}
                >
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <button
                      onClick={() => {
                        setClothingGroup("all");
                        setSubFilter("all");
                      }}
                      style={{
                        background:
                          clothingGroup === "all"
                            ? "rgba(249,168,37,0.2)"
                            : GLASS,
                        color: clothingGroup === "all" ? "#B8860B" : MED,
                        border:
                          clothingGroup === "all"
                            ? `1px solid rgba(249,168,37,0.5)`
                            : `1px solid rgba(255,255,255,0.5)`,
                        padding: "4px 14px",
                        borderRadius: 15,
                        cursor: "pointer",
                        fontSize: 12,
                        fontFamily: "inherit",
                        fontWeight: 700,
                      }}
                    >
                      All
                    </button>
                    {Object.keys(clothingGroups).map((g) => (
                      <button
                        key={g}
                        onClick={() => {
                          setClothingGroup(g);
                          setSubFilter("all");
                        }}
                        style={{
                          background:
                            clothingGroup === g
                              ? "rgba(249,168,37,0.2)"
                              : GLASS,
                          color: clothingGroup === g ? "#B8860B" : MED,
                          border:
                            clothingGroup === g
                              ? `1px solid rgba(249,168,37,0.5)`
                              : `1px solid rgba(255,255,255,0.5)`,
                          padding: "4px 14px",
                          borderRadius: 15,
                          cursor: "pointer",
                          fontSize: 12,
                          fontFamily: "inherit",
                          fontWeight: 700,
                        }}
                      >
                        {g === "Women"
                          ? "👩 Women"
                          : g === "Men"
                            ? "👨 Men"
                            : "👶 Child"}
                      </button>
                    ))}
                  </div>
                  {clothingGroup !== "all" && (
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      <button
                        onClick={() => setSubFilter("all")}
                        style={{
                          background:
                            subFilter === "all"
                              ? "rgba(249,168,37,0.15)"
                              : GLASS,
                          color: subFilter === "all" ? "#B8860B" : MED,
                          border:
                            subFilter === "all"
                              ? `1px solid rgba(249,168,37,0.4)`
                              : `1px solid rgba(255,255,255,0.4)`,
                          padding: "3px 12px",
                          borderRadius: 12,
                          cursor: "pointer",
                          fontSize: 11,
                          fontFamily: "inherit",
                          fontWeight: 600,
                        }}
                      >
                        All {clothingGroup}
                      </button>
                      {(clothingGroups[clothingGroup] || []).map((s) => (
                        <button
                          key={s}
                          onClick={() => setSubFilter(s)}
                          style={{
                            background:
                              subFilter === s ? "rgba(249,168,37,0.15)" : GLASS,
                            color: subFilter === s ? "#B8860B" : MED,
                            border:
                              subFilter === s
                                ? `1px solid rgba(249,168,37,0.4)`
                                : `1px solid rgba(255,255,255,0.4)`,
                            padding: "3px 12px",
                            borderRadius: 12,
                            cursor: "pointer",
                            fontSize: 11,
                            fontFamily: "inherit",
                            fontWeight: 600,
                          }}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* ── FILTER BAR ── */}
            <div style={{ marginBottom: 18 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: showFilters ? 14 : 0,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    gap: 10,
                    alignItems: "center",
                    flexWrap: "wrap",
                  }}
                >
                  <button
                    onClick={() => setShowFilters((f) => !f)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      ...btn,
                      padding: "8px 18px",
                      fontSize: 13,
                      background: showFilters ? GRAD : "rgba(255,255,255,0.7)",
                      color: showFilters ? "#FFF" : MED,
                      border: `1.5px solid rgba(109,58,117,0.3)`,
                      boxShadow: "none",
                    }}
                  >
                    🎛 Filters{" "}
                    {(selectedSizes.length > 0 ||
                      priceRange[0] > 0 ||
                      priceRange[1] < 10000) && (
                      <span
                        style={{
                          background: PRIMARY,
                          color: "#FFF",
                          borderRadius: "50%",
                          width: 18,
                          height: 18,
                          fontSize: 10,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontWeight: 800,
                        }}
                      >
                        {selectedSizes.length +
                          (priceRange[0] > 0 || priceRange[1] < 10000 ? 1 : 0)}
                      </span>
                    )}
                  </button>
                  {/* Sort */}
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    style={{
                      padding: "8px 14px",
                      border: `1.5px solid rgba(109,58,117,0.25)`,
                      borderRadius: 20,
                      fontSize: 13,
                      fontFamily: "inherit",
                      background: "rgba(255,255,255,0.75)",
                      color: DARK,
                      cursor: "pointer",
                      outline: "none",
                    }}
                  >
                    <option value="default">Sort: Default</option>
                    <option value="price_asc">Price: Low → High</option>
                    <option value="price_desc">Price: High → Low</option>
                    <option value="name_asc">Name: A → Z</option>
                  </select>
                  {/* Active filter chips */}
                  {selectedSizes.map((s) => (
                    <span
                      key={s}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                        background: "rgba(109,58,117,0.1)",
                        border: `1px solid rgba(109,58,117,0.3)`,
                        borderRadius: 20,
                        padding: "4px 12px",
                        fontSize: 12,
                        color: PRIMARY,
                        fontWeight: 600,
                      }}
                    >
                      {s}{" "}
                      <button
                        onClick={() =>
                          setSelectedSizes((prev) =>
                            prev.filter((x) => x !== s),
                          )
                        }
                        style={{
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          color: PRIMARY,
                          fontSize: 14,
                          padding: 0,
                          lineHeight: 1,
                        }}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  {(priceRange[0] > 0 || priceRange[1] < 10000) && (
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                        background: "rgba(109,58,117,0.1)",
                        border: `1px solid rgba(109,58,117,0.3)`,
                        borderRadius: 20,
                        padding: "4px 12px",
                        fontSize: 12,
                        color: PRIMARY,
                        fontWeight: 600,
                      }}
                    >
                      ৳{priceRange[0]}–
                      {priceRange[1] < 10000 ? priceRange[1] : "∞"}
                      <button
                        onClick={() => setPriceRange([0, 10000])}
                        style={{
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          color: PRIMARY,
                          fontSize: 14,
                          padding: 0,
                          lineHeight: 1,
                        }}
                      >
                        ×
                      </button>
                    </span>
                  )}
                  {(selectedSizes.length > 0 ||
                    priceRange[0] > 0 ||
                    priceRange[1] < 10000) && (
                    <button
                      onClick={() => {
                        setSelectedSizes([]);
                        setPriceRange([0, 10000]);
                      }}
                      style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color: DANGER,
                        fontSize: 12,
                        fontWeight: 700,
                        fontFamily: "inherit",
                      }}
                    >
                      Clear all
                    </button>
                  )}
                </div>
                <div style={{ fontSize: 13, color: MED, fontWeight: 600 }}>
                  {visible.length} products
                </div>
              </div>

              {/* Expanded filter panel */}
              {showFilters && (
                <div
                  style={{
                    ...glass,
                    padding: 20,
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 20,
                  }}
                >
                  {/* Price Range */}
                  <div>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 800,
                        color: DARK,
                        marginBottom: 12,
                      }}
                    >
                      💰 Price Range
                    </div>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      {[
                        [0, 500, "Under ৳500"],
                        [500, 1000, "৳500–1000"],
                        [1000, 2000, "৳1000–2000"],
                        [2000, 5000, "৳2000–5000"],
                        [5000, 10000, "৳5000+"],
                      ].map(([min, max, label]) => (
                        <button
                          key={label}
                          onClick={() => setPriceRange([min, max])}
                          style={{
                            padding: "5px 14px",
                            borderRadius: 20,
                            cursor: "pointer",
                            fontSize: 12,
                            fontWeight: 600,
                            fontFamily: "inherit",
                            border: `1.5px solid ${priceRange[0] === min && priceRange[1] === max ? PRIMARY : "rgba(109,58,117,0.25)"}`,
                            background:
                              priceRange[0] === min && priceRange[1] === max
                                ? "rgba(109,58,117,0.1)"
                                : "rgba(255,255,255,0.7)",
                            color:
                              priceRange[0] === min && priceRange[1] === max
                                ? PRIMARY
                                : MED,
                          }}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    <div style={{ marginTop: 12 }}>
                      <div
                        style={{
                          display: "flex",
                          gap: 8,
                          alignItems: "center",
                        }}
                      >
                        <input
                          type="number"
                          placeholder="Min ৳"
                          value={priceRange[0] || ""}
                          min={0}
                          onChange={(e) =>
                            setPriceRange([
                              Number(e.target.value) || 0,
                              priceRange[1],
                            ])
                          }
                          style={{
                            width: "45%",
                            padding: "6px 10px",
                            border: `1.5px solid rgba(109,58,117,0.25)`,
                            borderRadius: 8,
                            fontSize: 12,
                            fontFamily: "inherit",
                            background: "rgba(255,255,255,0.85)",
                          }}
                        />
                        <span style={{ color: MED, fontSize: 12 }}>to</span>
                        <input
                          type="number"
                          placeholder="Max ৳"
                          value={priceRange[1] === 10000 ? "" : priceRange[1]}
                          min={0}
                          onChange={(e) =>
                            setPriceRange([
                              priceRange[0],
                              Number(e.target.value) || 10000,
                            ])
                          }
                          style={{
                            width: "45%",
                            padding: "6px 10px",
                            border: `1.5px solid rgba(109,58,117,0.25)`,
                            borderRadius: 8,
                            fontSize: 12,
                            fontFamily: "inherit",
                            background: "rgba(255,255,255,0.85)",
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Size Filter */}
                  <div>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 800,
                        color: DARK,
                        marginBottom: 12,
                      }}
                    >
                      📏 Size
                    </div>
                    {allSizes.length === 0 ? (
                      <div style={{ fontSize: 12, color: LIGHT }}>
                        No sizes available for current products
                      </div>
                    ) : (
                      <div
                        style={{ display: "flex", gap: 8, flexWrap: "wrap" }}
                      >
                        {allSizes.map((s) => (
                          <button
                            key={s}
                            onClick={() =>
                              setSelectedSizes((prev) =>
                                prev.includes(s)
                                  ? prev.filter((x) => x !== s)
                                  : [...prev, s],
                              )
                            }
                            style={{
                              width: 48,
                              height: 48,
                              borderRadius: 10,
                              cursor: "pointer",
                              fontSize: 12,
                              fontWeight: 700,
                              fontFamily: "inherit",
                              border: `1.5px solid ${selectedSizes.includes(s) ? PRIMARY : "rgba(109,58,117,0.25)"}`,
                              background: selectedSizes.includes(s)
                                ? "rgba(109,58,117,0.12)"
                                : "rgba(255,255,255,0.7)",
                              color: selectedSizes.includes(s) ? PRIMARY : MED,
                            }}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {searchQuery.trim() && (
              <div
                style={{
                  ...glass,
                  padding: "10px 18px",
                  marginBottom: 16,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ fontSize: 13, color: MED }}>
                  🔍 Showing results for "
                  <b style={{ color: PRIMARY }}>{searchQuery}</b>" —{" "}
                  {visible.length} found
                </span>
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setSearchOpen(false);
                  }}
                  style={{
                    background: "none",
                    border: "none",
                    color: DANGER,
                    cursor: "pointer",
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  ✕ Clear
                </button>
              </div>
            )}
            {products.length === 0 && (
              <div
                style={{
                  ...glass,
                  textAlign: "center",
                  padding: "60px 0",
                  color: MED,
                }}
              >
                <div style={{ fontSize: 50, marginBottom: 12 }}>🌸</div>
                <div>Loading products...</div>
              </div>
            )}
            {visible.length === 0 && products.length > 0 && (
              <div
                style={{
                  ...glass,
                  textAlign: "center",
                  padding: "40px 0",
                  color: MED,
                }}
              >
                <div style={{ fontSize: 40, marginBottom: 10 }}>🔍</div>
                <div style={{ fontWeight: 700, marginBottom: 8 }}>
                  No products found
                </div>
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setCatFilter("all");
                    setSubFilter("all");
                  }}
                  style={{ ...btn, fontSize: 12, padding: "8px 18px" }}
                >
                  Clear filters
                </button>
              </div>
            )}

            {/* Product Grid */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3,1fr)",
                gap: 22,
              }}
            >
              {visible.map((p) => (
                <div
                  key={p.id}
                  style={{
                    ...glass,
                    overflow: "hidden",
                    transition: "transform 0.2s",
                    cursor: "pointer",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.transform = "translateY(-6px)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.transform = "translateY(0)")
                  }
                >
                  <div
                    onClick={() => setSelectedProduct(p)}
                    style={{ position: "relative" }}
                  >
                    <Carousel
                      images={
                        p.imageUrls && p.imageUrls.length
                          ? p.imageUrls
                          : [p.imageUrl]
                      }
                      emoji={p.emoji}
                      height={260}
                    />
                    <span
                      style={{
                        ...catBadge(p.category),
                        position: "absolute",
                        top: 8,
                        left: 8,
                        zIndex: 3,
                      }}
                    >
                      {p.subcategory || p.category}
                    </span>
                    <button
                      onClick={(ev) => {
                        ev.stopPropagation();
                        toggleWishlist(p.id);
                      }}
                      style={{
                        position: "absolute",
                        top: 8,
                        right: 8,
                        background: "rgba(255,255,255,0.85)",
                        border: "none",
                        borderRadius: "50%",
                        width: 30,
                        height: 30,
                        cursor: "pointer",
                        fontSize: 14,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        zIndex: 3,
                      }}
                    >
                      {wishlist.includes(p.id) ? "❤️" : "🤍"}
                    </button>
                    <span
                      style={{
                        position: "absolute",
                        bottom: 8,
                        left: "50%",
                        transform: "translateX(-50%)",
                        background: "rgba(255,255,255,0.7)",
                        borderRadius: 8,
                        padding: "2px 8px",
                        fontSize: 10,
                        color: MED,
                        zIndex: 3,
                      }}
                    >
                      🔍 View
                    </span>
                  </div>
                  <div style={{ padding: "14px 16px" }}>
                    <div
                      onClick={() => setSelectedProduct(p)}
                      style={{
                        fontSize: 14,
                        fontWeight: 700,
                        color: DARK,
                        marginBottom: 4,
                      }}
                    >
                      {p.name}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: MED,
                        lineHeight: 1.5,
                        marginBottom: 10,
                        minHeight: 32,
                      }}
                    >
                      {p.desc}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginBottom: 10,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 18,
                          fontWeight: 800,
                          background: GRAD,
                          WebkitBackgroundClip: "text",
                          WebkitTextFillColor: "transparent",
                        }}
                      >
                        {p.packOptions && p.packOptions.length > 0
                          ? "from "
                          : ""}{" "}
                        ৳
                        {(p.packOptions && p.packOptions.length > 0
                          ? Math.min(...p.packOptions.map((o) => o.price))
                          : p.price
                        ).toLocaleString()}
                      </span>
                      <span style={stockTag(p.stock)}>
                        {p.stock <= 5
                          ? `⚠ ${p.stock} ${t.left}`
                          : `${p.stock} ${t.inStock}`}
                      </span>
                    </div>
                    <button
                      onClick={() => addToCart(p)}
                      disabled={p.stock === 0}
                      style={{
                        ...btn,
                        width: "100%",
                        padding: "10px",
                        opacity: p.stock === 0 ? 0.45 : 1,
                        cursor: p.stock === 0 ? "not-allowed" : "pointer",
                      }}
                    >
                      {p.stock === 0 ? t.outOfStock : t.addCart}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* NOTIFICATIONS PAGE (customers, guests and admin) */}
        {tab === "notifications" && (() => {
          const filters = [
            ["all", "All"], ["unread", "Unread"], ["offers", "🎁 Offers"],
            ["orders", isAdmin ? "🛒 Orders" : "📦 My orders"], ["news", "📢 News"],
          ];
          const shown = notifications.filter((n) =>
            notifFilter === "all" ? true : notifFilter === "unread" ? isUnread(n) : notifKind(n) === notifFilter
          );
          const unreadCount = notifications.filter(isUnread).length;
          return (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12, marginBottom: 6 }}>
                <div>
                  <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0, background: GRAD, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>🔔 Notifications</h1>
                  <p style={{ color: MED, fontSize: 13, margin: "4px 0 0" }}>
                    {unreadCount > 0 ? unreadCount + " unread" : "You're all caught up"}
                    {!user ? " · Log in to also get updates about your orders" : ""}
                  </p>
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {unreadCount > 0 ? (
                    <button onClick={() => markAllRead()} style={{ padding: "8px 16px", borderRadius: 20, border: "1.5px solid " + PRIMARY, background: "transparent", color: PRIMARY, fontWeight: 700, fontSize: 12, cursor: "pointer", fontFamily: "inherit" }}>✓ Mark all as read</button>
                  ) : null}
                  {isAdmin ? (
                    <>
                      <button onClick={() => setShowPromoComposer(true)} style={{ ...btn, padding: "8px 16px", fontSize: 12 }}>🎁 Create promo</button>
                      <button onClick={() => setShowSendNotif(true)} style={{ padding: "8px 16px", borderRadius: 20, border: "1.5px solid " + PRIMARY, background: "rgba(109,58,117,0.06)", color: PRIMARY, fontWeight: 700, fontSize: 12, cursor: "pointer", fontFamily: "inherit" }}>📤 Send message</button>
                    </>
                  ) : null}
                </div>
              </div>

              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "16px 0" }}>
                {filters.map(([key, label]) => (
                  <button key={key} onClick={() => setNotifFilter(key)}
                    style={{ padding: "6px 16px", borderRadius: 20, cursor: "pointer", fontFamily: "inherit", fontWeight: 700, fontSize: 12,
                      border: "1.5px solid " + (notifFilter === key ? PRIMARY : "rgba(109,58,117,0.2)"),
                      background: notifFilter === key ? "rgba(109,58,117,0.1)" : "rgba(255,255,255,0.7)",
                      color: notifFilter === key ? PRIMARY : MED }}>{label}</button>
                ))}
              </div>

              {shown.length === 0 ? (
                <div style={{ ...glass, padding: 36, textAlign: "center", color: MED, fontSize: 14 }}>
                  {notifications.length === 0 ? "No notifications yet. Offers and order updates will show up here." : "Nothing here for this filter."}
                </div>
              ) : shown.map((n) => {
                const open = openNotifId === n.id;
                const unread = isUnread(n);
                const codeInfo = n.promo ? promoCodes.find((p) => p.code === n.promo.code) || null : null;
                return (
                  <div key={n.id} style={{ ...glass, marginBottom: 12, overflow: "hidden", borderLeft: "5px solid " + (unread ? PRIMARY : "rgba(109,58,117,0.15)") }}>
                    <div onClick={() => { setOpenNotifId(open ? null : n.id); if (unread) markIdsRead([n.id]); }}
                      style={{ display: "flex", gap: 12, padding: "14px 16px", cursor: "pointer", alignItems: "flex-start" }}>
                      <div style={{ fontSize: 24, lineHeight: 1 }}>{notifIcon(n)}</div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                          <div style={{ fontSize: 14, fontWeight: unread ? 800 : 600, color: DARK }}>{n.title}</div>
                          <div style={{ fontSize: 11, color: LIGHT, whiteSpace: "nowrap" }}>{relTime(n.createdAt && n.createdAt.seconds)}</div>
                        </div>
                        {!open ? (
                          <div style={{ fontSize: 12, color: MED, marginTop: 3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{n.message}</div>
                        ) : null}
                      </div>
                      {unread ? <div style={{ width: 9, height: 9, borderRadius: "50%", background: PRIMARY, marginTop: 6, flexShrink: 0 }} /> : null}
                    </div>

                    {open ? (
                      <div style={{ padding: "0 16px 16px 52px" }}>
                        {n.type === "promo" && n.promo ? (
                          <PromoCard
                            title={n.title} message={n.message} promo={n.promo} codeInfo={codeInfo}
                            inWallet={wallet.includes((n.promo.code || "").toUpperCase())}
                            isGuest={!user} preview={isAdmin}
                            eligible={promoAudienceOk(codeInfo, user && user.uid)}
                            onSave={() => handlePromoCodeTap(n.promo.code)}
                            onCta={(target) => goPromoTarget(target)}
                          />
                        ) : (
                          <div style={{ fontSize: 13, color: DARK, lineHeight: 1.7, whiteSpace: "pre-line" }}>{n.message}</div>
                        )}
                        <div style={{ fontSize: 11, color: LIGHT, marginTop: 8 }}>
                          {n.createdAt && n.createdAt.seconds ? new Date(n.createdAt.seconds * 1000).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : ""}
                        </div>
                        {n.type === "order" && isAdmin ? (
                          <button onClick={() => setTab("orders")} style={{ ...btn, marginTop: 10, padding: "8px 18px", fontSize: 12 }}>Open Orders →</button>
                        ) : null}
                        {n.type === "order_update" && !isAdmin ? (
                          <button onClick={() => setShowProfile(true)} style={{ ...btn, marginTop: 10, padding: "8px 18px", fontSize: 12 }}>See my orders →</button>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          );
        })()}

        {/* DASHBOARD TAB */}
        {tab === "dashboard" && isAdmin && (
          <div>
            <h1
              style={{
                fontSize: 24,
                fontWeight: 800,
                margin: "0 0 22px",
                background: GRAD,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              📊 {t.dashTitle}
            </h1>
            <div style={{ fontSize: 10, color: LIGHT, margin: "-14px 0 14px" }}>App version: {APP_VERSION}</div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 16,
              }}
            >
              <div />
              <button
                onClick={clearDashboard}
                style={{
                  background: "rgba(255,255,255,0.6)",
                  border: `1px solid rgba(109,58,117,0.3)`,
                  color: MED,
                  padding: "6px 14px",
                  borderRadius: 12,
                  cursor: "pointer",
                  fontSize: 12,
                  fontWeight: 600,
                  fontFamily: "inherit",
                }}
              >
                🔄 Reset Stats
              </button>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4,1fr)",
                gap: 14,
                marginBottom: 22,
              }}
            >
              {[
                {
                  label: "💰 Total Income (Delivered)",
                  value: `৳${realIncome.toLocaleString()}`,
                  sub: `${orders.filter((o) => o.status === "delivered" || o.status === "paid").length} orders`,
                  c: SUCCESS,
                },
                {
                  label: "⏳ Pending Revenue",
                  value: `৳${pendingIncome.toLocaleString()}`,
                  sub: `${orders.filter((o) => o.status === "processing" || o.status === "in_packaging" || o.status === "shipped").length} in progress`,
                  c: WARN,
                },
                {
                  label: "📦 Total Orders",
                  value: orders.length,
                  sub: "All time",
                  c: PURPLE,
                },
                {
                  label: "🛍 Products",
                  value: products.length,
                  sub: `${lowStock.length} low stock`,
                  c: GOLD,
                },
              ].map((m, i) => (
                <div key={i} style={metCard(m.c)}>
                  <div
                    style={{
                      fontSize: 10,
                      color: LIGHT,
                      textTransform: "uppercase",
                      letterSpacing: 0.8,
                      marginBottom: 4,
                    }}
                  >
                    {m.label}
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: DARK }}>
                    {m.value}
                  </div>
                  <div style={{ fontSize: 10, color: MED, marginTop: 3 }}>
                    {m.sub}
                  </div>
                </div>
              ))}
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "2fr 1fr",
                gap: 18,
                marginBottom: 18,
              }}
            >
              <div style={{ ...glass, padding: 20 }}>
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 700,
                    marginBottom: 14,
                    color: PURPLE,
                  }}
                >
                  {t.monthlyRev}
                </div>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={monthlyData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(255,255,255,0.4)"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 12, fill: LIGHT }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: LIGHT }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `৳${(v / 1000).toFixed(0)}K`}
                    />
                    <Tooltip
                      formatter={(v) => [`৳${v.toLocaleString()}`, "Revenue"]}
                    />
                    <defs>
                      <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={PRIMARY} />
                        <stop offset="100%" stopColor={PURPLE} />
                      </linearGradient>
                    </defs>
                    <Bar
                      dataKey="revenue"
                      fill="url(#bg)"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div style={{ ...glass, padding: 20 }}>
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 700,
                    marginBottom: 10,
                    color: PURPLE,
                  }}
                >
                  {t.catRevenue}
                </div>
                <ResponsiveContainer width="100%" height={150}>
                  <PieChart>
                    <Pie
                      data={catRevData}
                      cx="50%"
                      cy="50%"
                      innerRadius={42}
                      outerRadius={65}
                      dataKey="value"
                      paddingAngle={3}
                    >
                      {catRevData.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(v) => [`৳${v.toLocaleString()}`, ""]}
                    />
                  </PieChart>
                </ResponsiveContainer>
                {catRevData.map((item, i) => (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      fontSize: 12,
                      marginTop: 6,
                    }}
                  >
                    <span
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: 2,
                        background: PIE_COLORS[i],
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ color: MED }}>{item.name}</span>
                    <span style={{ marginLeft: "auto", fontWeight: 700 }}>
                      ৳{(item.value / 1000).toFixed(0)}K
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ ...glass, padding: 20, marginBottom: 18 }}>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 700,
                  marginBottom: 14,
                  color: PURPLE,
                }}
              >
                {t.orderTrend}
              </div>
              <ResponsiveContainer width="100%" height={150}>
                <LineChart data={monthlyData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(255,255,255,0.4)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 12, fill: LIGHT }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: LIGHT }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="orders"
                    stroke={PRIMARY}
                    strokeWidth={3}
                    dot={{ fill: PRIMARY, r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            {lowStock.length > 0 && (
              <div
                style={{
                  ...glass,
                  background: "rgba(255,243,224,0.75)",
                  padding: 16,
                }}
              >
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: WARN,
                    marginBottom: 8,
                  }}
                >
                  {t.lowStockAlert}
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {lowStock.map((p) => (
                    <span
                      key={p.id}
                      style={{
                        background: "rgba(255,255,255,0.7)",
                        border: "1px solid rgba(255,204,128,0.6)",
                        borderRadius: 8,
                        padding: "4px 12px",
                        fontSize: 12,
                        color: WARN,
                      }}
                    >
                      {p.emoji} {p.name} — <b>{p.stock}</b>
                    </span>
                  ))}
                </div>
              </div>
            )}

                {/* Category manager */}
                <button onClick={()=>setShowCatMgr(true)}
                  style={{ ...btn,marginBottom:12,marginRight:8,background:"rgba(109,58,117,0.08)",color:PRIMARY,border:`1.5px solid ${PRIMARY}`,boxShadow:"none" }}>
                  🗂 Manage Categories
                </button>

                {/* Promo popup composer */}
                <button onClick={()=>setShowPromoComposer(true)}
                  style={{ ...btn,marginBottom:12,marginRight:8 }}>
                  🎁 Create Promo Popup
                </button>

                {/* Announcement Manager Button */}
                <button onClick={()=>{setEditAnnounce(announcementText);setShowAnnounceMgr(true);}}
                  style={{ ...btn,marginBottom:12,background:"rgba(109,58,117,0.08)",color:PRIMARY,border:`1.5px solid ${PRIMARY}`,boxShadow:"none" }}>
                  📢 Edit Announcement Ticker
                </button>

                {/* Banner Manager Button */}
                <button onClick={openHeroMgr}
                  style={{ ...btn,marginBottom:20,background:"rgba(109,58,117,0.08)",color:PRIMARY,border:`1.5px solid ${PRIMARY}`,boxShadow:"none" }}>
                  🖼 Manage Hero Banners
                </button>
            {/* Promo Code Manager */}
            <div style={{ ...glass, padding: 20, marginTop: 18 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 14,
                }}
              >
                <div style={{ fontSize: 15, fontWeight: 800, color: PURPLE }}>
                  🎟 Promo Code Manager
                </div>
                <button
                  onClick={() => setShowPromoMgr((p) => !p)}
                  style={{ ...btn, padding: "6px 16px", fontSize: 12 }}
                >
                  {showPromoMgr ? "Hide" : "+ New Code"}
                </button>
              </div>
              {showPromoMgr && (
                <div
                  style={{
                    background: "rgba(255,255,255,0.5)",
                    borderRadius: 12,
                    padding: 16,
                    marginBottom: 16,
                  }}
                >
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 10,
                      marginBottom: 10,
                    }}
                  >
                    <div>
                      <label
                        style={{
                          fontSize: 11,
                          color: MED,
                          fontWeight: 700,
                          display: "block",
                          marginBottom: 2,
                        }}
                      >
                        Code *
                      </label>
                      <input
                        style={inp}
                        type="text"
                        placeholder="EID20"
                        value={newPromo.code}
                        onChange={(e) =>
                          setNewPromo((p) => ({
                            ...p,
                            code: e.target.value.toUpperCase(),
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label
                        style={{
                          fontSize: 11,
                          color: MED,
                          fontWeight: 700,
                          display: "block",
                          marginBottom: 2,
                        }}
                      >
                        Type
                      </label>
                      <select
                        style={inp}
                        value={newPromo.type}
                        onChange={(e) =>
                          setNewPromo((p) => ({ ...p, type: e.target.value }))
                        }
                      >
                        <option value="percentage">% Percentage</option>
                        <option value="fixed">৳ Fixed Amount</option>
                      </select>
                    </div>
                    <div>
                      <label
                        style={{
                          fontSize: 11,
                          color: MED,
                          fontWeight: 700,
                          display: "block",
                          marginBottom: 2,
                        }}
                      >
                        Value * {newPromo.type === "percentage" ? "(%)" : "(৳)"}
                      </label>
                      <input
                        style={inp}
                        type="number"
                        placeholder={
                          newPromo.type === "percentage"
                            ? "e.g. 10"
                            : "e.g. 100"
                        }
                        value={newPromo.value}
                        onChange={(e) =>
                          setNewPromo((p) => ({ ...p, value: e.target.value }))
                        }
                      />
                    </div>
                    <div>
                      <label
                        style={{
                          fontSize: 11,
                          color: MED,
                          fontWeight: 700,
                          display: "block",
                          marginBottom: 2,
                        }}
                      >
                        Min Order (৳)
                      </label>
                      <input
                        style={inp}
                        type="number"
                        placeholder="e.g. 500 (optional)"
                        value={newPromo.minOrder}
                        onChange={(e) =>
                          setNewPromo((p) => ({
                            ...p,
                            minOrder: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: 11, color: MED, fontWeight: 700, display: "block", marginBottom: 2 }}>
                        Starts on (optional)
                      </label>
                      <input
                        style={inp}
                        type="date"
                        value={newPromo.startsAt}
                        onChange={(e) => setNewPromo((p) => ({ ...p, startsAt: e.target.value }))}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: 11, color: MED, fontWeight: 700, display: "block", marginBottom: 2 }}>
                        Valid until (optional)
                      </label>
                      <input
                        style={inp}
                        type="date"
                        value={newPromo.expiresAt}
                        onChange={(e) => setNewPromo((p) => ({ ...p, expiresAt: e.target.value }))}
                      />
                    </div>
                  </div>
                  <button onClick={savePromo} style={{ ...btn, fontSize: 13 }}>
                    ✓ Create Promo Code
                  </button>
                </div>
              )}
              {promoCodes.length === 0 ? (
                <div
                  style={{
                    textAlign: "center",
                    color: LIGHT,
                    padding: "16px 0",
                    fontSize: 13,
                  }}
                >
                  No promo codes yet. Create one above!
                </div>
              ) : (
                <div className="kk-tablewrap"><table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    fontSize: 13,
                  }}
                >
                  <thead>
                    <tr>
                      {[
                        "Code",
                        "Type",
                        "Value",
                        "Min Order",
                        "Validity",
                        "Status",
                        "Action",
                      ].map((h) => (
                        <th key={h} style={{ ...TH, fontSize: 11 }}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {promoCodes.map((p) => (
                      <tr
                        key={p.id}
                        style={{ background: "rgba(255,255,255,0.3)" }}
                      >
                        <td
                          style={{
                            ...TD,
                            fontWeight: 800,
                            color: PRIMARY,
                            fontFamily: "monospace",
                          }}
                        >
                          {p.code}
                        </td>
                        <td style={TD}>
                          {p.type === "percentage" ? "% Percentage" : "৳ Fixed"}
                        </td>
                        <td style={{ ...TD, fontWeight: 700 }}>
                          {p.type === "percentage"
                            ? `${p.value}%`
                            : `৳${p.value}`}
                        </td>
                        <td style={TD}>
                          {p.minOrder ? `৳${p.minOrder}` : "None"}
                        </td>
                        <td style={TD}>
                          {p.startsAt || p.expiresAt
                            ? (p.startsAt ? fmtDate(p.startsAt) : "Now") + " → " + (p.expiresAt ? fmtDate(p.expiresAt) : "No end")
                            : "Always"}
                          {p.audienceUids && p.audienceUids.length > 0 && (
                            <div style={{ fontSize: 10, color: PRIMARY, fontWeight: 700 }}>🔒 {p.audienceUids.length} customer(s) only</div>
                          )}
                        </td>
                        <td style={TD}>
                          <span
                            style={{
                              fontSize: 11,
                              padding: "2px 10px",
                              borderRadius: 10,
                              fontWeight: 700,
                              background: promoIsLive(p)
                                ? "rgba(232,245,233,0.85)"
                                : promoStatus(p) === "scheduled" ? "rgba(255,243,224,0.95)" : "rgba(255,235,238,0.85)",
                              color: promoIsLive(p) ? SUCCESS : promoStatus(p) === "scheduled" ? "#E65100" : DANGER,
                            }}
                          >
                            {{ live: "Active", scheduled: "Scheduled", expired: "Expired" }[promoStatus(p)] || "Inactive"}
                          </span>
                        </td>
                        <td style={TD}>
                          <div style={{ display: "flex", gap: 6 }}>
                            <button
                              onClick={() => togglePromo(p.id, p.active)}
                              style={{
                                fontSize: 11,
                                padding: "3px 10px",
                                borderRadius: 8,
                                border: `1px solid rgba(109,58,117,0.3)`,
                                background: "rgba(255,255,255,0.7)",
                                cursor: "pointer",
                                fontWeight: 600,
                                color: MED,
                              }}
                            >
                              {p.active ? "Disable" : "Enable"}
                            </button>
                            {p.audienceUids && p.audienceUids.length > 0 && (
                              <button
                                onClick={() => openPromoToAll(p.id)}
                                style={{
                                  fontSize: 11, padding: "3px 10px", borderRadius: 8,
                                  border: `1px solid rgba(109,58,117,0.3)`, background: "rgba(109,58,117,0.06)",
                                  cursor: "pointer", fontWeight: 600, color: PRIMARY,
                                }}
                              >
                                Open to all
                              </button>
                            )}
                            <button
                              onClick={() => deletePromo(p.id)}
                              style={{
                                fontSize: 11,
                                padding: "3px 10px",
                                borderRadius: 8,
                                border: `1px solid rgba(198,40,40,0.3)`,
                                background: "rgba(255,235,238,0.85)",
                                cursor: "pointer",
                                fontWeight: 600,
                                color: DANGER,
                              }}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table></div>
              )}
            </div>
          </div>
        )}

        {/* INVENTORY TAB */}
        {tab === "inventory" && isAdmin && (
          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 20,
              }}
            >
              <div>
                <h1
                  style={{
                    fontSize: 24,
                    fontWeight: 800,
                    margin: 0,
                    background: GRAD,
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  📦 {t.invTitle}
                </h1>
                <p style={{ color: LIGHT, fontSize: 13, margin: "3px 0 0" }}>
                  {t.invSub}
                </p>
              </div>
              <button onClick={() => setShowForm((f) => !f)} style={{ ...btn }}>
                {showForm ? t.cancel : t.addProduct}
              </button>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3,1fr)",
                gap: 14,
                marginBottom: 20,
              }}
            >
              {[
                [t.totalProducts, products.length, PRIMARY],
                [t.totalStockUnits, totalStock, PURPLE],
                [t.lowStockItems, lowStock.length, DANGER],
              ].map(([l, v, c]) => (
                <div key={l} style={metCard(c)}>
                  <div
                    style={{
                      fontSize: 11,
                      color: LIGHT,
                      textTransform: "uppercase",
                      letterSpacing: 1,
                      marginBottom: 4,
                    }}
                  >
                    {l}
                  </div>
                  <div style={{ fontSize: 26, fontWeight: 800, color: DARK }}>
                    {v}
                  </div>
                </div>
              ))}
            </div>
            {showForm && (
              <ErrorBoundary>
                <div style={{ ...glass, padding: 24, marginBottom: 20 }}>
                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 800,
                      marginBottom: 16,
                      color: PURPLE,
                    }}
                  >
                    🌸 New Product
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 14,
                    }}
                  >
                    {[
                      [t.productName, "name", "text", "Product name"],
                      [t.price, "price", "number", "e.g. 400"],
                      [t.stockQty, "stock", "number", "e.g. 10"],
                    ].map(([l, k, tp, ph]) => (
                      <div key={k}>
                        <label
                          style={{
                            fontSize: 12,
                            color: MED,
                            fontWeight: 700,
                            display: "block",
                            marginBottom: 2,
                          }}
                        >
                          {l}
                        </label>
                        <input
                          style={inp}
                          type={tp}
                          placeholder={ph}
                          value={newP[k]}
                          onChange={(e) =>
                            setNewP((p) => ({ ...p, [k]: e.target.value }))
                          }
                        />
                      </div>
                    ))}
                    <div>
                      <label
                        style={{
                          fontSize: 12,
                          color: MED,
                          fontWeight: 700,
                          display: "block",
                          marginBottom: 2,
                        }}
                      >
                        {t.category}
                      </label>
                      <select
                        style={inp}
                        value={newP.category}
                        onChange={(e) =>
                          setNewP((p) => ({
                            ...p,
                            category: e.target.value,
                            subcategory: "",
                            clothingGroup: "",
                            typeGroup: "",
                          }))
                        }
                      >
                        <option value="jewelry">💍 Jewelry</option>
                        <option value="crafts">🏺 Crafts</option>
                        <option value="clothing">👗 Clothing</option>
                        {customCatList.map((cc) => (<option key={cc.name} value={cc.name}>{cc.emoji} {cc.name}</option>))}
                      </select>
                      <button type="button" onClick={() => setShowCatMgr(true)}
                        style={{ marginTop: 4, background: "none", border: "none", color: PRIMARY, fontSize: 11, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", padding: 0 }}>
                        ＋ New category / subcategory
                      </button>
                    </div>
                    {newP.category === "clothing" && (
                      <div>
                        <label
                          style={{
                            fontSize: 12,
                            color: MED,
                            fontWeight: 700,
                            display: "block",
                            marginBottom: 2,
                          }}
                        >
                          Group *
                        </label>
                        <select
                          style={inp}
                          value={newP.clothingGroup || ""}
                          onChange={(e) =>
                            setNewP((p) => ({
                              ...p,
                              clothingGroup: e.target.value,
                              subcategory: "",
                            }))
                          }
                        >
                          <option value="">-- Select --</option>
                          {Object.keys(clothingGroups).map((g) => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                    {groupNamesOf(newP.category).length > 0 && (
                      <div>
                        <label style={{ fontSize: 12, color: MED, fontWeight: 700, display: "block", marginBottom: 4 }}>Type</label>
                        <select style={inp} value={newP.typeGroup || ""}
                          onChange={(e) => setNewP((p) => ({ ...p, typeGroup: e.target.value, subcategory: "" }))}>
                          <option value="">-- None --</option>
                          {groupNamesOf(newP.category).map((g) => <option key={g} value={g}>{g}</option>)}
                        </select>
                      </div>
                    )}
                    {(newP.category === "jewelry" ||
                      newP.category === "crafts" ||
                      isCustomCat(newP.category) ||
                      (newP.category === "clothing" && newP.clothingGroup)) && (
                      <div>
                        <label
                          style={{
                            fontSize: 12,
                            color: MED,
                            fontWeight: 700,
                            display: "block",
                            marginBottom: 2,
                          }}
                        >
                          Subcategory
                        </label>
                        <select
                          style={inp}
                          value={newP.subcategory || ""}
                          onChange={(e) =>
                            setNewP((p) => ({
                              ...p,
                              subcategory: e.target.value,
                            }))
                          }
                        >
                          <option value="">-- Select --</option>
                          {getSubOptions(newP.category, newP.clothingGroup, newP.typeGroup).map(
                            (s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ),
                          )}
                        </select>
                      </div>
                    )}
                    <div style={{ gridColumn: "span 2" }}>
                      <label
                        style={{
                          fontSize: 12,
                          color: MED,
                          fontWeight: 700,
                          display: "block",
                          marginBottom: 2,
                        }}
                      >
                        {t.description}
                      </label>
                      <input
                        style={inp}
                        placeholder="Brief description"
                        value={newP.desc}
                        onChange={(e) =>
                          setNewP((p) => ({ ...p, desc: e.target.value }))
                        }
                      />
                    </div>
                    <div style={{ gridColumn: "span 2" }}>
                      <label
                        style={{
                          fontSize: 12,
                          color: MED,
                          fontWeight: 700,
                          display: "block",
                          marginBottom: 4,
                        }}
                      >
                        📏 Sizes{" "}
                        <span style={{ fontSize: 10, fontWeight: 400 }}>
                          (Enter to add)
                        </span>
                      </label>
                      <TagInput
                        values={newP.sizes}
                        onChange={(v) => setNewP((p) => ({ ...p, sizes: v }))}
                        placeholder="S, M, L, XL, Free Size..."
                      />
                    </div>
                    <div style={{ gridColumn: "span 2" }}>
                      <label
                        style={{
                          fontSize: 12,
                          color: MED,
                          fontWeight: 700,
                          display: "block",
                          marginBottom: 4,
                        }}
                      >
                        🎨 Colors{" "}
                        <span style={{ fontSize: 10, fontWeight: 400 }}>
                          (Enter to add)
                        </span>
                      </label>
                      <TagInput
                        values={newP.colors}
                        onChange={(v) => setNewP((p) => ({ ...p, colors: v }))}
                        placeholder="Red, Blue, Gold..."
                      />
                    </div>
                    {(newP.colors || []).length > 0 && (
                      <div style={{ gridColumn: "span 2" }}>
                        <label
                          style={{
                            fontSize: 12,
                            color: MED,
                            fontWeight: 700,
                            display: "block",
                            marginBottom: 6,
                          }}
                        >
                          🖼️ Color Images{" "}
                          <span style={{ fontSize: 10, fontWeight: 400 }}>
                            (link image to each color)
                          </span>
                        </label>
                        <ColorImageMapper
                          colors={newP.colors}
                          colorImages={newP.colorImages || {}}
                          onChange={(v) =>
                            setNewP((p) => ({ ...p, colorImages: v }))
                          }
                        />
                      </div>
                    )}
                    <div style={{ gridColumn: "span 2" }}>
                      <label
                        style={{
                          fontSize: 12,
                          color: MED,
                          fontWeight: 700,
                          display: "block",
                          marginBottom: 4,
                        }}
                      >
                        📦 Pack Sizes with Prices{" "}
                        <span style={{ fontSize: 10, fontWeight: 400 }}>
                          (each pack = different price)
                        </span>
                      </label>
                      <PackOptionInput
                        options={newP.packOptions || []}
                        onChange={(v) =>
                          setNewP((p) => ({ ...p, packOptions: v }))
                        }
                      />
                    </div>
                    <div style={{ gridColumn: "span 2" }}>
                      <label
                        style={{
                          fontSize: 12,
                          color: MED,
                          fontWeight: 700,
                          display: "block",
                          marginBottom: 4,
                        }}
                      >
                        {t.photo}
                      </label>
                      <div
                        style={{ fontSize: 11, color: LIGHT, marginBottom: 8 }}
                      >
                        Upload to{" "}
                        <a
                          href="https://imgbb.com"
                          target="_blank"
                          rel="noreferrer"
                          style={{ color: PRIMARY, fontWeight: 700 }}
                        >
                          imgbb.com
                        </a>{" "}
                        → BBCode → copy URL between [img]...[/img]
                      </div>
                      {(newP.imageUrls || [""]).map((url, i) => (
                        <div
                          key={i}
                          style={{
                            display: "flex",
                            gap: 8,
                            marginBottom: 8,
                            alignItems: "center",
                          }}
                        >
                          <span
                            style={{
                              fontSize: 11,
                              color: MED,
                              fontWeight: 700,
                              minWidth: 20,
                            }}
                          >
                            #{i + 1}
                          </span>
                          <input
                            style={{ ...inp, marginTop: 0, flex: 1 }}
                            type="text"
                            placeholder={"Photo " + (i + 1) + " URL"}
                            value={url}
                            onChange={(e) => {
                              const a = [...(newP.imageUrls || [""])];
                              a[i] = e.target.value;
                              setNewP((p) => ({
                                ...p,
                                imageUrls: a,
                                imageUrl: a[0] || "",
                              }));
                            }}
                          />
                          {url && (
                            <img
                              src={url}
                              alt=""
                              onError={(e) => {
                                e.target.style.display = "none";
                              }}
                              style={{
                                width: 40,
                                height: 40,
                                objectFit: "cover",
                                borderRadius: 6,
                                border: "1px solid rgba(255,255,255,0.6)",
                                flexShrink: 0,
                              }}
                            />
                          )}
                          {(newP.imageUrls || [""]).length > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                const a = [...(newP.imageUrls || [""])];
                                a.splice(i, 1);
                                setNewP((p) => ({
                                  ...p,
                                  imageUrls: a,
                                  imageUrl: a[0] || "",
                                }));
                              }}
                              style={{
                                background: "rgba(255,235,238,0.9)",
                                border: "1px solid rgba(198,40,40,0.3)",
                                color: DANGER,
                                borderRadius: 6,
                                width: 28,
                                height: 28,
                                cursor: "pointer",
                                fontSize: 14,
                                flexShrink: 0,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              ✕
                            </button>
                          )}
                        </div>
                      ))}
                      {(newP.imageUrls || [""]).length < 5 && (
                        <button
                          type="button"
                          onClick={() =>
                            setNewP((p) => ({
                              ...p,
                              imageUrls: [...(p.imageUrls || [""]), ""],
                            }))
                          }
                          style={{
                            fontSize: 12,
                            color: PRIMARY,
                            background: "rgba(109,58,117,0.08)",
                            border: "1px dashed rgba(109,58,117,0.4)",
                            borderRadius: 8,
                            padding: "5px 14px",
                            cursor: "pointer",
                            fontWeight: 600,
                            fontFamily: "inherit",
                          }}
                        >
                          + Add another photo
                        </button>
                      )}
                    </div>
                  </div>
                  <button
                    style={{ ...btn, marginTop: 16 }}
                    onClick={addProduct}
                  >
                    {t.saveDb}
                  </button>
                </div>
              </ErrorBoundary>
            )}
            <div style={{ ...glass, overflow: "hidden" }}>
              <div className="kk-tablewrap"><table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: 13,
                }}
              >
                <thead>
                  <tr>
                    {[
                      "Product",
                      "Category",
                      "Price",
                      "Stock",
                      t.status,
                      t.adjust,
                    ].map((h) => (
                      <th key={h} style={TH}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr
                      key={p.id}
                      style={{
                        background:
                          p.stock === 0
                            ? "rgba(255,235,238,0.4)"
                            : "transparent",
                      }}
                    >
                      <td style={TD}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                          }}
                        >
                          {p.imageUrl ? (
                            <img
                              src={p.imageUrl}
                              alt={p.name}
                              style={{
                                width: 44,
                                height: 44,
                                borderRadius: 8,
                                objectFit: "cover",
                                border: "1px solid rgba(255,255,255,0.6)",
                              }}
                            />
                          ) : (
                            <span
                              style={{
                                fontSize: 28,
                                width: 44,
                                height: 44,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                background: "rgba(255,255,255,0.5)",
                                borderRadius: 8,
                              }}
                            >
                              {p.emoji}
                            </span>
                          )}
                          <div>
                            <div style={{ fontWeight: 700, color: DARK }}>
                              {p.name}
                            </div>
                            <div style={{ fontSize: 11, color: LIGHT }}>
                              {(p.desc || "").slice(0, 40)}
                              {(p.desc || "").length > 40 ? "…" : ""}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td style={TD}>
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 2,
                          }}
                        >
                          <span style={catBadge(p.category)}>{p.category}</span>
                          {p.subcategory && (
                            <span style={{ fontSize: 10, color: MED }}>
                              {p.clothingGroup ? `${p.clothingGroup} › ` : ""}
                              {p.subcategory}
                            </span>
                          )}
                        </div>
                      </td>
                      <td style={{ ...TD, fontWeight: 700, color: PRIMARY }}>
                        ৳{p.price.toLocaleString()}
                      </td>
                      <td
                        style={{
                          ...TD,
                          fontWeight: 800,
                          fontSize: 16,
                          color: p.stock <= 5 ? DANGER : DARK,
                        }}
                      >
                        {p.stock}
                      </td>
                      <td style={TD}>
                        <span
                          style={{
                            display: "inline-block",
                            fontSize: 11,
                            padding: "3px 10px",
                            borderRadius: 8,
                            fontWeight: 700,
                            background:
                              p.stock === 0
                                ? "rgba(255,235,238,0.85)"
                                : p.stock <= 5
                                  ? "rgba(255,243,224,0.85)"
                                  : "rgba(232,245,233,0.85)",
                            color:
                              p.stock === 0
                                ? DANGER
                                : p.stock <= 5
                                  ? WARN
                                  : SUCCESS,
                          }}
                        >
                          {p.stock === 0
                            ? t.noStock
                            : p.stock <= 5
                              ? t.lowStock
                              : t.inStockLabel}
                        </span>
                      </td>
                      <td style={TD}>
                        <div
                          style={{ display: "flex", gap: 5, flexWrap: "wrap" }}
                        >
                          <button
                            style={qBtnS}
                            onClick={() => adjustStock(p.id, -1)}
                          >
                            −
                          </button>
                          <button
                            style={qBtnS}
                            onClick={() => adjustStock(p.id, 5)}
                          >
                            +5
                          </button>
                          <button
                            style={qBtnS}
                            onClick={() => adjustStock(p.id, 10)}
                          >
                            +10
                          </button>
                          <button
                            onClick={() =>
                              setEditProduct({
                                ...p,
                                imageUrls:
                                  p.imageUrls && p.imageUrls.length
                                    ? p.imageUrls
                                    : [p.imageUrl || ""],
                                sizes: p.sizes || [],
                                colors: p.colors || [],
                                pieceCounts: p.pieceCounts || [],
                                packOptions: p.packOptions || [],
                                colorImages: p.colorImages || {},
                              })
                            }
                            style={{
                              ...qBtnS,
                              width: "auto",
                              padding: "0 10px",
                              background: "rgba(227,242,253,0.9)",
                              color: INFO,
                              border: `1px solid rgba(21,101,192,0.3)`,
                              fontSize: 12,
                              fontWeight: 700,
                            }}
                          >
                            ✏️
                          </button>
                          <button
                            onClick={() => deleteProduct(p.id, p.name)}
                            style={{
                              ...qBtnS,
                              width: "auto",
                              padding: "0 10px",
                              background: "rgba(255,235,238,0.9)",
                              color: DANGER,
                              border: `1px solid rgba(198,40,40,0.3)`,
                              fontSize: 12,
                              fontWeight: 700,
                            }}
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table></div>
            </div>
          </div>
        )}

        {/* ORDERS TAB */}
        {tab === "orders" && isAdmin && (
          <div>
            <h1
              style={{
                fontSize: 24,
                fontWeight: 800,
                margin: "0 0 8px",
                background: GRAD,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              📋 {t.ordersTitle}
            </h1>
            <p style={{ color: LIGHT, fontSize: 13, marginBottom: 22 }}>
              {orders.length} {t.ordersLive}
            </p>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4,1fr)",
                gap: 10,
                marginBottom: 22,
              }}
            >
              {ORDER_STATUSES.map((s) => (
                <div
                  key={s.value}
                  style={{
                    ...glass,
                    background: s.bg,
                    padding: "12px 14px",
                    textAlign: "center",
                    borderLeft: `3px solid ${s.color}`,
                  }}
                >
                  <div
                    style={{ fontSize: 22, fontWeight: 800, color: s.color }}
                  >
                    {orders.filter((o) => o.status === s.value).length}
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: s.color,
                      marginTop: 2,
                      fontWeight: 700,
                    }}
                  >
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
            <div style={{ ...glass, overflow: "hidden", marginBottom: 18 }}>
              <div className="kk-tablewrap"><table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: 13,
                }}
              >
                <thead>
                  <tr>
                    {[
                      "Order ID",
                      "Date",
                      "Customer",
                      "Items",
                      "Total",
                      "Update Status",
                    ].map((h) => (
                      <th key={h} style={TH}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {orders.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        style={{
                          ...TD,
                          textAlign: "center",
                          color: LIGHT,
                          padding: 40,
                        }}
                      >
                        {t.noOrders}
                      </td>
                    </tr>
                  )}
                  {orders.map((o) => {
                    const st = ORDER_STATUSES.find(
                      (s) => s.value === o.status,
                    ) || { color: MED, bg: "rgba(245,245,245,0.9)" };
                    return (
                      <React.Fragment key={o.id}>
                      <tr style={{ background:"rgba(255,255,255,0.15)",cursor:"pointer" }}
                        onClick={()=>setExpandedOrderId(expandedOrderId===o.id?null:o.id)}>
                        <td style={{ ...TD,fontWeight:600,color:PRIMARY,fontFamily:"monospace",fontSize:11 }}>
                          #{(o.id||"").slice(-6).toUpperCase()} {expandedOrderId===o.id?"▲":"▼"}
                        </td>
                        <td style={{ ...TD,color:MED,fontSize:11 }}>
                          {o.createdAt?.seconds?new Date(o.createdAt.seconds*1000).toLocaleDateString():"—"}
                        </td>
                        <td style={{ ...TD,fontWeight:600,fontSize:12 }} onClick={(e)=>e.stopPropagation()}>
                          <button onClick={()=>openCustomerDetail(o)} title="See this customer's details and order history"
                            style={{ background:"none",border:"none",padding:0,cursor:"pointer",fontFamily:"inherit",fontWeight:700,fontSize:12,color:PRIMARY,textDecoration:"underline",textAlign:"left" }}>
                            {o.customer?.name||"—"}
                          </button><br/>
                          <span style={{ fontSize:10,color:MED }}>{o.customer?.phone||""}</span>
                        </td>
                        <td style={{ ...TD,color:MED,fontSize:11 }}>
                          {(o.items||[]).length} item(s)
                        </td>
                        <td style={{ ...TD,fontWeight:800,color:PRIMARY,fontSize:13 }}>
                          ৳{(o.total||0).toLocaleString()}
                        </td>
                        <td style={{ ...TD,minWidth:160 }} onClick={e=>e.stopPropagation()}>
                          <select value={o.status||"processing"} onChange={e=>updateOrderStatus(o.id,e.target.value)}
                            style={{ width:"100%",padding:"6px 8px",borderRadius:8,border:`1.5px solid ${st.color}`,background:st.bg,color:st.color,fontWeight:700,fontSize:11,fontFamily:"inherit",cursor:"pointer" }}>
                            {ORDER_STATUSES.map(s=><option key={s.value} value={s.value}>{s.label}</option>)}
                          </select>
                        </td>
                      </tr>
                      {expandedOrderId===o.id&&(
                        <tr><td colSpan={6} style={{ padding:0,background:"rgba(255,249,251,0.5)" }}>
                          <div style={{ padding:"14px 16px",margin:"0 8px 8px",borderRadius:12,background:"#FFF",border:"1px solid rgba(109,58,117,0.12)" }}>
                            <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:16,marginBottom:14 }}>
                              <div>
                                <div style={{ fontSize:11,fontWeight:800,color:PRIMARY,letterSpacing:1,marginBottom:6 }}>👤 CUSTOMER</div>
                                <div style={{ fontSize:12,fontWeight:700,color:DARK }}>{o.customer?.name||"—"}</div>
                                <button onClick={()=>openCustomerDetail(o)} style={{ background:"none",border:"none",padding:0,cursor:"pointer",fontFamily:"inherit",fontSize:11,fontWeight:700,color:PRIMARY,textDecoration:"underline",marginBottom:2 }}>View details &amp; order history →</button>
                                <div style={{ fontSize:11,color:MED }}>{o.customer?.phone||"—"}</div>
                                <div style={{ fontSize:11,color:MED }}>{o.customer?.email||"—"}</div>
                              </div>
                              <div>
                                <div style={{ fontSize:11,fontWeight:800,color:PRIMARY,letterSpacing:1,marginBottom:6 }}>📍 ADDRESS</div>
                                <div style={{ fontSize:11,color:DARK,lineHeight:1.7 }}>
                                  {o.customer?.houseRoad&&<div>{o.customer.houseRoad}</div>}
                                  <div>{[o.customer?.thana,o.customer?.area].filter(Boolean).join(", ")}</div>
                                  <div style={{ fontWeight:600 }}>{[o.customer?.district,o.customer?.postOffice].filter(Boolean).join(" — ")}</div>
                                </div>
                              </div>
                              <div>
                                <div style={{ fontSize:11,fontWeight:800,color:PRIMARY,letterSpacing:1,marginBottom:6 }}>💳 PAYMENT</div>
                                <div style={{ fontSize:12,fontWeight:700,color:DARK }}>{o.paymentMethod==="cod"?"Cash on Delivery":o.paymentGateway||"Online"}</div>
                                {o.transactionId&&<div style={{ fontSize:11,color:MED,fontFamily:"monospace" }}>TX: {o.transactionId}</div>}
                                <div style={{ fontSize:11,color:MED }}>Delivery: ৳{o.deliveryCharge||0}</div>
                                {o.promoCode&&<div style={{ fontSize:11,color:SUCCESS }}>Promo: {o.promoCode} (-৳{o.discount||0})</div>}
                              </div>
                            </div>
                            <div style={{ borderTop:"1px solid rgba(109,58,117,0.1)",paddingTop:10 }}>
                              <div style={{ fontSize:11,fontWeight:800,color:PRIMARY,letterSpacing:1,marginBottom:8 }}>📦 ITEMS</div>
                              <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
                                {(o.items||[]).map((item,idx)=>(
                                  <div key={idx} style={{ display:"flex",justifyContent:"space-between",padding:"6px 10px",background:"rgba(109,58,117,0.04)",borderRadius:8 }}>
                                    <div>
                                      <span style={{ fontSize:12,fontWeight:700,color:DARK }}>{item.name}</span>
                                      <span style={{ fontSize:11,color:MED,marginLeft:8 }}>× {item.qty}</span>
                                    </div>
                                    <span style={{ fontSize:12,fontWeight:800,color:PRIMARY }}>৳{(item.qty*item.price).toLocaleString()}</span>
                                  </div>
                                ))}
                              </div>
                              <div style={{ display:"flex",justifyContent:"flex-end",gap:14,marginTop:8,fontSize:12 }}>
                                <span style={{ color:MED }}>Subtotal: ৳{(o.subtotal||0).toLocaleString()}</span>
                                <span style={{ color:MED }}>+Delivery: ৳{o.deliveryCharge||0}</span>
                                {o.discount>0&&<span style={{ color:SUCCESS }}>-Discount: ৳{o.discount}</span>}
                                <span style={{ fontWeight:900,color:PRIMARY,fontSize:14 }}>Total: ৳{(o.total||0).toLocaleString()}</span>
                              </div>
                            </div>
                          </div>
                        </td></tr>
                      )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table></div>
            </div>
            <div
              style={{
                ...glass,
                padding: "14px 20px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span style={{ color: MED, fontSize: 14 }}>{t.totalRevAll}</span>
              <span
                style={{
                  fontSize: 22,
                  fontWeight: 800,
                  background: GRAD,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                ৳
                {orders
                  .reduce((s, o) => s + (o.total || 0), 0)
                  .toLocaleString()}
              </span>
            </div>
          </div>
        )}
      </main>

      {/* PRODUCT DETAIL MODAL — Kingsbury style */}
      {selectedProduct && (
        <>
          <div
            onClick={() => {
              setSelectedProduct(null);
              setZoom(1);
            }}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(10,0,20,0.75)",
              zIndex: 200,
              backdropFilter: "blur(6px)",
            }}
          />
          <div
            style={{
              position: "fixed",
              top: "50%",
              left: "50%",
              transform: "translate(-50%,-50%)",
              width: "min(1100px,96vw)",
              maxHeight: "92vh",
              overflowY: "auto",
              background: "#FFF",
              borderRadius: 20,
              zIndex: 201,
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              boxShadow: "0 32px 100px rgba(0,0,0,0.4)",
            }}
          >
            {/* ── LEFT: Image Gallery ── */}
            <div
              style={{
                position: "relative",
                background: "#F9F0F8",
                borderRadius: "20px 0 0 20px",
                overflow: "hidden",
                minHeight: 500,
              }}
            >
              {/* Main large image with zoom */}
              <div
                style={{
                  height: 420,
                  overflow: "hidden",
                  transform: `scale(${zoom})`,
                  transformOrigin: "center center",
                  transition: dragging ? "none" : "transform 0.2s",
                  cursor: zoom > 1 ? "grab" : "zoom-in",
                }}
                onMouseDown={(e) => {
                  if (zoom > 1) {
                    setDragging(true);
                    setDragStart({ x: e.clientX, y: e.clientY });
                  }
                }}
                onMouseMove={(e) => {
                  if (dragging) {
                    setPan({
                      x: pan.x + (e.clientX - dragStart.x) * 0.5,
                      y: pan.y + (e.clientY - dragStart.y) * 0.5,
                    });
                    setDragStart({ x: e.clientX, y: e.clientY });
                  }
                }}
                onMouseUp={() => setDragging(false)}
                onMouseLeave={() => setDragging(false)}
                onClick={() => zoom === 1 && setZoom(2)}
              >
                {(() => {
                  const imgs =
                    selectedProduct.imageUrls &&
                    selectedProduct.imageUrls.length
                      ? selectedProduct.imageUrls
                      : [selectedProduct.imageUrl];
                  const colorImg =
                    selColor &&
                    selectedProduct.colorImages &&
                    selectedProduct.colorImages[selColor];
                  const allImgs = colorImg
                    ? [colorImg, ...imgs.filter((u) => u && u !== colorImg)]
                    : imgs;
                  const validImgs = allImgs.filter(Boolean);
                  const mainImg = validImgs[activeImgIdx] || validImgs[0];
                  return mainImg ? (
                    <img
                      src={mainImg}
                      alt={selectedProduct.name}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "contain",
                        transform: `translate(${pan.x}px,${pan.y}px)`,
                        transition: dragging ? "none" : "transform 0.1s",
                        userSelect: "none",
                        pointerEvents: "none",
                        padding: 8,
                      }}
                      draggable={false}
                    />
                  ) : (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        height: "100%",
                        fontSize: 100,
                      }}
                    >
                      {selectedProduct.emoji}
                    </div>
                  );
                })()}
              </div>
              {/* Zoom controls */}
              <div
                style={{
                  position: "absolute",
                  top: 10,
                  right: 10,
                  display: "flex",
                  gap: 6,
                  zIndex: 5,
                }}
              >
                <button
                  onClick={() => {
                    setZoom((z) => Math.min(3, z + 0.5));
                    setPan({ x: 0, y: 0 });
                  }}
                  style={{
                    background: "rgba(255,255,255,0.9)",
                    border: "1px solid rgba(109,58,117,0.3)",
                    borderRadius: 8,
                    width: 30,
                    height: 30,
                    cursor: "pointer",
                    fontSize: 14,
                    fontWeight: 700,
                    color: PRIMARY,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  +
                </button>
                <span
                  style={{
                    background: "rgba(255,255,255,0.9)",
                    borderRadius: 8,
                    padding: "0 7px",
                    fontSize: 11,
                    fontWeight: 700,
                    color: MED,
                    height: 30,
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  onClick={() => {
                    setZoom((z) => Math.max(1, z - 0.5));
                    if (zoom <= 1.5) setPan({ x: 0, y: 0 });
                  }}
                  style={{
                    background: "rgba(255,255,255,0.9)",
                    border: "1px solid rgba(109,58,117,0.3)",
                    borderRadius: 8,
                    width: 30,
                    height: 30,
                    cursor: "pointer",
                    fontSize: 14,
                    fontWeight: 700,
                    color: PRIMARY,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  −
                </button>
                {zoom > 1 && (
                  <button
                    onClick={() => {
                      setZoom(1);
                      setPan({ x: 0, y: 0 });
                    }}
                    style={{
                      background: "rgba(255,255,255,0.9)",
                      border: "1px solid rgba(109,58,117,0.2)",
                      borderRadius: 8,
                      padding: "0 8px",
                      height: 30,
                      cursor: "pointer",
                      fontSize: 10,
                      fontWeight: 600,
                      color: MED,
                    }}
                  >
                    Reset
                  </button>
                )}
              </div>
              {/* Thumbnail strip */}
              {(() => {
                const imgs =
                  selectedProduct.imageUrls && selectedProduct.imageUrls.length
                    ? selectedProduct.imageUrls
                    : [selectedProduct.imageUrl];
                const colorImg =
                  selColor &&
                  selectedProduct.colorImages &&
                  selectedProduct.colorImages[selColor];
                const allImgs = colorImg
                  ? [colorImg, ...imgs.filter((u) => u && u !== colorImg)]
                  : imgs;
                const validImgs = allImgs.filter(Boolean);
                if (validImgs.length <= 1) return null;
                return (
                  <div
                    style={{
                      display: "flex",
                      gap: 8,
                      padding: "10px 12px",
                      overflowX: "auto",
                    }}
                  >
                    {validImgs.map((img, i) => (
                      <img
                        key={i}
                        src={img}
                        alt=""
                        onClick={() => {
                          setActiveImgIdx(i);
                          setZoom(1);
                          setPan({ x: 0, y: 0 });
                        }}
                        style={{
                          width: 64,
                          height: 64,
                          objectFit: "cover",
                          borderRadius: 8,
                          cursor: "pointer",
                          flexShrink: 0,
                          border:
                            activeImgIdx === i
                              ? `2.5px solid ${PRIMARY}`
                              : "2px solid rgba(109,58,117,0.15)",
                          opacity: activeImgIdx === i ? 1 : 0.7,
                          transition: "all 0.2s",
                        }}
                      />
                    ))}
                  </div>
                );
              })()}
              {/* Close button */}
              <button
                onClick={() => {
                  setSelectedProduct(null);
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                  setActiveImgIdx(0);
                }}
                style={{
                  position: "absolute",
                  top: 10,
                  left: 10,
                  background: "rgba(255,255,255,0.9)",
                  border: "none",
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  cursor: "pointer",
                  fontSize: 16,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  zIndex: 5,
                  color: DARK,
                }}
              >
                ✕
              </button>
            </div>

            {/* ── RIGHT: Product Info ── */}
            <div
              style={{
                padding: "32px 28px",
                overflowY: "auto",
                maxHeight: "92vh",
              }}
            >
              {/* Brand tag */}
              <div
                style={{
                  fontSize: 11,
                  color: LIGHT,
                  fontWeight: 700,
                  letterSpacing: 2,
                  textTransform: "uppercase",
                  marginBottom: 4,
                }}
              >
                কাঁকনবালা
              </div>
              {/* Subcategory badge */}
              <span
                style={{
                  ...catBadge(selectedProduct.category),
                  marginBottom: 10,
                }}
              >
                {selectedProduct.subcategory || selectedProduct.category}
              </span>
              {/* Name */}
              <h1
                style={{
                  fontSize: 26,
                  fontWeight: 900,
                  color: DARK,
                  margin: "8px 0 12px",
                  lineHeight: 1.2,
                }}
              >
                {selectedProduct.name}
              </h1>

              {/* Price */}
              <div
                style={{
                  fontSize: 28,
                  fontWeight: 900,
                  background: GRAD,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  marginBottom: 6,
                }}
              >
                ৳{getDisplayPrice(selectedProduct, selPiece).toLocaleString()}
              </div>

              {/* Stock status */}
              <div style={{ marginBottom: 18 }}>
                {selectedProduct.stock === 0 ? (
                  <span
                    style={{ fontSize: 12, fontWeight: 700, color: DANGER }}
                  >
                    ● Out of Stock
                  </span>
                ) : selectedProduct.stock <= 5 ? (
                  <span style={{ fontSize: 12, fontWeight: 700, color: WARN }}>
                    ● Only {selectedProduct.stock} left
                  </span>
                ) : (
                  <span
                    style={{ fontSize: 12, fontWeight: 700, color: SUCCESS }}
                  >
                    ● In Stock
                  </span>
                )}
              </div>

              {/* Pack sizes with prices */}
              {selectedProduct.packOptions &&
                selectedProduct.packOptions.length > 0 && (
                  <div style={{ marginBottom: 18 }}>
                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        color: DARK,
                        marginBottom: 8,
                        letterSpacing: 0.5,
                        textTransform: "uppercase",
                      }}
                    >
                      📦 Pack Size
                    </div>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      {selectedProduct.packOptions.map((opt) => (
                        <button
                          key={opt.label}
                          onClick={() => setSelPiece(opt.label)}
                          style={{
                            padding: "10px 16px",
                            borderRadius: 10,
                            cursor: "pointer",
                            fontFamily: "inherit",
                            textAlign: "center",
                            border: `2px solid ${selPiece === opt.label ? PRIMARY : "rgba(109,58,117,0.2)"}`,
                            background:
                              selPiece === opt.label
                                ? "rgba(109,58,117,0.08)"
                                : "rgba(255,255,255,0.8)",
                          }}
                        >
                          <div
                            style={{
                              fontSize: 12,
                              fontWeight: 700,
                              color: selPiece === opt.label ? PRIMARY : MED,
                            }}
                          >
                            {opt.label}
                          </div>
                          <div
                            style={{
                              fontSize: 13,
                              fontWeight: 800,
                              color: PRIMARY,
                            }}
                          >
                            ৳{opt.price}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

              {/* Sizes */}
              {selectedProduct.sizes && selectedProduct.sizes.length > 0 && (
                <div style={{ marginBottom: 18 }}>
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: DARK,
                      marginBottom: 8,
                      letterSpacing: 0.5,
                      textTransform: "uppercase",
                    }}
                  >
                    📏 Size Guide
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {selectedProduct.sizes.map((sz) => (
                      <button
                        key={sz}
                        onClick={() => setSelSize(sz)}
                        style={{
                          width: 50,
                          height: 50,
                          borderRadius: 8,
                          cursor: "pointer",
                          fontSize: 12,
                          fontWeight: 700,
                          fontFamily: "inherit",
                          border: `2px solid ${selSize === sz ? PRIMARY : "rgba(109,58,117,0.2)"}`,
                          background:
                            selSize === sz ? "rgba(109,58,117,0.08)" : "#FFF",
                          color: selSize === sz ? PRIMARY : DARK,
                        }}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Colors */}
              {selectedProduct.colors && selectedProduct.colors.length > 0 && (
                <div style={{ marginBottom: 20 }}>
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: DARK,
                      marginBottom: 8,
                      letterSpacing: 0.5,
                      textTransform: "uppercase",
                    }}
                  >
                    🎨 Colors ({selectedProduct.colors.length} available)
                    {selColor && (
                      <span
                        style={{
                          fontWeight: 400,
                          textTransform: "none",
                          letterSpacing: 0,
                        }}
                      >
                        {" "}
                        — {selColor}
                      </span>
                    )}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      gap: 10,
                      flexWrap: "wrap",
                      alignItems: "center",
                    }}
                  >
                    {selectedProduct.colors.map((cl) => {
                      const hex =
                        COLOR_MAP[cl.toLowerCase()] ||
                        COLOR_MAP[cl.toLowerCase().replace(/\s/g, "_")];
                      const colorImg =
                        selectedProduct.colorImages &&
                        selectedProduct.colorImages[cl];
                      return (
                        <div
                          key={cl}
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            gap: 4,
                          }}
                        >
                          <button
                            onClick={() => {
                              setSelColor(cl);
                              setActiveImgIdx(0);
                            }}
                            title={cl}
                            style={{
                              width: 38,
                              height: 38,
                              borderRadius: "50%",
                              cursor: "pointer",
                              position: "relative",
                              overflow: "hidden",
                              background:
                                hex ||
                                "linear-gradient(135deg,#6D3A75,#4E2958)",
                              border:
                                selColor === cl
                                  ? `3px solid ${PRIMARY}`
                                  : `2px solid rgba(255,255,255,0.9)`,
                              boxShadow:
                                selColor === cl
                                  ? `0 0 0 2px ${PRIMARY},0 2px 10px rgba(0,0,0,0.2)`
                                  : "0 2px 6px rgba(0,0,0,0.15)",
                              outline: "none",
                              transition: "all 0.2s",
                            }}
                          >
                            {colorImg && (
                              <img
                                src={colorImg}
                                alt={cl}
                                style={{
                                  position: "absolute",
                                  inset: 0,
                                  width: "100%",
                                  height: "100%",
                                  objectFit: "cover",
                                  borderRadius: "50%",
                                  opacity: 0.85,
                                }}
                                onError={(e) => {
                                  e.target.style.display = "none";
                                }}
                              />
                            )}
                          </button>
                          <span
                            style={{
                              fontSize: 9,
                              color: selColor === cl ? PRIMARY : LIGHT,
                              fontWeight: selColor === cl ? 700 : 400,
                              textAlign: "center",
                              maxWidth: 44,
                              lineHeight: 1.2,
                            }}
                          >
                            {cl}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Add to Cart button */}
              <button
                onClick={() => {
                  addToCart(
                    {
                      ...selectedProduct,
                      price: getDisplayPrice(selectedProduct, selPiece),
                    },
                    { size: selSize, color: selColor, piece: selPiece },
                  );
                  setSelectedProduct(null);
                  setZoom(1);
                  setActiveImgIdx(0);
                }}
                disabled={selectedProduct.stock === 0}
                style={{
                  width: "100%",
                  padding: "16px",
                  fontSize: 15,
                  fontWeight: 800,
                  letterSpacing: 1,
                  textTransform: "uppercase",
                  background: selectedProduct.stock === 0 ? "#DDD" : GRAD,
                  color: "#FFF",
                  border: "none",
                  borderRadius: 12,
                  cursor:
                    selectedProduct.stock === 0 ? "not-allowed" : "pointer",
                  marginBottom: 12,
                  boxShadow:
                    selectedProduct.stock === 0
                      ? "none"
                      : "0 6px 20px rgba(109,58,117,0.4)",
                  transition: "all 0.2s",
                  fontFamily: "inherit",
                }}
              >
                {selectedProduct.stock === 0
                  ? "Out of Stock"
                  : "Add to Cart 🛒"}
              </button>

              {/* Wishlist button */}
              <button
                onClick={() => toggleWishlist(selectedProduct.id)}
                style={{
                  width: "100%",
                  padding: "13px",
                  fontSize: 14,
                  fontWeight: 700,
                  fontFamily: "inherit",
                  background: "transparent",
                  color: wishlist.includes(selectedProduct.id) ? DANGER : MED,
                  border: `2px solid ${wishlist.includes(selectedProduct.id) ? DANGER : "rgba(109,58,117,0.25)"}`,
                  borderRadius: 12,
                  cursor: "pointer",
                  marginBottom: 20,
                  transition: "all 0.2s",
                }}
              >
                {wishlist.includes(selectedProduct.id)
                  ? "❤️ Saved to Wishlist"
                  : "🤍 Add to Wishlist"}
              </button>

              {/* Write Review Button */}
              {user && !isAdmin && (
                <button onClick={()=>{setReviewProduct(selectedProduct);setShowReviewModal(true);setReviewRating(5);setReviewText("");setReviewImage("");}}
                  style={{ width:"100%",padding:"11px",fontSize:13,fontWeight:700,fontFamily:"inherit",background:"rgba(109,58,117,0.06)",border:`1.5px solid ${PRIMARY}`,color:PRIMARY,borderRadius:12,cursor:"pointer",marginBottom:12 }}>
                  ✍️ Write a Review
                </button>
              )}

              {/* Published Reviews */}
              {(()=>{
                const pReviews = publishedReviews.filter(r=>r.productId===selectedProduct.id);
                if(!pReviews.length) return null;
                const avgRating = pReviews.reduce((s,r)=>s+r.rating,0)/pReviews.length;
                return (
                  <div style={{ marginBottom:16,borderTop:"1px solid rgba(109,58,117,0.1)",paddingTop:14 }}>
                    {/* Rating summary */}
                    <div style={{ display:"flex",alignItems:"center",gap:12,marginBottom:14,padding:"10px 14px",background:"rgba(255,249,251,0.8)",borderRadius:12 }}>
                      <div style={{ textAlign:"center" }}>
                        <div style={{ fontSize:28,fontWeight:900,color:DARK }}>{avgRating.toFixed(1)}</div>
                        <div style={{ display:"flex",gap:1 }}>{[1,2,3,4,5].map(j=><span key={j} style={{ fontSize:14,color:j<=Math.round(avgRating)?"#F59E0B":"#DDD" }}>★</span>)}</div>
                        <div style={{ fontSize:10,color:MED,marginTop:2 }}>{pReviews.length} review{pReviews.length>1?"s":""}</div>
                      </div>
                      <div style={{ flex:1 }}>
                        {[5,4,3,2,1].map(star=>{
                          const count = pReviews.filter(r=>r.rating===star).length;
                          const pct = pReviews.length ? (count/pReviews.length)*100 : 0;
                          return (
                            <div key={star} style={{ display:"flex",alignItems:"center",gap:6,marginBottom:3 }}>
                              <span style={{ fontSize:10,color:MED,width:8 }}>{star}</span>
                              <span style={{ fontSize:10,color:"#F59E0B" }}>★</span>
                              <div style={{ flex:1,height:4,background:"#EEE",borderRadius:2 }}>
                                <div style={{ width:pct+"%",height:"100%",background:"#F59E0B",borderRadius:2 }}/>
                              </div>
                              <span style={{ fontSize:10,color:MED,width:16 }}>{count}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    <div style={{ fontSize:13,fontWeight:800,color:DARK,marginBottom:10 }}>Customer Reviews</div>
                    {pReviews.map(r=>(
                      <div key={r.id} style={{ padding:"12px 14px",background:"rgba(255,249,251,0.7)",borderRadius:12,marginBottom:10,border:"1px solid rgba(109,58,117,0.08)" }}>
                        <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:6 }}>
                          <div>
                            <div style={{ display:"flex",gap:1,marginBottom:3 }}>{[1,2,3,4,5].map(j=><span key={j} style={{ fontSize:13,color:j<=r.rating?"#F59E0B":"#DDD" }}>★</span>)}</div>
                            <div style={{ fontSize:12,fontWeight:700,color:DARK }}>{r.userName||"Customer"}</div>
                          </div>
                          <span style={{ fontSize:10,color:LIGHT }}>{r.createdAt?.seconds?new Date(r.createdAt.seconds*1000).toLocaleDateString("en-BD"):""}</span>
                        </div>
                        <p style={{ fontSize:13,color:MED,margin:"0 0 8px",lineHeight:1.7 }}>{r.text}</p>
                        {r.imageUrl&&(
                          <img src={r.imageUrl} alt="review" style={{ width:72,height:72,objectFit:"cover",borderRadius:10,border:"1px solid rgba(109,58,117,0.15)",cursor:"pointer" }}
                            onClick={()=>window.open(r.imageUrl,"_blank")}/>
                        )}
                      </div>
                    ))}
                  </div>
                );
              })()}

              {/* Description accordion */}
              <div
                style={{
                  borderTop: `1px solid rgba(109,58,117,0.12)`,
                  paddingTop: 16,
                }}
              >
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: DARK,
                    letterSpacing: 0.5,
                    textTransform: "uppercase",
                    marginBottom: 8,
                  }}
                >
                  Description
                </div>
                <p
                  style={{
                    fontSize: 13,
                    color: MED,
                    lineHeight: 1.8,
                    margin: 0,
                  }}
                >
                  {selectedProduct.desc || "No description available."}
                </p>
              </div>

              {/* You may also like */}
              {products.filter(
                (p) =>
                  p.category === selectedProduct.category &&
                  p.id !== selectedProduct.id,
              ).length > 0 && (
                <div
                  style={{
                    marginTop: 24,
                    borderTop: `1px solid rgba(109,58,117,0.12)`,
                    paddingTop: 16,
                  }}
                >
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: DARK,
                      letterSpacing: 0.5,
                      textTransform: "uppercase",
                      marginBottom: 12,
                    }}
                  >
                    You May Also Like
                  </div>
                  <div
                    style={{
                      display: "flex",
                      gap: 10,
                      overflowX: "auto",
                      paddingBottom: 8,
                    }}
                  >
                    {products
                      .filter(
                        (p) =>
                          p.category === selectedProduct.category &&
                          p.id !== selectedProduct.id,
                      )
                      .slice(0, 4)
                      .map((p) => (
                        <div
                          key={p.id}
                          onClick={() => {
                            setSelectedProduct(p);
                            setSelSize("");
                            setSelColor("");
                            setSelPiece("");
                            setActiveImgIdx(0);
                            setZoom(1);
                            setPan({ x: 0, y: 0 });
                          }}
                          style={{
                            flexShrink: 0,
                            width: 100,
                            cursor: "pointer",
                          }}
                        >
                          <div
                            style={{
                              height: 100,
                              borderRadius: 8,
                              overflow: "hidden",
                              background: "#F9F0F8",
                              marginBottom: 5,
                            }}
                          >
                            {p.imageUrl ? (
                              <img
                                src={p.imageUrl}
                                alt={p.name}
                                style={{
                                  width: "100%",
                                  height: "100%",
                                  objectFit: "cover",
                                }}
                                onError={(e) => {
                                  e.target.style.display = "none";
                                }}
                              />
                            ) : (
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  height: "100%",
                                  fontSize: 32,
                                }}
                              >
                                {p.emoji}
                              </div>
                            )}
                          </div>
                          <div
                            style={{
                              fontSize: 10,
                              fontWeight: 700,
                              color: DARK,
                              lineHeight: 1.3,
                              marginBottom: 2,
                            }}
                          >
                            {p.name}
                          </div>
                          <div
                            style={{
                              fontSize: 11,
                              fontWeight: 800,
                              color: PRIMARY,
                            }}
                          >
                            ৳{p.price}
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* EDIT PRODUCT MODAL */}
      {editProduct && (
        <ErrorBoundary>
          <>
            <div
              onClick={() => setEditProduct(null)}
              style={{
                position: "fixed",
                inset: 0,
                background: "rgba(52,24,58,0.55)",
                zIndex: 200,
              }}
            />
            <div
              style={{
                position: "fixed",
                top: "50%",
                left: "50%",
                transform: "translate(-50%,-50%)",
                width: 460,
                maxHeight: "90vh",
                overflowY: "auto",
                background: "rgba(255,255,255,0.92)",
                backdropFilter: "blur(20px)",
                borderRadius: 20,
                zIndex: 201,
                boxShadow: "0 20px 60px rgba(109,58,117,0.3)",
              }}
            >
              <div
                style={{
                  background: GRAD,
                  padding: "18px 26px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div style={{ color: "#FFF", fontSize: 16, fontWeight: 800 }}>
                  ✏️ Edit Product
                </div>
                <button
                  onClick={() => setEditProduct(null)}
                  style={{
                    background: "rgba(255,255,255,0.2)",
                    border: "none",
                    color: "#FFF",
                    width: 30,
                    height: 30,
                    borderRadius: "50%",
                    cursor: "pointer",
                    fontSize: 16,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  ✕
                </button>
              </div>
              <div style={{ padding: 24 }}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 12,
                  }}
                >
                  {[
                    ["Product Name *", "name", "text", "Product name"],
                    ["Price (৳) *", "price", "number", "e.g. 400"],
                    ["Stock *", "stock", "number", "e.g. 10"],
                  ].map(([l, k, tp, ph]) => (
                    <div key={k}>
                      <label
                        style={{
                          fontSize: 12,
                          color: MED,
                          fontWeight: 700,
                          display: "block",
                          marginBottom: 2,
                        }}
                      >
                        {l}
                      </label>
                      <input
                        style={inp}
                        type={tp}
                        placeholder={ph}
                        value={editProduct[k] || ""}
                        onChange={(e) =>
                          setEditProduct((p) => ({ ...p, [k]: e.target.value }))
                        }
                      />
                    </div>
                  ))}
                  <div>
                    <label
                      style={{
                        fontSize: 12,
                        color: MED,
                        fontWeight: 700,
                        display: "block",
                        marginBottom: 2,
                      }}
                    >
                      Category *
                    </label>
                    <select
                      style={inp}
                      value={editProduct.category || "jewelry"}
                      onChange={(e) =>
                        setEditProduct((p) => ({
                          ...p,
                          category: e.target.value,
                          subcategory: "",
                          clothingGroup: "",
                          typeGroup: "",
                        }))
                      }
                    >
                      <option value="jewelry">💍 Jewelry</option>
                      <option value="crafts">🏺 Crafts</option>
                      <option value="clothing">👗 Clothing</option>
                      {customCatList.map((cc) => (<option key={cc.name} value={cc.name}>{cc.emoji} {cc.name}</option>))}
                    </select>
                  </div>
                  {groupNamesOf(editProduct.category).length > 0 && (
                      <div>
                        <label style={{ fontSize: 12, color: MED, fontWeight: 700, display: "block", marginBottom: 4 }}>Type</label>
                        <select style={inp} value={editProduct.typeGroup || ""}
                          onChange={(e) => setEditProduct((p) => ({ ...p, typeGroup: e.target.value, subcategory: "" }))}>
                          <option value="">-- None --</option>
                          {groupNamesOf(editProduct.category).map((g) => <option key={g} value={g}>{g}</option>)}
                        </select>
                      </div>
                    )}
                    {(editProduct.category === "jewelry" ||
                    editProduct.category === "crafts" ||
                    isCustomCat(editProduct.category)) && (
                    <div>
                      <label
                        style={{
                          fontSize: 12,
                          color: MED,
                          fontWeight: 700,
                          display: "block",
                          marginBottom: 2,
                        }}
                      >
                        Subcategory
                      </label>
                      <select
                        style={inp}
                        value={editProduct.subcategory || ""}
                        onChange={(e) =>
                          setEditProduct((p) => ({
                            ...p,
                            subcategory: e.target.value,
                          }))
                        }
                      >
                        <option value="">-- Select --</option>
                        {getSubOptions(editProduct.category, "", editProduct.typeGroup).map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  {editProduct.category === "clothing" && (
                    <>
                      <div>
                        <label
                          style={{
                            fontSize: 12,
                            color: MED,
                            fontWeight: 700,
                            display: "block",
                            marginBottom: 2,
                          }}
                        >
                          Group *
                        </label>
                        <select
                          style={inp}
                          value={editProduct.clothingGroup || ""}
                          onChange={(e) =>
                            setEditProduct((p) => ({
                              ...p,
                              clothingGroup: e.target.value,
                              subcategory: "",
                            }))
                          }
                        >
                          <option value="">-- Select --</option>
                          {Object.keys(clothingGroups).map((g) => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label
                          style={{
                            fontSize: 12,
                            color: MED,
                            fontWeight: 700,
                            display: "block",
                            marginBottom: 2,
                          }}
                        >
                          Subcategory
                        </label>
                        <select
                          style={inp}
                          value={editProduct.subcategory || ""}
                          onChange={(e) =>
                            setEditProduct((p) => ({
                              ...p,
                              subcategory: e.target.value,
                            }))
                          }
                          disabled={!editProduct.clothingGroup}
                        >
                          <option value="">
                            {editProduct.clothingGroup
                              ? "-- Select --"
                              : "Pick group first"}
                          </option>
                          {getSubOptions(
                            "clothing",
                            editProduct.clothingGroup,
                          ).map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}
                  <div style={{ gridColumn: "span 2" }}>
                    <label
                      style={{
                        fontSize: 12,
                        color: MED,
                        fontWeight: 700,
                        display: "block",
                        marginBottom: 2,
                      }}
                    >
                      Description
                    </label>
                    <input
                      style={inp}
                      placeholder="Product description"
                      value={editProduct.desc || ""}
                      onChange={(e) =>
                        setEditProduct((p) => ({ ...p, desc: e.target.value }))
                      }
                    />
                  </div>
                  <div style={{ gridColumn: "span 2" }}>
                    <label
                      style={{
                        fontSize: 12,
                        color: MED,
                        fontWeight: 700,
                        display: "block",
                        marginBottom: 4,
                      }}
                    >
                      📏 Sizes
                    </label>
                    <TagInput
                      values={editProduct.sizes || []}
                      onChange={(v) =>
                        setEditProduct((p) => ({ ...p, sizes: v }))
                      }
                      placeholder="S, M, L, XL..."
                    />
                  </div>
                  <div style={{ gridColumn: "span 2" }}>
                    <label
                      style={{
                        fontSize: 12,
                        color: MED,
                        fontWeight: 700,
                        display: "block",
                        marginBottom: 4,
                      }}
                    >
                      🎨 Colors
                    </label>
                    <TagInput
                      values={editProduct.colors || []}
                      onChange={(v) =>
                        setEditProduct((p) => ({ ...p, colors: v }))
                      }
                      placeholder="Red, Blue, Gold..."
                    />
                  </div>
                  {(editProduct.colors || []).length > 0 && (
                    <div style={{ gridColumn: "span 2" }}>
                      <label
                        style={{
                          fontSize: 12,
                          color: MED,
                          fontWeight: 700,
                          display: "block",
                          marginBottom: 6,
                        }}
                      >
                        🖼️ Color Images
                      </label>
                      <ColorImageMapper
                        colors={editProduct.colors || []}
                        colorImages={editProduct.colorImages || {}}
                        onChange={(v) =>
                          setEditProduct((p) => ({ ...p, colorImages: v }))
                        }
                      />
                    </div>
                  )}
                  <div style={{ gridColumn: "span 2" }}>
                    <label
                      style={{
                        fontSize: 12,
                        color: MED,
                        fontWeight: 700,
                        display: "block",
                        marginBottom: 4,
                      }}
                    >
                      📦 Pack Sizes with Prices
                    </label>
                    <PackOptionInput
                      options={editProduct.packOptions || []}
                      onChange={(v) =>
                        setEditProduct((p) => ({ ...p, packOptions: v }))
                      }
                    />
                  </div>
                  <div style={{ gridColumn: "span 2" }}>
                    <label
                      style={{
                        fontSize: 12,
                        color: MED,
                        fontWeight: 700,
                        display: "block",
                        marginBottom: 4,
                      }}
                    >
                      📸 Photos (up to 5)
                    </label>
                    <div
                      style={{ fontSize: 11, color: LIGHT, marginBottom: 8 }}
                    >
                      Upload to{" "}
                      <a
                        href="https://imgbb.com"
                        target="_blank"
                        rel="noreferrer"
                        style={{ color: PRIMARY, fontWeight: 700 }}
                      >
                        imgbb.com
                      </a>{" "}
                      → BBCode → copy URL between [img]...[/img]
                    </div>
                    {(editProduct.imageUrls && editProduct.imageUrls.length
                      ? editProduct.imageUrls
                      : [editProduct.imageUrl || ""]
                    ).map((url, i) => (
                      <div
                        key={i}
                        style={{
                          display: "flex",
                          gap: 8,
                          marginBottom: 8,
                          alignItems: "center",
                        }}
                      >
                        <span
                          style={{
                            fontSize: 11,
                            color: MED,
                            fontWeight: 700,
                            minWidth: 20,
                          }}
                        >
                          #{i + 1}
                        </span>
                        <input
                          style={{ ...inp, marginTop: 0, flex: 1 }}
                          type="text"
                          placeholder={"Photo " + (i + 1) + " URL"}
                          value={url || ""}
                          onChange={(e) => {
                            const base =
                              editProduct.imageUrls &&
                              editProduct.imageUrls.length
                                ? [...editProduct.imageUrls]
                                : [editProduct.imageUrl || ""];
                            base[i] = e.target.value;
                            setEditProduct((p) => ({
                              ...p,
                              imageUrls: base,
                              imageUrl: base[0] || "",
                            }));
                          }}
                        />
                        {url && (
                          <img
                            src={url}
                            alt=""
                            onError={(e) => {
                              e.target.style.display = "none";
                            }}
                            style={{
                              width: 40,
                              height: 40,
                              objectFit: "cover",
                              borderRadius: 6,
                              border: "1px solid rgba(255,255,255,0.6)",
                              flexShrink: 0,
                            }}
                          />
                        )}
                        {(editProduct.imageUrls && editProduct.imageUrls.length
                          ? editProduct.imageUrls
                          : [editProduct.imageUrl || ""]
                        ).length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const base =
                                editProduct.imageUrls &&
                                editProduct.imageUrls.length
                                  ? [...editProduct.imageUrls]
                                  : [editProduct.imageUrl || ""];
                              base.splice(i, 1);
                              setEditProduct((p) => ({
                                ...p,
                                imageUrls: base,
                                imageUrl: base[0] || "",
                              }));
                            }}
                            style={{
                              background: "rgba(255,235,238,0.9)",
                              border: "1px solid rgba(198,40,40,0.3)",
                              color: DANGER,
                              borderRadius: 6,
                              width: 28,
                              height: 28,
                              cursor: "pointer",
                              fontSize: 14,
                              flexShrink: 0,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    ))}
                    {(editProduct.imageUrls && editProduct.imageUrls.length
                      ? editProduct.imageUrls
                      : [editProduct.imageUrl || ""]
                    ).length < 5 && (
                      <button
                        type="button"
                        onClick={() => {
                          const base =
                            editProduct.imageUrls &&
                            editProduct.imageUrls.length
                              ? [...editProduct.imageUrls]
                              : [editProduct.imageUrl || ""];
                          setEditProduct((p) => ({
                            ...p,
                            imageUrls: [...base, ""],
                          }));
                        }}
                        style={{
                          fontSize: 12,
                          color: PRIMARY,
                          background: "rgba(109,58,117,0.08)",
                          border: "1px dashed rgba(109,58,117,0.4)",
                          borderRadius: 8,
                          padding: "5px 14px",
                          cursor: "pointer",
                          fontWeight: 600,
                          fontFamily: "inherit",
                        }}
                      >
                        + Add another photo
                      </button>
                    )}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
                  <button
                    onClick={saveEdit}
                    style={{ ...btn, flex: 1, padding: "11px", fontSize: 14 }}
                  >
                    ✓ Save Changes
                  </button>
                  <button
                    onClick={() => setEditProduct(null)}
                    style={{
                      flex: 1,
                      padding: "11px",
                      fontSize: 14,
                      background: "rgba(255,255,255,0.6)",
                      border: `1px solid rgba(109,58,117,0.3)`,
                      borderRadius: 20,
                      cursor: "pointer",
                      fontFamily: "inherit",
                      fontWeight: 600,
                      color: MED,
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </>
        </ErrorBoundary>
      )}

      {/* AUTH MODAL */}
      {showAuth && (
        <>
          <div
            onClick={() => setShowAuth(false)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(52,24,58,0.6)",
              zIndex: 500,
              backdropFilter: "blur(4px)",
            }}
          />
          <div
            style={{
              position: "fixed",
              top: "50%",
              left: "50%",
              transform: "translate(-50%,-50%)",
              width: 380,
              background: "rgba(255,255,255,0.95)",
              backdropFilter: "blur(20px)",
              borderRadius: 24,
              overflow: "hidden",
              zIndex: 501,
              boxShadow: "0 24px 80px rgba(109,58,117,0.35)",
            }}
          >
            <div style={{ background: GRAD, padding: "20px 28px" }}>
              <div style={{ color: "#FFF", fontSize: 18, fontWeight: 900 }}>
                🌸 কাঁকনবালা
              </div>
              <div
                style={{
                  color: "rgba(255,255,255,0.85)",
                  fontSize: 12,
                  marginTop: 2,
                }}
              >
                Your Handmade Shop
              </div>
            </div>
            <div
              style={{
                display: "flex",
                borderBottom: `1px solid rgba(109,58,117,0.15)`,
              }}
            >
              {[
                ["login", "Login"],
                ["signup", "Sign Up"],
              ].map(([k, l]) => (
                <button
                  key={k}
                  onClick={() => {
                    setAuthTab(k);
                    setAuthError("");
                  }}
                  style={{
                    flex: 1,
                    padding: "12px",
                    border: "none",
                    cursor: "pointer",
                    fontFamily: "inherit",
                    fontSize: 14,
                    fontWeight: 700,
                    background:
                      authTab === k ? "rgba(109,58,117,0.07)" : "transparent",
                    color: authTab === k ? PRIMARY : MED,
                    borderBottom:
                      authTab === k
                        ? `2px solid ${PRIMARY}`
                        : "2px solid transparent",
                  }}
                >
                  {l}
                </button>
              ))}
            </div>
            <div style={{ padding: "24px 28px" }}>
              {authTab === "signup" && (
                <div style={{ marginBottom: 14 }}>
                  <label
                    style={{
                      fontSize: 12,
                      color: MED,
                      fontWeight: 700,
                      display: "block",
                      marginBottom: 4,
                    }}
                  >
                    Full Name
                  </label>
                  <input
                    style={inp}
                    type="text"
                    placeholder="Your name"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                  />
                </div>
              )}
              <div style={{ marginBottom: 14 }}>
                <label
                  style={{
                    fontSize: 12,
                    color: MED,
                    fontWeight: 700,
                    display: "block",
                    marginBottom: 4,
                  }}
                >
                  Email
                </label>
                <input
                  style={inp}
                  type="email"
                  placeholder="your@email.com"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  onKeyDown={(e) =>
                    e.key === "Enter" &&
                    (authTab === "login" ? handleLogin() : handleSignup())
                  }
                />
              </div>
              <div style={{ marginBottom: 16 }}>
                <label
                  style={{
                    fontSize: 12,
                    color: MED,
                    fontWeight: 700,
                    display: "block",
                    marginBottom: 4,
                  }}
                >
                  Password
                </label>
                <input
                  style={inp}
                  type="password"
                  placeholder="Min. 6 characters"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  onKeyDown={(e) =>
                    e.key === "Enter" &&
                    (authTab === "login" ? handleLogin() : handleSignup())
                  }
                />
              </div>
              {authError && (
                <div
                  style={{
                    background: "rgba(255,235,238,0.85)",
                    color: DANGER,
                    padding: "8px 12px",
                    borderRadius: 8,
                    fontSize: 12,
                    fontWeight: 600,
                    marginBottom: 14,
                  }}
                >
                  ⚠ {authError}
                </div>
              )}
              <button
                onClick={authTab === "login" ? handleLogin : handleSignup}
                disabled={authWorking}
                style={{
                  ...btn,
                  width: "100%",
                  padding: "13px",
                  fontSize: 15,
                  opacity: authWorking ? 0.7 : 1,
                }}
              >
                {authWorking
                  ? "Please wait..."
                  : authTab === "login"
                    ? "Login →"
                    : "Create Account →"}
              </button>
              <div
                style={{
                  fontSize: 11,
                  color: LIGHT,
                  textAlign: "center",
                  marginTop: 12,
                }}
              >
                {authTab === "login"
                  ? "Don't have an account? "
                  : "Already have an account? "}
                <span
                  onClick={() => {
                    setAuthTab(authTab === "login" ? "signup" : "login");
                    setAuthError("");
                  }}
                  style={{ color: PRIMARY, fontWeight: 700, cursor: "pointer" }}
                >
                  {authTab === "login" ? "Sign Up" : "Login"}
                </span>
              </div>
            </div>
          </div>
        </>
      )}

      {/* CART DRAWER */}
      {cartOpen && (
        <>
          <div
            onClick={() => setCartOpen(false)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(52,24,58,0.5)",
              zIndex: 100,
            }}
          />
          <div
            style={{
              position: "fixed",
              right: 0,
              top: 0,
              bottom: 0,
              width: 390,
              background: "rgba(255,255,255,0.85)",
              backdropFilter: "blur(20px)",
              zIndex: 101,
              overflowY: "auto",
              borderLeft: "1px solid rgba(255,255,255,0.5)",
            }}
          >
            <div
              style={{
                background: GRAD,
                padding: "18px 24px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div style={{ color: "#FFF", fontSize: 16, fontWeight: 800 }}>
                🛒 {t.yourCart}
              </div>
              <button
                onClick={() => setCartOpen(false)}
                style={{
                  background: "rgba(255,255,255,0.2)",
                  border: "none",
                  color: "#FFF",
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  cursor: "pointer",
                  fontSize: 18,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                ✕
              </button>
            </div>
            <div style={{ padding: 20 }}>
              {cart.length === 0 ? (
                <div
                  style={{
                    textAlign: "center",
                    color: LIGHT,
                    padding: "50px 0",
                  }}
                >
                  <div style={{ fontSize: 50, marginBottom: 12 }}>🌸</div>
                  <div>{t.cartEmpty}</div>
                </div>
              ) : (
                <>
                  {cart.map((item) => (
                    <div
                      key={item.cKey}
                      style={{
                        display: "flex",
                        gap: 12,
                        paddingBottom: 16,
                        marginBottom: 16,
                        borderBottom: "1px solid rgba(255,255,255,0.4)",
                      }}
                    >
                      <div
                        style={{
                          width: 56,
                          height: 56,
                          borderRadius: 10,
                          overflow: "hidden",
                          flexShrink: 0,
                          border: "1px solid rgba(255,255,255,0.5)",
                          background: "rgba(255,255,255,0.5)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {item.product.imageUrl ? (
                          <img
                            src={item.product.imageUrl}
                            alt={item.product.name}
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                            }}
                          />
                        ) : (
                          <span style={{ fontSize: 26 }}>
                            {item.product.emoji}
                          </span>
                        )}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div
                          style={{ fontSize: 13, fontWeight: 700, color: DARK }}
                        >
                          {item.product.name}
                        </div>
                        {(item.size || item.color || item.piece) && (
                          <div
                            style={{ fontSize: 10, color: LIGHT, marginTop: 1 }}
                          >
                            {[item.size, item.color, item.piece]
                              .filter(Boolean)
                              .join(" · ")}
                          </div>
                        )}
                        <div
                          style={{
                            fontSize: 13,
                            fontWeight: 800,
                            color: PRIMARY,
                            marginTop: 2,
                          }}
                        >
                          ৳{item.product.price.toLocaleString()}
                        </div>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                            marginTop: 7,
                          }}
                        >
                          <button
                            style={qBtnS}
                            onClick={() => adjustCart(item.cKey, -1)}
                          >
                            −
                          </button>
                          <span
                            style={{
                              fontSize: 14,
                              fontWeight: 800,
                              minWidth: 20,
                              textAlign: "center",
                            }}
                          >
                            {item.qty}
                          </span>
                          <button
                            style={qBtnS}
                            onClick={() => adjustCart(item.cKey, 1)}
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <div
                        style={{ fontSize: 13, fontWeight: 800, color: DARK }}
                      >
                        ৳{(item.product.price * item.qty).toLocaleString()}
                      </div>
                    </div>
                  ))}
                  <div style={{ paddingTop: 8 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        padding: "14px 0",
                        borderTop: "2px solid rgba(255,255,255,0.4)",
                        margin: "8px 0 16px",
                      }}
                    >
                      <span style={{ fontWeight: 800, fontSize: 16 }}>
                        {t.total}
                      </span>
                      <span
                        style={{
                          fontWeight: 800,
                          fontSize: 20,
                          background: GRAD,
                          WebkitBackgroundClip: "text",
                          WebkitTextFillColor: "transparent",
                        }}
                      >
                        ৳{cartTotal.toLocaleString()}
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        setCartOpen(false);
                        setCheckoutModal(true);
                      }}
                      style={{
                        ...btn,
                        width: "100%",
                        padding: "13px",
                        fontSize: 15,
                      }}
                    >
                      {t.proceedCheckout}
                    </button>
                    <div
                      style={{
                        fontSize: 11,
                        color: LIGHT,
                        textAlign: "center",
                        marginTop: 10,
                      }}
                    >
                      {t.securePayment}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </>
      )}

      {/* CHECKOUT MODAL */}
      {checkoutModal && (
        <>
          <div
            onClick={() => {
              setCheckoutModal(false);
            }}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(52,24,58,0.6)",
              zIndex: 200,
            }}
          />
          <div
            style={{
              position: "fixed",
              top: "50%",
              left: "50%",
              transform: "translate(-50%,-50%)",
              width: 450,
              maxHeight: "92vh",
              overflowY: "auto",
              background: "rgba(255,255,255,0.95)",
              backdropFilter: "blur(20px)",
              borderRadius: 20,
              zIndex: 201,
              boxShadow: "0 20px 60px rgba(109,58,117,0.3)",
            }}
          >
            <div
              style={{
                background: GRAD,
                padding: "18px 26px",
                position: "sticky",
                top: 0,
                zIndex: 2,
              }}
            >
              <div style={{ color: "#FFF", fontSize: 17, fontWeight: 800 }}>
                🌸 {t.completeOrder}
              </div>
            </div>
            <div style={{ padding: 22 }}>
              {/* Name */}
              <div style={{ marginBottom: 12 }}>
                <label style={{ fontSize: 12, color: MED, fontWeight: 700 }}>
                  {t.fullName}
                </label>
                <input
                  style={inp}
                  type="text"
                  placeholder="Your full name"
                  value={customer.name}
                  onChange={(e) =>
                    setCustomer((c) => ({ ...c, name: e.target.value }))
                  }
                />
              </div>

              {/* Phone with BD validation */}
              <div style={{ marginBottom: 12 }}>
                <label style={{ fontSize: 12, color: MED, fontWeight: 700 }}>
                  {t.phoneNum}
                </label>
                <input
                  style={{
                    ...inp,
                    borderColor:
                      customer.phone && !validatePhone(customer.phone)
                        ? DANGER
                        : customer.phone && validatePhone(customer.phone)
                          ? SUCCESS
                          : "rgba(109,58,117,0.25)",
                  }}
                  type="tel"
                  placeholder="01XXXXXXXXX or +8801XXXXXXXXX"
                  value={customer.phone}
                  onChange={(e) =>
                    setCustomer((c) => ({
                      ...c,
                      phone: formatPhone(e.target.value),
                    }))
                  }
                  maxLength={14}
                />
                {customer.phone && !validatePhone(customer.phone) && (
                  <div
                    style={{
                      fontSize: 10,
                      color: DANGER,
                      marginTop: 3,
                      fontWeight: 600,
                    }}
                  >
                    ⚠ Enter valid BD number: 01XXXXXXXXX (11 digits)
                  </div>
                )}
                {customer.phone && validatePhone(customer.phone) && (
                  <div
                    style={{
                      fontSize: 10,
                      color: SUCCESS,
                      marginTop: 3,
                      fontWeight: 600,
                    }}
                  >
                    ✓ Valid number
                  </div>
                )}
              </div>

              {/* Email with validation */}
              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 12, color: MED, fontWeight: 700 }}>
                  {t.email} (optional)
                </label>
                <input
                  style={{
                    ...inp,
                    borderColor:
                      customer.email && !validateEmail(customer.email)
                        ? DANGER
                        : customer.email && validateEmail(customer.email)
                          ? SUCCESS
                          : "rgba(109,58,117,0.25)",
                  }}
                  type="email"
                  placeholder="your@email.com"
                  value={customer.email}
                  onChange={(e) =>
                    setCustomer((c) => ({ ...c, email: e.target.value }))
                  }
                />
                {customer.email && !validateEmail(customer.email) && (
                  <div
                    style={{
                      fontSize: 10,
                      color: DANGER,
                      marginTop: 3,
                      fontWeight: 600,
                    }}
                  >
                    ⚠ Enter a valid email address
                  </div>
                )}
              </div>

              {/* Address — 5 level */}
              <div
                style={{
                  ...inp.bg,
                  border: `1.5px solid rgba(109,58,117,0.2)`,
                  borderRadius: 12,
                  padding: 14,
                  marginBottom: 14,
                  background: "rgba(255,255,255,0.6)",
                }}
              >
                <div
                  style={{
                    fontSize: 12,
                    color: MED,
                    fontWeight: 700,
                    marginBottom: 10,
                  }}
                >
                  📍 Delivery Address
                </div>

                {/* District */}
                <div style={{ marginBottom: 8 }}>
                  <label
                    style={{
                      fontSize: 11,
                      color: MED,
                      fontWeight: 600,
                      display: "block",
                      marginBottom: 3,
                    }}
                  >
                    1. District (জেলা) *
                  </label>
                  <select
                    style={{ ...inp, marginTop: 0, fontSize: 12 }}
                    value={customer.district}
                    onChange={(e) =>
                      setCustomer((c) => ({
                        ...c,
                        district: e.target.value,
                        area: "",
                        thana: "",
                        postOffice: "",
                        city: e.target.value,
                      }))
                    }
                  >
                    <option value="">-- Select District --</option>
                    {BD_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                  {customer.district && (
                    <div
                      style={{
                        fontSize: 10,
                        marginTop: 3,
                        fontWeight: 600,
                        color: customer.district === "Dhaka" ? SUCCESS : WARN,
                      }}
                    >
                      {customer.district === "Dhaka"
                        ? "✓ Dhaka — Delivery ৳80 (COD available)"
                        : "⚠ Outside Dhaka — Delivery ৳150 (Online payment required)"}
                    </div>
                  )}
                </div>

                {/* Area/Upazila */}
                {customer.district && (
                  <div style={{ marginBottom: 8 }}>
                    <label
                      style={{
                        fontSize: 11,
                        color: MED,
                        fontWeight: 600,
                        display: "block",
                        marginBottom: 3,
                      }}
                    >
                      2. Area / Upazila *
                    </label>
                    <select
                      style={{ ...inp, marginTop: 0, fontSize: 12 }}
                      value={customer.area}
                      onChange={(e) =>
                        setCustomer((c) => ({
                          ...c,
                          area: e.target.value,
                          thana: "",
                          postOffice: "",
                        }))
                      }
                    >
                      <option value="">-- Select Area --</option>
                      {getAreas(customer.district).map((a) => (
                        <option key={a} value={a}>
                          {a}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Thana/Police Station */}
                {customer.area && (
                  <div style={{ marginBottom: 8 }}>
                    <label
                      style={{
                        fontSize: 11,
                        color: MED,
                        fontWeight: 600,
                        display: "block",
                        marginBottom: 3,
                      }}
                    >
                      3. Police Station / Thana *
                    </label>
                    <select
                      style={{ ...inp, marginTop: 0, fontSize: 12 }}
                      value={customer.thana}
                      onChange={(e) =>
                        setCustomer((c) => ({
                          ...c,
                          thana: e.target.value,
                          postOffice: "",
                        }))
                      }
                    >
                      <option value="">-- Select Thana --</option>
                      {getThanas(customer.district, customer.area).map((t2) => (
                        <option key={t2} value={t2}>
                          {t2}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Post Office */}
                {customer.thana && (
                  <div style={{ marginBottom: 8 }}>
                    <label
                      style={{
                        fontSize: 11,
                        color: MED,
                        fontWeight: 600,
                        display: "block",
                        marginBottom: 3,
                      }}
                    >
                      4. Post Office *
                    </label>
                    <select
                      style={{ ...inp, marginTop: 0, fontSize: 12 }}
                      value={customer.postOffice}
                      onChange={(e) =>
                        setCustomer((c) => ({
                          ...c,
                          postOffice: e.target.value,
                        }))
                      }
                    >
                      <option value="">-- Select Post Office --</option>
                      {getPostOffices(
                        customer.district,
                        customer.area,
                        customer.thana,
                      ).map((po) => (
                        <option key={po} value={po}>
                          {po}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* House / Road */}
                <div>
                  <label
                    style={{
                      fontSize: 11,
                      color: MED,
                      fontWeight: 600,
                      display: "block",
                      marginBottom: 3,
                    }}
                  >
                    5. House No, Road No, Block *
                  </label>
                  <input
                    style={{ ...inp, marginTop: 0, fontSize: 12 }}
                    type="text"
                    placeholder="e.g. House 12, Road 5, Block C"
                    value={customer.houseRoad}
                    onChange={(e) =>
                      setCustomer((c) => ({ ...c, houseRoad: e.target.value }))
                    }
                  />
                </div>
              </div>

              {/* Promo code */}
              <div style={{ marginBottom: 14 }}>
                <label
                  style={{
                    fontSize: 12,
                    color: MED,
                    fontWeight: 700,
                    display: "block",
                    marginBottom: 4,
                  }}
                >
                  🎟 Promo Code
                </label>
                {promoApplied ? (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      background: "rgba(46,125,50,0.1)",
                      border: "1px solid rgba(46,125,50,0.3)",
                      borderRadius: 10,
                      padding: "8px 14px",
                    }}
                  >
                    <span
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        color: SUCCESS,
                        flex: 1,
                      }}
                    >
                      ✓ "{promoApplied.code}" — {promoApplied.label} (saves ৳
                      {promoApplied.discount})
                    </span>
                    <button
                      onClick={() => {
                        setPromoApplied(null);
                        setPromoCode("");
                      }}
                      style={{
                        background: "none",
                        border: "none",
                        color: DANGER,
                        cursor: "pointer",
                        fontWeight: 700,
                        fontSize: 16,
                      }}
                    >
                      ×
                    </button>
                  </div>
                ) : (
                  <>
                  <div style={{ display: "flex", gap: 8 }}>
                    <input
                      style={{ ...inp, marginTop: 0, flex: 1 }}
                      type="text"
                      placeholder="Enter promo code"
                      value={promoCode}
                      onChange={(e) =>
                        setPromoCode(e.target.value.toUpperCase())
                      }
                      onKeyDown={(e) => e.key === "Enter" && applyPromo()}
                    />
                    <button
                      onClick={applyPromo}
                      style={{
                        ...btn,
                        padding: "9px 18px",
                        fontSize: 13,
                        flexShrink: 0,
                      }}
                    >
                      Apply
                    </button>
                  </div>
                  {walletOffers.length > 0 && (
                    <div style={{ marginTop: 10 }}>
                      <div style={{ fontSize: 11, fontWeight: 800, color: DARK, marginBottom: 6 }}>🎟 Your saved promos</div>
                      {walletOffers.map((w) => (
                        <div key={w.code} style={{
                          display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", marginBottom: 6,
                          borderRadius: 10, border: "1.5px dashed " + (w.state === "ok" ? PRIMARY : "rgba(0,0,0,0.18)"),
                          background: w.state === "ok" ? "rgba(109,58,117,0.05)" : "rgba(0,0,0,0.03)",
                        }}>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontFamily: "monospace", fontWeight: 800, fontSize: 13, color: w.state === "ok" ? PRIMARY : "#9E9E9E" }}>
                              {w.code} <span style={{ fontFamily: "inherit", fontSize: 10, fontWeight: 700 }}>{w.label}</span>
                            </div>
                            <div style={{ fontSize: 10, color: w.state === "ok" ? MED : DANGER }}>{w.note}</div>
                          </div>
                          <button type="button" disabled={w.state !== "ok"} onClick={() => applyPromo(w.code)}
                            style={{
                              padding: "6px 14px", borderRadius: 16, border: "none", fontFamily: "inherit",
                              fontWeight: 800, fontSize: 12, color: "#FFF", flexShrink: 0,
                              background: w.state === "ok" ? GRAD : "#BDBDBD",
                              cursor: w.state === "ok" ? "pointer" : "not-allowed",
                            }}>Use</button>
                        </div>
                      ))}
                    </div>
                  )}
                  </>
                )}
              </div>

              {/* Payment method */}
              <div style={{ marginBottom:16 }}>
                <label style={{ fontSize:12,color:MED,fontWeight:700,display:"block",marginBottom:8 }}>💳 Payment Method</label>
                <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10 }}>
                  <button onClick={()=>setPayMethod("cod")} style={{ padding:"12px",borderRadius:12,cursor:"pointer",fontFamily:"inherit",fontWeight:700,fontSize:13,border:`2px solid ${payMethod==="cod"?PRIMARY:"rgba(109,58,117,0.2)"}`,background:payMethod==="cod"?"rgba(109,58,117,0.08)":"rgba(255,255,255,0.6)",color:payMethod==="cod"?PRIMARY:MED }}>
                    🚚 Cash on Delivery<br/><span style={{ fontSize:10,fontWeight:400 }}>Dhaka only</span>
                  </button>
                  <button onClick={()=>setPayMethod("online")} style={{ padding:"12px",borderRadius:12,cursor:"pointer",fontFamily:"inherit",fontWeight:700,fontSize:13,border:`2px solid ${payMethod==="online"?PRIMARY:"rgba(109,58,117,0.2)"}`,background:payMethod==="online"?"rgba(109,58,117,0.08)":"rgba(255,255,255,0.6)",color:payMethod==="online"?PRIMARY:MED }}>
                    📱 Mobile Payment<br/><span style={{ fontSize:10,fontWeight:400 }}>bKash · Nagad · Rocket</span>
                  </button>
                </div>
                {payMethod==="cod"&&deliveryCharge()===150&&<div style={{ fontSize:11,color:DANGER,fontWeight:600,padding:"6px 10px",background:"rgba(255,235,238,0.85)",borderRadius:8,marginBottom:8 }}>⚠ Outside Dhaka — Please use Mobile Payment</div>}
                {payMethod==="online"&&(
                  <div style={{ background:"rgba(255,249,251,0.95)",border:"1.5px solid rgba(109,58,117,0.2)",borderRadius:14,padding:16 }}>
                    <div style={{ fontSize:12,fontWeight:800,color:DARK,marginBottom:10 }}>Step 1 — Choose payment:</div>
                    <div style={{ display:"flex",gap:8,marginBottom:14 }}>
                      {[{name:"bKash",color:"#E2136E"},{name:"Nagad",color:"#E8222E"},{name:"Rocket",color:"#8B1A8B"}].map(({name,color})=>(
                        <button key={name} onClick={()=>setSelectedGateway(name)} style={{ flex:1,padding:"10px 6px",borderRadius:10,cursor:"pointer",fontFamily:"inherit",fontWeight:700,fontSize:13,border:`2px solid ${selectedGateway===name?color:"rgba(0,0,0,0.08)"}`,background:selectedGateway===name?color+"18":"#FFF",color:selectedGateway===name?color:"#666",transition:"all 0.2s" }}>{name}</button>
                      ))}
                    </div>
                    <div style={{ fontSize:12,fontWeight:800,color:DARK,marginBottom:8 }}>Step 2 — Send ৳{finalTotal().toLocaleString()} to:</div>
                    <div style={{ background:"#FFF",borderRadius:10,padding:"12px 16px",marginBottom:14,border:"1px solid rgba(109,58,117,0.1)",display:"flex",justifyContent:"space-between",alignItems:"center" }}>
                      <div><div style={{ fontSize:10,color:MED,fontWeight:600 }}>{selectedGateway} — Send Money (Personal)</div><div style={{ fontSize:22,fontWeight:900,color:DARK,letterSpacing:2 }}>01920-895985</div></div>
                      <div style={{ width:40,height:40,borderRadius:10,background:selectedGateway==="bKash"?"#E2136E":selectedGateway==="Nagad"?"#E8222E":"#8B1A8B",display:"flex",alignItems:"center",justifyContent:"center" }}><span style={{ color:"#FFF",fontSize:18,fontWeight:900 }}>{selectedGateway[0]}</span></div>
                    </div>
                    <div style={{ fontSize:12,fontWeight:800,color:DARK,marginBottom:8 }}>Step 3 — Enter Transaction ID:</div>
                    <input style={{ width:"100%",padding:"10px 14px",border:`2px solid ${transactionId.length>5?"#2E7D32":"rgba(109,58,117,0.25)"}`,borderRadius:10,fontSize:14,fontFamily:"monospace",background:"#FFF",boxSizing:"border-box",letterSpacing:1,color:DARK,fontWeight:700 }} type="text" placeholder="e.g. 8FB3A2D1K9" value={transactionId} onChange={e=>setTransactionId(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,""))} />
                    {transactionId.length>5&&<div style={{ fontSize:11,color:SUCCESS,fontWeight:600,marginTop:4 }}>✓ Transaction ID entered</div>}
                    <div style={{ fontSize:10,color:LIGHT,marginTop:8,padding:"6px 10px",background:"rgba(109,58,117,0.04)",borderRadius:6 }}>📌 Find TX ID in {selectedGateway} app → Transaction History. We verify within 1 hour.</div>
                  </div>
                )}
              </div>
              {/* Order summary */}
              <div
                style={{
                  background: "rgba(248,238,247,0.6)",
                  borderRadius: 12,
                  padding: "14px 16px",
                  marginBottom: 18,
                  fontSize: 13,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 6,
                  }}
                >
                  <span style={{ color: MED }}>{cartCount} items</span>
                  <span style={{ fontWeight: 600 }}>
                    ৳{cartTotal.toLocaleString()}
                  </span>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 6,
                  }}
                >
                  <span style={{ color: MED }}>Delivery charge</span>
                  <span
                    style={{
                      fontWeight: 600,
                      color: deliveryCharge() === null ? LIGHT : DARK,
                    }}
                  >
                    {customer.city
                      ? (deliveryCharge()===null ? "(select district)" : `৳${deliveryCharge()}`)
                      : "Select district"}
                  </span>
                </div>
                {promoApplied && (
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: 6,
                    }}
                  >
                    <span style={{ color: SUCCESS }}>
                      Discount ({promoApplied.label})
                    </span>
                    <span style={{ fontWeight: 700, color: SUCCESS }}>
                      −৳{promoApplied.discount}
                    </span>
                  </div>
                )}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    paddingTop: 8,
                    borderTop: "1px solid rgba(109,58,117,0.15)",
                    marginTop: 4,
                  }}
                >
                  <span style={{ fontWeight: 800, fontSize: 14 }}>Total</span>
                  <span
                    style={{
                      fontWeight: 800,
                      fontSize: 16,
                      background: GRAD,
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    ৳{finalTotal().toLocaleString()}
                  </span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                disabled={payLoading}
                style={{
                  ...btn,
                  width: "100%",
                  padding: "13px",
                  fontSize: 15,
                  opacity: payLoading ? 0.7 : 1,
                }}
              >
                {payLoading
                  ? t.redirecting
                  : payMethod === "cod"
                    ? `✓ Place Order (COD) — ৳${finalTotal().toLocaleString()}`
                    : `💳 Pay ৳${finalTotal().toLocaleString()} Online`}
              </button>
              <div
                style={{
                  fontSize: 11,
                  color: LIGHT,
                  textAlign: "center",
                  marginTop: 10,
                }}
              >
                {t.securePayment}
              </div>
            </div>
          </div>
        </>
      )}

      {/* ══ CUSTOMER PROFILE MODAL ══ */}
      {showProfile && (
        <>
          <div
            onClick={() => setShowProfile(false)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(52,24,58,0.6)",
              zIndex: 200,
              backdropFilter: "blur(4px)",
            }}
          />
          <div
            className="kk-modal"
            style={{
              position: "fixed",
              top: "50%",
              left: "50%",
              transform: "translate(-50%,-50%)",
              width: "min(500px,95vw)",
              maxHeight: "90vh",
              overflowY: "auto",
              background: "rgba(255,255,255,0.97)",
              borderRadius: 24,
              zIndex: 201,
              boxShadow: "0 24px 80px rgba(109,58,117,0.3)",
            }}
          >
            <div
              style={{
                background: GRAD,
                padding: "20px 28px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderRadius: "24px 24px 0 0",
                position: "sticky",
                top: 0,
                zIndex: 2,
              }}
            >
              <div>
                <div style={{ color: "#FFF", fontSize: 17, fontWeight: 800 }}>
                  👤 My Account
                </div>
                <div
                  style={{
                    color: "rgba(255,255,255,0.8)",
                    fontSize: 11,
                    marginTop: 2,
                  }}
                >
                  {user?.email}
                </div>
              </div>
              <button
                onClick={() => setShowProfile(false)}
                style={{
                  background: "rgba(255,255,255,0.2)",
                  border: "none",
                  color: "#FFF",
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  cursor: "pointer",
                  fontSize: 18,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                ✕
              </button>
            </div>
            <div style={{ padding: 24 }}>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 800,
                  color: DARK,
                  marginBottom: 14,
                }}
              >
                📋 Personal Details
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                  marginBottom: 16,
                }}
              >
                <div>
                  <label
                    style={{
                      fontSize: 11,
                      color: MED,
                      fontWeight: 700,
                      display: "block",
                      marginBottom: 3,
                    }}
                  >
                    Full Name
                  </label>
                  <input
                    style={inp}
                    type="text"
                    placeholder="Your name"
                    value={profileData.name || ""}
                    onChange={(e) =>
                      setProfileData((p) => ({ ...p, name: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label
                    style={{
                      fontSize: 11,
                      color: MED,
                      fontWeight: 700,
                      display: "block",
                      marginBottom: 3,
                    }}
                  >
                    Phone
                  </label>
                  <input
                    style={{
                      ...inp,
                      borderColor:
                        profileData.phone && !validatePhone(profileData.phone)
                          ? DANGER
                          : profileData.phone &&
                              validatePhone(profileData.phone)
                            ? SUCCESS
                            : "rgba(109,58,117,0.25)",
                    }}
                    type="tel"
                    placeholder="01XXXXXXXXX"
                    value={profileData.phone || ""}
                    onChange={(e) =>
                      setProfileData((p) => ({
                        ...p,
                        phone: formatPhone(e.target.value),
                      }))
                    }
                    maxLength={14}
                  />
                  {profileData.phone && !validatePhone(profileData.phone) && (
                    <div
                      style={{
                        fontSize: 10,
                        color: DANGER,
                        marginTop: 2,
                        fontWeight: 600,
                      }}
                    >
                      ⚠ Invalid BD number
                    </div>
                  )}
                  {profileData.phone && validatePhone(profileData.phone) && (
                    <div
                      style={{
                        fontSize: 10,
                        color: SUCCESS,
                        marginTop: 2,
                        fontWeight: 600,
                      }}
                    >
                      ✓ Valid
                    </div>
                  )}
                </div>
                <div style={{ gridColumn: "span 2" }}>
                  <label
                    style={{
                      fontSize: 11,
                      color: MED,
                      fontWeight: 700,
                      display: "block",
                      marginBottom: 3,
                    }}
                  >
                    Email
                  </label>
                  <input
                    style={inp}
                    type="email"
                    placeholder="your@email.com"
                    value={profileData.email || ""}
                    onChange={(e) =>
                      setProfileData((p) => ({ ...p, email: e.target.value }))
                    }
                  />
                </div>
              </div>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 800,
                  color: DARK,
                  marginBottom: 12,
                }}
              >
                📍 Saved Address
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 10,
                  marginBottom: 16,
                }}
              >
                <div>
                  <label
                    style={{
                      fontSize: 11,
                      color: MED,
                      fontWeight: 700,
                      display: "block",
                      marginBottom: 3,
                    }}
                  >
                    District
                  </label>
                  <select
                    style={inp}
                    value={profileData.district || ""}
                    onChange={(e) =>
                      setProfileData((p) => ({
                        ...p,
                        district: e.target.value,
                        area: "",
                        thana: "",
                        postOffice: "",
                      }))
                    }
                  >
                    <option value="">-- Select --</option>
                    {BD_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                {/* ✏️ Custom address toggle */}
                <div style={{ marginBottom:12 }}>
                  <button type="button" onClick={()=>setUseCustomAddress(v=>!v)}
                    style={{ fontSize:11,color:PRIMARY,background:"rgba(109,58,117,0.04)",border:`1px dashed ${PRIMARY}`,borderRadius:8,padding:"6px 14px",cursor:"pointer",fontFamily:"inherit",fontWeight:600,width:"100%",textAlign:"center" }}>
                    {useCustomAddress?"✕ Hide custom fields":"✏️ Can't find your area? Type it manually"}
                  </button>
                </div>
                {useCustomAddress&&(
                  <div style={{ background:"rgba(255,249,251,0.85)",border:`1.5px solid rgba(109,58,117,0.2)`,borderRadius:12,padding:14,marginBottom:12 }}>
                    <div style={{ fontSize:11,color:PRIMARY,fontWeight:700,marginBottom:10 }}>✏️ Enter address manually:</div>
                    <div style={{ marginBottom:8 }}>
                      <label style={{ fontSize:11,color:MED,fontWeight:700,display:"block",marginBottom:3 }}>Police Station / Thana</label>
                      <input style={inp} type="text" placeholder="e.g. Maniknagar, Basabo..."
                        value={customer.customArea||""}
                        onChange={e=>setCustomer({...customer,customArea:e.target.value,thana:e.target.value})}/>
                    </div>
                    <div>
                      <label style={{ fontSize:11,color:MED,fontWeight:700,display:"block",marginBottom:3 }}>Post Office & Postal Code</label>
                      <input style={inp} type="text" placeholder="e.g. Maniknagar - 1203"
                        value={useCustomAddress&&customer.customArea?customer.postOffice:""}
                        onChange={e=>setCustomer({...customer,postOffice:e.target.value})}/>
                    </div>
                  </div>
                )}
                <div>
                  <label
                    style={{
                      fontSize: 11,
                      color: MED,
                      fontWeight: 700,
                      display: "block",
                      marginBottom: 3,
                    }}
                  >
                    Area
                  </label>
                  <select
                    style={inp}
                    value={profileData.area || ""}
                    onChange={(e) =>
                      setProfileData((p) => ({
                        ...p,
                        area: e.target.value,
                        thana: "",
                        postOffice: "",
                      }))
                    }
                  >
                    <option value="">-- Select --</option>
                    {getAreas(profileData.district).map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    style={{
                      fontSize: 11,
                      color: MED,
                      fontWeight: 700,
                      display: "block",
                      marginBottom: 3,
                    }}
                  >
                    Thana
                  </label>
                  <select
                    style={inp}
                    value={profileData.thana || ""}
                    onChange={(e) =>
                      setProfileData((p) => ({
                        ...p,
                        thana: e.target.value,
                        postOffice: "",
                      }))
                    }
                  >
                    <option value="">-- Select --</option>
                    {getThanas(profileData.district, profileData.area).map(
                      (t2) => (
                        <option key={t2} value={t2}>
                          {t2}
                        </option>
                      ),
                    )}
                  </select>
                </div>
                <div>
                  <label
                    style={{
                      fontSize: 11,
                      color: MED,
                      fontWeight: 700,
                      display: "block",
                      marginBottom: 3,
                    }}
                  >
                    Post Office
                  </label>
                  <select
                    style={inp}
                    value={profileData.postOffice || ""}
                    onChange={(e) =>
                      setProfileData((p) => ({
                        ...p,
                        postOffice: e.target.value,
                      }))
                    }
                  >
                    <option value="">-- Select --</option>
                    {getPostOffices(
                      profileData.district,
                      profileData.area,
                      profileData.thana,
                    ).map((po) => (
                      <option key={po} value={po}>
                        {po}
                      </option>
                    ))}
                  </select>
                </div>
                <div style={{ gridColumn: "span 2" }}>
                  <label
                    style={{
                      fontSize: 11,
                      color: MED,
                      fontWeight: 700,
                      display: "block",
                      marginBottom: 3,
                    }}
                  >
                    House No, Road No
                  </label>
                  <input
                    style={inp}
                    type="text"
                    placeholder="House 12, Road 5, Block C"
                    value={profileData.houseRoad || ""}
                    onChange={(e) =>
                      setProfileData((p) => ({
                        ...p,
                        houseRoad: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>
              <button
                onClick={async () => {
                  if (!user?.uid) {
                    notify("⚠ Please login first");
                    return;
                  }
                  if (profileData.phone && !validatePhone(profileData.phone)) {
                    notify("⚠ Enter valid phone number");
                    return;
                  }
                  try {
                    await setDoc(
                      doc(db, "customers", user.uid),
                      { ...profileData, updatedAt: serverTimestamp() },
                      { merge: true },
                    );
                    setCustomer((c) => ({
                      ...c,
                      ...profileData,
                      city: profileData.district || c.city,
                    }));
                    notify("✓ Profile saved!");
                    setShowProfile(false);
                  } catch (e) {
                    notify("⚠ " + e.message);
                  }
                }}
                style={{
                  ...btn,
                  width: "100%",
                  padding: "13px",
                  fontSize: 15,
                  marginBottom: 20,
                }}
              >
                💾 Save Profile
              </button>
              <div
                style={{
                  borderTop: "1px solid rgba(109,58,117,0.12)",
                  paddingTop: 18,
                }}
              >
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 800,
                    color: DARK,
                    marginBottom: 12,
                  }}
                >
                  📦 My Orders
                </div>
                {myOrders.length === 0 ? (
                  <div
                    style={{
                      fontSize: 13,
                      color: LIGHT,
                      textAlign: "center",
                      padding: "16px 0",
                    }}
                  >
                    No orders yet
                  </div>
                ) : (
                  orders
                    .filter(
                      (o) =>
                        o.customer?.phone === profileData.phone ||
                        o.customer?.email === profileData.email,
                    )
                    .slice(0, 5)
                    .map((o) => (
                      <div
                        key={o.id}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          padding: "10px 14px",
                          background: "rgba(255,255,255,0.7)",
                          borderRadius: 10,
                          marginBottom: 8,
                          border: "1px solid rgba(109,58,117,0.08)",
                        }}
                      >
                        <div>
                          <div
                            style={{
                              fontSize: 12,
                              fontWeight: 700,
                              color: DARK,
                            }}
                          >
                            {(o.items || [])
                              .slice(0, 2)
                              .map((i) => i.name)
                              .join(", ")}
                          </div>
                          <div style={{ fontSize: 10, color: MED }}>
                            {o.createdAt?.seconds
                              ? new Date(
                                  o.createdAt.seconds * 1000,
                                ).toLocaleDateString()
                              : ""}
                          </div>
                        </div>
                        <div style={{ textAlign: "right" }}>
                          <div
                            style={{
                              fontSize: 13,
                              fontWeight: 800,
                              color: PRIMARY,
                            }}
                          >
                            ৳{(o.total || 0).toLocaleString()}
                          </div>
                          <span
                            style={{
                              fontSize: 10,
                              padding: "2px 8px",
                              borderRadius: 8,
                              fontWeight: 700,
                              background: "rgba(232,245,233,0.9)",
                              color: SUCCESS,
                            }}
                          >
                            {(o.status || "").replace(/_/g, " ")}
                          </span>
                        </div>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        </>
      )}

      
      {/* ══ CUSTOMER PROFILE MODAL ══ */}
      {showProfile&&(
        <>
          <div onClick={()=>setShowProfile(false)} style={{ position:"fixed",inset:0,background:"rgba(52,24,58,0.6)",zIndex:200,backdropFilter:"blur(4px)" }}/>
          <div style={{ position:"fixed",top:"50%",left:"50%",transform:"translate(-50%,-50%)",width:"min(500px,95vw)",maxHeight:"90vh",overflowY:"auto",background:"rgba(255,255,255,0.97)",borderRadius:24,zIndex:201,boxShadow:"0 24px 80px rgba(109,58,117,0.3)" }}>
            <div style={{ background:GRAD,padding:"20px 28px",display:"flex",justifyContent:"space-between",alignItems:"center",borderRadius:"24px 24px 0 0",position:"sticky",top:0,zIndex:2 }}>
              <div><div style={{ color:"#FFF",fontSize:17,fontWeight:800 }}>👤 My Account</div><div style={{ color:"rgba(255,255,255,0.8)",fontSize:11,marginTop:2 }}>{user?.email}</div></div>
              <button onClick={()=>setShowProfile(false)} style={{ background:"rgba(255,255,255,0.2)",border:"none",color:"#FFF",width:32,height:32,borderRadius:"50%",cursor:"pointer",fontSize:18,display:"flex",alignItems:"center",justifyContent:"center" }}>✕</button>
            </div>
            <div style={{ padding:24 }}>
              <div style={{ fontSize:14,fontWeight:800,color:DARK,marginBottom:14 }}>📋 Personal Details</div>
              <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:16 }}>
                <div><label style={{ fontSize:11,color:MED,fontWeight:700,display:"block",marginBottom:3 }}>Full Name</label><input style={inp} type="text" placeholder="Your name" value={profileData.name||""} onChange={e=>setProfileData(p=>({...p,name:e.target.value}))}/></div>
                <div>
                  <label style={{ fontSize:11,color:MED,fontWeight:700,display:"block",marginBottom:3 }}>Phone</label>
                  <input style={{ ...inp,borderColor:profileData.phone&&!validatePhone(profileData.phone)?DANGER:profileData.phone&&validatePhone(profileData.phone)?SUCCESS:"rgba(109,58,117,0.25)" }} type="tel" placeholder="01XXXXXXXXX" value={profileData.phone||""} onChange={e=>setProfileData(p=>({...p,phone:formatPhone(e.target.value)}))} maxLength={14}/>
                  {profileData.phone&&!validatePhone(profileData.phone)&&<div style={{ fontSize:10,color:DANGER,marginTop:2,fontWeight:600 }}>⚠ Invalid BD number</div>}
                  {profileData.phone&&validatePhone(profileData.phone)&&<div style={{ fontSize:10,color:SUCCESS,marginTop:2,fontWeight:600 }}>✓ Valid</div>}
                </div>
                <div style={{ gridColumn:"span 2" }}><label style={{ fontSize:11,color:MED,fontWeight:700,display:"block",marginBottom:3 }}>Email</label><input style={inp} type="email" placeholder="your@email.com" value={profileData.email||""} onChange={e=>setProfileData(p=>({...p,email:e.target.value}))}/></div>
              </div>
              <div style={{ fontSize:14,fontWeight:800,color:DARK,marginBottom:12 }}>📍 Saved Address</div>
              <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:16 }}>
                <div><label style={{ fontSize:11,color:MED,fontWeight:700,display:"block",marginBottom:3 }}>District</label><select style={inp} value={profileData.district||""} onChange={e=>setProfileData(p=>({...p,district:e.target.value,area:"",thana:"",postOffice:""}))}><option value="">-- Select --</option>{BD_DISTRICTS.map(d=><option key={d} value={d}>{d}</option>)}</select></div>
                <div><label style={{ fontSize:11,color:MED,fontWeight:700,display:"block",marginBottom:3 }}>Area</label><select style={inp} value={profileData.area||""} onChange={e=>setProfileData(p=>({...p,area:e.target.value,thana:"",postOffice:""}))}><option value="">-- Select --</option>{getAreas(profileData.district).map(a=><option key={a} value={a}>{a}</option>)}</select></div>
                <div><label style={{ fontSize:11,color:MED,fontWeight:700,display:"block",marginBottom:3 }}>Thana</label><select style={inp} value={profileData.thana||""} onChange={e=>setProfileData(p=>({...p,thana:e.target.value,postOffice:""}))}><option value="">-- Select --</option>{getThanas(profileData.district,profileData.area).map(t2=><option key={t2} value={t2}>{t2}</option>)}</select></div>
                <div><label style={{ fontSize:11,color:MED,fontWeight:700,display:"block",marginBottom:3 }}>Post Office</label><select style={inp} value={profileData.postOffice||""} onChange={e=>setProfileData(p=>({...p,postOffice:e.target.value}))}><option value="">-- Select --</option>{getPostOffices(profileData.district,profileData.area,profileData.thana).map(po=><option key={po} value={po}>{po}</option>)}</select></div>
                <div style={{ gridColumn:"span 2" }}><label style={{ fontSize:11,color:MED,fontWeight:700,display:"block",marginBottom:3 }}>House No, Road No</label><input style={inp} type="text" placeholder="House 12, Road 5" value={profileData.houseRoad||""} onChange={e=>setProfileData(p=>({...p,houseRoad:e.target.value}))}/></div>
              </div>
              <button onClick={async()=>{
                if(!user?.uid){notify("⚠ Please login first");return;}
                if(profileData.phone&&!validatePhone(profileData.phone)){notify("⚠ Enter valid phone number");return;}
                try{
                  await setDoc(doc(db,"customers",user.uid),{...profileData,updatedAt:serverTimestamp()},{merge:true});
                  setCustomer(c=>({...c,...profileData,city:profileData.district||c.city}));
                  notify("✓ Profile saved!");setShowProfile(false);
                }catch(e){notify("⚠ "+e.message);}
              }} style={{ ...btn,width:"100%",padding:"13px",fontSize:15,marginBottom:20 }}>💾 Save Profile</button>
              <div style={{ borderTop:"1px solid rgba(109,58,117,0.12)",paddingTop:18,marginBottom:20 }}>
                <div style={{ fontSize:14,fontWeight:800,color:DARK,marginBottom:10 }}>🎟 My Wallet</div>
                {walletAll.length===0
                  ?<div style={{ fontSize:12,color:LIGHT,textAlign:"center",padding:"10px 0" }}>No saved promos yet. Tap a promo code in an offer to save it here.</div>
                  :walletAll.map(w=>(
                    <div key={w.code} style={{ display:"flex",alignItems:"center",gap:10,padding:"10px 12px",marginBottom:8,borderRadius:12,border:"1.5px dashed "+(w.state==="ok"||w.state==="min"?PRIMARY:"rgba(0,0,0,0.18)"),background:w.state==="ok"||w.state==="min"?"rgba(109,58,117,0.04)":"rgba(0,0,0,0.03)" }}>
                      <div style={{ flex:1,minWidth:0 }}>
                        <div style={{ fontFamily:"monospace",fontWeight:800,fontSize:14,color:w.state==="ok"||w.state==="min"?PRIMARY:"#9E9E9E" }}>{w.code} <span style={{ fontFamily:"inherit",fontSize:11 }}>{w.label}</span></div>
                        <div style={{ fontSize:11,color:w.state==="expired"||w.state==="inactive"?DANGER:MED }}>
                          {w.state==="min"?"Min order applies · ":""}{w.note}{w.expiresAt?" · until "+new Date(w.expiresAt).toLocaleDateString("en-GB",{day:"numeric",month:"short"}):""}
                        </div>
                      </div>
                      <button onClick={()=>removeFromWallet(w.code)} style={{ background:"none",border:"1px solid rgba(198,40,40,0.3)",color:DANGER,borderRadius:8,padding:"3px 10px",fontSize:11,cursor:"pointer",fontFamily:"inherit" }}>Remove</button>
                    </div>
                  ))}
                {walletAll.length>0&&<div style={{ fontSize:10,color:LIGHT }}>Saved promos appear at checkout with a Use button.</div>}
              </div>
              <div style={{ borderTop:"1px solid rgba(109,58,117,0.12)",paddingTop:18 }}>
                <div style={{ fontSize:14,fontWeight:800,color:DARK,marginBottom:4 }}>📦 My Orders</div>
                <button onClick={async()=>{
                  setMyOrdersLoading(true);
                  try{
                    // Fetch by userId
                    const q1=query(collection(db,"orders"),where("userId","==",user.uid));
                    const s1=await getDocs(q1);
                    const byUid=s1.docs.map(d=>({id:d.id,...d.data()}));
                    // Fetch by email (for older orders without userId)
                    const q2=query(collection(db,"orders"),where("customerEmail","==",user.email));
                    const s2=await getDocs(q2);
                    const byEmail=s2.docs.map(d=>({id:d.id,...d.data()}));
                    // Merge, remove duplicates by id
                    const allIds=new Set();
                    const merged=[...byUid,...byEmail].filter(o=>{
                      if(allIds.has(o.id))return false;
                      allIds.add(o.id);return true;
                    });
                    setMyOrders(merged.sort((a,b)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0)));
                  }catch(e){console.warn(e.message);}
                  setMyOrdersLoading(false);
                }} style={{ fontSize:11,color:PRIMARY,background:"none",border:"none",cursor:"pointer",fontFamily:"inherit",textDecoration:"underline",marginBottom:12 }}>
                  🔄 Refresh Orders
                </button>
                {myOrdersLoading&&<div style={{ fontSize:12,color:MED,textAlign:"center",padding:12 }}>Loading...</div>}
                {!myOrdersLoading&&myOrders.length===0&&<div style={{ fontSize:13,color:LIGHT,textAlign:"center",padding:"16px 0" }}>No orders yet. Place an order to see it here!</div>}
                {!myOrdersLoading&&myOrders.map(o=>(
                  <div key={o.id} style={{ background:"rgba(255,255,255,0.8)",borderRadius:12,marginBottom:12,border:"1px solid rgba(109,58,117,0.1)",overflow:"hidden" }}>
                    {/* Order header */}
                    <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 14px",borderBottom:"1px solid rgba(109,58,117,0.06)" }}>
                      <div>
                        <div style={{ fontSize:12,fontWeight:700,color:DARK }}>{(o.items||[]).slice(0,2).map(i=>i.name).join(", ")||"Order"}</div>
                        <div style={{ fontSize:10,color:MED }}>{o.createdAt?.seconds?new Date(o.createdAt.seconds*1000).toLocaleDateString("en-BD"):""} · ৳{(o.total||0).toLocaleString()}</div>
                      </div>
                      {o.status==="cancelled"
                        ?<span style={{ fontSize:10,padding:"3px 10px",borderRadius:8,fontWeight:700,background:"rgba(198,40,40,0.1)",color:DANGER }}>❌ Cancelled</span>
                        :<span style={{ fontSize:10,padding:"3px 10px",borderRadius:8,fontWeight:700,background:"rgba(46,125,50,0.1)",color:SUCCESS }}>{ORDER_TIMELINE[getTrackingStep(o.status)]?.icon} {ORDER_TIMELINE[getTrackingStep(o.status)]?.label||o.status}</span>
                      }
                    </div>
                    {/* Tracking timeline */}
                    {o.status!=="cancelled"&&(
                      <div style={{ padding:"12px 14px" }}>
                        <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",position:"relative" }}>
                          {/* Progress line */}
                          <div style={{ position:"absolute",top:14,left:"10%",right:"10%",height:3,background:"#EEE",borderRadius:2,zIndex:0 }}>
                            <div style={{ width:(getTrackingStep(o.status)/(ORDER_TIMELINE.length-1)*100)+"%",height:"100%",background:GRAD,borderRadius:2,transition:"width 0.5s" }}/>
                          </div>
                          {ORDER_TIMELINE.map((step,si)=>{
                            const done = si<=getTrackingStep(o.status);
                            return (
                              <div key={si} style={{ display:"flex",flexDirection:"column",alignItems:"center",gap:4,zIndex:1,flex:1 }}>
                                <div style={{ width:28,height:28,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,
                                  background:done?step.color:"#EEE",
                                  boxShadow:done?`0 0 0 3px ${step.color}33`:"none",
                                  transition:"all 0.3s" }}>
                                  {done?<span style={{ fontSize:12 }}>{step.icon}</span>:<span style={{ fontSize:10,color:"#AAA" }}>○</span>}
                                </div>
                                <span style={{ fontSize:9,color:done?step.color:"#AAA",fontWeight:done?700:400,textAlign:"center",lineHeight:1.2,maxWidth:50 }}>{step.label}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}


      {/* ══ HOME BANNER EDITOR (Admin) ══ */}
      {showBannerMgr && isAdmin && (() => {
        const setSlide = (i, patch) => setHeroDraft((prev) => prev.map((s, k) => (k === i ? { ...s, ...patch } : s)));
        const move = (i, dir) => setHeroDraft((prev) => {
          const j = i + dir;
          if (j < 0 || j >= prev.length) return prev;
          const n = [...prev]; [n[i], n[j]] = [n[j], n[i]]; return n;
        });
        const lab = { fontSize: 11, fontWeight: 700, color: DARK, display: "block", marginBottom: 3 };
        const codesForPicker = promoCodes.filter((p) => ["live", "scheduled"].includes(promoStatus(p)));
        return (
          <>
            <div onClick={() => setShowBannerMgr(false)} style={{ position: "fixed", inset: 0, background: "rgba(52,24,58,0.6)", zIndex: 200, backdropFilter: "blur(4px)" }} />
            <div style={{ position: "fixed", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: "min(760px,96vw)", maxHeight: "92vh", overflowY: "auto", background: "#FFF", borderRadius: 20, zIndex: 201, boxShadow: "0 24px 80px rgba(109,58,117,0.3)" }}>
              <div style={{ background: GRAD, padding: "18px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, zIndex: 2, borderRadius: "20px 20px 0 0" }}>
                <div style={{ color: "#FFF", fontSize: 17, fontWeight: 800 }}>🖼 Home Banner Slides</div>
                <button onClick={() => setShowBannerMgr(false)} style={{ background: "rgba(255,255,255,0.2)", border: "none", color: "#FFF", width: 32, height: 32, borderRadius: "50%", cursor: "pointer", fontSize: 18 }}>✕</button>
              </div>
              <div style={{ padding: 22 }}>
                <p style={{ fontSize: 12, color: MED, margin: "0 0 16px", lineHeight: 1.6 }}>
                  Change the picture and the words on each slide of the big banner. Up to 6 slides. A slide with a promo code hides itself automatically when that offer ends.
                </p>
                {heroDraft.map((s, i) => (
                  <div key={i} style={{ border: "1.5px solid rgba(109,58,117,0.18)", borderRadius: 14, padding: 14, marginBottom: 14, background: "rgba(255,249,251,0.6)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                      <div style={{ fontSize: 13, fontWeight: 800, color: PRIMARY }}>Slide {i + 1}</div>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button onClick={() => move(i, -1)} disabled={i === 0} style={{ padding: "3px 9px", borderRadius: 8, border: "1px solid rgba(109,58,117,0.25)", background: "#FFF", cursor: i === 0 ? "default" : "pointer", opacity: i === 0 ? 0.4 : 1 }}>↑</button>
                        <button onClick={() => move(i, 1)} disabled={i === heroDraft.length - 1} style={{ padding: "3px 9px", borderRadius: 8, border: "1px solid rgba(109,58,117,0.25)", background: "#FFF", cursor: i === heroDraft.length - 1 ? "default" : "pointer", opacity: i === heroDraft.length - 1 ? 0.4 : 1 }}>↓</button>
                        <button onClick={() => setHeroDraft((prev) => prev.filter((_, k) => k !== i))} style={{ padding: "3px 10px", borderRadius: 8, border: "1px solid rgba(198,40,40,0.3)", background: "rgba(255,235,238,0.85)", color: DANGER, cursor: "pointer", fontSize: 12, fontWeight: 600 }}>🗑 Remove</button>
                      </div>
                    </div>
                    <label style={lab}>Picture (link)</label>
                    <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 10 }}>
                      <input style={{ ...inp, flex: 1, fontSize: 12 }} placeholder="https://i.ibb.co/... (leave empty for a colour background)" value={s.image || ""} onChange={(e) => setSlide(i, { image: e.target.value })} />
                      {s.image ? <img src={s.image} alt="" style={{ width: 64, height: 44, objectFit: "cover", borderRadius: 8, border: "1px solid rgba(109,58,117,0.2)" }} onError={(e) => { e.target.style.display = "none"; }} /> : null}
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 10 }}>
                      <div><label style={lab}>Small text above</label><input style={inp} value={s.tagline || ""} onChange={(e) => setSlide(i, { tagline: e.target.value })} /></div>
                      <div><label style={lab}>Headline</label><input style={inp} value={s.headline || ""} onChange={(e) => setSlide(i, { headline: e.target.value })} /></div>
                      <div><label style={lab}>Second line</label><input style={inp} value={s.sub || ""} onChange={(e) => setSlide(i, { sub: e.target.value })} /></div>
                      <div>
                        <label style={lab}>Promo code on this slide</label>
                        <select style={inp} value={s.promoCode || ""} onChange={(e) => setSlide(i, { promoCode: e.target.value })}>
                          <option value="">None</option>
                          {s.promoCode && !codesForPicker.some((p) => p.code === s.promoCode) ? <option value={s.promoCode}>{s.promoCode} (ended)</option> : null}
                          {codesForPicker.map((p) => <option key={p.id} value={p.code}>{p.code} · {promoCodeLabel(p)}</option>)}
                        </select>
                      </div>
                      <div><label style={lab}>Button 1 text</label><input style={inp} value={s.btn1Label || ""} onChange={(e) => setSlide(i, { btn1Label: e.target.value })} /></div>
                      <div>
                        <label style={lab}>Button 1 opens</label>
                        <select style={inp} value={s.btn1Target || "shop"} onChange={(e) => setSlide(i, { btn1Target: e.target.value })}>
                          {promoTargets.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                        </select>
                      </div>
                      <div><label style={lab}>Button 2 text</label><input style={inp} value={s.btn2Label || ""} onChange={(e) => setSlide(i, { btn2Label: e.target.value })} /></div>
                      <div>
                        <label style={lab}>Button 2 opens</label>
                        <select style={inp} value={s.btn2Target || "none"} onChange={(e) => setSlide(i, { btn2Target: e.target.value })}>
                          {promoTargets.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                        </select>
                      </div>
                    </div>
                    <label style={{ display: "flex", gap: 8, alignItems: "flex-start", fontSize: 11, color: DARK, margin: "12px 0 4px", cursor: s.image ? "pointer" : "default", lineHeight: 1.5, opacity: s.image ? 1 : 0.5 }}>
                      <input type="checkbox" disabled={!s.image} checked={slideIsPictureOnly(s)} onChange={(e) => setSlide(i, { pictureOnly: e.target.checked })} style={{ marginTop: 2 }} />
                      <span><b>Picture only.</b> Use this when the picture already has its own words. No dark layer, text or buttons are drawn on top, the whole picture is shown, and tapping it opens the page chosen in “Button 1 opens”.</span>
                    </label>
                    <label style={{ ...lab, marginTop: 10 }}>Colour (used when there is no picture)</label>
                    <ColorWheel size={120} value={s.theme || "pink"} onChange={(v) => setSlide(i, { theme: v })} />
                  </div>
                ))}
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
                  <button disabled={heroDraft.length >= 6}
                    onClick={() => setHeroDraft((prev) => [...prev, { image: "", tagline: "", headline: "New slide", sub: "", btn1Label: "Shop Now", btn1Target: "shop", btn2Label: "", btn2Target: "none", promoCode: "", theme: "pink" }])}
                    style={{ padding: "9px 18px", borderRadius: 12, border: "1.5px dashed " + PRIMARY, background: "rgba(109,58,117,0.05)", color: PRIMARY, fontWeight: 700, cursor: heroDraft.length >= 6 ? "default" : "pointer", opacity: heroDraft.length >= 6 ? 0.5 : 1, fontFamily: "inherit" }}>
                    ➕ Add slide {heroDraft.length >= 6 ? "(max 6)" : ""}
                  </button>
                  <button onClick={resetHeroSlides} style={{ padding: "9px 18px", borderRadius: 12, border: "1px solid " + DANGER, background: "transparent", color: DANGER, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>🗑 Reset to defaults</button>
                </div>
                <button onClick={saveHeroSlides} disabled={savingHero} style={{ ...btn, width: "100%", padding: "13px", fontSize: 15, opacity: savingHero ? 0.7 : 1 }}>
                  {savingHero ? "Saving..." : "💾 Save banner"}
                </button>
              </div>
            </div>
          </>
        );
      })()}

      {/* ══ REVIEW MODAL ══ */}
      {showReviewModal && reviewProduct && (
        <>
          <div onClick={()=>setShowReviewModal(false)} style={{ position:"fixed",inset:0,background:"rgba(52,24,58,0.65)",zIndex:300,backdropFilter:"blur(4px)" }}/>
          <div style={{ position:"fixed",top:"50%",left:"50%",transform:"translate(-50%,-50%)",width:"min(460px,95vw)",maxHeight:"90vh",overflowY:"auto",background:"#FFF",borderRadius:20,zIndex:301,boxShadow:"0 24px 80px rgba(109,58,117,0.3)" }}>
            <div style={{ background:GRAD,padding:"18px 24px",display:"flex",justifyContent:"space-between",alignItems:"center",borderRadius:"20px 20px 0 0" }}>
              <div style={{ color:"#FFF",fontSize:16,fontWeight:800 }}>✍️ Write a Review</div>
              <button onClick={()=>setShowReviewModal(false)} style={{ background:"rgba(255,255,255,0.2)",border:"none",color:"#FFF",width:30,height:30,borderRadius:"50%",cursor:"pointer",fontSize:16 }}>✕</button>
            </div>
            <div style={{ padding:22 }}>
              {/* Product name */}
              <div style={{ fontSize:13,fontWeight:700,color:DARK,marginBottom:16,padding:"8px 12px",background:"rgba(109,58,117,0.05)",borderRadius:10 }}>
                📦 {reviewProduct.name}
              </div>

              {/* Star rating */}
              <label style={{ fontSize:12,fontWeight:700,color:DARK,display:"block",marginBottom:8 }}>Your Rating *</label>
              <div style={{ display:"flex",gap:6,marginBottom:16 }}>
                {[1,2,3,4,5].map(star=>(
                  <button key={star} onClick={()=>setReviewRating(star)}
                    style={{ fontSize:32,background:"none",border:"none",cursor:"pointer",color:star<=reviewRating?"#F59E0B":"#DDD",transition:"color 0.15s" }}>★</button>
                ))}
                <span style={{ fontSize:12,color:MED,alignSelf:"center",marginLeft:4 }}>
                  {["","Terrible","Poor","Average","Good","Excellent"][reviewRating]}
                </span>
              </div>

              {/* Review text */}
              <label style={{ fontSize:12,fontWeight:700,color:DARK,display:"block",marginBottom:6 }}>Your Review *</label>
              <textarea value={reviewText} onChange={e=>setReviewText(e.target.value)}
                placeholder="Share your experience with this product..."
                style={{ width:"100%",padding:"10px 14px",border:`1.5px solid rgba(109,58,117,0.25)`,borderRadius:10,fontSize:13,fontFamily:"inherit",resize:"vertical",minHeight:90,boxSizing:"border-box",outline:"none",color:DARK }} />
              <div style={{ fontSize:10,color:LIGHT,marginTop:3,marginBottom:14 }}>{reviewText.length}/500 characters</div>

              {/* Image URL */}
              <label style={{ fontSize:12,fontWeight:700,color:DARK,display:"block",marginBottom:6 }}>Add Photo (optional)</label>
              <div style={{ fontSize:11,color:MED,marginBottom:6 }}>Upload your photo to <a href="https://imgbb.com" target="_blank" rel="noreferrer" style={{ color:PRIMARY }}>imgbb.com</a> and paste the link below:</div>
              <input style={{ ...inp,fontSize:12,marginBottom:reviewImage?8:16 }} type="url" placeholder="https://i.ibb.co/..." value={reviewImage} onChange={e=>setReviewImage(e.target.value)}/>
              {reviewImage&&(
                <div style={{ marginBottom:14 }}>
                  <img src={reviewImage} alt="preview" style={{ height:80,borderRadius:8,objectFit:"cover",border:"1px solid rgba(109,58,117,0.2)" }} onError={e=>{e.target.style.display="none";}}/>
                  <div style={{ fontSize:10,color:SUCCESS,marginTop:3,fontWeight:600 }}>✓ Photo added</div>
                </div>
              )}

              <button onClick={async()=>{
                if(!reviewText.trim()){notify("⚠ Please write your review");return;}
                if(reviewRating<1){notify("⚠ Please select a rating");return;}
                setReviewLoading(true);
                try{
                  await addDoc(collection(db,"reviews"),{
                    productId: reviewProduct.id,
                    productName: reviewProduct.name,
                    userId: user.uid,
                    userName: user.displayName || profileData.name || user.email.split("@")[0],
                    rating: reviewRating,
                    text: reviewText.trim(),
                    imageUrl: reviewImage.trim()||"",
                    status: "pending",
                    createdAt: serverTimestamp()
                  });
                  notify("✓ Review submitted! It will appear after admin approval.");
                  setShowReviewModal(false);
                  setReviewText(""); setReviewImage(""); setReviewRating(5);
                }catch(e){notify("⚠ "+e.message);}
                setReviewLoading(false);
              }} disabled={reviewLoading}
                style={{ ...btn,width:"100%",padding:"13px",fontSize:14,opacity:reviewLoading?0.7:1 }}>
                {reviewLoading?"Submitting...":"Submit Review 🌸"}
              </button>
              <div style={{ fontSize:10,color:LIGHT,textAlign:"center",marginTop:8 }}>Your review will be visible after admin approval</div>
            </div>
          </div>
        </>
      )}


        {tab === "reviews" && isAdmin && (
          <div>
            <h2 style={{ fontSize:22,fontWeight:800,color:DARK,marginBottom:6 }}>🌟 Customer Reviews</h2>
            <p style={{ color:MED,marginBottom:20 }}>Approve or reject customer reviews before they appear on products.</p>

            {/* Filter tabs */}
            {[["pending","⏳ Pending"],["published","✅ Published"],["rejected","❌ Rejected"]].map(([s,l])=>(
              <button key={s} onClick={()=>setReviewFilter(s)}
                style={{ marginRight:8,marginBottom:16,padding:"6px 18px",borderRadius:20,cursor:"pointer",fontFamily:"inherit",fontWeight:700,fontSize:12,
                  border:`1.5px solid ${reviewFilter===s?PRIMARY:"rgba(109,58,117,0.2)"}`,
                  background:reviewFilter===s?"rgba(109,58,117,0.1)":"rgba(255,255,255,0.6)",
                  color:reviewFilter===s?PRIMARY:MED }}>
                {l} ({allReviews.filter(r=>r.status===s).length})
              </button>
            ))}

            {allReviews.filter(r=>r.status===reviewFilter).length===0
              ?<div style={{ ...glass,padding:32,textAlign:"center",color:LIGHT }}>No {reviewFilter} reviews</div>
              :allReviews.filter(r=>r.status===reviewFilter).map(r=>(
                <div key={r.id} style={{ ...glass,padding:18,marginBottom:14 }}>
                  <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:10 }}>
                    <div style={{ flex:1 }}>
                      <div style={{ display:"flex",gap:6,alignItems:"center",marginBottom:6 }}>
                        <div style={{ display:"flex",gap:1 }}>{[1,2,3,4,5].map(j=><span key={j} style={{ fontSize:14,color:j<=r.rating?"#F59E0B":"#DDD" }}>★</span>)}</div>
                        <span style={{ fontSize:12,fontWeight:800,color:DARK }}>{r.userName}</span>
                        <span style={{ fontSize:10,color:LIGHT }}>{r.createdAt?.seconds?new Date(r.createdAt.seconds*1000).toLocaleDateString("en-BD"):""}</span>
                      </div>
                      <div style={{ fontSize:11,color:PRIMARY,fontWeight:600,marginBottom:4 }}>📦 {r.productName}</div>
                      <p style={{ fontSize:13,color:MED,lineHeight:1.6,margin:"0 0 8px" }}>{r.text}</p>
                      {r.imageUrl&&<img src={r.imageUrl} alt="review" style={{ height:70,borderRadius:8,objectFit:"cover",border:"1px solid rgba(109,58,117,0.15)" }}/>}
                    </div>
                    <div style={{ display:"flex",flexDirection:"column",gap:8,flexShrink:0 }}>
                      {r.status!=="published"&&(
                        <button onClick={async()=>{
                          await updateDoc(doc(db,"reviews",r.id),{status:"published"});
                          notify("✓ Review published!");
                        }} style={{ padding:"7px 16px",background:"rgba(46,125,50,0.1)",border:"1.5px solid #2E7D32",color:"#2E7D32",borderRadius:10,cursor:"pointer",fontFamily:"inherit",fontWeight:700,fontSize:12 }}>
                          ✅ Approve
                        </button>
                      )}
                      {r.status!=="rejected"&&(
                        <button onClick={async()=>{
                          await updateDoc(doc(db,"reviews",r.id),{status:"rejected"});
                          notify("Review rejected.");
                        }} style={{ padding:"7px 16px",background:"rgba(198,40,40,0.08)",border:"1.5px solid #C62828",color:"#C62828",borderRadius:10,cursor:"pointer",fontFamily:"inherit",fontWeight:700,fontSize:12 }}>
                          ❌ Reject
                        </button>
                      )}
                      <button onClick={async()=>{
                        if(window.confirm("Delete this review permanently?")){
                          await deleteDoc(doc(db,"reviews",r.id));
                          notify("Review deleted.");
                        }
                      }} style={{ padding:"7px 16px",background:"transparent",border:"1px solid rgba(109,58,117,0.2)",color:MED,borderRadius:10,cursor:"pointer",fontFamily:"inherit",fontSize:12 }}>
                        🗑 Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))
            }
          </div>
        )}


      {/* ══ ORDER SUCCESS POPUP ══ */}
      {orderSuccessMsg && (
        <>
          <div style={{ position:"fixed",inset:0,background:"rgba(52,24,58,0.65)",zIndex:400,backdropFilter:"blur(6px)" }}/>
          <div style={{ position:"fixed",top:"50%",left:"50%",transform:"translate(-50%,-50%)",
            width:"min(420px,92vw)",background:"#FFF",borderRadius:24,zIndex:401,
            boxShadow:"0 24px 80px rgba(109,58,117,0.35)",overflow:"hidden",textAlign:"center" }}>
            {/* Header */}
            <div style={{ background:orderSuccessMsg.type==="cod"?GRAD:"linear-gradient(135deg,#1565C0,#283593)",padding:"28px 24px 20px" }}>
              <div style={{ fontSize:52,marginBottom:8 }}>
                {orderSuccessMsg.type==="cod" ? "🎉" : "📱"}
              </div>
              <div style={{ color:"#FFF",fontSize:20,fontWeight:900,lineHeight:1.3 }}>
                {orderSuccessMsg.type==="cod" ? "Order Confirmed!" : "Order Placed!"}
              </div>
            </div>
            {/* Body */}
            <div style={{ padding:"24px 28px 28px" }}>
              {orderSuccessMsg.type==="cod" ? (
                <>
                  <div style={{ fontSize:15,color:DARK,fontWeight:700,marginBottom:10 }}>
                    ✅ Your order is confirmed!
                  </div>
                  <p style={{ fontSize:13,color:MED,lineHeight:1.8,marginBottom:20 }}>
                    Your cash on delivery order has been placed successfully. Our team will contact you before delivery. Thank you for shopping with কাঁকনবালা! 🌸
                  </p>
                </>
              ) : (
                <>
                  <div style={{ fontSize:15,color:DARK,fontWeight:700,marginBottom:10 }}>
                    ⏳ Your order is placed!
                  </div>
                  <p style={{ fontSize:13,color:MED,lineHeight:1.8,marginBottom:14 }}>
                    Our admin will confirm your order after matching your <strong>{orderSuccessMsg.gateway}</strong> Transaction ID.
                  </p>
                  <div style={{ background:"rgba(21,101,192,0.06)",border:"1.5px solid rgba(21,101,192,0.2)",borderRadius:12,padding:"12px 16px",marginBottom:20 }}>
                    <div style={{ fontSize:11,color:"#1565C0",fontWeight:700,marginBottom:4 }}>📌 What happens next?</div>
                    <div style={{ fontSize:12,color:MED,lineHeight:1.7,textAlign:"left" }}>
                      1. Admin checks your Transaction ID<br/>
                      2. Order is confirmed within 1–2 hours<br/>
                      3. You'll receive a confirmation message
                    </div>
                  </div>
                </>
              )}
              <button onClick={()=>setOrderSuccessMsg(null)}
                style={{ ...btn,width:"100%",padding:"13px",fontSize:15 }}>
                {orderSuccessMsg.type==="cod" ? "Great, Thank You! 🌸" : "OK, Got It!"}
              </button>
            </div>
          </div>
        </>
      )}


      {/* ══ ANNOUNCEMENT MANAGER ══ */}
      {showAnnounceMgr && (
        <>
          <div onClick={()=>setShowAnnounceMgr(false)} style={{ position:"fixed",inset:0,background:"rgba(52,24,58,0.6)",zIndex:200,backdropFilter:"blur(4px)" }}/>
          <div style={{ position:"fixed",top:"50%",left:"50%",transform:"translate(-50%,-50%)",width:"min(500px,95vw)",background:"#FFF",borderRadius:20,zIndex:201,boxShadow:"0 24px 80px rgba(109,58,117,0.3)",overflow:"hidden" }}>
            <div style={{ background:GRAD,padding:"18px 24px",display:"flex",justifyContent:"space-between",alignItems:"center" }}>
              <div style={{ color:"#FFF",fontSize:16,fontWeight:800 }}>📢 Announcement Ticker</div>
              <button onClick={()=>setShowAnnounceMgr(false)} style={{ background:"rgba(255,255,255,0.2)",border:"none",color:"#FFF",width:30,height:30,borderRadius:"50%",cursor:"pointer",fontSize:16 }}>✕</button>
            </div>
            <div style={{ padding:24 }}>
              <p style={{ fontSize:13,color:MED,marginBottom:14 }}>Edit the scrolling text shown at the top of the website. Use <b> • </b> to separate items.</p>
              <label style={{ fontSize:12,fontWeight:700,color:DARK,display:"block",marginBottom:6 }}>Announcement Text</label>
              <textarea value={editAnnounce} onChange={e=>setEditAnnounce(e.target.value)}
                placeholder="🌸 Handmade with Love  •  🚚 Free Delivery in Dhaka over ৳1500  •  🎁 Gift Wrapping Available"
                style={{ width:"100%",padding:"10px 14px",border:`1.5px solid rgba(109,58,117,0.25)`,borderRadius:10,fontSize:13,fontFamily:"inherit",resize:"vertical",minHeight:100,boxSizing:"border-box",outline:"none",color:DARK,lineHeight:1.7 }}/>
              <div style={{ fontSize:10,color:LIGHT,marginTop:6,marginBottom:16 }}>Preview: <span style={{ color:PRIMARY,fontWeight:600 }}>{editAnnounce.slice(0,60)}{editAnnounce.length>60?"...":""}</span></div>

              {/* Quick add buttons */}
              <div style={{ marginBottom:16 }}>
                <div style={{ fontSize:11,color:MED,fontWeight:700,marginBottom:8 }}>Quick add:</div>
                <div style={{ display:"flex",gap:6,flexWrap:"wrap" }}>
                  {["🌸 Handmade with Love","🚚 Free Delivery in Dhaka over ৳1500","🎁 Gift Wrapping Available","✨ New Arrivals Every Week","💎 100% Authentic","🔥 Sale On Now","📦 Free Delivery on orders above ৳2000"].map(t=>(
                    <button key={t} onClick={()=>setEditAnnounce(a=>a?(a+"  •  "+t):t)}
                      style={{ fontSize:10,padding:"4px 10px",borderRadius:16,cursor:"pointer",background:"rgba(109,58,117,0.06)",border:"1px solid rgba(109,58,117,0.2)",color:PRIMARY,fontFamily:"inherit" }}>
                      + {t.slice(0,20)}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display:"flex",gap:10 }}>
                <button onClick={async()=>{
                  try{
                    await setDoc(doc(db,"settings","banners"),{announcement:editAnnounce,updatedAt:serverTimestamp()},{merge:true});
                    setAnnouncementText(editAnnounce);
                    notify("✓ Announcement updated!");
                    setShowAnnounceMgr(false);
                  }catch(e){notify("⚠ "+e.message);}
                }} style={{ ...btn,flex:1,padding:"12px",fontSize:14 }}>💾 Save & Publish</button>
                <button onClick={()=>{setEditAnnounce("");}} style={{ padding:"12px 16px",background:"transparent",border:`1px solid ${DANGER}`,color:DANGER,borderRadius:12,cursor:"pointer",fontFamily:"inherit",fontWeight:600 }}>Reset</button>
              </div>
            </div>
          </div>
        </>
      )}


      {/* ══ NOTIFICATION PANEL ══ */}
      {showNotifPanel && (
        <>
          <div onClick={()=>setShowNotifPanel(false)} style={{ position:"fixed",inset:0,zIndex:199 }}/>
          <div style={{ position:"fixed",top:100,right:20,width:"min(360px,95vw)",maxHeight:"70vh",overflowY:"auto",
            background:"rgba(255,255,255,0.97)",backdropFilter:"blur(20px)",borderRadius:16,zIndex:200,
            boxShadow:"0 8px 40px rgba(109,58,117,0.2)",border:"1px solid rgba(109,58,117,0.1)" }}>
            <div style={{ padding:"14px 16px",borderBottom:"1px solid rgba(109,58,117,0.1)",display:"flex",justifyContent:"space-between",alignItems:"center",position:"sticky",top:0,background:"rgba(255,255,255,0.97)",borderRadius:"16px 16px 0 0" }}>
              <div style={{ fontSize:14,fontWeight:800,color:DARK }}>🔔 Notifications</div>
              <div style={{ display:"flex",gap:8,alignItems:"center" }}>
                {isAdmin&&<button onClick={()=>{setShowPromoComposer(true);setShowNotifPanel(false);}} style={{ fontSize:11,color:"#FFF",background:GRAD,border:"none",borderRadius:8,padding:"3px 10px",cursor:"pointer",fontFamily:"inherit",fontWeight:700 }}>🎁 Promo</button>}
                {isAdmin&&<button onClick={()=>{setShowSendNotif(true);setShowNotifPanel(false);}} style={{ fontSize:11,color:PRIMARY,background:"rgba(109,58,117,0.08)",border:`1px solid rgba(109,58,117,0.2)`,borderRadius:8,padding:"3px 10px",cursor:"pointer",fontFamily:"inherit",fontWeight:600 }}>📤 Send</button>}
                <button onClick={()=>setShowNotifPanel(false)} style={{ background:"none",border:"none",fontSize:16,cursor:"pointer",color:MED }}>✕</button>
              </div>
            </div>
            {notifications.length===0
              ?<div style={{ padding:28,textAlign:"center",color:LIGHT,fontSize:13 }}>No notifications yet</div>
              :notifications.slice(0,20).map(n=>(
                <div key={n.id} onClick={()=>{if(n.type==="promo"&&n.promo&&!isAdmin)setPopupNotifs([n]);if(n.link==="orders")setTab("orders");if(n.link==="profile")setShowProfile(true);setShowNotifPanel(false);}}
                  style={{ padding:"12px 16px",borderBottom:"1px solid rgba(109,58,117,0.06)",cursor:"pointer",
                    background:panelNewIds.has(n.id)?"rgba(109,58,117,0.04)":"transparent",
                    transition:"background 0.15s" }}
                  onMouseEnter={e=>e.currentTarget.style.background="rgba(109,58,117,0.06)"}
                  onMouseLeave={e=>e.currentTarget.style.background=panelNewIds.has(n.id)?"rgba(109,58,117,0.04)":"transparent"}>
                  <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start" }}>
                    <div style={{ fontWeight:panelNewIds.has(n.id)?700:500,fontSize:13,color:DARK,marginBottom:3 }}>{n.title}</div>
                    {panelNewIds.has(n.id)&&<div style={{ width:8,height:8,borderRadius:"50%",background:PRIMARY,flexShrink:0,marginTop:4 }}/>}
                  </div>
                  <div style={{ fontSize:12,color:MED,lineHeight:1.5 }}>{n.message}</div>
                  <div style={{ fontSize:10,color:LIGHT,marginTop:4 }}>{n.createdAt?.seconds?new Date(n.createdAt.seconds*1000).toLocaleString("en-BD"):""}</div>
                </div>
              ))
            }
            <button onClick={()=>{setTab("notifications");setShowNotifPanel(false);}}
              style={{ width:"100%",padding:"12px",background:"rgba(255,249,251,0.98)",border:"none",borderTop:"1px solid rgba(109,58,117,0.1)",color:PRIMARY,fontWeight:800,fontSize:12,cursor:"pointer",fontFamily:"inherit",position:"sticky",bottom:0 }}>
              View all notifications →
            </button>
          </div>
        </>
      )}

      {/* ══ SEND NOTIFICATION MODAL (Admin) ══ */}
      {showSendNotif && isAdmin && (
        <>
          <div onClick={()=>setShowSendNotif(false)} style={{ position:"fixed",inset:0,background:"rgba(52,24,58,0.6)",zIndex:200,backdropFilter:"blur(4px)" }}/>
          <div style={{ position:"fixed",top:"50%",left:"50%",transform:"translate(-50%,-50%)",width:"min(440px,95vw)",background:"#FFF",borderRadius:20,zIndex:201,boxShadow:"0 24px 80px rgba(109,58,117,0.3)",overflow:"hidden" }}>
            <div style={{ background:GRAD,padding:"18px 24px",display:"flex",justifyContent:"space-between",alignItems:"center" }}>
              <div style={{ color:"#FFF",fontSize:16,fontWeight:800 }}>📤 Send Notification</div>
              <button onClick={()=>setShowSendNotif(false)} style={{ background:"rgba(255,255,255,0.2)",border:"none",color:"#FFF",width:30,height:30,borderRadius:"50%",cursor:"pointer",fontSize:16 }}>✕</button>
            </div>
            <div style={{ padding:22 }}>
              <label style={{ fontSize:12,fontWeight:700,color:DARK,display:"block",marginBottom:6 }}>Send To</label>
              <div style={{ display:"flex",gap:8,marginBottom:16 }}>
                {[["all","👥 All Customers"],["promo","🎟 Promo Alert"],["update","📦 Order Update"]].map(([v,l])=>(
                  <button key={v} onClick={()=>setNotifTarget(v)}
                    style={{ flex:1,padding:"8px 6px",borderRadius:10,cursor:"pointer",fontFamily:"inherit",fontWeight:700,fontSize:11,
                      border:`1.5px solid ${notifTarget===v?PRIMARY:"rgba(109,58,117,0.2)"}`,
                      background:notifTarget===v?"rgba(109,58,117,0.08)":"#FFF",
                      color:notifTarget===v?PRIMARY:MED }}>{l}</button>
                ))}
              </div>
              <label style={{ fontSize:12,fontWeight:700,color:DARK,display:"block",marginBottom:6 }}>Title</label>
              <input style={{ ...inp,marginBottom:12 }} placeholder="e.g. 🎟 Special Offer!" value={notifMsg.split("||")[0]||""} onChange={e=>setNotifMsg(e.target.value+"||"+(notifMsg.split("||")[1]||""))}/>
              <label style={{ fontSize:12,fontWeight:700,color:DARK,display:"block",marginBottom:6 }}>Message</label>
              <textarea value={notifMsg.split("||")[1]||""} onChange={e=>setNotifMsg((notifMsg.split("||")[0]||"")+"||"+e.target.value)}
                placeholder="e.g. Use code SAVE20 for 20% off your next order!"
                style={{ width:"100%",padding:"10px 14px",border:`1.5px solid rgba(109,58,117,0.25)`,borderRadius:10,fontSize:13,fontFamily:"inherit",resize:"vertical",minHeight:80,boxSizing:"border-box",outline:"none" }}/>
              <div style={{ display:"flex",gap:8,marginTop:14 }}>
                {[["🎟 Promo Code Ready","Use your promo code now for special discounts!"],["🆕 New Arrivals","Check out our latest handmade products!"],["🚚 Free Delivery","Free delivery on orders above ৳1500 today!"]].map(([t,m])=>(
                  <button key={t} onClick={()=>setNotifMsg(t+"||"+m)}
                    style={{ flex:1,padding:"5px 4px",borderRadius:8,cursor:"pointer",fontSize:9,background:"rgba(109,58,117,0.06)",border:"1px solid rgba(109,58,117,0.15)",color:PRIMARY,fontFamily:"inherit" }}>{t.slice(0,12)}</button>
                ))}
              </div>
              <button onClick={async()=>{
                const [title,message] = notifMsg.split("||");
                if(!title?.trim()||!message?.trim()){notify("⚠ Enter title and message");return;}
                await createNotification("all","","broadcast",title.trim(),message.trim(),"");
                notify("✓ Notification sent to all customers!");
                setShowSendNotif(false); setNotifMsg("");
              }} style={{ ...btn,width:"100%",padding:"13px",fontSize:14,marginTop:14 }}>📤 Send to All Customers</button>
            </div>
          </div>
        </>
      )}


      {/* ══ PROMO POPUP COMPOSER (Admin) ══ */}
      {showPromoComposer && isAdmin && (() => {
        const d = promoDraft;
        const setD = (patch) => setPromoDraft((prev) => ({ ...prev, ...patch }));
        const liveCodes = promoCodes.filter((p) => ["live", "scheduled"].includes(promoStatus(p)));
        const aud = getAudience();
        const kindDef = AUDIENCE_KINDS.find((k) => k.value === audKind) || AUDIENCE_KINDS[0];
        const q = audSearch.trim().toLowerCase();
        const rows = aud.matched
          .filter((m) => audKind !== "pick" || !q || [m.name, m.email, m.phone].join(" ").toLowerCase().includes(q))
          .slice(0, 200);
        const ago = (t) => { const dd = Math.floor((Date.now() - t) / 86400000); return dd <= 0 ? "today" : dd === 1 ? "1 day ago" : dd + " days ago"; };
        const chosen = promoCodes.find((p) => p.code === d.code) || null;
        const autoTag = (code) => promoCodeLabel(promoCodes.find((p) => p.code === code));
        const lab = { fontSize: 11, fontWeight: 700, color: DARK, display: "block", marginBottom: 4 };
        const previewPromo = {
          image: d.image.trim(), tag: d.tag.trim(), code: d.code, ctaLabel: d.ctaLabel,
          ctaTarget: d.ctaTarget, color: d.color, terms: d.terms.trim(),
        };
        return (
          <>
            <div onClick={() => setShowPromoComposer(false)} style={{ position: "fixed", inset: 0, background: "rgba(52,24,58,0.6)", zIndex: 200, backdropFilter: "blur(4px)" }} />
            <div style={{ position: "fixed", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: "min(960px,96vw)", maxHeight: "92vh", overflowY: "auto", background: "#FFF", borderRadius: 20, zIndex: 201, boxShadow: "0 24px 80px rgba(109,58,117,0.3)" }}>
              <div style={{ background: GRAD, padding: "18px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, zIndex: 2, borderRadius: "20px 20px 0 0" }}>
                <div style={{ color: "#FFF", fontSize: 17, fontWeight: 800 }}>🎁 Create Promo Popup</div>
                <button onClick={() => setShowPromoComposer(false)} style={{ background: "rgba(255,255,255,0.2)", border: "none", color: "#FFF", width: 32, height: 32, borderRadius: "50%", cursor: "pointer", fontSize: 18 }}>✕</button>
              </div>

              <div style={{ padding: 22, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 24 }}>
                {/* ── Form ── */}
                <div>
                  <label style={lab}>Headline *</label>
                  <input style={{ ...inp, marginBottom: 12 }} placeholder="e.g. Eid Mega Sale is here!" value={d.title} onChange={(e) => setD({ title: e.target.value })} />

                  <label style={lab}>Message</label>
                  <textarea style={{ ...inp, minHeight: 70, resize: "vertical", marginBottom: 12 }} placeholder="Tell customers about the offer..." value={d.message} onChange={(e) => setD({ message: e.target.value })} />

                  <label style={lab}>Promotion image (link)</label>
                  <input style={{ ...inp, marginBottom: 4, fontSize: 12 }} type="url" placeholder="https://i.ibb.co/..." value={d.image} onChange={(e) => setD({ image: e.target.value })} />
                  <div style={{ fontSize: 10, color: LIGHT, marginBottom: 12 }}>Upload the picture to imgbb.com and paste the direct link. A wide picture looks best.</div>

                  <label style={lab}>Promo code</label>
                  <select style={{ ...inp, marginBottom: 4 }} value={d.code}
                    onChange={(e) => {
                      const code = e.target.value;
                      setPromoDraft((prev) => ({
                        ...prev, code,
                        tag: !prev.tag || prev.tag === autoTag(prev.code) ? autoTag(code) : prev.tag,
                      }));
                    }}>
                    <option value="">No code (announcement only)</option>
                    {liveCodes.map((p) => (
                      <option key={p.id} value={p.code}>
                        {p.code} · {promoCodeLabel(p)}{p.minOrder ? " · min ৳" + p.minOrder : ""}{promoStatus(p) === "scheduled" ? " · starts " + fmtDate(p.startsAt) : ""}
                      </option>
                    ))}
                  </select>
                  <div style={{ fontSize: 10, color: LIGHT, marginBottom: 12 }}>
                    {liveCodes.length === 0
                      ? "No active promo codes yet. Create one in Dashboard → Promo Codes first."
                      : chosen
                        ? ((chosen.startsAt && chosen.startsAt > Date.now() ? "Starts " + fmtDate(chosen.startsAt) + ". " : "")
                          + (chosen.expiresAt
                            ? "Valid until " + fmtDate(chosen.expiresAt) + ". The popup shows a live countdown."
                            : "No end date, so no countdown is shown. Set one in Promo Codes if you want a countdown."))
                        : "Customers tap the code to save it to their wallet. Guests who tap it are asked to sign up first."}
                  </div>

                  <label style={lab}>Discount tag</label>
                  <input style={{ ...inp, marginBottom: 12 }} placeholder="e.g. 20% OFF" value={d.tag} onChange={(e) => setD({ tag: e.target.value })} />

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
                    <div>
                      <label style={lab}>Button text</label>
                      <input style={inp} value={d.ctaLabel} onChange={(e) => setD({ ctaLabel: e.target.value })} />
                    </div>
                    <div>
                      <label style={lab}>Button opens</label>
                      <select style={inp} value={d.ctaTarget} onChange={(e) => setD({ ctaTarget: e.target.value })}>
                        {promoTargets.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                      </select>
                    </div>
                  </div>

                  <label style={lab}>Colour theme</label>
                  <div style={{ marginBottom: 14 }}>
                    <ColorWheel value={d.color} onChange={(v) => setD({ color: v })} />
                  </div>

                  <label style={lab}>Fine print (optional)</label>
                  <input style={{ ...inp, marginBottom: 16, fontSize: 12 }} placeholder="e.g. Valid on orders above ৳500. One use per order." value={d.terms} onChange={(e) => setD({ terms: e.target.value })} />

                  <label style={lab}>Who gets this?</label>
                  <select style={{ ...inp, marginBottom: 8 }} value={audKind}
                    onChange={(e) => {
                      const k = e.target.value;
                      const def = AUDIENCE_KINDS.find((x) => x.value === k);
                      setAudKind(k); setAudOverride({}); setAudSearch("");
                      if (def && def.nDefault) setAudN(def.nDefault);
                      if (k === "everyone") setAudExclusive(false); else setAudAlsoHero(false);
                    }}>
                    {AUDIENCE_KINDS.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}
                  </select>
                  {kindDef.nLabel ? (
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                      <span style={{ fontSize: 11, color: MED }}>{kindDef.nLabel}:</span>
                      <input type="number" min="1" style={{ ...inp, width: 90 }} value={audN}
                        onChange={(e) => { setAudN(e.target.value); setAudOverride({}); }} />
                    </div>
                  ) : null}
                  {audKind === "everyone" ? (
                    <div style={{ fontSize: 10, color: LIGHT, marginBottom: 12 }}>Shown to everyone who visits: logged-in customers and guests.</div>
                  ) : (
                    <div style={{ border: "1px solid rgba(109,58,117,0.15)", borderRadius: 12, padding: 10, marginBottom: 12 }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: DARK, marginBottom: 6 }}>
                        {aud.recipients.length} selected · {aud.matched.length} matched
                        {aud.unreachable ? " · " + aud.unreachable + " have no account (can't receive offers)" : ""}
                      </div>
                      {audKind === "pick" ? (
                        <input style={{ ...inp, fontSize: 12, marginBottom: 6 }} placeholder="Search name, email or phone" value={audSearch} onChange={(e) => setAudSearch(e.target.value)} />
                      ) : null}
                      <div style={{ maxHeight: 170, overflowY: "auto" }}>
                        {rows.length === 0 ? <div style={{ fontSize: 11, color: LIGHT, padding: 6 }}>No customers match.</div> : null}
                        {rows.map((m) => (
                          <label key={m.key} style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 2px", fontSize: 12, color: m.uid ? DARK : LIGHT, cursor: m.uid ? "pointer" : "default" }}>
                            <input type="checkbox" disabled={!m.uid} checked={!!m.uid && aud.isOn(m)}
                              onChange={(e) => setAudOverride((prev) => ({ ...prev, [m.uid]: e.target.checked }))} />
                            <span style={{ fontWeight: 700 }}>{m.name || m.email || m.phone || "Customer"}</span>
                            <span style={{ fontSize: 10, color: LIGHT }}>
                              {m.orders} order{m.orders > 1 ? "s" : ""} · ৳{m.spent.toLocaleString()} · {ago(m.lastAt)}{!m.uid ? " · no account" : ""}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}
                  {audKind !== "everyone" && d.code ? (
                    <label style={{ display: "flex", gap: 8, fontSize: 11, color: DARK, marginBottom: 10, cursor: "pointer", lineHeight: 1.5 }}>
                      <input type="checkbox" checked={audExclusive} onChange={(e) => setAudExclusive(e.target.checked)} />
                      <span>🔒 Only these customers can use the code <b>{d.code}</b> (replaces any earlier reservation of this code)</span>
                    </label>
                  ) : null}
                  {audKind === "everyone" ? (
                    <label style={{ display: "flex", gap: 8, fontSize: 11, color: DARK, marginBottom: 12, cursor: "pointer" }}>
                      <input type="checkbox" checked={audAlsoHero} onChange={(e) => setAudAlsoHero(e.target.checked)} />
                      <span>📌 Also show this as the first slide on the home banner</span>
                    </label>
                  ) : null}

                  <button onClick={sendPromoPopup} disabled={sendingPromo} style={{ ...btn, width: "100%", padding: "13px", fontSize: 15, opacity: sendingPromo ? 0.7 : 1 }}>
                    {sendingPromo ? "Sending..." : audKind === "everyone" ? "📤 Send to everyone" : "📤 Send to " + aud.recipients.length + " customer" + (aud.recipients.length === 1 ? "" : "s")}
                  </button>
                  <div style={{ fontSize: 10, color: LIGHT, marginTop: 8, textAlign: "center" }}>
                    Customers see this window when they open the site. It stays until they close it.
                  </div>
                </div>

                {/* ── Live preview ── */}
                <div>
                  <div style={{ fontSize: 12, fontWeight: 800, color: DARK, marginBottom: 8 }}>👁 Live preview — what customers will see</div>
                  <div style={{ background: "rgba(52,24,58,0.07)", borderRadius: 16, padding: 14 }}>
                    <PromoCard
                      preview
                      title={d.title || "Your headline appears here"}
                      message={d.message}
                      promo={previewPromo}
                      codeInfo={chosen}
                      inWallet={false}
                    />
                  </div>
                </div>
              </div>
            </div>
          </>
        );
      })()}


      {/* ══ CATEGORY MANAGER (Admin) ══ */}
      {showCatMgr && isAdmin && (() => {
        const lab = { fontSize: 11, fontWeight: 700, color: DARK, display: "block", marginBottom: 4 };
        const chipBase = { display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 14, fontSize: 12, fontWeight: 600 };
        const small = { padding: "3px 10px", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" };
        const dangerBtn = { ...small, border: "1px solid rgba(198,40,40,0.3)", background: "rgba(255,235,238,0.85)", color: DANGER };
        const nameOf = (title) => title.replace(/^\S+\s/, "");

        // chips + "add" box for one list of subcategories
        const subEditor = ({ slot, locked, extras }) => (
          <div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
              {locked.map((s) => (
                <span key={"l" + s} style={{ ...chipBase, background: "#F1ECF4", color: LIGHT }} title="Built-in">{s}</span>
              ))}
              {extras.map((s) => (
                <span key={"x" + s} style={{ ...chipBase, background: "rgba(109,58,117,0.1)", color: PRIMARY }}>
                  {s}
                  <button onClick={() => removeSubcategory(slot, s)} title="Remove"
                    style={{ background: "none", border: "none", cursor: "pointer", color: PRIMARY, fontSize: 14, lineHeight: 1, padding: 0 }}>×</button>
                </span>
              ))}
              {locked.length + extras.length === 0 ? <span style={{ fontSize: 11, color: LIGHT }}>None yet</span> : null}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <input style={{ ...inp, flex: 1, fontSize: 12 }} placeholder="Add subcategories, separated by commas"
                value={subDraft[slot] || ""}
                onChange={(e) => setSubDraft((prev) => ({ ...prev, [slot]: e.target.value }))}
                onKeyDown={(e) => { if (e.key === "Enter") addSubcategory(slot); }} />
              <button onClick={() => addSubcategory(slot)} style={{ ...btn, padding: "8px 16px", fontSize: 12 }}>Add</button>
            </div>
          </div>
        );

        // the banner picture of a category: upload, paste a link, or remove
        const imageRow = (key) => {
          const url = catCfg.images[key] || "";
          const busy = uploadingCat === key;
          return (
            <div data-banner={key} style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-start", marginBottom: 14, padding: 10, borderRadius: 12, background: "rgba(109,58,117,0.04)" }}>
              <div style={{ width: 120, height: 70, borderRadius: 10, overflow: "hidden", background: "#F1ECF4", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", color: LIGHT, fontSize: 11, textAlign: "center" }}>
                {url ? <img src={url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={(ev) => { ev.target.style.display = "none"; }} /> : "No banner picture"}
              </div>
              <div style={{ flex: 1, minWidth: 210 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: DARK, marginBottom: 6 }}>Banner picture</div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
                  <label style={{ ...btn, padding: "7px 14px", fontSize: 12, display: "inline-block", cursor: busy ? "default" : "pointer", opacity: busy ? 0.6 : 1 }}>
                    {busy ? "Uploading..." : "⬆ Upload picture"}
                    <input type="file" accept="image/*" disabled={busy} style={{ display: "none" }}
                      onChange={(ev) => handleCatImageFile(key, ev.target.files && ev.target.files[0], ev.target)} />
                  </label>
                  {url ? <button onClick={() => persistCatCfg(cfgSetImage(catCfg, key, ""), "✓ Banner picture removed")} style={dangerBtn}>Remove picture</button> : null}
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <input style={{ ...inp, flex: 1, fontSize: 12 }} placeholder="…or paste a picture link (https://...)"
                    value={imgDraft[key] || ""} onChange={(ev) => setImgDraft((prev) => ({ ...prev, [key]: ev.target.value }))}
                    onKeyDown={(ev) => { if (ev.key === "Enter") saveCatImageLink(key); }} />
                  <button onClick={() => saveCatImageLink(key)} style={{ ...small, border: "1px solid " + PRIMARY, background: "#FFF", color: PRIMARY }}>Use link</button>
                </div>
              </div>
            </div>
          );
        };

        // second level: types such as Handmade / Readymade, each with its own subcategories
        const typesSection = (key, title) => {
          const groups = groupsOf(key, catCfg);
          const d = groupDraft[key] || {};
          return (
            <div style={{ marginTop: 14, borderTop: "1px dashed rgba(109,58,117,0.25)", paddingTop: 12 }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: PRIMARY, marginBottom: 2 }}>Types (second level)</div>
              <div style={{ fontSize: 11, color: LIGHT, marginBottom: 10 }}>
                For example Handmade and Readymade. Customers then browse {title} → type → subcategory.
              </div>
              {Object.keys(groups).map((g) => (
                <div key={g} data-type={g} style={{ border: "1px solid rgba(109,58,117,0.15)", borderRadius: 12, padding: 12, marginBottom: 10, background: "rgba(255,249,251,0.6)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: DARK }}>▸ {g} <span style={{ fontSize: 11, color: LIGHT, fontWeight: 600 }}>· {groupInUse(products, key, g)} product(s)</span></div>
                    <button onClick={() => removeGroup(key, g)} style={dangerBtn}>Remove type</button>
                  </div>
                  {subEditor({ slot: key + ">" + g, locked: [], extras: groups[g] })}
                </div>
              ))}
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                <input style={{ ...inp, flex: 1, minWidth: 180, fontSize: 12 }} placeholder="Add types, e.g. Handmade, Readymade"
                  value={d.name || ""} onChange={(ev) => setGroupDraft((prev) => ({ ...prev, [key]: { ...(prev[key] || {}), name: ev.target.value } }))}
                  onKeyDown={(ev) => { if (ev.key === "Enter") addGroup(key); }} />
                <button onClick={() => addGroup(key)} style={{ ...btn, padding: "8px 16px", fontSize: 12 }}>Add type</button>
              </div>
              <label style={{ display: "flex", gap: 6, fontSize: 11, color: MED, marginTop: 6, cursor: "pointer" }}>
                <input type="checkbox" checked={d.copy !== false}
                  onChange={(ev) => setGroupDraft((prev) => ({ ...prev, [key]: { ...(prev[key] || {}), copy: ev.target.checked } }))} />
                Start each new type with the same subcategories as {title}
              </label>
            </div>
          );
        };

        const categoryCard = ({ key, title, custom, lockedSubs, extraSubs }) => {
          const count = products.filter((p) => p.category === key).length;
          return (
            <div key={key} data-cat={key} style={{ border: "1px solid rgba(109,58,117,0.15)", borderRadius: 14, padding: 14, marginBottom: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <div style={{ fontSize: 14, fontWeight: 800, color: DARK }}>{title} <span style={{ fontSize: 11, color: LIGHT, fontWeight: 600 }}>· {count} product{count === 1 ? "" : "s"}</span></div>
                {custom ? <button onClick={() => removeCategory(key)} style={dangerBtn}>🗑 Delete</button> : null}
              </div>
              {imageRow(key)}
              <div style={{ fontSize: 12, fontWeight: 800, color: DARK, marginBottom: 6 }}>Subcategories <span style={{ fontWeight: 600, color: LIGHT }}>(shown when no type is chosen)</span></div>
              {subEditor({ slot: key, locked: lockedSubs, extras: extraSubs })}
              {typesSection(key, nameOf(title))}
            </div>
          );
        };

        const clothingCard = (
          <div key="clothing" data-cat="clothing" style={{ border: "1px solid rgba(109,58,117,0.15)", borderRadius: 14, padding: 14, marginBottom: 14 }}>
            <div style={{ fontSize: 14, fontWeight: 800, color: DARK, marginBottom: 10 }}>👗 Clothing <span style={{ fontSize: 11, color: LIGHT, fontWeight: 600 }}>· {products.filter((p) => p.category === "clothing").length} products</span></div>
            {imageRow("clothing")}
            <div style={{ fontSize: 11, color: LIGHT, marginBottom: 10 }}>Clothing already has its own second level: Women, Men and Child. Add more subcategories to each below.</div>
            {Object.keys(CATS.clothing.groups).map((g) => {
              const locked = CATS.clothing.groups[g];
              return (
                <div key={g} style={{ border: "1px solid rgba(109,58,117,0.12)", borderRadius: 12, padding: 12, marginBottom: 10 }}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: DARK, marginBottom: 8 }}>▸ {g}</div>
                  {subEditor({ slot: "clothing:" + g, locked, extras: (catCfg.extraSubs["clothing:" + g] || []).filter((s) => !locked.includes(s)) })}
                </div>
              );
            })}
          </div>
        );

        return (
          <>
            <div onClick={() => setShowCatMgr(false)} style={{ position: "fixed", inset: 0, background: "rgba(52,24,58,0.6)", zIndex: 200, backdropFilter: "blur(4px)" }} />
            <div style={{ position: "fixed", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: "min(760px,96vw)", maxHeight: "92vh", overflowY: "auto", background: "#FFF", borderRadius: 20, zIndex: 201, boxShadow: "0 24px 80px rgba(109,58,117,0.3)" }}>
              <div style={{ background: GRAD, padding: "18px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, zIndex: 2, borderRadius: "20px 20px 0 0" }}>
                <div style={{ color: "#FFF", fontSize: 17, fontWeight: 800 }}>🗂 Categories</div>
                <button onClick={() => setShowCatMgr(false)} style={{ background: "rgba(255,255,255,0.2)", border: "none", color: "#FFF", width: 32, height: 32, borderRadius: "50%", cursor: "pointer", fontSize: 18 }}>✕</button>
              </div>
              <div style={{ padding: 22 }}>
                {!imgbbKey() ? (
                  <div style={{ background: "#FFF8E1", border: "1px solid #FFE082", borderRadius: 12, padding: "10px 14px", fontSize: 11, color: "#795548", lineHeight: 1.6, marginBottom: 16 }}>
                    📷 The <b>Upload picture</b> button needs a free ImgBB key. Create one at <b>api.imgbb.com</b>, then in Vercel go to
                    Settings → Environment Variables, add <b>VITE_IMGBB_KEY</b> and redeploy. Until then you can paste a picture link.
                  </div>
                ) : null}

                {/* New category */}
                <div style={{ border: "1.5px dashed " + PRIMARY, borderRadius: 14, padding: 16, marginBottom: 20, background: "rgba(109,58,117,0.03)" }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: PRIMARY, marginBottom: 12 }}>➕ New category</div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 90px", gap: 10, marginBottom: 10 }}>
                    <div>
                      <label style={lab}>Name</label>
                      <input style={inp} placeholder="e.g. Bags" value={catForm.name} onChange={(e) => setCatForm((f) => ({ ...f, name: e.target.value }))} />
                    </div>
                    <div>
                      <label style={lab}>Emoji</label>
                      <input style={{ ...inp, textAlign: "center", fontSize: 18 }} value={catForm.emoji} onChange={(e) => setCatForm((f) => ({ ...f, emoji: e.target.value }))} />
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
                    {["🛍", "👜", "🧴", "🎁", "🕯", "🧵", "🌿", "🏠", "💄", "👒", "📿", "🧸", "🖼", "🎀"].map((em) => (
                      <button key={em} type="button" onClick={() => setCatForm((f) => ({ ...f, emoji: em }))}
                        style={{ width: 32, height: 32, borderRadius: 8, border: catForm.emoji === em ? "2px solid " + PRIMARY : "1px solid rgba(109,58,117,0.2)", background: "#FFF", cursor: "pointer", fontSize: 16 }}>{em}</button>
                    ))}
                  </div>
                  <label style={lab}>Types (optional, second level, separate with commas)</label>
                  <input style={{ ...inp, marginBottom: 10 }} placeholder="e.g. Handmade, Readymade" value={catForm.types} onChange={(e) => setCatForm((f) => ({ ...f, types: e.target.value }))} />
                  <label style={lab}>Subcategories (optional, separate with commas)</label>
                  <input style={{ ...inp, marginBottom: 12 }} placeholder="e.g. Tote, Clutch" value={catForm.subs} onChange={(e) => setCatForm((f) => ({ ...f, subs: e.target.value }))} />
                  <button onClick={addCategory} style={{ ...btn, width: "100%", padding: "11px", fontSize: 14 }}>➕ Add category</button>
                </div>

                {customCatList.length > 0 ? (
                  <div style={{ marginBottom: 6 }}>
                    <div style={{ fontSize: 14, fontWeight: 800, color: DARK, marginBottom: 10 }}>Your categories</div>
                    {customCatList.map((cc) => categoryCard({ key: cc.name, title: cc.emoji + " " + cc.name, custom: true, lockedSubs: [], extraSubs: cc.subs }))}
                  </div>
                ) : null}

                <div style={{ fontSize: 14, fontWeight: 800, color: DARK, marginBottom: 4 }}>Built-in categories</div>
                <p style={{ fontSize: 11, color: LIGHT, margin: "0 0 10px" }}>Grey ones are built in. Pink ones are yours and can be removed.</p>
                {categoryCard({ key: "jewelry", title: "💍 Jewelry", lockedSubs: CATS.jewelry.subs, extraSubs: (catCfg.extraSubs.jewelry || []).filter((s) => !CATS.jewelry.subs.includes(s)) })}
                {categoryCard({ key: "crafts", title: "🏺 Crafts", lockedSubs: CATS.crafts.subs, extraSubs: (catCfg.extraSubs.crafts || []).filter((s) => !CATS.crafts.subs.includes(s)) })}
                {clothingCard}
              </div>
            </div>
          </>
        );
      })()}

      {/* ══ CUSTOMER DETAILS + ORDER HISTORY (Admin) ══ */}
      {custDetail && isAdmin && (() => {
        const list = ordersOfCustomer(orders, custDetail);
        const sum = customerSummary(list);
        const last = (list[0] && list[0].customer) || {};
        const uid = custDetail.uid || (list.find((o) => o.userId) || {}).userId || "";
        const name = last.name || custDetail.name || (custProfile && custProfile.name) || "Customer";
        const phone = last.phone || custDetail.phone || (custProfile && custProfile.phone) || "";
        const email = last.email || custDetail.email || (custProfile && custProfile.email) || "";
        const addrOf = (a) => [a.houseRoad, a.thana || a.customArea, a.area, a.district, a.postOffice].filter(Boolean).join(", ");
        const lastAddr = addrOf(last);
        const savedAddr = custProfile ? addrOf(custProfile) : "";
        const fmt = (ms) => (ms ? new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—");
        const stat = (label, value) => (
          <div style={{ background: "rgba(109,58,117,0.05)", borderRadius: 12, padding: "10px 12px", textAlign: "center" }}>
            <div style={{ fontSize: 15, fontWeight: 900, color: PRIMARY }}>{value}</div>
            <div style={{ fontSize: 10, color: MED, fontWeight: 600 }}>{label}</div>
          </div>
        );
        return (
          <>
            <div onClick={() => setCustDetail(null)} style={{ position: "fixed", inset: 0, background: "rgba(52,24,58,0.6)", zIndex: 200, backdropFilter: "blur(4px)" }} />
            <div style={{ position: "fixed", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: "min(700px,96vw)", maxHeight: "92vh", overflowY: "auto", background: "#FFF", borderRadius: 20, zIndex: 201, boxShadow: "0 24px 80px rgba(109,58,117,0.3)" }}>
              <div style={{ background: GRAD, padding: "18px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, zIndex: 2, borderRadius: "20px 20px 0 0" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 42, height: 42, borderRadius: "50%", background: "rgba(255,255,255,0.25)", color: "#FFF", fontWeight: 900, fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center" }}>{(name || "C")[0].toUpperCase()}</div>
                  <div>
                    <div style={{ color: "#FFF", fontSize: 17, fontWeight: 800 }}>{name}</div>
                    <div style={{ color: "rgba(255,255,255,0.85)", fontSize: 11 }}>{uid ? "Registered customer" : "Guest customer (no account)"}</div>
                  </div>
                </div>
                <button onClick={() => setCustDetail(null)} style={{ background: "rgba(255,255,255,0.2)", border: "none", color: "#FFF", width: 32, height: 32, borderRadius: "50%", cursor: "pointer", fontSize: 18 }}>✕</button>
              </div>

              <div style={{ padding: 22 }}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14, marginBottom: 18 }}>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 800, color: PRIMARY, letterSpacing: 1, marginBottom: 6 }}>📞 CONTACT</div>
                    <div style={{ fontSize: 13, color: DARK, lineHeight: 1.8 }}>
                      {phone ? <div><a href={"tel:" + phone} style={{ color: DARK, fontWeight: 700, textDecoration: "none" }}>{phone}</a>{" · "}<a href={"https://wa.me/" + (phone.replace(/\D/g, "").length === 11 ? "88" : "") + phone.replace(/\D/g, "")} target="_blank" rel="noreferrer" style={{ color: SUCCESS, fontSize: 12, fontWeight: 700 }}>WhatsApp</a></div> : <div style={{ color: LIGHT }}>No phone</div>}
                      {email ? <div><a href={"mailto:" + email} style={{ color: MED, textDecoration: "none" }}>{email}</a></div> : <div style={{ color: LIGHT }}>No email</div>}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 800, color: PRIMARY, letterSpacing: 1, marginBottom: 6 }}>📍 ADDRESS</div>
                    <div style={{ fontSize: 12, color: DARK, lineHeight: 1.7 }}>
                      {lastAddr ? <div><span style={{ color: LIGHT }}>Latest order: </span>{lastAddr}</div> : <div style={{ color: LIGHT }}>No address on file</div>}
                      {savedAddr && savedAddr !== lastAddr ? <div><span style={{ color: LIGHT }}>Saved in profile: </span>{savedAddr}</div> : null}
                    </div>
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(105px, 1fr))", gap: 10, marginBottom: 22 }}>
                  {stat("Orders", sum.orders)}
                  {stat("Total spent", "৳" + sum.spent.toLocaleString())}
                  {stat("Average order", "৳" + sum.avg.toLocaleString())}
                  {stat("Delivered", sum.delivered)}
                  {stat("Cancelled", sum.cancelled)}
                  {stat("First order", fmt(sum.firstAt))}
                  {stat("Last order", fmt(sum.lastAt))}
                </div>

                <div style={{ fontSize: 14, fontWeight: 800, color: DARK, marginBottom: 10 }}>📦 Order history ({list.length})</div>
                {list.length === 0 ? (
                  <div style={{ fontSize: 13, color: LIGHT, textAlign: "center", padding: 20 }}>No orders found for this customer.</div>
                ) : list.map((o) => {
                  const st = ORDER_STATUSES.find((s) => s.value === o.status) || { label: (o.status || "").replace(/_/g, " "), color: MED, bg: "#EEE" };
                  return (
                    <div key={o.id} style={{ border: "1px solid rgba(109,58,117,0.12)", borderRadius: 12, padding: "12px 14px", marginBottom: 10 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
                        <div style={{ fontSize: 12, fontWeight: 800, color: DARK }}>
                          <span style={{ fontFamily: "monospace", color: PRIMARY }}>#{(o.id || "").slice(-6).toUpperCase()}</span>
                          <span style={{ color: LIGHT, fontWeight: 600 }}> · {orderSecs(o) ? fmt(orderSecs(o) * 1000) : "—"}</span>
                        </div>
                        <span style={{ fontSize: 11, fontWeight: 800, padding: "3px 10px", borderRadius: 10, background: st.bg, color: st.color }}>{st.label}</span>
                      </div>
                      <div style={{ fontSize: 12, color: MED, lineHeight: 1.7 }}>
                        {(o.items || []).map((it, k) => <div key={k}>{it.name} × {it.qty} <span style={{ color: LIGHT }}>(৳{(it.price * it.qty).toLocaleString()})</span></div>)}
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginTop: 6, fontSize: 11, color: LIGHT }}>
                        <span>
                          {o.paymentMethod === "cod" ? "Cash on delivery" : (o.paymentGateway || "Online")}
                          {o.transactionId ? " · TX " + o.transactionId : ""}
                          {o.promoCode ? " · promo " + o.promoCode : ""}
                        </span>
                        <span style={{ fontSize: 13, fontWeight: 900, color: PRIMARY }}>৳{(o.total || 0).toLocaleString()}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        );
      })()}

{/* FOOTER */}
      <footer
        style={{
          marginTop: 48,
          background: "rgba(255,255,255,0.6)",
          backdropFilter: BLUR,
          borderTop: "1px solid rgba(109,58,117,0.15)",
          padding: "32px",
          textAlign: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 8,
            marginBottom: 16,
          }}
        >
          <img
            src="/logo.jpg"
            alt="logo"
            style={{
              width: 40,
              height: 40,
              borderRadius: "50%",
              border: "2px solid rgba(109,58,117,0.3)",
              objectFit: "cover",
            }}
          />
          <div style={{ textAlign: "left" }}>
            <div
              style={{
                fontSize: 16,
                fontWeight: 800,
                background: GRAD,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              কাঁকনবালা
            </div>
            <div style={{ fontSize: 10, color: MED }}>Handmade with Love</div>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 20,
            marginBottom: 16,
            flexWrap: "wrap",
          }}
        >
          {[
            ["home", "Home"],
            ["shop", "Shop"],
            ["collections", "Collections"],
          ].map(([k, l]) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              style={{
                background: "none",
                border: "none",
                color: MED,
                cursor: "pointer",
                fontSize: 13,
                fontFamily: "inherit",
                fontWeight: 500,
              }}
            >
              {l}
            </button>
          ))}
        </div>
        <div style={{ fontSize: 11, color: LIGHT }}>
          © 2026 কাঁকনবালা · All rights reserved · Handcrafted with 🌸
        </div>
      </footer>
    </div>
  );
}
