"use client";

import { useId, useState } from "react";
import { User, Calendar, Cake, Heart, Flower2, Sparkles, Gift, ChevronDown } from "lucide-react";
import { useT } from "@/components/i18n/LocaleProvider";

interface Props {
  sevakName: string;
  dob: string;
  onSevakNameChange: (v: string) => void;
  onDobChange: (v: string) => void;
  variant?: "default" | "amber";
  // Opt-in only. When true, the Sevak Name + DOB inputs are hidden behind a
  // "This donation is in the memory/honor of someone..." checkbox instead of
  // always showing — many donors don't have this info and the extra fields
  // were adding friction. Defaults to false so any existing caller that
  // doesn't pass this prop keeps its exact current behavior unchanged.
  collapsible?: boolean;
  // Opt-in: the occasion toggle as a slim borderless row (no subtitle), for a grouped list of options.
  compact?: boolean;
  // Opt-in: replaces the fixed "Date of Birth" with an occasion picker (Birthday,
  // Wedding anniversary, Death anniversary, Other). The date field then asks for
  // the right date - date of birth, of the wedding, or of passing - and "Other"
  // lets the donor type their own occasion. Callers that don't pass
  // `onOccasionChange` keep the old Sevak Name + Date of Birth pair unchanged.
  occasion?: string;
  occasionNote?: string;
  onOccasionChange?: (v: string) => void;
  onOccasionNoteChange?: (v: string) => void;
  // Opt-in, for offerings of several units (Brick Seva: 5, 11, 108 bricks). With `units` above 1 the donor is
  // asked whether one name goes on every unit (the default) or each unit gets its own name.
  units?: number;
  unitLabel?: string; // singular, lower case: "brick"
  sameName?: boolean;
  onSameNameChange?: (v: boolean) => void;
  names?: string[];
  onNamesChange?: (v: string[]) => void;
  // Opt-in: the name is printed on the unit itself (Brick Seva: laser-engraved). Labels then say so, whatever occasion
  // is picked. Without it the name reads as an honour ("In honour of").
  printOnUnit?: string; // "brick"
  // Opt-in: an optional Gotram field inside the dedication.
  gotram?: string;
  onGotramChange?: (v: string) => void;
}

const OCCASIONS = [
  { value: "birthday", label: "Birthday", icon: Cake, name: "Whose birthday?", namePh: "Name of the person", date: "Date of birth" },
  { value: "wedding_anniversary", label: "Wedding anniversary", icon: Heart, name: "Names of the couple", namePh: "e.g. Ramesh & Lakshmi", date: "Date of wedding" },
  { value: "death_anniversary", label: "In memory", icon: Flower2, name: "In loving memory of", namePh: "Name of the departed soul", date: "Date of passing" },
  { value: "other", label: "Other occasion", icon: Sparkles, name: "Name for the dedication", namePh: "Who is this seva for?", date: "Date" },
] as const;

export default function DonorExtrasFields({
  sevakName,
  dob,
  onSevakNameChange,
  onDobChange,
  variant = "default",
  collapsible = false,
  occasion = "",
  occasionNote = "",
  onOccasionChange,
  onOccasionNoteChange,
  compact = false,
  units = 1,
  unitLabel = "brick",
  sameName = true,
  onSameNameChange,
  names = [],
  onNamesChange,
  printOnUnit,
  gotram = "",
  onGotramChange,
}: Props) {
  const t = useT();
  const [expanded, setExpanded] = useState(!collapsible || Boolean(sevakName || dob || occasion));
  const occasionMode = Boolean(onOccasionChange);
  const multi = units > 1 && Boolean(onSameNameChange && onNamesChange);
  const MAX_NAMES = 108;
  const nameRows = Math.min(units, MAX_NAMES);
  const picked = OCCASIONS.find((o) => o.value === occasion);
  const isAmber = variant === "amber";
  const uid = useId();

  const wrapperCls = isAmber
    ? "relative flex items-center rounded-lg border border-amber-300 bg-white/90 shadow-sm focus-within:border-amber-500 transition-colors"
    : "relative";
  const labelCls = isAmber
    ? "mb-1 block text-[11px] font-semibold text-amber-900"
    : "mb-1.5 block text-[13px] font-semibold text-ink/80";
  const iconCls = isAmber
    ? "pointer-events-none absolute left-3 h-4 w-4 text-amber-600/60"
    : "pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-vk-400";
  const inputCls = isAmber
    ? "h-10 w-full bg-transparent pl-9 pr-3 text-sm text-foreground outline-none placeholder:text-amber-800/50"
    : "vk-input pl-10";
  const checkboxLabelCls = isAmber
    ? "flex cursor-pointer items-start gap-2.5 text-sm text-amber-900"
    : "flex cursor-pointer items-start gap-2.5 text-[13px] font-medium leading-snug text-ink";
  const checkboxCls = isAmber
    ? "mt-0.5 h-4 w-4 shrink-0 rounded border-border text-primary focus:ring-primary"
    : "mt-0.5 h-4 w-4 shrink-0 rounded accent-vk-700";

  const today = new Date().toISOString().slice(0, 10);
  const OccasionIcon = picked?.icon ?? Gift;
  const pick = (next: string) => {
    onOccasionChange?.(next);
    // A different occasion means a different date; never carry it over. The name stays: it is typed first.
    onDobChange("");
    if (next !== "other") onOccasionNoteChange?.("");
  };

  // Several bricks and the dedication still closed: draw the eye to it, so names get put on the bricks.
  const nudge = multi && !expanded && !compact;
  const occasionFields = (
    <div className={compact ? "bg-white" : `rounded-2xl border transition-colors ${nudge ? "border-amber-400 bg-amber-50/70 shadow-[0_0_0_3px_rgba(251,191,36,0.25)]" : `bg-white ${expanded ? "border-vk-200" : "border-vk-100"}`}`}>
      <label className={`flex cursor-pointer items-center gap-3 px-3.5 ${compact ? "min-h-[48px] py-2" : "py-3"}`}>
        <span aria-hidden className={compact ? "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-vk-50 text-vk-600" : "hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-vk-50 text-vk-600 min-[360px]:flex"}>
          <Gift className="h-[18px] w-[18px]" />
        </span>
        <input
          type="checkbox"
          checked={expanded}
          onChange={(e) => {
            const on = e.target.checked;
            setExpanded(on);
            if (!on) {
              // Closing it clears everything, so nothing stale is ever submitted.
              onSevakNameChange("");
              onDobChange("");
              onOccasionChange?.("");
              onOccasionNoteChange?.("");
              onNamesChange?.([]);
              onSameNameChange?.(true);
              onGotramChange?.("");
            }
          }}
          role="switch"
          aria-checked={expanded}
          className="peer sr-only"
        />
        <span className="min-w-0 flex-1">
          <span className="block text-[14px] font-semibold leading-snug text-vk-900">{t("Dedicate this seva")}</span>
          {!compact && (nudge
            ? <span className="block text-[12px] font-semibold leading-snug text-amber-800">{t("Put a name on each of your {n} {unit}s, or one name on all", { n: String(units), unit: unitLabel })}</span>
            : <span className="block text-[12px] leading-snug text-ink/55">{t("Birthday, anniversary or in memory of a loved one")}</span>)}
        </span>
        <span aria-hidden className={`relative h-6 w-11 shrink-0 rounded-full ${nudge ? "animate-pulse bg-amber-200 ring-amber-400" : "bg-vk-100 ring-vk-200"} ring-1 transition-colors peer-checked:animate-none peer-checked:bg-vk-500 peer-checked:ring-vk-500 peer-focus-visible:ring-2 peer-focus-visible:ring-vk-500 peer-focus-visible:ring-offset-2 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5`} />
      </label>

      {expanded && (
      <div className="border-t border-vk-100 px-3.5 pb-3.5 pt-3">
      {/* Several units: one name for all of them, or a name for each. */}
      {multi && (
        <label className="mb-3 flex cursor-pointer items-start gap-2.5 rounded-xl bg-vk-50/70 px-3 py-2.5 text-[13px] font-medium leading-snug text-ink">
          <input
            type="checkbox"
            checked={sameName}
            onChange={(e) => onSameNameChange?.(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 rounded accent-vk-700"
          />
          <span>{t(printOnUnit ? "Print the same name on all {n} {unit}s" : "Use the same name on all {n} {unit}s", { n: String(units), unit: unitLabel })}</span>
        </label>
      )}

      {/* The name is asked first and is always open: no need to pick an occasion before typing it. */}
      {multi && !sameName ? (
        <div>
          <p className={labelCls}>{t(printOnUnit ? "Name to be printed on each {unit}" : "Name for each {unit}", { unit: unitLabel })}</p>
          <div data-lenis-prevent className="max-h-72 space-y-2 overflow-y-auto overscroll-contain pr-1">
            {Array.from({ length: nameRows }, (_, i) => (
              <div key={i} className={wrapperCls}>
                <span aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[12px] font-bold text-vk-500">{i + 1}</span>
                <input
                  type="text"
                  aria-label={t("Name for {unit} {n}", { unit: unitLabel, n: String(i + 1) })}
                  placeholder={t("Name for {unit} {n}", { unit: unitLabel, n: String(i + 1) })}
                  value={names[i] ?? ""}
                  onChange={(e) => {
                    const next = Array.from({ length: nameRows }, (_, k) => names[k] ?? "");
                    next[i] = e.target.value;
                    onNamesChange?.(next);
                  }}
                  className={`${inputCls} !pl-9`}
                />
              </div>
            ))}
          </div>
          {units > MAX_NAMES && <p className="mt-1.5 text-[12px] text-ink/55">{t("Names for the first {n} are collected here; the rest can be shared with the temple later.", { n: String(MAX_NAMES) })}</p>}
        </div>
      ) : (
      <div>
        <label htmlFor={`${uid}-sevak`} className={labelCls}>{t(printOnUnit ? (units > 1 && sameName ? "Name to be printed on every {unit}" : "Name to be printed on the {unit}") : (picked?.name ?? "In honour of"), { unit: printOnUnit || "" })}</label>
        <div className={wrapperCls}>
          <User className={iconCls} />
          <input
            id={`${uid}-sevak`}
            type="text"
            placeholder={t(printOnUnit ? "Name exactly as it should appear" : (picked?.namePh ?? "Name of the person or family"))}
            value={sevakName}
            onChange={(e) => onSevakNameChange(e.target.value)}
            className={inputCls}
          />
        </div>
      </div>
      )}

      {onGotramChange && (
        <div className="mt-3">
          <label htmlFor={`${uid}-gotram`} className={labelCls}>{t("Gotram")} <span className="font-normal text-ink/45">{t("(optional)")}</span></label>
          <input
            id={`${uid}-gotram`}
            type="text"
            maxLength={60}
            placeholder={t("e.g. Bharadwaja, Kashyapa")}
            value={gotram}
            onChange={(e) => onGotramChange(e.target.value)}
            className={`${inputCls} !pl-3.5`}
            autoComplete="off"
          />
          <p className="mt-1 text-[12px] text-ink/55">{t("Used when the sankalpa is taken in your family's name.")}</p>
        </div>
      )}

      <div className="mt-3">
        <label htmlFor={`${uid}-occasion`} className={labelCls}>{t("Occasion")} <span className="font-normal text-ink/45">{t("(optional)")}</span></label>
        <div className="relative">
          <OccasionIcon aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-vk-500" />
          <select
            id={`${uid}-occasion`}
            value={occasion}
            onChange={(e) => pick(e.target.value)}
            className={`vk-input cursor-pointer appearance-none !pl-10 !pr-10 ${occasion ? "text-ink" : "text-ink/50"}`}
          >
            <option value="">{t("Choose an occasion")}</option>
            {OCCASIONS.map((o) => (
              <option key={o.value} value={o.value}>{t(o.label)}</option>
            ))}
          </select>
          <ChevronDown aria-hidden className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-vk-500" />
        </div>
      </div>

      {picked && (
        <div className="mt-3 space-y-3 rounded-xl bg-vk-50/70 p-3">
          {occasion === "other" && (
            <div>
              <label htmlFor={`${uid}-occasion-note`} className={labelCls}>{t("What is the occasion?")} <span className="font-normal text-ink/45">{t("(optional)")}</span></label>
              <input
                id={`${uid}-occasion-note`}
                type="text"
                maxLength={80}
                placeholder={t("e.g. Housewarming, Graduation, New business")}
                value={occasionNote}
                onChange={(e) => onOccasionNoteChange?.(e.target.value)}
                className={`${inputCls} !pl-3.5`}
              />
            </div>
          )}
          <div>
            <label htmlFor={`${uid}-dob`} className={labelCls}>{t(picked.date)} <span className="font-normal text-ink/45">{t("(optional)")}</span></label>
            <div className={wrapperCls}>
              <Calendar className={iconCls} />
              <input
                id={`${uid}-dob`}
                type="date"
                max={occasion === "other" ? undefined : today}
                value={dob}
                onChange={(e) => onDobChange(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>
        </div>
      )}
      </div>
      )}
    </div>
  );

  const fields = occasionMode ? occasionFields : (
    <div className="grid gap-3 sm:grid-cols-2">
      <div>
        <label htmlFor={`${uid}-sevak`} className={labelCls}>
          {t("In honour of")} <span className="font-normal">{t("(optional)")}</span>
        </label>
        <div className={wrapperCls}>
          <User className={iconCls} />
          <input
            id={`${uid}-sevak`}
            type="text"
            placeholder={t("Name of the person or family")}
            value={sevakName}
            onChange={(e) => onSevakNameChange(e.target.value)}
            className={inputCls}
          />
        </div>
      </div>
      <div>
        <label htmlFor={`${uid}-dob`} className={labelCls}>
          {t("Date of Birth")} <span className="font-normal">{t("(optional)")}</span>
        </label>
        <div className={wrapperCls}>
          <Calendar className={iconCls} />
          <input
            id={`${uid}-dob`}
            type="date"
            value={dob}
            onChange={(e) => onDobChange(e.target.value)}
            className={inputCls}
          />
        </div>
      </div>
    </div>
  );

  if (!collapsible || occasionMode) return fields;

  return (
    <div className="space-y-3">
      <label className={checkboxLabelCls}>
        <input
          type="checkbox"
          checked={expanded}
          onChange={(e) => {
            const checked = e.target.checked;
            setExpanded(checked);
            if (!checked) {
              // Clear so an unchecked box never silently submits stale values.
              onSevakNameChange("");
              onDobChange("");
              onOccasionChange?.("");
              onOccasionNoteChange?.("");
            }
          }}
          className={checkboxCls}
        />
        <span>{t("This Donation is in the memory/honor of someone or performed on a specific occasion")}</span>
      </label>
      {expanded && fields}
    </div>
  );
}
