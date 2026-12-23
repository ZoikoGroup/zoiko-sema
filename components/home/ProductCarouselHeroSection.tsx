"use client";
import Link from "next/link";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import MeetingMockup from "./MeetingMockup";

const carouselItems = [
  { title: "Follow-Ups", desc: "Turn decisions into action.", src: "/Home/hero/card-follow-ups.webp", href: "/client-call-follow-up" },
  { title: "Meetings", desc: "Meet with clarity.", src: "/Home/hero/card-meetings.webp", href: "/video-meetings" },
  { title: "AI Summaries", desc: "Capture what matters.", src: "/Home/hero/card-ai-summaries.webp", href: "/ai-meetings" },
  { title: "Sema Agent", desc: "AI with human oversight.", src: "/Home/hero/card-sema-agent.webp", href: "/sema-ai" },
  { title: "ZoikoTime", desc: "Connect work intelligence.", src: "/Home/hero/card-zoikotime.webp", href: "https://zoikotime.com/" },
];

const COUNT = carouselItems.length;

// Rendered twice so the carousel can wrap around without a visible jump.
const loopItems = [...carouselItems, ...carouselItems];

// Add your icon image URL to `iconUrl` — falls back to the shield SVG until you do.
const complianceBadges = [
  { label: "SOC 2", sub: "Type II", color: "#EF4444", iconUrl: "/Home/SOC.png" },
  { label: "ISO", sub: "27001", color: "#D97706", iconUrl: "/Home/ISO.png" },
  { label: "GDPR", sub: "Ready", color: "#3B82F6", iconUrl: "/Home/GDPR.png" },
  { label: "HIPAA", sub: "Eligible", color: "#8B5CF6", iconUrl: "/Home/HIPAA.png" },
  { label: "Global data", sub: "residency", color: "#06B6D4", iconUrl: "/Home/Global-data.png" },
];

function HeroCarousel() {
  // 0..COUNT; COUNT shows the duplicated set and looks identical to 0.
  const [index, setIndex] = useState(0);
  const [animate, setAnimate] = useState(true);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);

  // Move to the identical slide in the other set, then animate from there.
  const jumpThenSlide = useCallback((from: number, to: number) => {
    setAnimate(false);
    setIndex(from);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        setAnimate(true);
        setIndex(to);
      })
    );
  }, []);

  const next = useCallback(() => {
    if (index >= COUNT) jumpThenSlide(0, 1);
    else setIndex(index + 1);
  }, [index, jumpThenSlide]);

  const prev = useCallback(() => {
    if (index <= 0) jumpThenSlide(COUNT, COUNT - 1);
    else setIndex(index - 1);
  }, [index, jumpThenSlide]);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(next, 4500);
    return () => clearTimeout(timer);
  }, [paused, next]);

  const arrowClass =
    "absolute top-1/2 -translate-y-1/2 z-10 hidden sm:flex h-9 w-9 items-center justify-center rounded-full border border-[#6a70d6]/60 bg-[#34389a] text-white transition-colors hover:bg-[#4a50c4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Explore Zoiko Sema"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative mx-auto max-w-[1440px] px-5 sm:px-[66px]">
        <button type="button" aria-label="Previous slide" onClick={prev} className={`${arrowClass} left-[17px]`}>
          <ChevronLeft size={20} />
        </button>
        <button type="button" aria-label="Next slide" onClick={next} className={`${arrowClass} right-[17px]`}>
          <ChevronRight size={20} />
        </button>

        <div
          className="pch-viewport"
          onTouchStart={(e) => {
            touchX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            touchX.current = null;
            if (dx < -40) next();
            else if (dx > 40) prev();
          }}
        >
          <div
            className="pch-track"
            style={{ "--i": index, transition: animate ? undefined : "none" } as React.CSSProperties}
            onTransitionEnd={(e) => {
              if (e.target === e.currentTarget && index === COUNT) {
                setAnimate(false);
                setIndex(0);
                requestAnimationFrame(() => requestAnimationFrame(() => setAnimate(true)));
              }
            }}
          >
            {loopItems.map((item, i) => {
              const isCopy = i >= COUNT;
              return (
                <Link
                  key={i}
                  href={item.href}
                  aria-hidden={isCopy || undefined}
                  tabIndex={isCopy ? -1 : undefined}
                  onFocus={(e) => {
                    // Bring keyboard-focused cards into view.
                    if (!isCopy && e.currentTarget.matches(":focus-visible")) setIndex(i);
                  }}
                  className="pch-card group"
                >
                  <img
                    src={item.src}
                    alt=""
                    width={253}
                    height={188}
                    className="absolute inset-0 h-full w-full scale-[1.03] object-cover transition-transform duration-500 group-hover:scale-[1.08]"
                  />
                  <span className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(13,18,52,.8)_72%,#0d1234_100%)]" />
                  <span className="absolute inset-x-0 bottom-0 px-5 pb-[14px] text-white">
                    <span className="block text-[20px] xl:text-[22px] font-bold leading-[1.25]">{item.title}</span>
                    <span className="mt-[3px] block text-[14px] xl:text-[15px] leading-[1.4] text-white/90">{item.desc}</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-[10px] flex items-center justify-center">
        {carouselItems.map((item, i) => {
          const active = index % COUNT === i;
          return (
            <button
              key={item.title}
              type="button"
              aria-label={`Go to ${item.title}`}
              aria-current={active || undefined}
              onClick={() => setIndex(i)}
              className="flex h-6 items-center px-[7px]"
            >
              <span
                className={`block h-2 rounded-full transition-all duration-300 ${
                  active ? "w-8 bg-[#566dee]" : "w-2 bg-[#8f93d1]"
                }`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function ProductCarouselHeroSection() {
  return (
    <>
      <style>{`
        .pch-hero {
          background:
            radial-gradient(42% 60% at 42% 26%, rgba(67,62,190,.62), transparent 72%),
            radial-gradient(30% 45% at 102% 8%, rgba(72,64,200,.7), transparent 75%),
            radial-gradient(34% 40% at 104% 100%, rgba(66,60,185,.55), transparent 75%),
            linear-gradient(180deg, #121c4e 0%, #161e5c 55%, #1b1f68 100%);
        }

        /* ---- Carousel ---- */
        .pch-viewport { --n: 1.2; --gap: 11px; overflow: hidden; overflow: clip; border-radius: 12px; touch-action: pan-y; }
        @media (min-width: 640px)  { .pch-viewport { --n: 2; } }
        @media (min-width: 768px)  { .pch-viewport { --n: 3; } }
        @media (min-width: 1100px) { .pch-viewport { --n: 5; } }
        .pch-track {
          display: flex;
          gap: var(--gap);
          transform: translateX(calc(var(--i) * -1 * (100% + var(--gap)) / var(--n)));
          transition: transform .6s cubic-bezier(.22,1,.36,1);
        }
        .pch-card {
          position: relative;
          flex: 0 0 calc((100% + var(--gap)) / var(--n) - var(--gap));
          aspect-ratio: 253 / 188;
          overflow: hidden;
          border-radius: 12px;
          background: #0d1234;
        }
        .pch-card::after {
          content: "";
          position: absolute;
          inset: 0;
          border: 1px solid rgba(150,156,226,.75);
          border-radius: inherit;
          pointer-events: none;
          transition: border-color .3s ease;
        }
        .pch-card:hover::after { border-color: #fff; }
        .pch-card:focus-visible { outline: none; }
        .pch-card:focus-visible::after { border: 3px solid #fff; }

        .pch-badge { transition: transform .25s ease; }
        .pch-badge:hover { transform: translateY(-2px); }

        @media (prefers-reduced-motion: reduce) {
          .pch-track, .pch-card img { transition: none; }
          .pch-badge:hover { transform: none; }
        }
      `}</style>

      <section aria-label="Zoiko Sema introduction" className="pch-hero relative w-full overflow-hidden font-inter">
        <div className="relative pt-9 pb-12 sm:pb-16">
          <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-5 sm:px-[66px] lg:grid-cols-[minmax(0,1fr)_53%] lg:gap-8 xl:pl-[95px] xl:pr-[111px]">
            <div className="text-white">
              <p className="text-[16px] sm:text-[18px] leading-[1.5] text-[#d5d9f5]">
                AI-powered communications &amp; collaboration
              </p>
              <h1 className="mt-3 text-[clamp(34px,9.4vw,54px)] lg:text-[clamp(38px,3.75vw,54px)] font-bold leading-[1.06] tracking-[-0.03em]">
                Turn conversations <span className="block text-[#a3b1fa]">into action.</span>
              </h1>
              <p className="mt-6 max-w-[420px] text-[16px] sm:text-[18px] leading-[1.42] text-[#e3e6fa]">
                Bring meetings, messaging, calls, collaboration and governed AI together in one connected workspace.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:gap-[18px]">
                <Link
                  href="/start-free"
                  className="inline-flex h-[52px] items-center justify-center rounded-[10px] bg-[linear-gradient(90deg,#3457e8,#566dee)] px-8 text-[15px] font-semibold text-white transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:min-w-[150px] xl:w-[182px]"
                >
                  Start Free
                </Link>
                <Link
                  href="/get-a-demo"
                  className="inline-flex h-[52px] items-center justify-center gap-3 whitespace-nowrap rounded-[10px] border border-white/90 px-[22px] text-[15px] font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white">
                    <Play size={12} fill="currentColor" strokeWidth={0} />
                  </span>
                  See Sema in Action
                </Link>
              </div>
            </div>

            <MeetingMockup />
          </div>

          <div className="mt-9">
            <HeroCarousel />
          </div>

          {/* Trust / compliance bar — pill shape, label | divider | colored badge row */}
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 md:px-8 mt-10 sm:mt-16 md:mt-24 lg:mt-20">
            <div className="rounded-[28px] sm:rounded-full border border-[#535353] bg-[#0D1130] px-5 sm:px-6 md:px-8 py-6 sm:py-5 md:py-4 flex flex-col md:flex-row items-center gap-5 sm:gap-6 md:gap-8">
              {/* Left label */}
              <div className="text-center md:text-left flex-shrink-0">
                <p className="text-[13.5px] sm:text-[14px] font-bold text-white mb-1">
                  Built for trust.
                </p>
                <p className="text-[11px] sm:text-[12px] text-white/45 max-w-[280px] sm:max-w-none mx-auto md:mx-0">
                  Backed by enterprise-grade security, compliance, and data
                  residency.
                </p>
              </div>

              {/* Divider */}
              <div className="hidden md:block w-px h-10 bg-white/10 flex-shrink-0" />

              {/* Badges */}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-5 gap-y-4 sm:gap-x-6 sm:gap-y-5 md:gap-8">
                {complianceBadges.map((b, i) => (
                  <div key={i} className="pch-badge flex items-center gap-2 sm:gap-2.5">
                    <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center flex-shrink-0">
                      {b.iconUrl ? (
                        <img src={b.iconUrl} alt={b.label} className="w-[30px] h-[30px] sm:w-[34px] sm:h-[34px]" />
                      ) : (
                        <svg
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke={b.color}
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        </svg>
                      )}
                    </span>
                    <div className="text-left">
                      <p className="text-[11.5px] sm:text-[12.5px] font-semibold text-white leading-tight whitespace-nowrap">
                        {b.label}
                      </p>
                      <p className="text-[10px] sm:text-[10.5px] text-white/40 leading-tight whitespace-nowrap">
                        {b.sub}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
