/* demo data - replace with API calls */
export const bookings = [
  { id: "KDX-8892-TR", name: "Sakthi Raj", email: "sakthi@example.com", cottage: "The Green Valley", room: "Deluxe Mountain View", from: "05 Nov 2026", to: "07 Nov 2026", guests: 2, total: 7000, status: "Confirmed" },
  { id: "HQT-8893-MP", name: "Priya Kumar", email: "priya@example.com", cottage: "Chill Jungle", room: "Premium Valley Suite", from: "10 Nov 2026", to: "12 Nov 2026", guests: 3, total: 9000, status: "Pending" },
  { id: "RVS-8894-KL", name: "Arun Kumar", email: "arun@example.com", cottage: "Tuttu Holidays", room: "Family Cottage", from: "14 Nov 2026", to: "16 Nov 2026", guests: 4, total: 5000, status: "Confirmed" },
  { id: "ZNP-8895-AQ", name: "Meena Devi", email: "meena@example.com", cottage: "KSJ Cottage", room: "Standard Cottage", from: "02 Nov 2026", to: "03 Nov 2026", guests: 2, total: 3500, status: "Cancelled" },
  { id: "PLM-8896-JS", name: "Rahul S", email: "rahul@example.com", cottage: "Misty Pine Stay", room: "Forest View Room", from: "18 Nov 2026", to: "20 Nov 2026", guests: 2, total: 6400, status: "Confirmed" },
];
export const rooms = [
  { id: 101, name: "KSJ Cottage", type: "Premium Cottage", loc: "Pamparapuram, Kodaikanal", price: 7000, guests: 4, active: true },
  { id: 102, name: "Tutu Holidays", type: "Deluxe Room", loc: "Near Club Mahindra, Kodaikanal", price: 2500, guests: 2, active: true },
  { id: 103, name: "SLC Cottage", type: "Family Cottage", loc: "Vilpatti, Kodaikanal", price: 8000, guests: 6, active: true },
  { id: 104, name: "Pine Nest", type: "Standard Room", loc: "Lake Road, Kodaikanal", price: 3000, guests: 2, active: false },
];
export const inr = (n) => "₹" + n.toLocaleString("en-IN");
export const cls = (s) => s.toLowerCase();
