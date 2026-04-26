/**
 * =============================================================================
 * MOCK DATA FOR DEVELOPMENT & DEMO
 * =============================================================================
 *
 * Centralized mock data used across the application for:
 * - Dashboard demo (when database is empty)
 * - Billing page demo
 * - UI development and testing
 * - Demo environments
 *
 * HOW TO REMOVE MOCK DATA:
 * ━━━━━━━━━━━━━━━━━━━━━━━━
 * When you have real data in your database, you can disable mock data fallbacks:
 *
 * 1. Keep NEXT_PUBLIC_USE_MOCK_DATA=false in production.
 * 2. Or delete this file and remove imports from all page.tsx files.
 *
 * HOW TO CONNECT TO SUPABASE:
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * The dashboard already fetches from Supabase via Drizzle ORM.
 * Mock data only shows when your database tables are empty.
 *
 * To see real data:
 * 1. Create invoices in your `invoices` table
 * 2. Create activity logs in your `activity_logs` table
 * 3. The dashboard will automatically display real data
 *
 * @see app/(protected)/dashboard/page.tsx - Dashboard data fetching
 * @see lib/db/schema.ts - Database schema definitions
 * =============================================================================
 */

// -----------------------------------------------------------------------------
// FEATURE FLAG: Toggle mock data on/off
// -----------------------------------------------------------------------------
// Enable only for explicit demo builds.
export const USE_MOCK_DATA = process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true";

// -----------------------------------------------------------------------------
// TYPE DEFINITIONS
// -----------------------------------------------------------------------------

/**
 * Dashboard Metric Data interface definition.
 */
export interface DashboardMetricData {
  title: string;
  value: string;
  change: string;
  trend: "up" | "down";
  icon: string;
  chartColor: string;
}

/**
 * Dashboard Chart Data Point interface definition.
 */
export interface DashboardChartDataPoint {
  name: string;
  total: number;
}

/**
 * Dashboard Revenue Data interface definition.
 */
export interface DashboardRevenueData {
  total: string;
  change: string;
  trend: "up" | "down";
  data: DashboardChartDataPoint[];
}

/**
 * Dashboard Sale Data interface definition.
 */
export interface DashboardSaleData {
  name: string;
  email: string;
  product: string;
  category?: string;
  amount: string;
  status: "Success" | "Processing" | "Failed";
  date: string;
  stock?: "in_stock" | "low_stock" | "out_of_stock";
  trend?: number;
}

// -----------------------------------------------------------------------------
// DASHBOARD MOCK DATA
// -----------------------------------------------------------------------------

/**
 * Mock metrics for the 4 stat cards on the dashboard.
 * Customize values to match your SaaS metrics.
 */
export const MOCK_METRICS: DashboardMetricData[] = [
  {
    title: "Revenue",
    value: "$45,231",
    change: "+20.1%",
    trend: "up",
    icon: "DollarSign",
    chartColor: "#4F46E5",
  },
  {
    title: "Subscriptions",
    value: "2,350",
    change: "+180.1%",
    trend: "up",
    icon: "Users",
    chartColor: "#10B981",
  },
  {
    title: "Sales",
    value: "+12,234",
    change: "+19%",
    trend: "up",
    icon: "CreditCard",
    chartColor: "#3B82F6",
  },
  {
    title: "Active Now",
    value: "+573",
    change: "+201",
    trend: "up",
    icon: "Activity",
    chartColor: "#F59E0B",
  },
];

/**
 * Mock weekly activity data for the bar chart.
 * Values represent daily action counts.
 */
export const MOCK_ACTIVITY: DashboardChartDataPoint[] = [
  { name: "Sun", total: 12 },
  { name: "Mon", total: 28 },
  { name: "Tue", total: 45 },
  { name: "Wed", total: 38 },
  { name: "Thu", total: 52 },
  { name: "Fri", total: 61 },
  { name: "Sat", total: 35 },
];

/**
 * Mock revenue data for the area chart.
 * Includes total, trend, and daily data points.
 */
export const MOCK_REVENUE: DashboardRevenueData = {
  total: "$15,231.89",
  change: "+20.1%",
  trend: "up",
  data: [
    { name: "Jan 01", total: 1200 },
    { name: "Jan 05", total: 2100 },
    { name: "Jan 09", total: 1800 },
    { name: "Jan 13", total: 3200 },
    { name: "Jan 17", total: 2800 },
    { name: "Jan 21", total: 4100 },
    { name: "Jan 25", total: 3600 },
    { name: "Jan 29", total: 4900 },
  ],
};

/**
 * Mock recent sales for the transaction table.
 * Demonstrates different payment statuses.
 */
export const MOCK_SALES: DashboardSaleData[] = [
  {
    name: "Olivia Martin",
    email: "olivia.martin@email.com",
    product: "Hybrid ANC Headphones",
    category: "Electronics",
    amount: "+$1,999.00",
    status: "Success",
    date: "Just now",
    stock: "in_stock",
    trend: 12.5,
  },
  {
    name: "Jackson Lee",
    email: "jackson.lee@email.com",
    product: "G-Shock Resist Watch",
    category: "Accessories",
    amount: "+$39.00",
    status: "Processing",
    date: "2 min ago",
    stock: "low_stock",
    trend: -2.3,
  },
  {
    name: "Isabella Nguyen",
    email: "isabella.nguyen@email.com",
    product: "SAMSUNG Galaxy S25 Ultra",
    category: "Mobile",
    amount: "+$299.00",
    status: "Success",
    date: "5 min ago",
    stock: "in_stock",
    trend: 8.9,
  },
  {
    name: "William Kim",
    email: "will@email.com",
    product: "Xbox Wireless Controller",
    category: "Gaming",
    amount: "+$99.00",
    status: "Success",
    date: "1 hour ago",
    stock: "out_of_stock",
    trend: 5.4,
  },
  {
    name: "Sofia Davis",
    email: "sofia.davis@email.com",
    product: "Timex Easy Reader",
    category: "Accessories",
    amount: "+$39.00",
    status: "Failed",
    date: "2 hours ago",
    stock: "in_stock",
    trend: 1.2,
  },
  {
    name: "Liam Johnson",
    email: "liam.j@email.com",
    product: "MacBook Pro M4",
    category: "Computers",
    amount: "+$2,499.00",
    status: "Success",
    date: "3 hours ago",
    stock: "in_stock",
    trend: 15.8,
  },
  {
    name: "Emma Wilson",
    email: "emma.w@email.com",
    product: "Ergonomic Office Chair",
    category: "Furniture",
    amount: "+$599.00",
    status: "Success",
    date: "5 hours ago",
    stock: "low_stock",
    trend: 4.5,
  },
  {
    name: "Noah Miller",
    email: "noah.m@email.com",
    product: "4K Gaming Monitor",
    category: "Computers",
    amount: "+$449.00",
    status: "Processing",
    date: "6 hours ago",
    stock: "in_stock",
    trend: 0.8,
  },
  {
    name: "Ava Taylor",
    email: "ava.t@email.com",
    product: "Mechanical Keyboard",
    category: "Accessories",
    amount: "+$129.00",
    status: "Success",
    date: "Yesterday",
    stock: "out_of_stock",
    trend: 25.0,
  },
  {
    name: "James Anderson",
    email: "james.a@email.com",
    product: "Smart Home Hub",
    category: "Smart Home",
    amount: "+$89.00",
    status: "Success",
    date: "Yesterday",
    stock: "in_stock",
    trend: 3.2,
  },
];

// -----------------------------------------------------------------------------
// BILLING PAGE MOCK DATA
// -----------------------------------------------------------------------------

/**
 * Mock billing data for demo purposes.
 * Values should align with PRICING_TIERS in lib/config.ts:
 * - Starter: $29/mo, 5GB storage, 1000 API calls/day
 * - Pro: $49/mo, 25GB storage, 10000 API calls/day
 */
export const mockBillingData = {
  currentPlan: "Starter",
  price: "$29",
  interval: "month",
  status: "Active",
  nextBillingDate: "Feb 15, 2025",
  paymentMethod: {
    type: "Visa",
    last4: "4242",
    expiry: "12/2027",
  },
  invoices: [
    { id: "INV-001", date: "Jan 15, 2025", amount: "$29.00", status: "Paid" },
    { id: "INV-002", date: "Dec 15, 2024", amount: "$29.00", status: "Paid" },
    { id: "INV-003", date: "Nov 15, 2024", amount: "$29.00", status: "Paid" },
  ],
  usage: {
    projects: { current: 7, limit: 10 }, // Starter tier: 10 projects
    storage: { current: 2.1, limit: 5, unit: "GB" }, // Starter tier: 5GB
    apiCalls: { current: 452, limit: 1000 }, // Starter tier: 1000/day
  },
};

// -----------------------------------------------------------------------------
// USER PROFILE MOCK DATA
// -----------------------------------------------------------------------------

/**
 * Mock User Profile.
 */
export const mockUserProfile = {
  name: "Demo User",
  email: "demo@example.com",
  avatar: "https://github.com/shadcn.png",
  initials: "DU",
  plan: "Pro",
};

// -----------------------------------------------------------------------------
// ANALYTICS PAGE MOCK DATA
// -----------------------------------------------------------------------------

export const MOCK_TRAFFIC_SOURCES = [
  { name: "Organic Search", value: 35, color: "#10b981" },
  { name: "Direct", value: 25, color: "#3b82f6" },
  { name: "Paid Marketing", value: 15, color: "#f43f5e" },
  { name: "Referral", value: 15, color: "#8b5cf6" },
  { name: "Social", value: 10, color: "#f59e0b" },
];

export const MOCK_USER_GROWTH = [
  { period: "Week 1", users: 120, growth: 15 },
  { period: "Week 2", users: 145, growth: 20.8 },
  { period: "Week 3", users: 168, growth: 15.9 },
  { period: "Week 4", users: 210, growth: 25 },
];

/**
 * Quote interface definition.
 */
export interface Quote {
  author: string;
  role: string;
  avatar: string;
  body: string;
}

export const QUOTES: Quote[] = [
  {
    author: "Sarah Chen",
    role: "Product Manager at TechFlow",
    avatar: "/clients/avatars/avatar-1.png",
    body: "This starter kit saved us weeks of development time. The authenticated layouts and dashboard components are production-ready out of the box.",
  },
  {
    author: "Michael Ross",
    role: "Frontend Lead at Designify",
    avatar: "/clients/avatars/avatar-2.png",
    body: "The attention to detail in the UI is incredible. The glassmorphism effects and animations make our app feel premium instantly.",
  },
  {
    author: "Jessica Wu",
    role: "Founder at ScaleAI",
    avatar: "/clients/avatars/avatar-3.png",
    body: "Finally, a Next.js starter that actually includes everything you need. The authentication and payment integrations are flawless.",
  },
  {
    author: "David Park",
    role: "CTO at DevScale",
    avatar: "/clients/avatars/avatar-1.png",
    body: "The API integration was seamless. We migrated our entire user base in under 4 hours. It's rare to see this level of code quality.",
  },
  {
    author: "Elena Rodriguez",
    role: "Indie Hacker",
    avatar: "/clients/avatars/avatar-2.png",
    body: "Best investment for my SaaS. The styling system alone is worth the price. I launched two projects in a single weekend.",
  },
  {
    author: "James Wilson",
    role: "Senior Dev at EnterpriseInc",
    avatar: "/clients/avatars/avatar-3.png",
    body: "Code quality is top notch. Fully typed, clean architecture, and easy to extend. It's now our standard internal starter.",
  },
];
