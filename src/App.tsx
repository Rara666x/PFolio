/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Mail,
  Linkedin,
  Github,
  ArrowUpRight,
  Menu,
  X,
  Check,
} from 'lucide-react';

const DESKTOP_BREAKPOINT = 1025;

interface NavItem {
  id: string;
  label: string;
  index: number;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'me', label: 'Me', index: 0 },
  { id: 'experience', label: 'Experience', index: 1 },
  { id: 'works', label: 'Works', index: 2 },
  { id: 'contact', label: 'Contact', index: 3 },
  { id: 'about', label: 'About', index: 4 },
];

interface ExperienceRole {
  meta: string;
  title: string;
  details: string;
  side: 'left' | 'right';
}

const EXPERIENCE_ROLES: ExperienceRole[] = [
  {
    meta: '01 / Foundation · 2018 — 2020',
    title: 'Internet Cafe Attendant',
    details:
      'Hardware diagnostics, local area network topology, terminal maintenance & foundational systems.',
    side: 'left',
  },
  {
    meta: '02 / Scale · 2020 — 2022',
    title: 'Ads Manager',
    details:
      'Paid customer acquisition, algorithmic budget distribution, CTR testing & real-time analytics.',
    side: 'right',
  },
  {
    meta: '03 / Visual Direction · 2022 — Present',
    title: 'Thumbnail Editor',
    details:
      'Visual psychology, composition theory, high-retention graphic hooks & color grading.',
    side: 'left',
  },
];

export default function App() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const [portraitFailed, setPortraitFailed] = useState(false);
  const [radarVisible, setRadarVisible] = useState(false);

  // Contact form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    details: '',
  });
  const [formSubmitted, setFormSubmitted] = useState(false);

  // Refs for horizontal smooth scroll
  const trackRef = useRef<HTMLDivElement>(null);
  const targetScrollRef = useRef(0);
  const isAnimatingRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const splatTimeoutRef = useRef<number | null>(null);
  const footerCardRef = useRef<HTMLDivElement>(null);
  const radarSectionRef = useRef<HTMLDivElement>(null);

  const isDesktop = () => window.innerWidth >= DESKTOP_BREAKPOINT;

  // Trigger hero 90s splat & absorb pop
  const triggerSplatEffect = useCallback(() => {
    const palette = ['#39FF14', '#FF7F00', '#00FFFF', '#FF00FF'];
    const splatBlobs = document.querySelectorAll<SVGPathElement>('.hero-splat-blob');
    const letters = document.querySelectorAll<SVGTSpanElement>('.hero-letter');

    splatBlobs.forEach((blob, idx) => {
      const color = palette[idx % palette.length];
      blob.setAttribute('fill', color);
      blob.classList.remove('splat-blob-anim');
      void blob.getBoundingClientRect();
      blob.classList.add('splat-blob-anim');
    });

    letters.forEach((letter, idx) => {
      const color = palette[idx % palette.length];
      letter.style.setProperty('--splat-color', color);
      letter.classList.remove('splat-absorb-anim');
      void letter.getBoundingClientRect();
      letter.classList.add('splat-absorb-anim');
    });

    if (splatTimeoutRef.current) {
      window.clearTimeout(splatTimeoutRef.current);
    }
    splatTimeoutRef.current = window.setTimeout(() => {
      letters.forEach((l) => l.classList.remove('splat-absorb-anim'));
      splatBlobs.forEach((b) => b.classList.remove('splat-blob-anim'));
    }, 2600);
  }, []);

  // Smooth horizontal scroll animator for Computers (> 1024px)
  const animateScroll = useCallback(() => {
    const track = trackRef.current;
    if (!track || !isDesktop()) {
      isAnimatingRef.current = false;
      return;
    }

    const diff = targetScrollRef.current - track.scrollLeft;
    if (Math.abs(diff) > 0.5) {
      track.scrollLeft += diff * 0.14;
      rafRef.current = window.requestAnimationFrame(animateScroll);
    } else {
      track.scrollLeft = targetScrollRef.current;
      isAnimatingRef.current = false;
    }
  }, []);

  const scrollToHorizontalX = useCallback(
    (x: number) => {
      const track = trackRef.current;
      if (!track) return;
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      targetScrollRef.current = Math.max(0, Math.min(x, maxScroll));
      if (!isAnimatingRef.current) {
        isAnimatingRef.current = true;
        rafRef.current = window.requestAnimationFrame(animateScroll);
      }
    },
    [animateScroll]
  );

  // Navigate to any section cleanly across Phones, Tablets, and Computers
  const navigateToSection = useCallback(
    (index: number, sectionId: string) => {
      setIsMobileMenuOpen(false);
      setActiveIndex(index);

      if (index === 0) {
        triggerSplatEffect();
      }

      if (isDesktop()) {
        scrollToHorizontalX(index * window.innerWidth);
      } else {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    },
    [scrollToHorizontalX, triggerSplatEffect]
  );

  // Auto-trigger splat once on mount
  useEffect(() => {
    const timer = window.setTimeout(triggerSplatEffect, 650);
    return () => {
      window.clearTimeout(timer);
      if (splatTimeoutRef.current) window.clearTimeout(splatTimeoutRef.current);
    };
  }, [triggerSplatEffect]);

  // Horizontal wheel, keyboard arrows, resize, and desktop progress tracking
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const updateDesktopProgress = () => {
      if (!isDesktop()) return;
      const maxScroll = Math.max(1, track.scrollWidth - track.clientWidth);
      const pct = Math.min(100, Math.max(0, (track.scrollLeft / maxScroll) * 100));
      setScrollProgress(pct);
      const idx = Math.round(track.scrollLeft / window.innerWidth);
      setActiveIndex(Math.min(NAV_ITEMS.length - 1, Math.max(0, idx)));
    };

    const handleWheel = (e: WheelEvent) => {
      if (!isDesktop()) return;

      // Allow inner vertical scroll containers (like a tall card on a shorter laptop)
      let node = e.target as HTMLElement | null;
      while (node && node !== track) {
        if (node.scrollHeight > node.clientHeight + 2) {
          const overflowY = window.getComputedStyle(node).overflowY;
          if (overflowY === 'auto' || overflowY === 'scroll') {
            const goingUp = e.deltaY < 0;
            const goingDown = e.deltaY > 0;
            const atTop = node.scrollTop <= 0;
            const atBottom = node.scrollTop + node.clientHeight >= node.scrollHeight - 2;
            if ((goingUp && !atTop) || (goingDown && !atBottom)) {
              return;
            }
          }
        }
        node = node.parentElement;
      }

      // Convert vertical wheel motion to smooth horizontal scroll; let native horizontal trackpad pass naturally
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        scrollToHorizontalX(targetScrollRef.current + e.deltaY * 1.35);
      }
    };

    const handleTrackScroll = () => {
      if (!isDesktop()) return;
      if (!isAnimatingRef.current) {
        targetScrollRef.current = track.scrollLeft;
      }
      updateDesktopProgress();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMobileMenuOpen(false);
        return;
      }

      if (!isDesktop()) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      const currentIdx = Math.round(track.scrollLeft / window.innerWidth);
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const nextIdx = Math.min(NAV_ITEMS.length - 1, currentIdx + 1);
        scrollToHorizontalX(nextIdx * window.innerWidth);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prevIdx = Math.max(0, currentIdx - 1);
        scrollToHorizontalX(prevIdx * window.innerWidth);
      }
    };

    const handleResize = () => {
      if (window.innerWidth > 640) {
        setIsMobileMenuOpen(false);
      }
      if (isDesktop()) {
        const idx = Math.round(track.scrollLeft / Math.max(1, window.innerWidth));
        const clamped = Math.min(NAV_ITEMS.length - 1, Math.max(0, idx));
        track.scrollLeft = clamped * window.innerWidth;
        targetScrollRef.current = track.scrollLeft;
        updateDesktopProgress();
      } else {
        isAnimatingRef.current = false;
        track.scrollLeft = 0;
        targetScrollRef.current = 0;
      }
    };

    track.addEventListener('wheel', handleWheel, { passive: false });
    track.addEventListener('scroll', handleTrackScroll, { passive: true });
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);

    updateDesktopProgress();

    return () => {
      track.removeEventListener('wheel', handleWheel);
      track.removeEventListener('scroll', handleTrackScroll);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [scrollToHorizontalX]);

  // Active nav tracking for Tablets & Cellphones (vertical scrolling)
  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      Boolean
    ) as HTMLElement[];

    const observer = new IntersectionObserver(
      (entries) => {
        if (isDesktop()) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-index'));
            if (!Number.isNaN(idx)) setActiveIndex(idx);
          }
        });
      },
      { threshold: 0.35 }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  // Radar chart draw-in observer
  useEffect(() => {
    const node = radarSectionRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setRadarVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Magnetic Wireframe Parallax on SKILLS card (Desktop pointer only)
  useEffect(() => {
    const container = footerCardRef.current;
    if (!container) return;

    const letterNodes = Array.from(
      container.querySelectorAll<SVGTSpanElement>('.footer-parallax-letter')
    );

    const states = letterNodes.map((node) => ({
      node,
      speed: parseFloat(node.getAttribute('data-parallax-speed') || '0.025'),
      cx: 0,
      cy: 0,
      tx: 0,
      ty: 0,
    }));

    const onMove = (e: MouseEvent) => {
      if (!isDesktop()) return;
      const rect = container.getBoundingClientRect();
      const nx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const ny = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      states.forEach((s) => {
        s.tx = nx * rect.width * 0.55 * s.speed;
        s.ty = ny * rect.height * 0.55 * s.speed;
      });
    };

    const onLeave = () => {
      states.forEach((s) => {
        s.tx = 0;
        s.ty = 0;
      });
    };

    container.addEventListener('mousemove', onMove);
    container.addEventListener('mouseleave', onLeave);

    let frameId = 0;
    const loop = () => {
      states.forEach((s) => {
        s.cx += (s.tx - s.cx) * 0.09;
        s.cy += (s.ty - s.cy) * 0.09;
        if (Math.abs(s.cx) > 0.02 || Math.abs(s.cy) > 0.02 || s.tx !== 0 || s.ty !== 0) {
          s.node.style.transform = `translate(${s.cx.toFixed(2)}px, ${s.cy.toFixed(2)}px)`;
        }
      });
      frameId = window.requestAnimationFrame(loop);
    };
    frameId = window.requestAnimationFrame(loop);

    return () => {
      container.removeEventListener('mousemove', onMove);
      container.removeEventListener('mouseleave', onLeave);
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  // Contact form completion percentage
  const filledFields = [formData.name, formData.email, formData.details].filter(
    (v) => v.trim().length > 0
  ).length;
  const formProgress = (filledFields / 3) * 100;

  const handleCopyEmail = (e: React.MouseEvent) => {
    e.preventDefault();
    navigator.clipboard?.writeText('lapeciros.jomari28@gmail.com');
    setEmailCopied(true);
    window.setTimeout(() => setEmailCopied(false), 2000);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (filledFields < 3) return;
    setFormSubmitted(true);
  };

  return (
    <div className="relative w-full min-h-full lg:h-full bg-[#F8F9FB] text-[#0A0A0A] selection:bg-neutral-300 selection:text-black">
      {/* Fixed Top Navigation */}
      <header className="fixed top-0 left-0 right-0 h-[var(--nav-height)] px-5 sm:px-8 lg:px-10 flex items-center justify-between bg-white/90 backdrop-blur-md border-b border-black/5 z-50">
        <a
          href="#me"
          onClick={(e) => {
            e.preventDefault();
            navigateToSection(0, 'me');
          }}
          className="text-xs sm:text-sm font-bold tracking-tight text-black whitespace-nowrap"
        >
          Web Designer &amp; Creative Designer
        </a>

        {/* Desktop & Tablet Navigation Links (> 640px) */}
        <nav className="hidden sm:flex items-center gap-5 lg:gap-7" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateToSection(item.index, item.id)}
              className={`text-sm font-semibold transition-colors cursor-pointer ${
                activeIndex === item.index
                  ? 'text-black'
                  : 'text-slate-500 hover:text-black'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Cellphone Hamburger Button (<= 640px) */}
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          className="sm:hidden w-10 h-10 rounded-xl border border-slate-200 bg-white flex items-center justify-center text-black cursor-pointer"
          aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isMobileMenuOpen}
        >
          {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Cellphone Drawer Backdrop */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-slate-950/35 z-40 sm:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Cellphone Slide-in Navigation Drawer */}
      <aside
        className={`fixed top-[var(--nav-height)] right-0 w-[min(270px,80vw)] h-[calc(100dvh-var(--nav-height))] bg-white border-l border-slate-200 z-50 sm:hidden flex flex-col px-6 py-8 gap-5 shadow-2xl transition-transform duration-300 ease-out ${
          isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-label="Mobile Navigation"
      >
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => navigateToSection(item.index, item.id)}
            className={`text-left text-xl font-black tracking-tight transition-colors ${
              activeIndex === item.index ? 'text-black' : 'text-slate-400 hover:text-black'
            }`}
          >
            {item.label}
          </button>
        ))}
      </aside>

      {/* Main Scroll Track: Horizontal Flex on Computers (>= 1025px), Vertical Stack on Tablets & Phones */}
      <main
        ref={trackRef}
        id="main-wrapper"
        className="no-scrollbar flex flex-col w-full h-auto min-[1025px]:flex-row min-[1025px]:w-screen min-[1025px]:h-dvh min-[1025px]:overflow-x-auto min-[1025px]:overflow-y-hidden"
      >
        {/* ================= PANEL 1: ME (HERO) ================= */}
        <section
          id="me"
          data-index="0"
          className="w-full min-h-[92dvh] sm:min-h-dvh min-[1025px]:w-screen min-[1025px]:h-dvh min-[1025px]:shrink-0 bg-white relative flex flex-col justify-center items-center px-5 sm:px-10 lg:px-14 pt-[calc(var(--nav-height)+24px)] pb-12 overflow-hidden"
        >
          <div className="w-full max-w-[1320px] flex flex-col min-[1025px]:flex-row items-center justify-center gap-8 sm:gap-10 min-[1025px]:gap-14">
            {/* Rounded Portrait Frame */}
            <div className="relative shrink-0 w-[min(220px,62vw)] sm:w-[230px] min-[1025px]:w-[clamp(185px,17vw,260px)] aspect-[3/4]">
              <svg
                className="absolute inset-0 w-full h-full z-20 pointer-events-none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect width="100%" height="100%" rx="18" className="svg-scrub-shape" />
              </svg>
              <div className="relative w-full h-full rounded-[18px] overflow-hidden bg-neutral-50 flex flex-col items-center justify-center border border-black/10">
                {!portraitFailed ? (
                  <img
                    src="/profile.jpg"
                    alt="Jomari Portrait"
                    onError={() => setPortraitFailed(true)}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-center px-4 select-none">
                    <span className="text-3xl font-black tracking-tighter text-neutral-900">
                      JL
                    </span>
                    <span className="mt-1 font-mono text-[10px] uppercase tracking-widest text-neutral-400">
                      Add /public/profile.jpg
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Outlined JOMARI© Wordmark with Splat Blobs */}
            <svg
              viewBox="0 0 740 220"
              className="w-full max-w-[340px] sm:max-w-[600px] min-[1025px]:max-w-[920px] h-auto select-none pointer-events-none overflow-visible"
              role="img"
              aria-label="JOMARI"
            >
              <g className="pointer-events-none">
                <path
                  className="hero-splat-blob"
                  d="M45,70 C65,60 75,80 70,100 C85,105 80,130 65,140 C55,153 30,150 25,130 C15,120 18,90 35,80 Z"
                  fill="#39FF14"
                  style={{ transform: 'scale(0)', transformBox: 'fill-box', transformOrigin: 'center' }}
                />
                <path
                  className="hero-splat-blob"
                  d="M140,60 C165,55 185,75 180,100 C195,110 195,135 175,150 C155,163 120,160 110,140 C95,130 95,100 115,80 Z"
                  fill="#FF7F00"
                  style={{ transform: 'scale(0)', transformBox: 'fill-box', transformOrigin: 'center' }}
                />
                <path
                  className="hero-splat-blob"
                  d="M255,55 C285,50 315,70 310,100 C330,110 325,145 300,160 C270,170 235,165 215,150 C195,135 190,100 210,75 Z"
                  fill="#00FFFF"
                  style={{ transform: 'scale(0)', transformBox: 'fill-box', transformOrigin: 'center' }}
                />
                <path
                  className="hero-splat-blob"
                  d="M380,60 C405,55 425,75 420,100 C440,110 435,140 415,155 C395,165 365,163 350,145 C335,130 340,95 355,75 Z"
                  fill="#FF00FF"
                  style={{ transform: 'scale(0)', transformBox: 'fill-box', transformOrigin: 'center' }}
                />
                <path
                  className="hero-splat-blob"
                  d="M495,60 C520,55 540,75 535,100 C555,113 550,143 530,155 C510,167 480,163 465,145 C450,130 450,100 470,77 Z"
                  fill="#39FF14"
                  style={{ transform: 'scale(0)', transformBox: 'fill-box', transformOrigin: 'center' }}
                />
                <path
                  className="hero-splat-blob"
                  d="M585,60 C605,60 618,80 615,100 C625,115 622,140 605,155 C590,165 570,163 560,145 C550,130 555,100 570,80 Z"
                  fill="#FF7F00"
                  style={{ transform: 'scale(0)', transformBox: 'fill-box', transformOrigin: 'center' }}
                />
                <path
                  className="hero-splat-blob"
                  d="M655,30 C675,25 690,40 685,60 C695,70 690,90 675,100 C660,107 640,103 630,90 C620,77 625,55 635,40 Z"
                  fill="#00FFFF"
                  style={{ transform: 'scale(0)', transformBox: 'fill-box', transformOrigin: 'center' }}
                />
              </g>

              <text
                x="370"
                y="158"
                textAnchor="middle"
                style={{
                  fontFamily: '"Inter", system-ui, -apple-system, sans-serif',
                  fontSize: '132px',
                  fontWeight: 900,
                  letterSpacing: '-0.05em',
                }}
              >
                <tspan className="hero-letter svg-scrub-text" style={{ '--i': 0 } as React.CSSProperties}>J</tspan>
                <tspan className="hero-letter svg-scrub-text" style={{ '--i': 1 } as React.CSSProperties}>O</tspan>
                <tspan className="hero-letter svg-scrub-text" style={{ '--i': 2 } as React.CSSProperties}>M</tspan>
                <tspan className="hero-letter svg-scrub-text" style={{ '--i': 3 } as React.CSSProperties}>A</tspan>
                <tspan className="hero-letter svg-scrub-text" style={{ '--i': 4 } as React.CSSProperties}>R</tspan>
                <tspan className="hero-letter svg-scrub-text" style={{ '--i': 5 } as React.CSSProperties}>I</tspan>
                <tspan
                  fontSize="44px"
                  dy="-78px"
                  dx="4px"
                  className="hero-letter svg-scrub-text"
                  style={{ '--i': 6 } as React.CSSProperties}
                >
                  ©
                </tspan>
              </text>
            </svg>
          </div>

          <p className="hidden min-[1025px]:block absolute bottom-6 right-12 font-mono text-[11px] uppercase tracking-widest text-slate-400">
            Scroll or use &larr; &rarr; keys
          </p>
        </section>

        {/* ================= PANEL 2: EXPERIENCE ================= */}
        <section
          id="experience"
          data-index="1"
          className="w-full min-[1025px]:w-screen min-[1025px]:h-dvh min-[1025px]:shrink-0 bg-white relative flex flex-col justify-between px-5 sm:px-10 lg:px-14 pt-[calc(var(--nav-height)+24px)] pb-14 min-[1025px]:pb-10 min-[1025px]:overflow-y-auto"
        >
          {/* Section Header */}
          <div className="w-full max-w-[1280px] mx-auto mb-8 min-[1025px]:mb-4">
            <span className="block font-mono text-[11px] uppercase tracking-widest text-slate-400">
              02 / Architecture
            </span>
            <h2 className="text-sm font-black uppercase tracking-tight text-black">
              Experience
            </h2>
          </div>

          {/* Swiss Timeline: Left-rail on Cellphones, Centered Alternating on Tablets & Computers */}
          <div className="relative w-full max-w-[1220px] mx-auto flex-1 flex flex-col justify-evenly gap-10 sm:gap-12 min-[1025px]:gap-6 pl-7 sm:pl-0">
            {/* Spine Line */}
            <div
              className="absolute top-0 bottom-0 left-[5px] sm:left-1/2 sm:-translate-x-1/2 w-px bg-black"
              aria-hidden="true"
            />

            {EXPERIENCE_ROLES.map((role) => {
              const isLeft = role.side === 'left';
              return (
                <div
                  key={role.title}
                  className="relative sm:grid sm:grid-cols-[1fr_24px_1fr] sm:items-center sm:gap-8 lg:gap-12"
                >
                  {/* Left Column (shown on desktop/tablet if left, always shown on phone) */}
                  <div
                    className={
                      isLeft
                        ? 'text-left sm:text-right flex flex-col items-start sm:items-end'
                        : 'hidden sm:block'
                    }
                  >
                    {isLeft && (
                      <>
                        <p className="font-mono text-[11px] uppercase tracking-widest text-slate-400 mb-1.5">
                          {role.meta}
                        </p>
                        <h3 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-black uppercase tracking-tighter leading-[0.94] text-black mb-2.5">
                          {role.title}
                        </h3>
                        <p className="font-mono text-[11px] sm:text-xs uppercase leading-relaxed text-slate-500 max-w-md">
                          {role.details}
                        </p>
                      </>
                    )}
                  </div>

                  {/* Timeline Dot */}
                  <span
                    className="absolute -left-[26px] top-1.5 sm:static sm:justify-self-center w-2.5 h-2.5 rounded-full bg-black ring-4 ring-white z-10"
                    aria-hidden="true"
                  />

                  {/* Right Column */}
                  <div
                    className={
                      !isLeft
                        ? 'text-left flex flex-col items-start'
                        : 'hidden sm:block'
                    }
                  >
                    {!isLeft && (
                      <>
                        <p className="font-mono text-[11px] uppercase tracking-widest text-slate-400 mb-1.5">
                          {role.meta}
                        </p>
                        <h3 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-black uppercase tracking-tighter leading-[0.94] text-black mb-2.5">
                          {role.title}
                        </h3>
                        <p className="font-mono text-[11px] sm:text-xs uppercase leading-relaxed text-slate-500 max-w-md">
                          {role.details}
                        </p>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ================= PANEL 3: WORKS ================= */}
        <section
          id="works"
          data-index="2"
          className="w-full min-[1025px]:w-screen min-[1025px]:h-dvh min-[1025px]:shrink-0 bg-[#F8F9FB] relative flex flex-col justify-center px-5 sm:px-10 lg:px-12 pt-[calc(var(--nav-height)+24px)] pb-14 min-[1025px]:pb-8 min-[1025px]:overflow-y-auto"
        >
          <div className="w-full max-w-[1360px] mx-auto grid grid-cols-1 min-[1025px]:grid-cols-2 gap-6 min-[1025px]:h-full min-[1025px]:max-h-[760px]">
            {/* Left Dark Card */}
            <article className="bg-black text-white rounded-2xl p-6 sm:p-8 lg:p-9 flex flex-col justify-between gap-7 shadow-lg">
              <div>
                <h2 className="text-3xl sm:text-4xl xl:text-5xl font-black uppercase tracking-tighter leading-[0.98] mb-3.5">
                  Engineered
                  <br />
                  Systems and Designs
                </h2>
                <p className="text-base sm:text-lg font-medium text-neutral-200 mb-2.5">
                  Design. Code. Full-Stack Architect.
                </p>
                <p className="text-sm text-neutral-400 max-w-md leading-relaxed">
                  A bespoke digital studio focused on scalable platforms and interactive
                  experiences. Explore selected projects, technology stack, and capabilities.
                </p>
              </div>

              {/* CONFIDENTIAL Stamp + Accessible Archive Link */}
              <div className="flex flex-col items-center justify-center py-2 gap-4">
                <a
                  href="works.html"
                  className="group relative inline-flex items-center justify-center focus:outline-none"
                  aria-label="Open Confidential Works Archive"
                >
                  <div className="text-3xl sm:text-5xl xl:text-6xl font-black uppercase tracking-tight text-red-600 border-4 sm:border-[6px] border-red-600 rounded-xl px-5 py-3 sm:px-7 sm:py-4 -rotate-6 transition-all duration-300 group-hover:blur-sm group-hover:scale-95 select-none">
                    CONFIDENTIAL
                  </div>
                  <span className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <span className="bg-black/90 text-white px-4 py-2 font-mono text-xs uppercase tracking-widest border border-white/30 rounded-full inline-flex items-center gap-1.5 shadow-xl">
                      View Works <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </span>
                </a>

                {/* Always-visible compact button for touch devices (phones/tablets) */}
                <a
                  href="works.html"
                  className="min-[1025px]:hidden inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest text-neutral-300 border border-white/20 px-4 py-2 rounded-full hover:bg-white hover:text-black transition-colors"
                >
                  Open Works Archive <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Key Tools Marquee & Links */}
              <div className="border-t border-neutral-800 pt-5">
                <p className="text-[11px] font-bold uppercase tracking-widest text-neutral-500 mb-4">
                  Key Tools
                </p>
                <div className="overflow-hidden relative mb-5">
                  <div className="flex w-[200%] animate-sponsor-marquee">
                    {[0, 1].map((dup) => (
                      <div
                        key={dup}
                        className="flex items-center justify-around w-1/2 shrink-0 gap-4 px-2"
                      >
                        <span className="opacity-60 hover:opacity-100 transition-opacity border border-current rounded-full px-3.5 py-0.5 font-bold text-sm tracking-widest">
                          PHP
                        </span>
                        <span className="opacity-60 hover:opacity-100 transition-opacity border border-current w-9 h-9 flex items-center justify-center font-bold text-sm rounded-sm">
                          JS
                        </span>
                        <span className="opacity-60 hover:opacity-100 transition-opacity border border-current w-9 h-9 flex items-center justify-center font-bold text-sm rounded-sm">
                          Ps
                        </span>
                        <span className="opacity-60 hover:opacity-100 transition-opacity border border-current w-9 h-9 flex items-center justify-center font-bold text-sm rounded-sm">
                          Ai
                        </span>
                        <span className="opacity-60 hover:opacity-100 transition-opacity font-bold text-lg italic tracking-tight">
                          Canva
                        </span>
                        <span className="opacity-60 hover:opacity-100 transition-opacity inline-flex items-center gap-1.5 font-bold text-base tracking-tight">
                          <svg className="h-5 w-auto" viewBox="0 0 38 57" fill="currentColor" aria-hidden="true">
                            <path d="M19 28.5C19 33.7467 14.7467 38 9.5 38C4.25329 38 0 33.7467 0 28.5C0 23.2533 4.25329 19 9.5 19C14.7467 19 19 23.2533 19 28.5Z" />
                            <path d="M19 9.5C19 14.7467 14.7467 19 9.5 19C4.25329 19 0 14.7467 0 9.5C0 4.25329 4.25329 0 9.5 0C14.7467 0 19 4.25329 19 9.5Z" />
                            <path d="M38 9.5C38 14.7467 33.7467 19 28.5 19C23.2533 19 19 14.7467 19 9.5C19 4.25329 23.2533 0 28.5 0C33.7467 0 38 4.25329 38 9.5Z" />
                            <path d="M38 28.5C38 33.7467 33.7467 38 28.5 38C23.2533 38 19 33.7467 19 28.5C19 23.2533 23.2533 19 28.5 19C33.7467 19 38 23.2533 38 28.5Z" />
                            <path d="M9.5 57C14.7467 57 19 52.7467 19 47.5V38H9.5C4.25329 38 0 42.2533 0 47.5C0 52.7467 4.25329 57 9.5 57Z" />
                          </svg>
                          Figma
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs sm:text-sm text-neutral-400 font-medium">
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-2 hover:text-white transition-colors cursor-pointer break-all text-left"
                  >
                    {emailCopied ? (
                      <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <Mail className="w-4 h-4 shrink-0" />
                    )}
                    {emailCopied ? 'Email Copied!' : 'lapeciros.jomari28@gmail.com'}
                  </button>
                  <a
                    href="https://www.linkedin.com/in/jomari-lapeciros-148146366/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
                  >
                    <Linkedin className="w-4 h-4" /> LinkedIn
                  </a>
                  <a
                    href="https://github.com/Rara666x"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
                  >
                    <Github className="w-4 h-4" /> GitHub
                  </a>
                </div>
              </div>
            </article>

            {/* Right Light Card */}
            <article
              ref={radarSectionRef}
              className="bg-white text-black rounded-2xl p-6 sm:p-8 lg:p-9 flex flex-col justify-between gap-5 border border-slate-200 shadow-lg"
            >
              <div>
                <h2 className="text-3xl sm:text-4xl xl:text-5xl font-black uppercase tracking-tighter leading-[0.98] mb-3.5">
                  Rise to the Top
                </h2>
                <p className="text-base sm:text-lg font-medium text-slate-800 max-w-lg mb-2">
                  Weaving frontend art with backend logic to deliver clean digital products.
                </p>
                <p className="text-sm text-slate-500 max-w-md leading-relaxed">
                  Crafting performant web experiences, blending design precision with robust
                  engineering. Explore detailed capabilities.
                </p>
              </div>

              {/* Self-Scaling SVG Radar Chart — Zero Clipping on Phones, Tablets & Computers */}
              <div className="w-full max-w-[490px] mx-auto my-auto">
                <svg
                  viewBox="0 0 540 360"
                  className="w-full h-auto block"
                  role="img"
                  aria-label="Capabilities radar chart: Back End, UI/UX, Designer, Web Architecture, Adaptability"
                >
                  <defs>
                    <filter id="pillDrop" x="-20%" y="-20%" width="140%" height="160%">
                      <feDropShadow
                        dx="0"
                        dy="2"
                        stdDeviation="3"
                        floodColor="#0f172a"
                        floodOpacity="0.08"
                      />
                    </filter>
                  </defs>

                  {/* Concentric Pentagon Web */}
                  <g fill="none" stroke="#e2e8f0" strokeWidth="1.2">
                    <polygon points="270,80 374.6,156 334.7,279 205.3,279 165.4,156" />
                    <polygon points="270,107.5 348.5,164.5 318.5,256.7 221.5,256.7 191.5,164.5" />
                    <polygon points="270,135 322.3,173 302.3,234.5 237.7,234.5 217.7,173" />
                    <polygon points="270,162.5 296.2,181.5 286.2,212.2 253.8,212.2 243.8,181.5" />

                    <line x1="270" y1="190" x2="270" y2="80" />
                    <line x1="270" y1="190" x2="374.6" y2="156" />
                    <line x1="270" y1="190" x2="334.7" y2="279" />
                    <line x1="270" y1="190" x2="205.3" y2="279" />
                    <line x1="270" y1="190" x2="165.4" y2="156" />
                  </g>

                  {/* Data Polygon */}
                  <polygon
                    points="270,93.2 370.4,157.4 320.4,259.4 214.4,266.5 196.8,166.2"
                    fill="rgba(15, 23, 42, 0.045)"
                    stroke="#0A0A0A"
                    strokeWidth="2"
                    strokeLinejoin="round"
                    className={radarVisible ? 'radar-animated' : ''}
                  />

                  {/* Vertex Dots */}
                  <g fill="#0A0A0A">
                    <circle cx="270" cy="93.2" r="4.5" />
                    <circle cx="370.4" cy="157.4" r="4.5" />
                    <circle cx="320.4" cy="259.4" r="4.5" />
                    <circle cx="214.4" cy="266.5" r="4.5" />
                    <circle cx="196.8" cy="166.2" r="4.5" />
                  </g>

                  {/* Pill Labels Scaled Inside ViewBox */}
                  <g filter="url(#pillDrop)">
                    <rect x="224" y="30" width="92" height="26" rx="13" fill="#ffffff" stroke="#e2e8f0" />
                    <text x="270" y="47" textAnchor="middle" fontSize="11" fontWeight="700" letterSpacing="0.8" fill="#0A0A0A">
                      BACK END
                    </text>
                  </g>

                  <g filter="url(#pillDrop)">
                    <rect x="392" y="143" width="68" height="26" rx="13" fill="#ffffff" stroke="#e2e8f0" />
                    <text x="426" y="160" textAnchor="middle" fontSize="11" fontWeight="700" letterSpacing="0.8" fill="#0A0A0A">
                      UI/UX
                    </text>
                  </g>

                  <g filter="url(#pillDrop)">
                    <rect x="316" y="296" width="96" height="26" rx="13" fill="#ffffff" stroke="#e2e8f0" />
                    <text x="364" y="313" textAnchor="middle" fontSize="11" fontWeight="700" letterSpacing="0.8" fill="#0A0A0A">
                      DESIGNER
                    </text>
                  </g>

                  <g filter="url(#pillDrop)">
                    <rect x="88" y="296" width="160" height="26" rx="13" fill="#ffffff" stroke="#e2e8f0" />
                    <text x="168" y="313" textAnchor="middle" fontSize="11" fontWeight="700" letterSpacing="0.8" fill="#0A0A0A">
                      WEB ARCHITECTURE
                    </text>
                  </g>

                  <g filter="url(#pillDrop)">
                    <rect x="46" y="143" width="102" height="26" rx="13" fill="#ffffff" stroke="#e2e8f0" />
                    <text x="97" y="160" textAnchor="middle" fontSize="11" fontWeight="700" letterSpacing="0.8" fill="#0A0A0A">
                      Adaptability
                    </text>
                  </g>
                </svg>
              </div>
            </article>
          </div>
        </section>

        {/* ================= PANEL 4: CONTACT ================= */}
        <section
          id="contact"
          data-index="3"
          className="w-full min-[1025px]:w-screen min-[1025px]:h-dvh min-[1025px]:shrink-0 bg-[#F8F9FB] relative flex flex-col justify-center px-5 sm:px-10 lg:px-14 pt-[calc(var(--nav-height)+28px)] pb-14 min-[1025px]:pb-10"
        >
          <div className="w-full max-w-[1220px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Left Copy */}
            <div>
              <h2 className="text-4xl sm:text-5xl xl:text-6xl font-black tracking-tighter text-black leading-[1.08] mb-5">
                Let&apos;s engineer
                <br />
                something{' '}
                <span className="text-[#39FF14] font-['Caveat',cursive] text-[1.16em] inline-block -rotate-2 tracking-normal font-bold">
                  exceptional.
                </span>
              </h2>
              <p className="text-base sm:text-lg text-slate-500 max-w-md leading-relaxed mb-8">
                Currently accepting new projects for Q3. Reach out to discuss architecture,
                design, or full-stack development.
              </p>
              <a
                href="mailto:lapeciros.jomari28@gmail.com"
                className="text-base sm:text-lg font-semibold text-black hover:underline underline-offset-4 break-all"
              >
                lapeciros.jomari28@gmail.com
              </a>
            </div>

            {/* Right Architectural Form */}
            <div className="relative w-full">
              {/* Completion Progress Bar */}
              <div className="w-full h-[2px] bg-slate-200 mb-8 overflow-hidden rounded-full">
                <div
                  className="h-full bg-cyan-500 transition-all duration-300"
                  style={{ width: `${formProgress}%` }}
                />
              </div>

              {formSubmitted ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                  <p className="font-mono text-xs uppercase tracking-widest text-cyan-600 mb-2">
                    DATA_TRANSMITTED_SUCCESSFULLY_
                  </p>
                  <p className="text-sm text-slate-600 mb-6">
                    Thanks, {formData.name}. Your inquiry is ready — connect Formspree or
                    Web3Forms to route submissions directly to your inbox.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setFormSubmitted(false);
                      setFormData({ name: '', email: '', details: '' });
                    }}
                    className="bg-[#0F172A] text-white rounded-full px-6 py-2.5 text-xs font-bold uppercase tracking-widest hover:bg-black transition-colors cursor-pointer"
                  >
                    Send Another
                  </button>
                </div>
              ) : (
                <form onSubmit={handleFormSubmit} className="flex flex-col gap-8">
                  <label className="flex flex-col gap-2">
                    <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
                      Name
                    </span>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Name"
                      className="w-full bg-transparent border-b-2 border-black/20 focus:border-black focus:outline-none pb-2 text-base sm:text-lg text-black placeholder:text-slate-400 transition-colors rounded-none"
                    />
                  </label>

                  <label className="flex flex-col gap-2">
                    <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
                      Email Address
                    </span>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="Email Address"
                      className="w-full bg-transparent border-b-2 border-black/20 focus:border-black focus:outline-none pb-2 text-base sm:text-lg text-black placeholder:text-slate-400 transition-colors rounded-none"
                    />
                  </label>

                  <label className="flex flex-col gap-2">
                    <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
                      Project Details
                    </span>
                    <textarea
                      rows={3}
                      required
                      value={formData.details}
                      onChange={(e) => setFormData({ ...formData, details: e.target.value })}
                      placeholder="Project Details"
                      className="w-full bg-transparent border-b-2 border-black/20 focus:border-black focus:outline-none pb-2 text-base sm:text-lg text-black placeholder:text-slate-400 resize-none transition-colors rounded-none"
                    />
                  </label>

                  <div className="flex justify-stretch sm:justify-end pt-2">
                    <button
                      type="submit"
                      className={`w-full sm:w-auto bg-[#0F172A] hover:bg-black text-white rounded-full px-9 py-3.5 text-xs font-bold uppercase tracking-widest transition-all cursor-pointer ${
                        formProgress === 100 ? 'btn-ready' : ''
                      }`}
                    >
                      Submit
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* ================= PANEL 5: ABOUT & SKILLS ================= */}
        <section
          id="about"
          data-index="4"
          className="w-full min-[1025px]:w-screen min-[1025px]:h-dvh min-[1025px]:shrink-0 bg-[#F8F9FB] relative flex flex-col justify-between px-5 sm:px-10 lg:px-12 pt-[calc(var(--nav-height)+24px)] pb-10 min-[1025px]:overflow-y-auto"
        >
          <div className="w-full max-w-[1360px] mx-auto flex-1 flex flex-col justify-between gap-8 min-[1025px]:max-h-[760px] my-auto">
            {/* Magnetic Wireframe SKILLS Banner */}
            <div
              ref={footerCardRef}
              className="bg-white border border-slate-200 rounded-2xl px-4 py-10 sm:py-14 min-[1025px]:flex-1 flex items-center justify-center shadow-sm overflow-hidden"
            >
              <svg
                viewBox="0 0 920 220"
                className="w-full max-w-[920px] h-auto select-none pointer-events-none overflow-visible"
                role="img"
                aria-label="SKILLS"
              >
                <text
                  x="460"
                  y="158"
                  textAnchor="middle"
                  fill="transparent"
                  stroke="#0A0A0A"
                  strokeWidth="2.2"
                  style={{
                    fontFamily: '"Inter", system-ui, -apple-system, sans-serif',
                    fontSize: '132px',
                    fontWeight: 900,
                    letterSpacing: '0.05em',
                  }}
                >
                  <tspan className="footer-parallax-letter" data-parallax-speed="0.040">S</tspan>
                  <tspan className="footer-parallax-letter" data-parallax-speed="-0.025">K</tspan>
                  <tspan className="footer-parallax-letter" data-parallax-speed="0.035">I</tspan>
                  <tspan className="footer-parallax-letter" data-parallax-speed="-0.030">L</tspan>
                  <tspan className="footer-parallax-letter" data-parallax-speed="0.022">L</tspan>
                  <tspan className="footer-parallax-letter" data-parallax-speed="-0.038">S</tspan>
                </text>
              </svg>
            </div>

            {/* 3-Column Info Grid (1-col phone, 2-col tablet, 3-col desktop) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12">
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">
                  Methodology
                </h3>
                <h4 className="text-xl font-bold tracking-tight text-black">
                  Architectural Precision
                </h4>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Synthesizing scalable frontend ecosystems with resilient backend systems.
                  Prioritizing strict type safety, modular design systems, and rapid responsive
                  rendering.
                </p>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">
                  Philosophy
                </h3>
                <h4 className="text-xl font-bold tracking-tight text-black">
                  Form Follows Function
                </h4>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Eliminating superfluous clutter in favor of high visual contrast, deliberate
                  negative space, and micro-interactions that communicate system state
                  intuitively.
                </p>
              </div>

              <div className="space-y-2.5 sm:col-span-2 lg:col-span-1">
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">
                  Connect
                </h3>
                <h4 className="text-xl font-bold tracking-tight text-black">
                  Get In Touch
                </h4>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Open for technical leadership, enterprise consulting, and high-impact digital
                  ventures.
                </p>
                <div className="pt-1.5 space-y-1">
                  <a
                    href="mailto:lapeciros.jomari28@gmail.com"
                    className="block text-sm font-semibold text-slate-800 hover:text-black break-all"
                  >
                    lapeciros.jomari28@gmail.com
                  </a>
                  <p className="font-mono text-xs text-slate-400">
                    Manila, Philippines / Remote
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <footer className="border-t border-slate-200 pt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500 font-medium">
              <div className="flex gap-6">
                <a href="#about" className="hover:underline underline-offset-4">
                  Terms of Service
                </a>
                <a href="#about" className="hover:underline underline-offset-4">
                  Privacy Policy
                </a>
              </div>
              <p>Jomari A. Lapeciros &copy; 2026</p>
            </footer>
          </div>
        </section>
      </main>

      {/* Bottom Horizontal Scroll Progress Bar (Computers >= 1025px) */}
      <div
        className="hidden min-[1025px]:block fixed bottom-0 left-0 right-0 h-[3px] bg-black/10 z-50"
        aria-hidden="true"
      >
        <div
          className="h-full bg-black transition-[width] duration-75 ease-linear"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>
    </div>
  );
}
