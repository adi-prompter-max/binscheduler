"use client";

import { useState, useCallback, useEffect } from "react";

const BIN_CONFIG: Record<string, { emoji: string; color: string; bg: string; label: string }> = {
  restabfall: { emoji: "⚫", color: "#374151", bg: "#f3f4f6", label: "Restabfall" },
  bio: { emoji: "🟤", color: "#92400e", bg: "#fef3c7", label: "Biotonne" },
  biotonne: { emoji: "🟤", color: "#92400e", bg: "#fef3c7", label: "Biotonne" },
  gelb: { emoji: "🟡", color: "#ca8a04", bg: "#fef9c3", label: "Gelber Sack" },
  "gelber sack": { emoji: "🟡", color: "#ca8a04", bg: "#fef9c3", label: "Gelber Sack" },
  wertstoff: { emoji: "🟡", color: "#ca8a04", bg: "#fef9c3", label: "Wertstoffe" },
  papier: { emoji: "🔵", color: "#2563eb", bg: "#dbeafe", label: "Altpapier" },
  altpapier: { emoji: "🔵", color: "#2563eb", bg: "#dbeafe", label: "Altpapier" },
};

interface BinStyle {
  emoji: string;
  color: string;
  bg: string;
  label: string;
}

interface BinEvent {
  summary: string;
  date: Date;
  dateStr: string;
  style: BinStyle;
}

function getBinStyle(summary: string): BinStyle {
  const lower = summary.toLowerCase();
  for (const [key, val] of Object.entries(BIN_CONFIG)) {
    if (lower.includes(key)) return val;
  }
  return { emoji: "🗑️", color: "#6b7280", bg: "#f3f4f6", label: summary };
}

function parseICS(text: string): BinEvent[] {
  const events: BinEvent[] = [];
  const blocks = text.split("BEGIN:VEVENT");
  for (let i = 1; i < blocks.length; i++) {
    const block = blocks[i].substring(0, blocks[i].indexOf("END:VEVENT"));
    const unfolded = block.replace(/\r?\n[ \t]/g, "");
    const summary = (unfolded.match(/SUMMARY[^:]*:(.+)/)?.[1] || "").trim();
    const dtstart = (unfolded.match(/DTSTART[^:]*:(.+)/)?.[1] || "").trim();
    if (summary && dtstart) {
      const dateStr = dtstart.substring(0, 8);
      const year = parseInt(dateStr.substring(0, 4));
      const month = parseInt(dateStr.substring(4, 6)) - 1;
      const day = parseInt(dateStr.substring(6, 8));
      events.push({
        summary,
        date: new Date(year, month, day),
        dateStr,
        style: getBinStyle(summary),
      });
    }
  }
  return events.sort((a, b) => a.date.getTime() - b.date.getTime());
}

function daysUntil(date: Date): number {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

function getDaysLabel(days: number): string {
  if (days === 0) return "Today!";
  if (days === 1) return "Tomorrow";
  return `In ${days} days`;
}

function CountdownRing({ days, maxDays = 14 }: { days: number; maxDays?: number }) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.max(0, 1 - days / maxDays);
  const offset = circumference * (1 - progress);
  const ringColor = days === 0 ? "#ef4444" : days === 1 ? "#f59e0b" : "#16a34a";

  return (
    <div style={{ position: "relative", width: 130, height: 130 }}>
      <svg width="130" height="130" style={{ transform: "rotate(-90deg)" }}>
        <circle cx="65" cy="65" r={radius} fill="none" stroke="#e5e7eb" strokeWidth="8" />
        <circle
          cx="65" cy="65" r={radius} fill="none"
          stroke={ringColor} strokeWidth="8" strokeLinecap="round"
          strokeDasharray={circumference} strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1s ease" }}
        />
      </svg>
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      }}>
        <span style={{ fontSize: 32, fontWeight: 800, color: "#111827", lineHeight: 1 }}>
          {days}
        </span>
        <span style={{ fontSize: 11, color: "#6b7280", marginTop: 2, letterSpacing: 1, textTransform: "uppercase" }}>
          {days === 1 ? "day" : "days"}
        </span>
      </div>
    </div>
  );
}

function NextCollection({ event }: { event: BinEvent | undefined }) {
  if (!event) return null;
  const days = daysUntil(event.date);
  const isUrgent = days <= 1;

  return (
    <div style={{
      background: isUrgent
        ? "linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)"
        : "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
      borderRadius: 20, padding: "28px 24px",
      display: "flex", alignItems: "center", justifyContent: "space-between",
      border: `1px solid ${isUrgent ? "#fca5a5" : "#a7f3d0"}`,
      boxShadow: `0 4px 20px ${isUrgent ? "#ef444415" : "#10b98112"}`,
    }}>
      <div>
        <div style={{ fontSize: 11, color: "#6b7280", letterSpacing: 2, textTransform: "uppercase", marginBottom: 8 }}>
          Next Collection
        </div>
        <div style={{ fontSize: 26, fontWeight: 700, color: "#111827", marginBottom: 4 }}>
          {event.style.emoji} {event.summary.replace(/ [24]wö$/, "")}
        </div>
        <div style={{ fontSize: 15, color: "#4b5563" }}>
          {formatDate(event.date)}
        </div>
        <div style={{
          marginTop: 10, fontSize: 13, fontWeight: 600,
          color: isUrgent ? "#dc2626" : "#059669",
          background: isUrgent ? "#fee2e2" : "#d1fae5",
          display: "inline-block", padding: "4px 12px", borderRadius: 20,
        }}>
          {getDaysLabel(days)}
        </div>
      </div>
      <CountdownRing days={days} />
    </div>
  );
}

function EventRow({ event, index }: { event: BinEvent; index: number }) {
  const days = daysUntil(event.date);
  return (
    <div style={{
      display: "flex", alignItems: "center", padding: "14px 16px",
      background: "#ffffff", borderRadius: 14, marginBottom: 8,
      border: "1px solid #f3f4f6",
      boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
      animation: `fadeSlide 0.3s ease ${index * 0.05}s both`,
    }}>
      <div style={{
        width: 42, height: 42, borderRadius: 12,
        background: event.style.bg, border: `1px solid ${event.style.color}22`,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 20, flexShrink: 0,
      }}>
        {event.style.emoji}
      </div>
      <div style={{ flex: 1, marginLeft: 14 }}>
        <div style={{ fontSize: 15, fontWeight: 600, color: "#111827" }}>
          {event.summary.replace(/ [24]wö$/, "")}
        </div>
        <div style={{ fontSize: 13, color: "#9ca3af", marginTop: 2 }}>
          {formatDate(event.date)}
        </div>
      </div>
      <div style={{
        fontSize: 13, fontWeight: 600,
        color: days <= 1 ? "#dc2626" : days <= 3 ? "#d97706" : "#6b7280",
        background: days <= 1 ? "#fef2f2" : days <= 3 ? "#fffbeb" : "transparent",
        padding: "4px 10px", borderRadius: 10,
      }}>
        {getDaysLabel(days)}
      </div>
    </div>
  );
}

function MonthCalendar({ events, month, year }: { events: BinEvent[]; month: number; year: number }) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const adjustedFirst = firstDay === 0 ? 6 : firstDay - 1;
  const today = new Date();

  const eventMap: Record<number, BinEvent[]> = {};
  events.forEach((e) => {
    if (e.date.getMonth() === month && e.date.getFullYear() === year) {
      const d = e.date.getDate();
      if (!eventMap[d]) eventMap[d] = [];
      eventMap[d].push(e);
    }
  });

  const cells: (number | null)[] = [];
  for (let i = 0; i < adjustedFirst; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const monthName = new Date(year, month).toLocaleDateString("en-US", { month: "long", year: "numeric" });

  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ fontSize: 16, fontWeight: 700, color: "#111827", marginBottom: 12, letterSpacing: 0.5 }}>
        {monthName}
      </div>
      <div style={{
        display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4,
        background: "#ffffff", borderRadius: 16, padding: 12,
        border: "1px solid #f3f4f6", boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
      }}>
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
          <div key={d} style={{ fontSize: 11, color: "#9ca3af", textAlign: "center", padding: 4, fontWeight: 600 }}>
            {d}
          </div>
        ))}
        {cells.map((day, i) => {
          const isToday = day !== null && today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;
          const dayEvents = day ? eventMap[day] || [] : [];
          return (
            <div key={i} style={{
              textAlign: "center", padding: "6px 2px", borderRadius: 10,
              background: isToday ? "#f0fdf4" : "transparent",
              border: isToday ? "1px solid #bbf7d0" : "1px solid transparent",
              minHeight: 38,
            }}>
              {day && (
                <>
                  <div style={{ fontSize: 12, color: isToday ? "#111827" : "#6b7280", fontWeight: isToday ? 700 : 400 }}>
                    {day}
                  </div>
                  <div style={{ display: "flex", justifyContent: "center", gap: 2, marginTop: 2, flexWrap: "wrap" }}>
                    {dayEvents.map((e, j) => (
                      <div key={j} style={{
                        width: 8, height: 8, borderRadius: "50%",
                        background: e.style.color,
                      }} title={e.summary} />
                    ))}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function BinReminderApp() {
  const [events, setEvents] = useState<BinEvent[]>([]);
  const [view, setView] = useState<"list" | "calendar">("list");
  const [loaded, setLoaded] = useState(false);

  const loadICSText = useCallback((text: string) => {
    const parsed = parseICS(text);
    setEvents(parsed);
    setLoaded(true);
  }, []);

  const handleFile = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => loadICSText(e.target?.result as string);
    reader.readAsText(file);
  }, [loadICSText]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  useEffect(() => {
    fetch("/calendar.ics")
      .then((res) => {
        if (!res.ok) throw new Error("Not found");
        return res.text();
      })
      .then(loadICSText)
      .catch(() => {});
  }, [loadICSText]);

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const futureEvents = events.filter((e) => e.date >= today);
  const nextEvent = futureEvents[0];
  const upcoming = futureEvents.slice(1, 11);

  const binTypes = [...new Set(events.map((e) => {
    const lower = e.summary.toLowerCase();
    for (const key of Object.keys(BIN_CONFIG)) {
      if (lower.includes(key)) return key;
    }
    return e.summary;
  }))];

  const months: { month: number; year: number }[] = [];
  if (events.length > 0) {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    for (let i = 0; i < 4; i++) {
      const m = new Date(start.getFullYear(), start.getMonth() + i, 1);
      months.push({ month: m.getMonth(), year: m.getFullYear() });
    }
  }

  return (
    <div style={{
      minHeight: "100vh", background: "#f9fafb",
      fontFamily: "'DM Sans', -apple-system, sans-serif",
      color: "#111827",
    }}>
      <style>{`
        @keyframes fadeSlide { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        * { box-sizing: border-box; margin: 0; padding: 0; }
      `}</style>

      <div style={{ maxWidth: 440, margin: "0 auto", padding: "0 16px" }}>
        {/* Header */}
        <div style={{ padding: "20px 0 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: -0.5, color: "#111827" }}>🗑️ Bin Day</h1>
            <div style={{ fontSize: 13, color: "#9ca3af", marginTop: 2 }}>Elmshorn, Ansgarstraße</div>
          </div>
          {loaded && (
            <div style={{ display: "flex", gap: 4, background: "#ffffff", borderRadius: 12, padding: 4, border: "1px solid #e5e7eb" }}>
              {(["list", "calendar"] as const).map((v) => (
                <button key={v} onClick={() => setView(v)} style={{
                  padding: "6px 14px", borderRadius: 10, border: "none", cursor: "pointer",
                  fontSize: 13, fontWeight: 600, textTransform: "capitalize",
                  background: view === v ? "#f3f4f6" : "transparent",
                  color: view === v ? "#111827" : "#9ca3af",
                }}>
                  {v}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Upload */}
        {!loaded && (
          <div
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            style={{
              border: "2px dashed #d1d5db", borderRadius: 20, padding: 48,
              textAlign: "center", marginTop: 40, cursor: "pointer",
              background: "#ffffff", transition: "border-color 0.2s",
            }}
            onClick={() => document.getElementById("icsInput")?.click()}
          >
            <div style={{ fontSize: 48, marginBottom: 16 }}>📅</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#111827", marginBottom: 8 }}>
              Drop your ICS file here
            </div>
            <div style={{ fontSize: 14, color: "#9ca3af", marginBottom: 20 }}>
              or click to browse
            </div>
            <div style={{
              display: "inline-block", padding: "10px 24px", borderRadius: 12,
              background: "#059669", color: "#ffffff", fontSize: 14, fontWeight: 600,
            }}>
              Upload .ics file
            </div>
            <input
              id="icsInput" type="file" accept=".ics"
              style={{ display: "none" }}
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            />
          </div>
        )}

        {/* List View */}
        {loaded && view === "list" && (
          <div style={{ animation: "fadeSlide 0.4s ease" }}>
            <NextCollection event={nextEvent} />

            {/* Legend */}
            <div style={{
              display: "flex", gap: 8, flexWrap: "wrap", margin: "20px 0 16px",
              padding: "12px 16px", background: "#ffffff", borderRadius: 14,
              border: "1px solid #f3f4f6",
            }}>
              {binTypes.map((type) => {
                const style = getBinStyle(type);
                return (
                  <div key={type} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <div style={{ width: 10, height: 10, borderRadius: "50%", background: style.color }} />
                    <span style={{ fontSize: 12, color: "#6b7280" }}>
                      {style.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Upcoming */}
            <div style={{ fontSize: 14, fontWeight: 700, color: "#9ca3af", letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 12 }}>
              Upcoming
            </div>
            {upcoming.map((event, i) => (
              <EventRow key={`${event.dateStr}-${event.summary}-${i}`} event={event} index={i} />
            ))}
          </div>
        )}

        {/* Calendar View */}
        {loaded && view === "calendar" && (
          <div style={{ animation: "fadeSlide 0.4s ease", marginTop: 8 }}>
            {/* Legend */}
            <div style={{
              display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20,
              padding: "12px 16px", background: "#ffffff", borderRadius: 14,
              border: "1px solid #f3f4f6",
            }}>
              {binTypes.map((type) => {
                const style = getBinStyle(type);
                return (
                  <div key={type} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <div style={{ width: 10, height: 10, borderRadius: "50%", background: style.color }} />
                    <span style={{ fontSize: 12, color: "#6b7280" }}>{style.label}</span>
                  </div>
                );
              })}
            </div>
            {months.map((m) => (
              <MonthCalendar key={`${m.year}-${m.month}`} events={events} month={m.month} year={m.year} />
            ))}
          </div>
        )}

        {/* Footer */}
        <div style={{ textAlign: "center", padding: "32px 0", fontSize: 12, color: "#d1d5db" }}>
          Built for Ansgarstraße, Elmshorn
        </div>
      </div>
    </div>
  );
}
