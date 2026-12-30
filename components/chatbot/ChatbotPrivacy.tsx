"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ArrowLeft, ChevronDown, ShieldCheck, X } from "lucide-react";
import { CONSENT_CONFIG, applicablePurposes, type CategoryConfig, type Purpose } from "./consent/config";
import { acceptAll, dismissBanner, rejectAll, saveChoices, type PurposeChoices } from "./consent/store";
import { useConsent } from "./consent/useConsent";

/**
 * Sema Guide privacy UI, per the Group cookie standard section 2:
 * ConsentNotice is the first layer (shown in the chat panel), and
 * PrivacyPreferences the second layer (opened from it or from the ⋯ menu).
 * Neither blocks the chat: no consent wall.
 */

// Equal prominence for approval and refusal: both use the same style.
const CHOICE_BTN =
  "inline-flex min-h-[40px] items-center justify-center whitespace-nowrap rounded-xl bg-[#2F2C80] px-3 text-[12.5px] font-semibold text-white transition hover:bg-[#26236B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F2C80]";
const SECONDARY_BTN =
  "inline-flex min-h-[40px] items-center justify-center whitespace-nowrap rounded-xl border border-[#2F2C80] bg-white px-3 text-[12.5px] font-semibold text-[#2F2C80] transition hover:bg-[#F4F4FB] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F2C80]";
const LINK = "font-semibold text-[#3B4BC8] underline underline-offset-2 hover:text-[#2F2C80]";

function PolicyLinks() {
  return (
    <>
      <a href={CONSENT_CONFIG.links.cookiePolicy} className={LINK}>
        Cookie Policy
      </a>
      <span aria-hidden> · </span>
      <a href={CONSENT_CONFIG.links.privacyPolicy} className={LINK}>
        Privacy Policy
      </a>
    </>
  );
}

// ---------------------------------------------------------------------------
// First layer

export function ConsentNotice({ onManage }: { onManage: () => void }) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className="rounded-2xl border border-[#E3E5EF] bg-white p-4 shadow-[0_4px_18px_rgba(31,35,64,0.08)]">
      <div className="flex items-start gap-2">
        <ShieldCheck className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#2F2C80]" aria-hidden />
        <h3 id={titleId} className="flex-1 text-[14px] font-semibold text-[#1F2340]">
          Your privacy matters
        </h3>
        <button
          type="button"
          onClick={dismissBanner}
          aria-label="Close without choosing. Optional cookies stay off."
          title="Close (optional cookies stay off)"
          className="-mr-1 -mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[#6B7085] transition hover:bg-[#F3F4F8]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#4B5068]">
        We use essential cookies and similar technologies to keep this website secure and functioning correctly. With your
        permission, we also use optional technologies to remember your preferences, understand how our website is used and,
        where applicable, personalise content and advertising.
      </p>
      <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#4B5068]">
        You can accept or reject optional cookies, choose your preferences, or change your choices at any time through Cookie
        Settings.
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" onClick={rejectAll} className={CHOICE_BTN}>
          Reject All Optional
        </button>
        <button type="button" onClick={acceptAll} className={CHOICE_BTN}>
          Accept All Optional
        </button>
        <button type="button" onClick={onManage} className={`${SECONDARY_BTN} col-span-2`}>
          Manage Preferences
        </button>
      </div>
      <p className="mt-2.5 text-[11.5px] text-[#6B7085]">
        <PolicyLinks />
      </p>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Second layer

export function PrivacyPreferences({ onClose }: { onClose: () => void }) {
  const consent = useConsent();
  const titleId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const applicable = applicablePurposes();
  const [draft, setDraft] = useState<PurposeChoices>(() => ({ ...consent.allowed }));

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const categories = CONSENT_CONFIG.categories.filter((c) => c.id === "necessary" || applicable.includes(c.id as Purpose));
  const current = consent.receipt;
  const finish = (action: () => void) => () => {
    action();
    onClose();
  };

  return (
    <section aria-labelledby={titleId} className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-2 border-b border-[#F0F1F6] px-4 py-3 sm:px-5">
        <button
          type="button"
          onClick={onClose}
          aria-label="Back to chat without saving"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-[#4B5068] transition hover:bg-[#F3F4F8]"
        >
          <ArrowLeft className="h-[18px] w-[18px]" />
        </button>
        <h3 id={titleId} ref={headingRef} tabIndex={-1} className="text-[15px] font-semibold text-[#1F2340] outline-none">
          Privacy &amp; Cookie Preferences
        </h3>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5">
        <p className="text-[12.5px] leading-relaxed text-[#4B5068]">
          Choose which optional technologies Sema Guide may use. Optional categories are off unless you switch them on, and you
          can change your mind at any time. See our <PolicyLinks /> for details.
        </p>

        {consent.gpc && (
          <p className="mt-3 rounded-xl border border-[#CFEBDD] bg-[#F1FAF5] px-3 py-2.5 text-[12px] leading-relaxed text-[#1F5138]">
            Your browser is sending a Global Privacy Control signal. We treat it as an opt-out of the sale or sharing of personal
            information and targeted advertising, so those categories stay off.
          </p>
        )}

        <ul className="mt-3 flex flex-col gap-2.5">
          {categories.map((category) => (
            <CategoryRow
              key={category.id}
              category={category}
              gpc={consent.gpc}
              checked={category.id === "necessary" ? true : draft[category.id as Purpose]}
              onChange={(value) => setDraft((d) => ({ ...d, [category.id]: value }))}
            />
          ))}
        </ul>

        {current && (
          <p className="mt-3 text-[11.5px] text-[#6B7085]">
            Your current choice ({describeStatus(current.status)}) was saved on {new Date(current.timestamp).toLocaleDateString()}{" "}
            and will be asked again after {new Date(current.expires).toLocaleDateString()}.
          </p>
        )}
      </div>

      <div className="grid shrink-0 grid-cols-2 gap-2 border-t border-[#F0F1F6] px-4 py-3 sm:px-5">
        <button type="button" onClick={finish(rejectAll)} className={CHOICE_BTN}>
          Reject All Optional
        </button>
        <button type="button" onClick={finish(acceptAll)} className={CHOICE_BTN}>
          Accept All Optional
        </button>
        <button type="button" onClick={finish(() => saveChoices(draft))} className={`${SECONDARY_BTN} col-span-2`}>
          Save My Preferences
        </button>
      </div>
    </section>
  );
}

function describeStatus(status: string): string {
  return status === "ACCEPTED" ? "all optional accepted" : status === "PARTIAL" ? "some optional accepted" : "optional rejected";
}

function CategoryRow({
  category,
  checked,
  gpc,
  onChange,
}: {
  category: CategoryConfig;
  checked: boolean;
  gpc: boolean;
  onChange: (value: boolean) => void;
}) {
  const [showDetails, setShowDetails] = useState(false);
  const labelId = useId();
  const descId = useId();
  const detailsId = useId();
  const necessary = category.id === "necessary";
  const gpcLocked = gpc && Boolean(category.restrictedByGpc);
  const on = checked && !gpcLocked;

  return (
    <li className="rounded-xl border border-[#E8E9F2] p-3.5">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h4 id={labelId} className="text-[13.5px] font-semibold text-[#1F2340]">
            {category.label}
          </h4>
          <p id={descId} className="mt-0.5 text-[12px] leading-relaxed text-[#4B5068]">
            {category.description}
            {gpcLocked && " Off because of your browser's Global Privacy Control signal."}
          </p>
        </div>
        {necessary ? (
          <span className="shrink-0 rounded-full bg-[#EEEEF9] px-2 py-0.5 text-[11px] font-semibold text-[#2F2C80]">Always active</span>
        ) : (
          <button
            type="button"
            role="switch"
            aria-checked={on}
            aria-labelledby={labelId}
            aria-describedby={descId}
            disabled={gpcLocked}
            onClick={() => onChange(!checked)}
            className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F2C80] disabled:cursor-not-allowed disabled:opacity-50 ${
              on ? "bg-[#2F2C80]" : "bg-[#C5CAD8]"
            }`}
          >
            <span className="sr-only">{on ? "On" : "Off"}</span>
            <span aria-hidden className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "left-[22px]" : "left-0.5"}`} />
          </button>
        )}
      </div>

      {category.technologies.length === 0 ? (
        <p className="mt-1.5 text-[11.5px] text-[#8A8FA3]">No technologies in this category are currently used by Sema Guide.</p>
      ) : (
        <>
          <button
            type="button"
            onClick={() => setShowDetails((s) => !s)}
            aria-expanded={showDetails}
            aria-controls={detailsId}
            className="mt-1.5 inline-flex items-center gap-1 text-[12px] font-semibold text-[#3B4BC8] hover:underline"
          >
            {showDetails ? "Hide" : "Show"} technologies ({category.technologies.length})
            <ChevronDown className={`h-3.5 w-3.5 transition ${showDetails ? "rotate-180" : ""}`} aria-hidden />
          </button>
          {showDetails && (
            <ul id={detailsId} className="mt-1.5 flex flex-col gap-1.5">
              {category.technologies.map((t) => (
                <li key={t.name} className="rounded-lg bg-[#F6F7FB] px-3 py-2 text-[11.5px] leading-relaxed text-[#4B5068]">
                  <p className="font-semibold text-[#1F2340]">{t.name}</p>
                  <p>{t.purpose}</p>
                  <p className="mt-0.5 text-[#8A8FA3]">
                    {t.provider} · {t.party} · {t.type} · {t.duration}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </li>
  );
}
