"use client";

import { useState } from "react";
import { Modal } from "@/components/admin/Modal";
import { Badge } from "@/components/admin/Badge";

type EventType = "sale" | "launch" | "seasonal" | "flash-sale";

interface SiteEvent {
  id: string;
  name: string;
  type: EventType;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  isActive: boolean;
  announcementBar: string;
  banner: {
    title: string;
    subtitle: string;
    gradient: string;
  };
  discountIds: string[];
  homepageOverride: boolean;
}

const MOCK_DISCOUNTS = [
  { id: "d1", name: "Summer Sale 20%", code: "SUMMER20" },
  { id: "d2", name: "Flat ₹200 Off", code: "SAVE200" },
  { id: "d3", name: "Free Shipping Weekend", code: "FREESHIP" },
  { id: "d4", name: "Saree BOGO", code: "BOGO50" },
];

const MOCK_EVENTS: SiteEvent[] = [
  {
    id: "e1",
    name: "Holi Sale Bonanza",
    type: "seasonal",
    startDate: "2026-03-10",
    endDate: "2026-03-15",
    startTime: "00:00",
    endTime: "23:59",
    isActive: true,
    announcementBar: "Holi Sale - Up to 30% off on all fabrics!",
    banner: {
      title: "Holi Sale is LIVE",
      subtitle: "Shop festive fabrics at amazing prices",
      gradient: "from-pink-500 to-orange-500",
    },
    discountIds: ["d1"],
    homepageOverride: true,
  },
  {
    id: "e2",
    name: "New Arrivals Launch",
    type: "launch",
    startDate: "2026-04-01",
    endDate: "2026-04-07",
    startTime: "10:00",
    endTime: "22:00",
    isActive: false,
    announcementBar: "Spring collection now available - Be the first to shop!",
    banner: {
      title: "Spring Collection 2026",
      subtitle: "Fresh fabrics, fresh vibes",
      gradient: "from-emerald-500 to-teal-600",
    },
    discountIds: [],
    homepageOverride: false,
  },
  {
    id: "e3",
    name: "Flash Sale - 6 Hours Only",
    type: "flash-sale",
    startDate: "2026-03-20",
    endDate: "2026-03-20",
    startTime: "12:00",
    endTime: "18:00",
    isActive: false,
    announcementBar: "FLASH SALE: 6 hours only - 40% off on selected items!",
    banner: {
      title: "Flash Sale",
      subtitle: "Ends at 6 PM today",
      gradient: "from-red-500 to-orange-600",
    },
    discountIds: ["d1", "d3"],
    homepageOverride: false,
  },
];

const TYPE_META: Record<EventType, { label: string; color: string; badgeVariant: "success" | "info" | "warning" | "purple" | "error" }> = {
  sale: { label: "Sale", color: "bg-green-100 text-green-800", badgeVariant: "success" },
  launch: { label: "Product Launch", color: "bg-blue-100 text-blue-800", badgeVariant: "info" },
  seasonal: { label: "Seasonal", color: "bg-purple-100 text-purple-800", badgeVariant: "purple" },
  "flash-sale": { label: "Flash Sale", color: "bg-red-100 text-red-800", badgeVariant: "error" },
};

const GRADIENT_PRESETS = [
  "from-violet-600 to-purple-800",
  "from-pink-500 to-orange-500",
  "from-blue-500 to-indigo-700",
  "from-emerald-500 to-teal-600",
  "from-red-500 to-orange-600",
  "from-[#D4A0A7] to-[#8B5CF6]",
  "from-gray-800 to-gray-900",
];

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40 ${
        checked ? "bg-[#D4A0A7]" : "bg-gray-200"
      }`}
    >
      <span
        className={`inline-block w-5 h-5 bg-white rounded-full shadow transform transition-transform duration-200 mt-0.5 ${
          checked ? "translate-x-5" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

function EventCard({
  event,
  onEdit,
  onDelete,
  onToggle,
}: {
  event: SiteEvent;
  onEdit: () => void;
  onDelete: () => void;
  onToggle: () => void;
}) {
  const meta = TYPE_META[event.type];
  const now = new Date().toISOString().slice(0, 10);
  const isLive = event.isActive && event.startDate <= now && event.endDate >= now;
  const isUpcoming = event.startDate > now;

  return (
    <div
      className={`bg-white rounded-xl shadow-sm border-2 transition-all ${
        isLive ? "border-[#D4A0A7] shadow-[#D4A0A7]/10 shadow-lg" : "border-gray-100"
      }`}
    >
      {isLive && (
        <div className="flex items-center gap-2 px-5 py-2 bg-[#D4A0A7]/10 rounded-t-xl border-b border-[#D4A0A7]/20">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D4A0A7] opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#D4A0A7]" />
          </span>
          <span className="text-xs font-semibold text-[#D4A0A7] uppercase tracking-wider">Live Now</span>
        </div>
      )}

      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <h3 className="font-bold text-gray-900 text-base">{event.name}</h3>
              <Badge variant={meta.badgeVariant}>{meta.label}</Badge>
              {isUpcoming && <Badge variant="info">Upcoming</Badge>}
              {!event.isActive && !isLive && <Badge variant="neutral">Inactive</Badge>}
            </div>

            <div
              className={`h-14 rounded-xl bg-gradient-to-r ${event.banner.gradient} flex items-center px-4 mb-3`}
            >
              <div>
                <p className="text-white font-bold text-sm">{event.banner.title}</p>
                <p className="text-white/70 text-xs">{event.banner.subtitle}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs text-gray-500">
              <div className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span>
                  {new Date(event.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                  {" at "}{event.startTime}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>
                  Ends {new Date(event.endDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                  {" at "}{event.endTime}
                </span>
              </div>
            </div>

            {event.announcementBar && (
              <div className="mt-3 flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg border border-gray-100">
                <svg className="w-3.5 h-3.5 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
                </svg>
                <p className="text-xs text-gray-600 truncate">{event.announcementBar}</p>
              </div>
            )}

            {event.discountIds.length > 0 && (
              <div className="mt-3 flex items-center gap-2 flex-wrap">
                <span className="text-xs text-gray-400">Discounts:</span>
                {event.discountIds.map((id) => {
                  const d = MOCK_DISCOUNTS.find((x) => x.id === id);
                  return d ? (
                    <code key={id} className="text-[10px] bg-[#D4A0A7]/10 text-[#D4A0A7] px-2 py-0.5 rounded font-mono">
                      {d.code}
                    </code>
                  ) : null;
                })}
              </div>
            )}

            {event.homepageOverride && (
              <div className="mt-3 flex items-center gap-1.5 text-xs text-violet-600">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                Homepage override enabled
              </div>
            )}
          </div>

          <div className="flex flex-col items-end gap-3 shrink-0">
            <Toggle checked={event.isActive} onChange={onToggle} />
            <div className="flex items-center gap-1">
              <button
                onClick={onEdit}
                className="p-1.5 text-gray-400 hover:text-[#D4A0A7] hover:bg-[#D4A0A7]/10 rounded-lg transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
              <button
                onClick={onDelete}
                className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const EMPTY_FORM: Omit<SiteEvent, "id"> = {
  name: "",
  type: "sale",
  startDate: "",
  endDate: "",
  startTime: "00:00",
  endTime: "23:59",
  isActive: true,
  announcementBar: "",
  banner: {
    title: "",
    subtitle: "",
    gradient: "from-[#D4A0A7] to-[#8B5CF6]",
  },
  discountIds: [],
  homepageOverride: false,
};

export default function EventsPage() {
  const [events, setEvents] = useState<SiteEvent[]>(MOCK_EVENTS);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<SiteEvent, "id">>(EMPTY_FORM);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, banner: { ...EMPTY_FORM.banner } });
    setModalOpen(true);
  };

  const openEdit = (event: SiteEvent) => {
    setEditingId(event.id);
    setForm({
      name: event.name,
      type: event.type,
      startDate: event.startDate,
      endDate: event.endDate,
      startTime: event.startTime,
      endTime: event.endTime,
      isActive: event.isActive,
      announcementBar: event.announcementBar,
      banner: { ...event.banner },
      discountIds: [...event.discountIds],
      homepageOverride: event.homepageOverride,
    });
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!form.name) return;
    if (editingId) {
      setEvents((prev) =>
        prev.map((e) => (e.id === editingId ? { id: editingId, ...form } : e))
      );
    } else {
      setEvents((prev) => [{ id: `e-${Date.now()}`, ...form }, ...prev]);
    }
    setModalOpen(false);
  };

  const toggleEvent = (id: string) => {
    setEvents((prev) => prev.map((e) => (e.id === id ? { ...e, isActive: !e.isActive } : e)));
  };

  const deleteEvent = (id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id));
  };

  const toggleDiscount = (id: string) => {
    setForm((prev) => ({
      ...prev,
      discountIds: prev.discountIds.includes(id)
        ? prev.discountIds.filter((x) => x !== id)
        : [...prev.discountIds, id],
    }));
  };

  const liveEvent = events.find((e) => {
    const now = new Date().toISOString().slice(0, 10);
    return e.isActive && e.startDate <= now && e.endDate >= now;
  });

  return (
    <div className="min-h-screen bg-gray-50 px-6 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Events & Campaigns</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage sales, launches, and promotional events</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-5 py-2.5 bg-[#D4A0A7] text-white rounded-xl text-sm font-medium hover:bg-[#c48a93] transition-colors shadow-sm"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Create Event
        </button>
      </div>

      {liveEvent && (
        <div className="mb-6 p-4 bg-gradient-to-r from-[#D4A0A7]/10 to-[#8B5CF6]/10 border border-[#D4A0A7]/30 rounded-xl flex items-center gap-3">
          <span className="relative flex h-3 w-3 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D4A0A7] opacity-75" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-[#D4A0A7]" />
          </span>
          <div>
            <p className="text-sm font-bold text-gray-900">{liveEvent.name} is currently live</p>
            <p className="text-xs text-gray-500">{liveEvent.announcementBar}</p>
          </div>
          <button
            onClick={() => openEdit(liveEvent)}
            className="ml-auto text-xs text-[#D4A0A7] font-medium hover:underline"
          >
            Edit Event
          </button>
        </div>
      )}

      <div className="relative">
        <div className="absolute left-7 top-0 bottom-0 w-0.5 bg-gray-200" />

        <div className="space-y-4">
          {events.map((event, idx) => {
            const now = new Date().toISOString().slice(0, 10);
            const isLive = event.isActive && event.startDate <= now && event.endDate >= now;
            const isPast = event.endDate < now;

            return (
              <div key={event.id} className="flex gap-4 items-start">
                <div
                  className={`relative z-10 w-6 h-6 rounded-full border-2 shrink-0 mt-5 flex items-center justify-center ${
                    isLive
                      ? "bg-[#D4A0A7] border-[#D4A0A7]"
                      : isPast
                      ? "bg-gray-300 border-gray-300"
                      : "bg-white border-gray-300"
                  }`}
                >
                  {isLive && (
                    <span className="w-2 h-2 bg-white rounded-full" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-gray-400 mb-1 ml-1">
                    {idx === 0 ? "Most Recent" : idx === events.length - 1 ? "Oldest" : `#${events.length - idx}`}
                  </div>
                  <EventCard
                    event={event}
                    onEdit={() => openEdit(event)}
                    onDelete={() => deleteEvent(event.id)}
                    onToggle={() => toggleEvent(event.id)}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {events.length === 0 && (
        <div className="text-center py-20 text-gray-400">
          <svg className="w-12 h-12 mx-auto mb-3 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <p className="font-medium">No events yet</p>
          <p className="text-sm">Create your first event or campaign</p>
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit Event" : "Create Event"}
        size="xl"
        footer={
          <>
            <button
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-5 py-2 text-sm font-medium bg-[#D4A0A7] text-white rounded-xl hover:bg-[#c48a93]"
            >
              {editingId ? "Save Changes" : "Create Event"}
            </button>
          </>
        }
      >
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-600">Event Name *</label>
              <input
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Holi Sale 2026"
                className="mt-1 w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600">Event Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm((p) => ({ ...p, type: e.target.value as EventType }))}
                className="mt-1 w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40"
              >
                <option value="sale">Sale</option>
                <option value="launch">Product Launch</option>
                <option value="seasonal">Seasonal</option>
                <option value="flash-sale">Flash Sale</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-600">Start Date & Time</label>
              <div className="mt-1 grid grid-cols-2 gap-2">
                <input
                  type="date"
                  value={form.startDate}
                  onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))}
                  className="px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40"
                />
                <input
                  type="time"
                  value={form.startTime}
                  onChange={(e) => setForm((p) => ({ ...p, startTime: e.target.value }))}
                  className="px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600">End Date & Time</label>
              <div className="mt-1 grid grid-cols-2 gap-2">
                <input
                  type="date"
                  value={form.endDate}
                  onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))}
                  className="px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40"
                />
                <input
                  type="time"
                  value={form.endTime}
                  onChange={(e) => setForm((p) => ({ ...p, endTime: e.target.value }))}
                  className="px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-600">Announcement Bar Message</label>
            <input
              value={form.announcementBar}
              onChange={(e) => setForm((p) => ({ ...p, announcementBar: e.target.value }))}
              placeholder="e.g. Holi Sale - Up to 30% off on all fabrics!"
              className="mt-1 w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40"
            />
          </div>

          <div className="border border-gray-200 rounded-xl p-4 space-y-3">
            <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Banner Configuration</p>

            <div
              className={`h-16 rounded-xl bg-gradient-to-r ${form.banner.gradient} flex items-center px-4`}
            >
              <div>
                <p className="text-white font-bold text-sm">{form.banner.title || "Banner Title"}</p>
                <p className="text-white/70 text-xs">{form.banner.subtitle || "Banner subtitle"}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-gray-600">Title</label>
                <input
                  value={form.banner.title}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, banner: { ...p.banner, title: e.target.value } }))
                  }
                  className="mt-1 w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600">Subtitle</label>
                <input
                  value={form.banner.subtitle}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, banner: { ...p.banner, subtitle: e.target.value } }))
                  }
                  className="mt-1 w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D4A0A7]/40"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-gray-600 block mb-2">Gradient</label>
              <div className="flex gap-2 flex-wrap">
                {GRADIENT_PRESETS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() =>
                      setForm((p) => ({ ...p, banner: { ...p.banner, gradient: g } }))
                    }
                    className={`w-8 h-8 rounded-full bg-gradient-to-r ${g} ${
                      form.banner.gradient === g ? "ring-2 ring-offset-2 ring-[#D4A0A7]" : ""
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-600 block mb-2">Associated Discounts</label>
            <div className="space-y-2">
              {MOCK_DISCOUNTS.map((d) => (
                <label key={d.id} className="flex items-center gap-3 p-3 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50">
                  <input
                    type="checkbox"
                    checked={form.discountIds.includes(d.id)}
                    onChange={() => toggleDiscount(d.id)}
                    className="w-4 h-4 text-[#D4A0A7] border-gray-300 rounded focus:ring-[#D4A0A7]"
                  />
                  <span className="flex-1 text-sm font-medium text-gray-700">{d.name}</span>
                  <code className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded font-mono">{d.code}</code>
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
              <div>
                <p className="text-sm font-medium text-gray-700">Homepage Override</p>
                <p className="text-xs text-gray-400">Replace homepage during event</p>
              </div>
              <Toggle
                checked={form.homepageOverride}
                onChange={(v) => setForm((p) => ({ ...p, homepageOverride: v }))}
              />
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
              <div>
                <p className="text-sm font-medium text-gray-700">Active</p>
                <p className="text-xs text-gray-400">Enable this event</p>
              </div>
              <Toggle
                checked={form.isActive}
                onChange={(v) => setForm((p) => ({ ...p, isActive: v }))}
              />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
