"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useAdminStore } from "@/context/admin-store-context";
import { StatsCard } from "@/components/admin/StatsCard";
import { Badge } from "@/components/admin/Badge";

const DAILY_REVENUE = [42800, 38500, 61200, 55900, 48300, 72100, 65400];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MAX_REVENUE = Math.max(...DAILY_REVENUE);

const ORDER_STATUS_BADGE: Record<
  string,
  "warning" | "info" | "purple" | "success" | "error"
> = {
  pending: "warning",
  processing: "info",
  shipped: "purple",
  delivered: "success",
  cancelled: "error",
};

const MOCK_TRAFFIC = "12,847";
const LOW_STOCK_THRESHOLD = 5;

export default function AdminDashboardPage() {
  const { products, orders, discounts } = useAdminStore();

  const stats = useMemo(() => {
    const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
    const activeDiscounts = discounts.filter((d) => d.isActive).length;
    const activeProducts = products.filter((p) => p.inStock).length;
    return { totalRevenue, activeDiscounts, activeProducts };
  }, [orders, discounts, products]);

  const recentOrders = useMemo(
    () =>
      [...orders]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5),
    [orders]
  );

  const lowStockProducts = useMemo(
    () =>
      products
        .filter((p) => !p.inStock)
        .slice(0, 4),
    [products]
  );

  return (
    <div className="space-y-6 max-w-[1400px]">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-0.5">Welcome back — here is what is happening today.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatsCard
          title="Total Products"
          value={products.length}
          subtitle={`${stats.activeProducts} active`}
          trend={{ value: 12 }}
          iconBg="bg-blue-50"
          icon={
            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          }
        />
        <StatsCard
          title="Total Orders"
          value={orders.length}
          subtitle={`₹${stats.totalRevenue.toLocaleString("en-IN")} revenue`}
          trend={{ value: 8 }}
          iconBg="bg-[#D4A0A7]/10"
          icon={
            <svg className="w-5 h-5" style={{ color: "#D4A0A7" }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          }
        />
        <StatsCard
          title="Active Discounts"
          value={stats.activeDiscounts}
          subtitle="coupon codes live"
          trend={{ value: -2 }}
          iconBg="bg-purple-50"
          icon={
            <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
          }
        />
        <StatsCard
          title="Site Traffic"
          value={MOCK_TRAFFIC}
          subtitle="visitors this month"
          trend={{ value: 18 }}
          iconBg="bg-green-50"
          icon={
            <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          }
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-semibold text-gray-900">Revenue — Last 7 Days</h2>
              <p className="text-xs text-gray-400 mt-0.5">Daily sales performance</p>
            </div>
            <span className="text-sm font-bold text-gray-900">
              ₹{DAILY_REVENUE.reduce((a, b) => a + b, 0).toLocaleString("en-IN")}
            </span>
          </div>

          <div className="flex items-end gap-2 h-40">
            {DAILY_REVENUE.map((val, idx) => {
              const heightPct = Math.round((val / MAX_REVENUE) * 100);
              const isToday = idx === DAILY_REVENUE.length - 1;
              return (
                <div key={DAYS[idx]} className="flex-1 flex flex-col items-center gap-1.5">
                  <span className="text-[10px] text-gray-400 font-medium">
                    ₹{(val / 1000).toFixed(0)}k
                  </span>
                  <div className="w-full relative flex flex-col justify-end" style={{ height: "100px" }}>
                    <div
                      className={`w-full rounded-t-md transition-all duration-500 ${
                        isToday ? "" : "bg-gray-200 hover:bg-gray-300"
                      }`}
                      style={{
                        height: `${heightPct}%`,
                        backgroundColor: isToday ? "#D4A0A7" : undefined,
                      }}
                    />
                  </div>
                  <span className="text-[10px] text-gray-400">{DAYS[idx]}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            <QuickAction
              href="/admin/products/new"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 4v16m8-8H4" />
                </svg>
              }
              label="Add Product"
              color="bg-blue-50 text-blue-700 hover:bg-blue-100"
            />
            <QuickAction
              href="/admin/discounts/new"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
              }
              label="New Discount"
              color="bg-purple-50 text-purple-700 hover:bg-purple-100"
            />
            <QuickAction
              href="/admin/homepage"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zm10 0a1 1 0 011-1h4a1 1 0 011 1v6a1 1 0 01-1 1h-4a1 1 0 01-1-1v-6z" />
                </svg>
              }
              label="Edit Homepage"
              color="bg-amber-50 text-amber-700 hover:bg-amber-100"
            />
            <QuickAction
              href="/admin/orders"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              }
              label="View Orders"
              color="bg-green-50 text-green-700 hover:bg-green-100"
            />
          </div>

          {lowStockProducts.length > 0 && (
            <div className="mt-5">
              <div className="flex items-center gap-2 mb-3">
                <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                <h3 className="text-sm font-semibold text-gray-700">Low Stock Alert</h3>
              </div>
              <ul className="space-y-2">
                {lowStockProducts.map((product) => (
                  <li key={product.id} className="flex items-center gap-2.5 p-2 rounded-lg bg-red-50">
                    <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0 bg-gray-100">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-800 truncate">{product.name}</p>
                      <p className="text-xs text-red-600">Out of stock</p>
                    </div>
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="text-xs text-[#D4A0A7] hover:underline shrink-0"
                    >
                      Edit
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">Recent Orders</h2>
          <Link
            href="/admin/orders"
            className="text-xs font-medium text-[#D4A0A7] hover:underline"
          >
            View all orders
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                {["Order ID", "Customer", "Items", "Total", "Status", "Date"].map((h) => (
                  <th
                    key={h}
                    className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-gray-400">
                    No orders yet.
                  </td>
                </tr>
              ) : (
                recentOrders.map((order, idx) => (
                  <tr
                    key={order.id}
                    className={`hover:bg-gray-50 transition-colors ${idx % 2 === 1 ? "bg-gray-50/40" : "bg-white"}`}
                  >
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className="font-mono text-xs font-semibold text-gray-900">
                        #{order.id.slice(-6).toUpperCase()}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <p className="font-medium text-gray-800 text-sm">{order.customerName}</p>
                      <p className="text-xs text-gray-400">{order.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-gray-600 whitespace-nowrap">
                      {order.items.length} item{order.items.length !== 1 ? "s" : ""}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-gray-900 whitespace-nowrap">
                      ₹{order.total.toLocaleString("en-IN")}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <Badge variant={ORDER_STATUS_BADGE[order.status]}>
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-gray-500 whitespace-nowrap text-xs">
                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function QuickAction({
  href,
  icon,
  label,
  color,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  color: string;
}) {
  return (
    <Link
      href={href}
      className={`flex flex-col items-center justify-center gap-2 p-4 rounded-xl text-xs font-semibold transition-colors duration-150 ${color}`}
    >
      {icon}
      {label}
    </Link>
  );
}
