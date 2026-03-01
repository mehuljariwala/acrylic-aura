"use client";
import { useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useUserAuth } from "@/context/user-auth-context";
import type { SavedAddress } from "@/context/user-auth-context";

type Tab = "login" | "register";

type LoginForm = { email: string; password: string };
type LoginErrors = Partial<Record<keyof LoginForm, string>>;

type RegisterForm = {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
};
type RegisterErrors = Partial<Record<keyof RegisterForm, string>>;


function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    "Out for Delivery": "bg-amber-50 text-amber-700",
    "Delivered": "bg-green-50 text-green-700",
    "Processing": "bg-blue-50 text-blue-700",
    "Cancelled": "bg-red-50 text-red-500",
  };
  return (
    <span className={`inline-block text-[11px] font-medium px-2 py-0.5 rounded-full ${styles[status] ?? "bg-gray-100 text-gray-500"}`}>
      {status}
    </span>
  );
}

const DASHBOARD_LINKS = [
  { label: "My Orders", href: "/account/orders", icon: "M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 0 2-2h2a2 2 0 0 0 2 2" },
  { label: "Wishlist", href: "/wishlist", icon: "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" },
  { label: "Addresses", href: "/account/addresses", icon: "M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0zM12 10m-3 0a3 3 0 1 0 6 0 3 3 0 0 0-6 0z" },
  { label: "Account Details", href: "/account/details", icon: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" },
];

export default function AccountPage() {
  const { isAuthenticated, user, orders, login, register, logout, addAddress, updateAddress, deleteAddress } = useUserAuth();
  const loggedInName = user?.name?.split(" ")[0] ?? "";

  const [activeTab, setActiveTab] = useState<Tab>("login");
  const [loginLoading, setLoginLoading] = useState(false);
  const [registerLoading, setRegisterLoading] = useState(false);

  const [loginForm, setLoginForm] = useState<LoginForm>({ email: "", password: "" });
  const [loginErrors, setLoginErrors] = useState<LoginErrors>({});

  const [registerForm, setRegisterForm] = useState<RegisterForm>({
    name: "", email: "", phone: "", password: "", confirmPassword: "",
  });
  const [registerErrors, setRegisterErrors] = useState<RegisterErrors>({});
  const [registerSuccess, setRegisterSuccess] = useState(false);

  const validateLogin = (): boolean => {
    const e: LoginErrors = {};
    if (!loginForm.email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginForm.email)) e.email = "Invalid email format";
    if (!loginForm.password) e.password = "Password is required";
    else if (loginForm.password.length < 6) e.password = "Password must be at least 6 characters";
    setLoginErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateRegister = (): boolean => {
    const e: RegisterErrors = {};
    if (!registerForm.name.trim()) e.name = "Name is required";
    if (!registerForm.email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(registerForm.email)) e.email = "Invalid email format";
    if (!registerForm.phone.trim()) e.phone = "Phone is required";
    if (!registerForm.password) e.password = "Password is required";
    else if (registerForm.password.length < 6) e.password = "Minimum 6 characters";
    if (!registerForm.confirmPassword) e.confirmPassword = "Please confirm your password";
    else if (registerForm.password !== registerForm.confirmPassword) e.confirmPassword = "Passwords do not match";
    setRegisterErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateLogin()) return;
    setLoginLoading(true);
    const result = await login(loginForm.email, loginForm.password);
    setLoginLoading(false);
    if (!result.success) {
      setLoginErrors({ email: result.error });
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateRegister()) return;
    setRegisterLoading(true);
    const result = await register({
      name: registerForm.name,
      email: registerForm.email,
      phone: registerForm.phone,
      password: registerForm.password,
    });
    setRegisterLoading(false);
    if (!result.success) {
      setRegisterErrors({ email: result.error });
      return;
    }
    setRegisterSuccess(true);
  };

  const InputField = ({
    label,
    type,
    name,
    value,
    onChange,
    placeholder,
    error,
    required,
  }: {
    label: string;
    type: string;
    name: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    placeholder: string;
    error?: string;
    required?: boolean;
  }) => (
    <div>
      <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full border rounded py-3 px-4 text-sm focus:outline-none focus:ring-1 transition-colors ${
          error
            ? "border-red-300 focus:border-red-400 focus:ring-red-100"
            : "border-gray-200 focus:border-[#B76E79] focus:ring-[#B76E79]/20"
        }`}
      />
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );

  if (isAuthenticated) {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        <Header />
        <main className="flex-1">
          <section className="border-b border-gray-100 py-10 px-4 bg-[#FDF5F3]">
            <div className="max-w-7xl mx-auto flex items-center justify-between">
              <div>
                <h1
                  className="text-2xl lg:text-3xl font-light text-charcoal mb-1"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Welcome back, {loggedInName}
                </h1>
                <p className="text-gray-500 text-sm">Manage your orders, wishlist and account settings.</p>
              </div>
              <button
                onClick={logout}
                className="text-xs text-gray-400 hover:text-red-500 transition-colors border border-gray-200 px-4 py-2 rounded hover:border-red-300"
              >
                Sign Out
              </button>
            </div>
          </section>

          <div className="max-w-7xl mx-auto px-4 py-10 lg:py-14 space-y-10">
            {/* Quick links */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {DASHBOARD_LINKS.map(({ label, href, icon }) => (
                <Link
                  key={label}
                  href={href}
                  className="flex flex-col items-center gap-3 p-5 border border-gray-100 rounded-xl hover:border-[#B76E79] hover:shadow-sm transition-all group text-center"
                >
                  <div className="w-10 h-10 rounded-full bg-[#FDF5F3] flex items-center justify-center group-hover:bg-[#B76E79]/10 transition-colors">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#B76E79" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d={icon} />
                    </svg>
                  </div>
                  <span className="text-sm font-medium text-charcoal">{label}</span>
                </Link>
              ))}
            </div>

            {/* Recent orders */}
            <div>
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-medium text-charcoal" style={{ fontFamily: "var(--font-display)" }}>
                  Recent Orders
                </h2>
                <Link href="/account/orders" className="text-xs text-[#B76E79] hover:underline">
                  View all
                </Link>
              </div>
              <div className="overflow-x-auto rounded-xl border border-gray-100">
                <table className="w-full text-sm min-w-[500px]">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100">
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-400 uppercase tracking-wide">Order ID</th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-400 uppercase tracking-wide">Date</th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-400 uppercase tracking-wide">Items</th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-400 uppercase tracking-wide">Total</th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-gray-400 uppercase tracking-wide">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {orders.map((order) => (
                      <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="py-3.5 px-4 font-medium text-[#B76E79]">
                          <Link href="/track-order" className="hover:underline">{order.id}</Link>
                        </td>
                        <td className="py-3.5 px-4 text-gray-500 text-xs">
                          {new Date(order.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </td>
                        <td className="py-3.5 px-4 text-gray-500">{order.items.length} items</td>
                        <td className="py-3.5 px-4 font-semibold text-charcoal">₹{order.total.toLocaleString("en-IN")}</td>
                        <td className="py-3.5 px-4"><StatusBadge status={order.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Saved addresses */}
            <div>
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-medium text-charcoal" style={{ fontFamily: "var(--font-display)" }}>
                  Saved Addresses
                </h2>
                <button
                  onClick={() =>
                    addAddress({
                      label: "New Address",
                      name: user?.name ?? "",
                      phone: user?.phone ?? "",
                      line1: "",
                      city: "",
                      state: "",
                      pincode: "",
                      isDefault: (user?.addresses ?? []).length === 0,
                    })
                  }
                  className="text-xs text-[#B76E79] hover:underline"
                >
                  + Add Address
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {(user?.addresses ?? []).map((addr: SavedAddress) => (
                  <div
                    key={addr.id}
                    className="border border-gray-100 rounded-xl p-5 relative hover:border-[#B76E79]/40 transition-colors"
                  >
                    {addr.isDefault && (
                      <span className="absolute top-3 right-3 text-[10px] bg-[#FDF5F3] text-[#B76E79] px-2 py-0.5 rounded-full font-medium">
                        Default
                      </span>
                    )}
                    <p className="text-xs font-semibold text-[#B76E79] uppercase tracking-wide mb-2">{addr.label}</p>
                    <p className="text-sm font-medium text-charcoal">{addr.name}</p>
                    <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                      {addr.line1}{addr.line2 ? `, ${addr.line2}` : ""}<br />
                      {addr.city}, {addr.state} – {addr.pincode}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">{addr.phone}</p>
                    <div className="flex gap-4 mt-3 pt-3 border-t border-gray-100">
                      <button
                        onClick={() => updateAddress(addr.id, {})}
                        className="text-xs text-[#B76E79] hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteAddress(addr.id)}
                        className="text-xs text-gray-400 hover:text-red-500 transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
                <button
                  onClick={() =>
                    addAddress({
                      label: "New Address",
                      name: user?.name ?? "",
                      phone: user?.phone ?? "",
                      line1: "",
                      city: "",
                      state: "",
                      pincode: "",
                      isDefault: (user?.addresses ?? []).length === 0,
                    })
                  }
                  className="border-2 border-dashed border-gray-200 rounded-xl p-5 flex flex-col items-center justify-center gap-2 text-gray-300 hover:border-[#B76E79]/40 hover:text-[#B76E79]/60 transition-colors min-h-[140px]"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  <span className="text-xs">Add New Address</span>
                </button>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />
      <main className="flex-1">
        <section className="border-b border-gray-100 py-10 px-4 bg-[#FDF5F3]">
          <div className="max-w-7xl mx-auto">
            <h1
              className="text-3xl lg:text-4xl font-light text-charcoal mb-2"
              style={{ fontFamily: "var(--font-display)" }}
            >
              My Account
            </h1>
            <p className="text-gray-500 text-sm">Sign in to manage your orders and account settings.</p>
          </div>
        </section>

        <div className="max-w-md mx-auto px-4 py-12">
          {/* Tabs */}
          <div className="flex border-b border-gray-200 mb-8">
            {(["login", "register"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-3 text-sm font-medium capitalize transition-colors ${
                  activeTab === tab
                    ? "border-b-2 border-[#B76E79] text-[#B76E79]"
                    : "text-gray-400 hover:text-gray-600"
                }`}
              >
                {tab === "login" ? "Sign In" : "Create Account"}
              </button>
            ))}
          </div>

          {activeTab === "login" ? (
            <form onSubmit={handleLogin} noValidate className="space-y-5">
              <InputField
                label="Email Address"
                type="email"
                name="email"
                value={loginForm.email}
                onChange={(e) => {
                  setLoginForm((p) => ({ ...p, email: e.target.value }));
                  if (loginErrors.email) setLoginErrors((p) => ({ ...p, email: undefined }));
                }}
                placeholder="your@email.com"
                error={loginErrors.email}
                required
              />
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Password <span className="text-red-400">*</span>
                  </label>
                  <Link href="/account/forgot-password" className="text-xs text-[#B76E79] hover:underline">
                    Forgot Password?
                  </Link>
                </div>
                <input
                  type="password"
                  name="password"
                  value={loginForm.password}
                  onChange={(e) => {
                    setLoginForm((p) => ({ ...p, password: e.target.value }));
                    if (loginErrors.password) setLoginErrors((p) => ({ ...p, password: undefined }));
                  }}
                  placeholder="Enter your password"
                  className={`w-full border rounded py-3 px-4 text-sm focus:outline-none focus:ring-1 transition-colors ${
                    loginErrors.password
                      ? "border-red-300 focus:border-red-400 focus:ring-red-100"
                      : "border-gray-200 focus:border-[#B76E79] focus:ring-[#B76E79]/20"
                  }`}
                />
                {loginErrors.password && <p className="text-xs text-red-500 mt-1">{loginErrors.password}</p>}
              </div>
              <button
                type="submit"
                disabled={loginLoading}
                className="w-full bg-[#404040] text-white py-3.5 text-sm tracking-widest uppercase hover:bg-[#2a2a2a] transition-colors disabled:opacity-60 rounded flex items-center justify-center gap-2"
              >
                {loginLoading ? (
                  <svg className="animate-spin" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                  </svg>
                ) : "Sign In"}
              </button>
              <p className="text-xs text-center text-gray-400">
                Don&apos;t have an account?{" "}
                <button type="button" onClick={() => setActiveTab("register")} className="text-[#B76E79] hover:underline">
                  Create one
                </button>
              </p>
            </form>
          ) : (
            <>
              {registerSuccess ? (
                <div className="text-center py-8">
                  <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-4">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2.5" strokeLinecap="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <h3 className="text-base font-medium text-charcoal mb-1">Account Created!</h3>
                  <p className="text-sm text-gray-400">Signing you in...</p>
                </div>
              ) : (
                <form onSubmit={handleRegister} noValidate className="space-y-5">
                  <InputField label="Full Name" type="text" name="name" value={registerForm.name}
                    onChange={(e) => { setRegisterForm((p) => ({ ...p, name: e.target.value })); if (registerErrors.name) setRegisterErrors((p) => ({ ...p, name: undefined })); }}
                    placeholder="Your full name" error={registerErrors.name} required />
                  <InputField label="Email Address" type="email" name="email" value={registerForm.email}
                    onChange={(e) => { setRegisterForm((p) => ({ ...p, email: e.target.value })); if (registerErrors.email) setRegisterErrors((p) => ({ ...p, email: undefined })); }}
                    placeholder="your@email.com" error={registerErrors.email} required />
                  <InputField label="Phone Number" type="tel" name="phone" value={registerForm.phone}
                    onChange={(e) => { setRegisterForm((p) => ({ ...p, phone: e.target.value })); if (registerErrors.phone) setRegisterErrors((p) => ({ ...p, phone: undefined })); }}
                    placeholder="+91 98765 43210" error={registerErrors.phone} required />
                  <InputField label="Password" type="password" name="password" value={registerForm.password}
                    onChange={(e) => { setRegisterForm((p) => ({ ...p, password: e.target.value })); if (registerErrors.password) setRegisterErrors((p) => ({ ...p, password: undefined })); }}
                    placeholder="Minimum 6 characters" error={registerErrors.password} required />
                  <InputField label="Confirm Password" type="password" name="confirmPassword" value={registerForm.confirmPassword}
                    onChange={(e) => { setRegisterForm((p) => ({ ...p, confirmPassword: e.target.value })); if (registerErrors.confirmPassword) setRegisterErrors((p) => ({ ...p, confirmPassword: undefined })); }}
                    placeholder="Repeat your password" error={registerErrors.confirmPassword} required />

                  <button
                    type="submit"
                    disabled={registerLoading}
                    className="w-full bg-[#404040] text-white py-3.5 text-sm tracking-widest uppercase hover:bg-[#2a2a2a] transition-colors disabled:opacity-60 rounded flex items-center justify-center gap-2"
                  >
                    {registerLoading ? (
                      <svg className="animate-spin" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                      </svg>
                    ) : "Create Account"}
                  </button>
                  <p className="text-xs text-center text-gray-400">
                    Already have an account?{" "}
                    <button type="button" onClick={() => setActiveTab("login")} className="text-[#B76E79] hover:underline">
                      Sign in
                    </button>
                  </p>
                </form>
              )}
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
