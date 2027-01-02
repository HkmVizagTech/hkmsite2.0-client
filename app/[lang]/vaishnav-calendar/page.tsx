"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  Moon,
  Sparkles,
  Star,
  ChevronLeft,
  ChevronRight,
  Clock,
  ArrowRight,
  List,
  CalendarDays,
  CalendarCheck,
} from "lucide-react";
import Link from "next/link";
import PageLayout from "@/components/PageLayout";
import Image from "next/image";
import SectionHeading from "@/components/site/SectionHeading";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  CALENDAR_YEARS,
  vaishnavaCalendar,
  getDatesForMonth,
  getNextUpcomingEvent,
  getEventsForDate,
  getUpcomingEvents,
  istToday,
  type VaishnavaDate,
  type VaishnavaDateType,
} from "@/lib/vaishnavaCalendarData";

/* ────────────────────────────────────────────────────────────
   Design tokens per event type
──────────────────────────────────────────────────────────── */
const typeConfig: Record<
  VaishnavaDateType,
  { badge: string; icon: typeof Moon; dot: string; text: string; softBg: string }
> = {
  Ekadashi: {
    badge: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
    icon: Moon,
    dot: "bg-blue-500",
    text: "text-blue-600 dark:text-blue-400",
    softBg: "bg-blue-500/10",
  },
  Festival: {
    badge: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
    icon: Sparkles,
    dot: "bg-amber-500",
    text: "text-amber-600 dark:text-amber-400",
    softBg: "bg-amber-500/10",
  },
  Appearance: {
    badge: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
    icon: Star,
    dot: "bg-green-500",
    text: "text-green-600 dark:text-green-400",
    softBg: "bg-green-500/10",
  },
  Disappearance: {
    badge: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",
    icon: Star,
    dot: "bg-purple-500",
    text: "text-purple-600 dark:text-purple-400",
    softBg: "bg-purple-500/10",
  },
  Observance: {
    badge: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
    icon: Star,
    dot: "bg-gray-400",
    text: "text-gray-500 dark:text-gray-400",
    softBg: "bg-gray-500/10",
  },
};

/** Solid hex per type — used for tinted calendar cells & legend swatches. */
const TYPE_HEX: Record<VaishnavaDateType, string> = {
  Ekadashi: "#3b82f6", // blue-500
  Festival: "#f59e0b", // amber-500
  Appearance: "#22c55e", // green-500
  Disappearance: "#a855f7", // purple-500
  Observance: "#9ca3af", // gray-400
};

/** Tinted background (gradient when 2+ types) + matching border for a day cell. */
function eventCellStyle(types: VaishnavaDateType[]): CSSProperties {
  const first = TYPE_HEX[types[0]] ?? TYPE_HEX.Observance;
  if (types.length === 1) {
    return { background: `${first}1f`, borderColor: `${first}55` };
  }
  const second = TYPE_HEX[types[1]] ?? first;
  return {
    background: `linear-gradient(135deg, ${first}26 0%, ${second}26 100%)`,
    borderColor: `${first}55`,
  };
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const WEEKDAYS_SHORT = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const TODAY = new Date();
const CURRENT_MONTH = TODAY.getMonth();
const FIRST_YEAR = CALENDAR_YEARS[0];
const LAST_YEAR = CALENDAR_YEARS[CALENDAR_YEARS.length - 1];
/** The year the page opens on: this year, if the calendar has it. */
const START_YEAR = Math.min(Math.max(TODAY.getFullYear(), FIRST_YEAR), LAST_YEAR);

const discoverCards = [
  { title: "Daily Schedule", subtitle: "Aarti timings & programs", href: "/daily-schedule", cta: "View Schedule" },
  { title: "Volunteer", subtitle: "Serve with us at the temple", href: "/volunteer", cta: "Join Now" },
  { title: "Subhojanam", subtitle: "Hospital prasadam seva", href: "/subhojanam", cta: "Learn More" },
  { title: "Anna Daan Seva", subtitle: "Feed the hungry", href: "/anna-daan-seva", cta: "Sponsor Now" },
  { title: "Contact Us", subtitle: "Visit, call, or write", href: "/contact", cta: "Get in Touch" },
  { title: "Donate", subtitle: "Support temple activities", href: "/donate", cta: "Donate Now" },
];

/* ────────────────────────────────────────────────────────────
   Helpers
──────────────────────────────────────────────────────────── */
const pad = (n: number) => String(n).padStart(2, "0");
const dateStrOf = (year: number, month: number, day: number) => `${year}-${pad(month + 1)}-${pad(day)}`;

/** A ready-to-save Google Calendar link for an all-day event. */
function googleCalendarUrl(e: { date: string; title: string; description?: string }) {
  const start = e.date.replace(/-/g, "");
  const end = new Date(`${e.date}T00:00:00Z`);
  end.setUTCDate(end.getUTCDate() + 1);
  const endStr = end.toISOString().slice(0, 10).replace(/-/g, "");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: e.title,
    dates: `${start}/${endStr}`,
    details: `${e.description ? e.description + "\n\n" : ""}Vaishnava Calendar, ISKCON Gambheeram Visakhapatnam`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/** Below lg the detail panel is hidden, so taps open a bottom sheet instead. */
function useIsCompactView() {
  const [isCompact, setIsCompact] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const update = () => setIsCompact(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return isCompact;
}

// Current time, ticking. Starts as null so the server-rendered HTML and the
// first client render match (the clock only starts in the browser).
function useNow(intervalMs = 1000) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

function Countdown({ targetDate }: { targetDate: string }) {
  const now = useNow(1000);
  const target = new Date(`${targetDate}T00:00:00`).getTime();
  const diff = now === null ? null : Math.max(0, target - now);

  const part = (fn: (d: number) => number) => (diff === null ? null : fn(diff));
  const days = part((d) => Math.floor(d / 86400000));
  const hours = part((d) => Math.floor((d % 86400000) / 3600000));
  const mins = part((d) => Math.floor((d % 3600000) / 60000));
  const secs = part((d) => Math.floor((d % 60000) / 1000));

  const units: { value: number | null; label: string }[] = [
    { value: days, label: "Days" },
    { value: hours, label: "Hours" },
    { value: mins, label: "Mins" },
    { value: secs, label: "Secs" },
  ];

  return (
    <div className="flex items-center gap-2">
      {units.map((u, i) => (
        <div key={u.label} className="flex items-center gap-2">
          <div className="flex flex-col items-center rounded-xl bg-white/10 px-2.5 py-1.5 backdrop-blur-sm ring-1 ring-white/15">
            <span className="font-heading text-lg font-bold leading-none text-white tabular-nums md:text-2xl">
              {u.value === null ? "--" : String(u.value).padStart(2, "0")}
            </span>
            <span className="mt-0.5 text-[8px] font-semibold uppercase tracking-widest text-white/60 md:text-[9px]">
              {u.label}
            </span>
          </div>
          {i < units.length - 1 && <span className="font-heading text-base text-white/40 md:text-lg">:</span>}
        </div>
      ))}
    </div>
  );
}

function EventTooltip({ event }: { event: VaishnavaDate }) {
  const config = typeConfig[event.type];
  const Icon = config.icon;
  return (
    <div className="w-56 space-y-1.5 p-0.5 text-left">
      <div className="flex items-center gap-2">
        <span className={`flex h-5 w-5 items-center justify-center rounded-md ${config.badge}`}>
          <Icon className="h-3 w-3" />
        </span>
        <span className={`text-[10px] font-bold uppercase tracking-wider ${config.text}`}>{event.type}</span>
        {event.completeFast ? (
          <span className="ml-auto text-[9px] font-semibold text-red-500">Full fast</span>
        ) : event.fast && event.type !== "Ekadashi" ? (
          <span className="ml-auto text-[9px] font-semibold text-orange-500">{event.fast}</span>
        ) : null}
      </div>
      <p className="text-xs font-semibold leading-snug text-foreground">{event.title}</p>
      {event.description && (
        <p className="line-clamp-3 text-[10px] leading-relaxed text-muted-foreground">{event.description}</p>
      )}
    </div>
  );
}

function EventCard({ event, index = 0 }: { event: VaishnavaDate; index?: number }) {
  const config = typeConfig[event.type];
  const Icon = config.icon;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      style={{ borderLeftColor: TYPE_HEX[event.type] }}
      className="rounded-xl border border-l-4 border-border/50 bg-card p-3.5 transition-all hover:shadow-md"
    >
      <div className="flex items-start gap-2.5">
        <div className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${config.badge}`}>
          <Icon className="h-3.5 w-3.5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-serif-display text-[0.98rem] font-semibold leading-snug text-foreground">{event.title}</p>
          {event.description && (
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{event.description}</p>
          )}
          <div className="mt-2 flex flex-wrap gap-1.5">
            <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${config.badge}`}>
              {event.type}
            </span>
            <FastBadge event={event} />
          </div>
          <BreakFast event={event} />
          <a
            href={googleCalendarUrl(event)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-vk-700 hover:text-vk-900"
          >
            <CalendarCheck className="h-3 w-3" /> Add to Google Calendar
          </a>
        </div>
      </div>
    </motion.div>
  );
}

/** Fasting for the day ("Fast until noon", "Complete fast, even from water"…). */
function FastBadge({ event }: { event: VaishnavaDate }) {
  if (!event.fast) return null;
  const tone = event.completeFast
    ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"
    : "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300";
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${tone}`}>
      <Clock className="h-2.5 w-2.5" />
      {event.fast}
    </span>
  );
}

/** Ekadashi break-fast (paranam) time, at Visakhapatnam's sunrise. */
function BreakFast({ event }: { event: VaishnavaDate }) {
  if (!event.breakFast) return null;
  return (
    <p className="mt-1.5 text-[11px] font-medium text-vk-700">
      {event.breakFast} <span className="font-normal text-muted-foreground">(Visakhapatnam)</span>
    </p>
  );
}

/* ────────────────────────────────────────────────────────────
   Compact upcoming-event row (day-panel fallback)
──────────────────────────────────────────────────────────── */
function UpcomingItem({ event, onClick }: { event: VaishnavaDate; onClick?: () => void }) {
  const config = typeConfig[event.type];
  const d = new Date(`${event.date}T00:00:00`);
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.();
        }
      }}
      className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl border border-border/50 bg-card p-2.5 text-left transition-all hover:border-primary/30 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className={`flex h-9 w-9 shrink-0 flex-col items-center justify-center rounded-lg ${config.softBg}`}>
        <span className="text-xs font-bold leading-none text-foreground">{d.getDate()}</span>
        <span className="mt-0.5 text-[8px] font-semibold uppercase tracking-wide text-muted-foreground">
          {d.toLocaleDateString("en-IN", { month: "short" })}
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-semibold text-foreground">{event.title}</p>
        <span className={`mt-1 inline-flex rounded-full px-1.5 py-0.5 text-[9px] font-medium ${config.badge}`}>
          {event.type}
        </span>
      </div>
      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/40" />
    </div>
  );
}

/** "No events on this day" note + the next upcoming events. */
function NoEventsFallback({
  events,
  onJump,
}: {
  events: VaishnavaDate[];
  onJump?: (dateStr: string) => void;
}) {
  return (
    <div>
      <div className="flex flex-col items-center justify-center py-4 text-center">
        <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-muted/50">
          <Calendar className="h-5 w-5 text-muted-foreground/50" />
        </div>
        <p className="text-xs font-medium text-muted-foreground">No notable events on this day</p>
      </div>
      {events.length > 0 ? (
        <div className="mt-2 border-t border-border/50 pt-3">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            Coming Up
          </p>
          <div className="space-y-2">
            {events.map((e) => (
              <UpcomingItem key={e.date + e.title} event={e} onClick={() => onJump?.(e.date)} />
            ))}
          </div>
        </div>
      ) : (
        <p className="mt-2 border-t border-border/50 pt-3 text-center text-[11px] text-muted-foreground/70">
          No more dates in this calendar — Hare Krishna! 🙏
        </p>
      )}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
   Day cell — tinted square, hover tooltip on desktop
──────────────────────────────────────────────────────────── */
interface DayCellProps {
  day: number;
  dateStr: string;
  allEvents: VaishnavaDate[];
  visibleEvents: VaishnavaDate[];
  dimmed: boolean;
  today: boolean;
  isSelected: boolean;
  showTooltip: boolean;
  onSelect: (dateStr: string) => void;
}

function DayCell({
  day,
  dateStr,
  allEvents,
  visibleEvents,
  dimmed,
  today,
  isSelected,
  showTooltip,
  onSelect,
}: DayCellProps) {
  const types = [...new Set(visibleEvents.map((e) => e.type))];
  const hasVisible = visibleEvents.length > 0;
  const hasAny = allEvents.length > 0;
  const hasCompleteFast = allEvents.some((e) => e.completeFast);

  const button = (
    <button
      onClick={() => onSelect(dateStr)}
      style={
        isSelected
          ? hasVisible
            ? { boxShadow: `0 0 0 2px ${TYPE_HEX[types[0]] ?? TYPE_HEX.Observance}55` }
            : undefined
          : hasVisible
            ? eventCellStyle(types)
            : undefined
      }
      className={`relative flex aspect-square w-full flex-col items-center justify-center rounded-xl border text-sm transition-all duration-200 ${
        isSelected
          ? "scale-105 border-vk-700 bg-vk-700 font-bold text-white shadow-md"
          : today
            ? "border-transparent bg-vk-50 font-bold text-vk-800 ring-2 ring-vk-500 ring-offset-1 ring-offset-background"
            : hasVisible
              ? "border font-semibold text-foreground hover:scale-105 hover:shadow-md"
              : dimmed
                ? "border-transparent text-muted-foreground/35"
                : "border-transparent text-muted-foreground hover:bg-vk-50"
      } ${hasVisible && !isSelected && !today ? (dimmed ? "opacity-50" : "") : ""}`}
      aria-label={`${day} ${MONTHS[parseInt(dateStr.slice(5, 7), 10) - 1]} ${dateStr.slice(0, 4)}${hasAny ? ", has events" : ""}`}
    >
      <span className="leading-none">{day}</span>
      {hasVisible && (
        <span className="mt-1 flex items-center gap-0.5" aria-hidden>
          {types.slice(0, 3).map((t) => (
            <span key={t} className="h-1 w-1 rounded-full" style={{ background: isSelected ? "#fff" : TYPE_HEX[t] }} />
          ))}
        </span>
      )}
      {hasCompleteFast && !isSelected && (
        <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-red-500/90" aria-hidden />
      )}
      {isSelected && <span className="sr-only">selected</span>}
    </button>
  );

  if (!showTooltip || allEvents.length === 0) return button;

  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side="top" className="p-2.5">
        <div className="space-y-2">
          {allEvents.map((e) => (
            <EventTooltip key={e.date + e.title} event={e} />
          ))}
        </div>
      </TooltipContent>
    </Tooltip>
  );
}

/* ────────────────────────────────────────────────────────────
   Page
──────────────────────────────────────────────────────────── */
export default function VaishnavCalendarPage() {
  const [selectedYear, setSelectedYear] = useState(START_YEAR);
  const [selectedMonth, setSelectedMonth] = useState(START_YEAR === TODAY.getFullYear() ? CURRENT_MONTH : 0);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [sheetDate, setSheetDate] = useState<string | null>(null);
  const [view, setView] = useState<"calendar" | "list">("calendar");
  const [typeFilter, setTypeFilter] = useState<VaishnavaDateType | "All">("All");

  const isCompact = useIsCompactView();
  const now = useNow(60000);
  const nextEvent = useMemo(() => getNextUpcomingEvent(), [now]);

  /** Everything in the selected year (for the hero counts). */
  const yearEvents = useMemo(() => vaishnavaCalendar.filter((e) => e.date.startsWith(`${selectedYear}-`)), [selectedYear]);

  const monthEvents = useMemo(() => getDatesForMonth(selectedYear, selectedMonth), [selectedYear, selectedMonth]);

  /** Step a month back or forward, across years, within the calendar. */
  const stepMonth = (delta: number) => {
    const at = selectedYear * 12 + selectedMonth + delta;
    const year = Math.floor(at / 12);
    if (year < FIRST_YEAR || year > LAST_YEAR) return;
    setSelectedYear(year);
    setSelectedMonth(at - year * 12);
    setSelectedDate(null);
  };
  const canStepBack = selectedYear > FIRST_YEAR || selectedMonth > 0;
  const canStepForward = selectedYear < LAST_YEAR || selectedMonth < 11;
  const changeYear = (year: number) => {
    if (year < FIRST_YEAR || year > LAST_YEAR) return;
    setSelectedYear(year);
    setSelectedMonth(year === TODAY.getFullYear() ? CURRENT_MONTH : 0);
    setSelectedDate(null);
  };

  const filteredMonthEvents = useMemo(
    () => (typeFilter === "All" ? monthEvents : monthEvents.filter((e) => e.type === typeFilter)),
    [monthEvents, typeFilter]
  );

  const selectedDateEvents = useMemo(
    () => (selectedDate ? getEventsForDate(selectedDate) : []),
    [selectedDate]
  );

  const sheetEvents = useMemo(
    () => (sheetDate ? getEventsForDate(sheetDate) : []),
    [sheetDate]
  );

  /** Fallback for the day panel: next upcoming events from today. */
  const panelUpcomingEvents = useMemo(() => getUpcomingEvents().slice(0, 4), []);

  /** Select a date from the fallback list (jumps the grid to its month). */
  const jumpToDate = (dateStr: string) => {
    setSelectedYear(parseInt(dateStr.slice(0, 4), 10));
    setSelectedMonth(parseInt(dateStr.slice(5, 7), 10) - 1);
    setSelectedDate(dateStr);
  };

  const calendarDays = useMemo(() => {
    const firstDay = new Date(selectedYear, selectedMonth, 1).getDay();
    const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
    const days: (number | null)[] = [];
    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let d = 1; d <= daysInMonth; d++) days.push(d);
    return days;
  }, [selectedYear, selectedMonth]);

  const isToday = (day: number) =>
    day === TODAY.getDate() && selectedMonth === TODAY.getMonth() && selectedYear === TODAY.getFullYear();

  const formatSelectedDate = () => {
    if (!selectedDate) {
      return new Date(istToday() + "T00:00:00").toLocaleDateString("en-IN", {
        weekday: "short", day: "numeric", month: "short", year: "numeric",
      });
    }
    return new Date(selectedDate + "T00:00:00").toLocaleDateString("en-IN", {
      weekday: "short", day: "numeric", month: "short", year: "numeric",
    });
  };

  const currentDateEvents = selectedDate
    ? selectedDateEvents
    : (() => {
        if (selectedMonth !== CURRENT_MONTH || selectedYear !== TODAY.getFullYear()) return [];
        return getEventsForDate(istToday());
      })();

  /** Desktop: toggle right-panel selection. Compact: open bottom sheet. */
  const handleDaySelect = (dateStr: string) => {
    if (isCompact) {
      setSheetDate(dateStr);
    } else {
      setSelectedDate((prev) => (prev === dateStr ? null : dateStr));
    }
  };

  /* Upcoming list view */
  const upcomingEvents = useMemo(() => {
    // The coming twelve months.
    const until = new Date(TODAY);
    until.setFullYear(until.getFullYear() + 1);
    const untilStr = `${until.getFullYear()}-${pad(until.getMonth() + 1)}-${pad(until.getDate())}`;
    return getUpcomingEvents()
      .filter((e) => e.date < untilStr)
      .filter((e) => typeFilter === "All" || e.type === typeFilter);
  }, [typeFilter]);


  return (
    <PageLayout>
      <div className="pt-[var(--header-h)]">
        {/* ── Hero: the title beside the day's deity darshan ───── */}
        <section className="relative overflow-hidden bg-gradient-to-b from-vk-50 to-white">
          <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-vk-200/40 blur-3xl" />
          <div className="vk-container relative grid items-center gap-10 py-10 md:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
            <div className="text-center lg:text-left">
              <nav aria-label="Breadcrumb" className="mb-5 inline-flex items-center gap-1.5 text-xs font-medium text-ink/55 md:text-[13px]">
                <Link href="/" className="transition-colors hover:text-vk-700">Home</Link>
                <ChevronRight className="h-3.5 w-3.5 opacity-60" />
                <span className="font-semibold text-vk-700" aria-current="page">Vaishnava Calendar</span>
              </nav>
              <div>
                <span className="vk-pill">Gaudiya Vaishnava Almanac</span>
              </div>
              <h1 className="vk-h1 mt-4 !text-[2.2rem] md:!text-[3.1rem]">Vaishnava Calendar {selectedYear}</h1>
              <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-ink/65 md:text-lg lg:mx-0">
                Ekadashis, festivals and appearance days by the ISKCON calendar, worked out for Visakhapatnam with local break-fast times, so you always know when to fast, feast and celebrate.
              </p>
              <div className="mx-auto mt-7 grid max-w-md grid-cols-3 gap-3 lg:mx-0">
                {[
                  { n: yearEvents.filter((e) => e.type === "Ekadashi").length, l: "Ekadashis" },
                  { n: yearEvents.filter((e) => e.type === "Festival").length, l: "Festivals" },
                  { n: yearEvents.filter((e) => e.type === "Appearance" || e.type === "Disappearance").length, l: "Acharya days" },
                ].map((x) => (
                  <div key={x.l} className="rounded-2xl border border-vk-100 bg-white px-3 py-3 text-center shadow-[0_14px_28px_-22px_rgba(30,58,138,0.5)]">
                    <div className="font-heading text-2xl font-extrabold text-vk-700">{x.n}</div>
                    <div className="text-[11px] font-medium text-ink/60">{x.l}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-sm lg:max-w-md">
              <div aria-hidden className="absolute -inset-3 translate-x-3 translate-y-3 rounded-[2rem] border border-vk-200" />
              <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-vk-100 shadow-[0_34px_70px_-38px_rgba(30,58,138,0.7)]">
                <Image
                  src="https://pub-32ade8e1209149f980ffe2aa4ddc6c99.r2.dev/media-library/1783677419371-1783677418690-DietyPhotos.jpeg"
                  alt="Sri Sri Radha Madan Mohan, Hare Krishna Vaikuntham, Visakhapatnam"
                  fill
                  priority
                  sizes="(min-width: 1024px) 420px, 90vw"
                  className="object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-vk-900/80 to-transparent p-5 pt-16">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-vk-200">Sri Sri Radha Madan Mohan</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Next-upcoming countdown card ────────────────── */}
        {nextEvent && (
          <section className="pb-2">
            <div className="vk-container">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15, duration: 0.6 }}
                className="relative isolate mx-auto max-w-4xl overflow-hidden rounded-3xl bg-gradient-to-br from-vk-600 via-vk-700 to-vk-900 p-5 md:p-7"
              >
                <div aria-hidden className="absolute -right-16 -top-16 -z-10 h-48 w-48 rounded-full bg-white/10" />
                <div className="flex flex-col items-center gap-5 md:flex-row md:justify-between">
                  <div className="text-center md:text-left">
                    <span className="vk-pill-light">
                      <CalendarDays className="h-3.5 w-3.5" /> Next Upcoming
                    </span>
                    <p className="mt-3 font-heading text-xl font-bold text-white md:text-2xl">
                      {nextEvent.title}
                    </p>
                    <p className="mt-1 text-sm text-white/70">
                      {new Date(`${nextEvent.date}T00:00:00`).toLocaleDateString("en-IN", {
                        weekday: "long", day: "numeric", month: "long",
                      })}
                      {nextEvent.fast && ` · ${nextEvent.fast}`}
                    </p>
                  </div>
                  <Countdown targetDate={nextEvent.date} />
                </div>
              </motion.div>
            </div>
          </section>
        )}

        {/* ── Main section ────────────────────────────────── */}
        <section className="pb-10 pt-6 md:pb-16 md:pt-10">
          <div className="vk-container max-w-6xl">
            {/* Toolbar: view switcher + type filter */}
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="inline-flex self-start rounded-xl border border-vk-100 bg-vk-50 p-1">
                {([
                  { key: "calendar" as const, label: "Calendar", icon: CalendarDays },
                  { key: "list" as const, label: "Upcoming", icon: List },
                ]).map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setView(key)}
                    aria-pressed={view === key}
                    className={`relative flex min-h-[40px] items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition-all ${
                      view === key
                        ? "bg-vk-700 text-white shadow-sm"
                        : "text-ink/60 hover:text-vk-700"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </button>
                ))}
              </div>

              {/* Type filter pills — scroll sideways on narrow phones */}
              <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-hide sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
                {(["All", "Ekadashi", "Festival", "Appearance", "Disappearance"] as const).map((t) => {
                  const active = typeFilter === t;
                  const dotClass = t === "All" ? "bg-vk-700" : typeConfig[t].dot;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTypeFilter(t)}
                      aria-pressed={active}
                      className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-all ${
                        active
                          ? "border-vk-700 bg-vk-100 text-vk-800"
                          : "border-vk-200 bg-white text-ink/65 hover:border-vk-400 hover:text-vk-700"
                      }`}
                    >
                      <span className={`h-2 w-2 rounded-full ${dotClass}`} />
                      {t}
                    </button>
                  );
                })}
              </div>
            </div>

          <AnimatePresence mode="wait">
            {view === "calendar" ? (
              <motion.div
                key="calendar"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                {/* ── 3-Panel Calendar Card ── */}
                <div className="vk-card overflow-hidden rounded-[1.75rem] shadow-[0_30px_60px_-40px_rgba(30,58,138,0.55)]">
                  <div className="flex flex-col lg:flex-row">
                    {/* Left: Month sidebar */}
                    <div className="hidden min-w-[210px] max-w-[210px] flex-col bg-gradient-to-b from-vk-700 to-vk-800 p-4 text-white lg:flex">
                      <div className="mb-3 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => changeYear(selectedYear - 1)}
                          disabled={selectedYear <= FIRST_YEAR}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-white/80 hover:bg-white/10 disabled:opacity-30"
                          aria-label="Previous year"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <h3 className="text-sm font-bold tracking-widest">{selectedYear}</h3>
                        <button
                          type="button"
                          onClick={() => changeYear(selectedYear + 1)}
                          disabled={selectedYear >= LAST_YEAR}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-white/80 hover:bg-white/10 disabled:opacity-30"
                          aria-label="Next year"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        {MONTHS.map((month, i) => {
                          const count = getDatesForMonth(selectedYear, i).length;
                          const isSelected = i === selectedMonth;
                          const isCurrent = i === CURRENT_MONTH && selectedYear === TODAY.getFullYear();
                          return (
                            <button
                              key={month}
                              onClick={() => { setSelectedMonth(i); setSelectedDate(null); }}
                              className={`relative flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-all ${
                                isSelected
                                  ? "bg-white/20 text-white"
                                  : "text-white/70 hover:bg-white/10 hover:text-white"
                              }`}
                            >
                              <span className="flex items-center gap-2">
                                {month}
                                {isCurrent && !isSelected && (
                                  <span className="h-1.5 w-1.5 rounded-full bg-vk-300" />
                                )}
                              </span>
                              {count > 0 && (
                                <span className={`text-[10px] font-bold ${isSelected ? "opacity-90" : "opacity-50"}`}>
                                  {count}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Mobile: month pills */}
                    <div className="bg-gradient-to-r from-vk-700 to-vk-800 p-3 lg:hidden">
                      <div className="overflow-x-auto scrollbar-hide">
                        <div className="flex min-w-max gap-1.5">
                          {CALENDAR_YEARS.map((year) => (
                            <button
                              key={year}
                              type="button"
                              onClick={() => changeYear(year)}
                              aria-pressed={year === selectedYear}
                              className={`min-h-[36px] whitespace-nowrap rounded-full border px-3 py-2 text-[13px] font-bold transition-all ${
                                year === selectedYear ? "border-white bg-white text-vk-800" : "border-white/30 text-white/70 hover:bg-white/10"
                              }`}
                            >
                              {year}
                            </button>
                          ))}
                          <span aria-hidden className="mx-1 w-px self-stretch bg-white/20" />
                          {MONTHS.map((month, i) => {
                            const isSelected = i === selectedMonth;
                            const isCurrent = i === CURRENT_MONTH && selectedYear === TODAY.getFullYear();
                            return (
                              <button
                                key={month}
                                onClick={() => { setSelectedMonth(i); setSelectedDate(null); }}
                                className={`relative min-h-[36px] whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-medium transition-all ${
                                  isSelected
                                    ? "bg-white/25 text-white"
                                    : "text-white/60 hover:bg-white/10 hover:text-white"
                                }`}
                              >
                                {month.slice(0, 3)}
                                {isCurrent && !isSelected && (
                                  <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-vk-300" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Center: grid */}
                    <div className="min-w-0 flex-1 p-3 sm:p-4 md:p-6 lg:border-r lg:border-vk-100">
                      {/* Month nav */}
                      <div className="mb-4 flex items-center justify-between">
                        <button
                          onClick={() => stepMonth(-1)}
                          disabled={!canStepBack}
                          className="flex h-10 w-10 items-center justify-center rounded-full border border-vk-200 bg-white text-vk-700 transition-colors hover:border-vk-700 hover:bg-vk-50 disabled:pointer-events-none disabled:opacity-30"
                          aria-label="Previous month"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <AnimatePresence mode="wait">
                          <motion.h2
                            key={`${selectedYear}-${selectedMonth}`}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.18 }}
                            className="font-serif-display text-xl font-semibold text-foreground md:text-[1.6rem]"
                          >
                            {MONTHS[selectedMonth]} {selectedYear}
                          </motion.h2>
                        </AnimatePresence>
                        <button
                          onClick={() => stepMonth(1)}
                          disabled={!canStepForward}
                          className="flex h-10 w-10 items-center justify-center rounded-full border border-vk-200 bg-white text-vk-700 transition-colors hover:border-vk-700 hover:bg-vk-50 disabled:pointer-events-none disabled:opacity-30"
                          aria-label="Next month"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>

                      {/* Weekday headers */}
                      <div className="mb-1.5 grid grid-cols-7 gap-1">
                        {WEEKDAYS_SHORT.map((day, i) => (
                          <div key={`wd-${i}`} className="py-1 text-center text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                            {day}
                          </div>
                        ))}
                      </div>

                      {/* Day cells */}
                      <TooltipProvider delayDuration={150} skipDelayDuration={50}>
                        <div className="grid grid-cols-7 gap-1">
                          {calendarDays.map((day, idx) => {
                            if (day === null) return <div key={`empty-${idx}`} className="aspect-square" />;

                            const dateStr = dateStrOf(selectedYear, selectedMonth, day);
                            const visibleEvents = filteredMonthEvents.filter((e) => e.date === dateStr);
                            const allEvents = getEventsForDate(dateStr);
                            const dimmed = typeFilter !== "All" && visibleEvents.length === 0 && allEvents.length > 0;

                            return (
                              <DayCell
                                key={day}
                                day={day}
                                dateStr={dateStr}
                                allEvents={allEvents}
                                visibleEvents={visibleEvents}
                                dimmed={dimmed}
                                today={isToday(day)}
                                isSelected={selectedDate === dateStr}
                                showTooltip={!isCompact}
                                onSelect={handleDaySelect}
                              />
                            );
                          })}
                        </div>
                      </TooltipProvider>

                      {/* Legend */}
                      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border/50 pt-3">
                        {([
                          ["Ekadashi", "#3b82f6"],
                          ["Festival", "#f59e0b"],
                          ["Appearance", "#22c55e"],
                          ["Disappearance", "#a855f7"],
                        ] as const).map(([type, hex]) => (
                          <div key={type} className="flex items-center gap-1.5">
                            <span
                              className="h-3 w-3 rounded-[4px] border"
                              style={{ background: `${hex}1f`, borderColor: `${hex}55` }}
                            />
                            <span className="text-[11px] text-muted-foreground">{type}</span>
                          </div>
                        ))}
                        <div className="flex items-center gap-1.5">
                          <span className="h-3 w-3 rounded-[4px] border-2 border-vk-500 bg-vk-50" />
                          <span className="text-[11px] text-muted-foreground">Today</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                          <span className="text-[11px] text-muted-foreground">Complete fast</span>
                        </div>
                      </div>

                      {/* Compact hint */}
                      <p className="mt-3 text-center text-[11px] text-muted-foreground/70 lg:hidden">
                        Tap a highlighted date to see its events
                      </p>
                    </div>

                    {/* Right: day detail panel (desktop only — mobile uses the bottom sheet) */}
                    <div className="hidden border-vk-100 bg-vk-50/50 p-4 md:p-6 lg:block lg:min-w-[300px] lg:max-w-[340px] lg:border-l lg:border-t-0">
                      <div className="mb-4 flex items-center justify-between">
                        <h3 className="font-serif-display text-base font-semibold text-foreground">{formatSelectedDate()}</h3>
                        {selectedDate && (
                          <button
                            onClick={() => setSelectedDate(null)}
                            className="min-h-[32px] rounded-full bg-white px-3 text-[11px] font-semibold uppercase tracking-wider text-vk-700 shadow-sm hover:bg-vk-100"
                          >
                            Today
                          </button>
                        )}
                      </div>

                      <AnimatePresence mode="wait">
                        <motion.div
                          key={selectedDate ?? "today"}
                          initial={{ opacity: 0, x: 8 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -8 }}
                          transition={{ duration: 0.2 }}
                        >
                          {currentDateEvents.length === 0 ? (
                            <NoEventsFallback events={panelUpcomingEvents} onJump={jumpToDate} />
                          ) : (
                            <div className="scrollbar-thin scrollbar-track-transparent scrollbar-thumb-primary/20 space-y-3 lg:max-h-[360px] lg:overflow-y-auto lg:pr-1">
                              {currentDateEvents.map((event, i) => (
                                <EventCard key={event.date + event.title} event={event} index={i} />
                              ))}
                            </div>
                          )}
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              /* ── Upcoming list view ── */
              <motion.div
                key="list"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="vk-card rounded-3xl p-3 sm:p-4 md:p-6"
              >
                {upcomingEvents.length === 0 ? (
                  <div className="py-12 text-center">
                    <CalendarCheck className="mx-auto h-10 w-10 text-muted-foreground/40" />
                    <p className="mt-3 text-sm text-muted-foreground">
                      No more dates in this calendar.
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground/70">Hare Krishna! 🙏</p>
                  </div>
                ) : (
                  <div className="relative space-y-2">
                    {/* timeline spine */}
                    <div className="absolute bottom-3 left-[27px] top-3 hidden w-px bg-border sm:block" />
                    {upcomingEvents.map((event, i) => {
                      const config = typeConfig[event.type];
                      const Icon = config.icon;
                      const d = new Date(`${event.date}T00:00:00`);
                      const dayName = d.toLocaleDateString("en-IN", { weekday: "short" });
                      const monthName = d.toLocaleDateString("en-IN", { month: "short" });
                      const isNext = nextEvent?.date === event.date && nextEvent?.title === event.title;
                      return (
                        <motion.div
                          key={event.date + event.title}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: Math.min(i * 0.03, 0.4) }}
                          className={`group relative flex items-start gap-3 rounded-xl border p-3 pl-3 transition-all sm:pl-11 hover:shadow-sm ${
                            isNext
                              ? "border-vk-300 bg-vk-50"
                              : "border-transparent hover:border-vk-100 hover:bg-vk-50/60"
                          }`}
                        >
                          {/* timeline node (desktop) */}
                          <div
                            className={`absolute left-[27px] top-1/2 hidden h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-4 ring-card sm:block ${
                              isNext ? "bg-primary" : config.dot
                            }`}
                          />
                          {/* date chip */}
                          <div className={`flex w-12 shrink-0 flex-col items-center rounded-lg py-1.5 ${config.softBg}`}>
                            <span className="font-heading text-base font-bold leading-none text-foreground">{d.getDate()}</span>
                            <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">
                              {monthName}
                            </span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                              <p className="text-sm font-semibold leading-snug text-foreground group-hover:text-primary transition-colors">
                                {event.title}
                              </p>
                              {isNext && (
                                <span className="rounded-full bg-primary/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-primary">
                                  Next
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 text-[11px] text-muted-foreground">{dayName}, {d.getFullYear()}</p>
                            {event.description && (
                              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                                {event.description}
                              </p>
                            )}
                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                              <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${config.badge}`}>
                                <Icon className="h-2.5 w-2.5" />{event.type}
                              </span>
                              <FastBadge event={event} />
                            </div>
                            <BreakFast event={event} />
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          </div>
        </section>

        {/* ── Discover Section ── */}
        <section className="vk-section vk-band">
          <div className="vk-container">
            <SectionHeading eyebrow="Explore" title="Discover ISKCON Gambheeram" subtitle="Learn more about what you can do." action={{ href: "/ekadashi", label: "Ekadashi dates & seva" }} />
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-6">
              {discoverCards.map((card, i) => (
                <motion.div
                  key={card.href}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link
                    href={card.href}
                    className="vk-card vk-card-hover group flex h-full flex-col p-4 md:p-5"
                  >
                    <h3 className="text-[15px] font-bold text-foreground transition-colors group-hover:text-vk-700">
                      {card.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 flex-1 text-[13px] leading-snug text-muted-foreground">{card.subtitle}</p>
                    <span className="mt-3 inline-flex items-center gap-1 text-[13px] font-semibold text-vk-500">
                      {card.cta}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* ── Mobile bottom sheet: day events ─────────────── */}
      <Sheet open={sheetDate !== null} onOpenChange={(open) => !open && setSheetDate(null)}>
        <SheetContent side="bottom" className="max-h-[75vh] overflow-y-auto rounded-t-2xl px-4 pb-8 pt-3">
          {/* drag handle */}
          <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-muted-foreground/25" />
          <SheetHeader className="mb-4 space-y-0 pb-3 text-left">
            <SheetTitle className="font-heading text-base font-bold text-foreground">
              {sheetDate
                ? new Date(sheetDate + "T00:00:00").toLocaleDateString("en-IN", {
                    weekday: "long", day: "numeric", month: "long", year: "numeric",
                  })
                : ""}
            </SheetTitle>
            <p className="text-xs text-muted-foreground">
              {sheetEvents.length > 0
                ? `${sheetEvents.length} observance${sheetEvents.length > 1 ? "s" : ""} on this day`
                : "No notable events on this day"}
            </p>
          </SheetHeader>
          {sheetEvents.length > 0 ? (
            <div className="space-y-3">
              {sheetEvents.map((event, i) => (
                <EventCard key={event.date + event.title} event={event} index={i} />
              ))}
            </div>
          ) : (
            <NoEventsFallback
              events={panelUpcomingEvents}
              onJump={(dateStr) => {
                setSheetDate(null);
                jumpToDate(dateStr);
              }}
            />
          )}
        </SheetContent>
      </Sheet>
    </PageLayout>
  );
}
