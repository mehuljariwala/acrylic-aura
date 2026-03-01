"use client";

import { useState } from "react";
import { Badge } from "@/components/admin/Badge";

type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled";

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  image?: string;
}

interface Order {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  createdAt: string;
  shippingAddress: {
    line1: string;
    city: string;
    state: string;
    pincode: string;
  };
  paymentMethod: string;
}

const MOCK_ORDERS: Order[] = [
  {
    id: "ORD-2026-0041",
    customerName: "Priya Sharma",
    email: "priya.sharma@example.com",
    phone: "+91 98765 43210",
    items: [
      { id: "i1", name: "Kanjivaram Silk Saree - Red", quantity: 1, price: 4999 },
      { id: "i2", name: "Designer Blouse Fabric", quantity: 2, price: 799 },
    ],
    total: 6597,
    status: "delivered",
    createdAt: "2026-02-28T10:30:00",
    shippingAddress: { line1: "42, MG Road, Andheri West", city: "Mumbai", state: "Maharashtra", pincode: "400058" },
    paymentMethod: "GPay",
  },
  {
    id: "ORD-2026-0040",
    customerName: "Ananya Reddy",
    email: "ananya.reddy@example.com",
    phone: "+91 87654 32109",
    items: [
      { id: "i3", name: "Cotton Batik Fabric - Blue", quantity: 3, price: 450 },
    ],
    total: 1350,
    status: "shipped",
    createdAt: "2026-02-27T14:15:00",
    shippingAddress: { line1: "15, Jubilee Hills, Road No. 3", city: "Hyderabad", state: "Telangana", pincode: "500033" },
    paymentMethod: "COD",
  },
  {
    id: "ORD-2026-0039",
    customerName: "Meera Patel",
    email: "meera.patel@example.com",
    phone: "+91 76543 21098",
    items: [
      { id: "i4", name: "Chanderi Silk Fabric - Gold", quantity: 2, price: 1200 },
      { id: "i5", name: "Lace Border Trim - 5 Meters", quantity: 1, price: 350 },
    ],
    total: 2750,
    status: "processing",
    createdAt: "2026-02-27T09:00:00",
    shippingAddress: { line1: "8, Race Course Road", city: "Vadodara", state: "Gujarat", pincode: "390007" },
    paymentMethod: "PhonePe",
  },
  {
    id: "ORD-2026-0038",
    customerName: "Kavitha Nair",
    email: "kavitha.nair@example.com",
    phone: "+91 65432 10987",
    items: [
      { id: "i6", name: "Kerala Kasavu Set", quantity: 1, price: 3200 },
    ],
    total: 3200,
    status: "pending",
    createdAt: "2026-03-01T08:45:00",
    shippingAddress: { line1: "22, Palarivattom Junction", city: "Kochi", state: "Kerala", pincode: "682025" },
    paymentMethod: "UPI",
  },
  {
    id: "ORD-2026-0037",
    customerName: "Sunita Gupta",
    email: "sunita.gupta@example.com",
    phone: "+91 54321 09876",
    items: [
      { id: "i7", name: "Banarasi Silk Saree - Purple", quantity: 1, price: 7500 },
    ],
    total: 7500,
    status: "cancelled",
    createdAt: "2026-02-25T16:30:00",
    shippingAddress: { line1: "5, Civil Lines, Sector 4", city: "Allahabad", state: "Uttar Pradesh", pincode: "211001" },
    paymentMethod: "Credit Card",
  },
];

const STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; badgeVariant: "success" | "info" | "warning" | "neutral" | "error" | "purple"; color: string }
> = {
  pending: { label: "Pending", badgeVariant: "warning", color: "text-amber-600" },
  processing: { label: "Processing", badgeVariant: "info", color: "text-blue-600" },
  shipped: { label: "Shipped", badgeVariant: "purple", color: "text-purple-600" },
  delivered: { label: "Delivered", badgeVariant: "success", color: "text-green-600" },
  cancelled: { label: "Cancelled", badgeVariant: "error", color: "text-red-600" },
};

const STATUS_TIMELINE: OrderStatus[] = ["pending", "processing", "shipped", "delivered"];

function StatCard({ label, value, icon, color }: { label: string; value: string | number; icon: React.ReactNode; color: string }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
      <div className={`p-3 rounded-xl ${color}`}>{icon}</div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </div>
  );
}

function StatusTimeline({ currentStatus }: { currentStatus: OrderStatus }) {
  if (currentStatus === "cancelled") {
    return (
      <div className="flex items-center gap-2 p-3 bg-red-50 rounded-xl border border-red-100">
        <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span className="text-sm font-medium text-red-700">Order Cancelled</span>
      </div>
    );
  }

  const currentIdx = STATUS_TIMELINE.indexOf(currentStatus);

  return (
    <div className="flex items-center gap-0 mt-2">
      {STATUS_TIMELINE.map((status, idx) => {
        const isDone = idx <= currentIdx;
        const isCurrent = idx === currentIdx;
        return (
          <div key={status} className="flex items-center flex-1">
            <div className={`flex flex-col items-center ${idx === STATUS_TIMELINE.length - 1 ? "flex-none" : "flex-1"}`}>
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 ${
                  isDone
                    ? "bg-[#D4A0A7] border-[#D4A0A7] text-white"
                    : "bg-white border-gray-200 text-gray-300"
                } ${isCurrent ? "ring-2 ring-[#D4A0A7]/30 ring-offset-1" : ""}`}
              >
                {isDone ? (
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  idx + 1
                )}
              </div>
              <span className={`text-[10px] mt-1 font-medium ${isDone ? "text-[#D4A0A7]" : "text-gray-300"}`}>
                {STATUS_CONFIG[status].label}
              </span>
            </div>
            {idx < STATUS_TIMELINE.length - 1 && (
              <div className={`flex-1 h-0.5 mb-4 mx-1 ${idx < currentIdx ? "bg-[#D4A0A7]" : "bg-gray-200"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>(MOCK_ORDERS);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"all" | OrderStatus>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = orders.filter((o) => {
    const matchesTab = activeTab === "all" || o.status === activeTab;
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      o.id.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.email.toLowerCase().includes(q);
    return matchesTab && matchesSearch;
  });

  const stats = {
    total: orders.length,
    pending: orders.filter((o) => o.status === "pending").length,
    shipped: orders.filter((o) => o.status === "shipped").length,
    revenue: orders
      .filter((o) => o.status !== "cancelled")
      .reduce((sum, o) => sum + o.total, 0),
  };

  const updateStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
  };

  const TABS: { key: "all" | OrderStatus; label: string }[] = [
    { key: "all", label: "All" },
    { key: "pending", label: "Pending" },
    { key: "processing", label: "Processing" },
    { key: "shipped", label: "Shipped" },
    { key: "delivered", label: "Delivered" },
    { key: "cancelled", label: "Cancelled" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 px-6 py-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
        <p className="text-sm text-gray-500 mt-0.5">Manage and track all customer orders</p>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Total Orders"
          value={stats.total}
          color="bg-blue-50 text-blue-600"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          }
        />
        <StatCard
          label="Pending"
          value={stats.pending}
          color="bg-amber-50 text-amber-600"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatCard
          label="Shipped"
          value={stats.shipped}
          color="bg-purple-50 text-purple-600"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
            </svg>
          }
        />
        <StatCard
          label="Revenue"
          value={`₹${stats.revenue.toLocaleString("en-IN")}`}
          color="bg-green-50 text-green-600"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-4 border-b border-gray-100 flex items-center gap-4">
          <div className="relative flex-1 max-w-xs">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by order ID or customer..."
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40 focus:border-[#D4A0A7]"
            />
          </div>
          <div className="flex items-center gap-1">
            {TABS.map((tab) => {
              const count = tab.key === "all" ? orders.length : orders.filter((o) => o.status === tab.key).length;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    activeTab === tab.key
                      ? "bg-[#D4A0A7]/10 text-[#D4A0A7]"
                      : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  {tab.label}
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${activeTab === tab.key ? "bg-[#D4A0A7]/20 text-[#D4A0A7]" : "bg-gray-100 text-gray-400"}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              {["Order ID", "Customer", "Items", "Total", "Status", "Date", ""].map((h) => (
                <th key={h} className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider px-4 py-3">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((order, idx) => {
              const isExpanded = expandedId === order.id;
              const config = STATUS_CONFIG[order.status];

              return (
                <>
                  <tr
                    key={order.id}
                    className={`border-b border-gray-50 cursor-pointer transition-colors ${
                      idx % 2 === 0 ? "bg-white" : "bg-gray-50/40"
                    } hover:bg-[#D4A0A7]/5`}
                    onClick={() => setExpandedId(isExpanded ? null : order.id)}
                  >
                    <td className="px-4 py-3">
                      <code className="text-xs font-bold text-gray-700">{order.id}</code>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-semibold text-gray-900">{order.customerName}</p>
                      <p className="text-xs text-gray-400">{order.email}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {order.items.length} item{order.items.length !== 1 ? "s" : ""}
                    </td>
                    <td className="px-4 py-3 text-sm font-bold text-gray-900">
                      ₹{order.total.toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3">
                      <div onClick={(e) => e.stopPropagation()}>
                        <select
                          value={order.status}
                          onChange={(e) => updateStatus(order.id, e.target.value as OrderStatus)}
                          className={`text-xs font-semibold px-3 py-1.5 rounded-lg border focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40 ${
                            order.status === "delivered"
                              ? "bg-green-50 border-green-200 text-green-700"
                              : order.status === "shipped"
                              ? "bg-purple-50 border-purple-200 text-purple-700"
                              : order.status === "processing"
                              ? "bg-blue-50 border-blue-200 text-blue-700"
                              : order.status === "pending"
                              ? "bg-amber-50 border-amber-200 text-amber-700"
                              : "bg-red-50 border-red-200 text-red-700"
                          }`}
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-400">
                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <svg
                        className={`w-4 h-4 text-gray-300 transition-transform ${isExpanded ? "rotate-180" : ""}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </td>
                  </tr>

                  {isExpanded && (
                    <tr key={`${order.id}-detail`}>
                      <td colSpan={7} className="bg-gray-50/80 px-6 py-5 border-b border-gray-100">
                        <div className="grid grid-cols-3 gap-6">
                          <div>
                            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                              Items Ordered
                            </h4>
                            <div className="space-y-2">
                              {order.items.map((item) => (
                                <div key={item.id} className="flex items-center gap-3 p-2 bg-white rounded-lg border border-gray-100">
                                  <div className="w-10 h-10 bg-gradient-to-br from-[#D4A0A7]/20 to-[#8B5CF6]/20 rounded-lg flex items-center justify-center shrink-0">
                                    <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14" />
                                    </svg>
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-800 truncate">{item.name}</p>
                                    <p className="text-xs text-gray-400">Qty: {item.quantity} × ₹{item.price.toLocaleString("en-IN")}</p>
                                  </div>
                                  <span className="text-sm font-bold text-gray-700">
                                    ₹{(item.quantity * item.price).toLocaleString("en-IN")}
                                  </span>
                                </div>
                              ))}
                              <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                                <span className="text-sm font-semibold text-gray-700">Total</span>
                                <span className="text-base font-bold text-[#D4A0A7]">₹{order.total.toLocaleString("en-IN")}</span>
                              </div>
                            </div>
                          </div>

                          <div>
                            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                              Shipping & Payment
                            </h4>
                            <div className="space-y-3">
                              <div className="p-3 bg-white rounded-lg border border-gray-100">
                                <p className="text-xs text-gray-400 mb-1">Deliver to</p>
                                <p className="text-sm font-semibold text-gray-800">{order.customerName}</p>
                                <p className="text-xs text-gray-500 mt-0.5">{order.shippingAddress.line1}</p>
                                <p className="text-xs text-gray-500">{order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}</p>
                              </div>
                              <div className="p-3 bg-white rounded-lg border border-gray-100">
                                <p className="text-xs text-gray-400 mb-1">Contact</p>
                                <p className="text-sm text-gray-700">{order.phone}</p>
                                <p className="text-xs text-gray-400">{order.email}</p>
                              </div>
                              <div className="p-3 bg-white rounded-lg border border-gray-100">
                                <p className="text-xs text-gray-400 mb-1">Payment Method</p>
                                <p className="text-sm font-semibold text-gray-700">{order.paymentMethod}</p>
                              </div>
                            </div>
                          </div>

                          <div>
                            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                              Order Status
                            </h4>
                            <StatusTimeline currentStatus={order.status} />

                            <div className="mt-4 space-y-2">
                              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Update Status</p>
                              <div className="flex flex-wrap gap-2">
                                {(["processing", "shipped", "delivered", "cancelled"] as OrderStatus[]).map((s) => (
                                  <button
                                    key={s}
                                    onClick={() => updateStatus(order.id, s)}
                                    disabled={order.status === s}
                                    className={`px-3 py-1.5 text-xs rounded-lg border font-medium transition-colors ${
                                      order.status === s
                                        ? "opacity-50 cursor-not-allowed bg-gray-100 border-gray-200 text-gray-400"
                                        : s === "cancelled"
                                        ? "border-red-200 text-red-600 hover:bg-red-50"
                                        : s === "delivered"
                                        ? "border-green-200 text-green-600 hover:bg-green-50"
                                        : "border-gray-200 text-gray-600 hover:bg-gray-50"
                                    }`}
                                  >
                                    Mark {STATUS_CONFIG[s].label}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              );
            })}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <svg className="w-10 h-10 mx-auto mb-3 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <p className="font-medium">No orders found</p>
            <p className="text-sm">Try adjusting your search or filters</p>
          </div>
        )}
      </div>
    </div>
  );
}
