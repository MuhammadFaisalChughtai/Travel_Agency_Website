"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/Button";
import {
  MapPin,
  Calendar,
  Users,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { UmrahBookingForm } from "../umrah/UmrahBookingForm";
import { FlightBookingForm } from "../flights/FlightBookingForm";
import { TravelportFlightSearch } from "../flights/TravelportFlightSearch";
import { VisaBookingForm } from "../visa/VisaBookingForm";
import { HolidaysBookingForm } from "../holiday/HolidaysBookingForm";
import { TransportBookingForm } from "../transport/TransportBookingForm";
import { HajjBookingForm } from "../hajj/HajjBookingForm";
import { useSiteConfig } from "@/components/SiteProvider";

const ALL_CAROUSEL_SLIDES = [
  {
    id: "flights",
    tabId: "flight",
    title: "Global Flight Deals",
    subtitle:
      "Seamless connections and exclusive fares to take you wherever your heart desires.",
    image:
      "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?ixlib=rb-4.0.3&auto=format&fit=crop&w=2074&q=80",
  },
  {
    id: "holidays",
    tabId: "holiday",
    title: "Premium Holiday Packages",
    subtitle:
      "Discover pristine beaches, bustling cities, and serene landscapes crafted just for you.",
    image:
      "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80",
  },
  {
    id: "honeymoon",
    tabId: "holiday",
    title: "Romantic Honeymoons",
    subtitle:
      "Begin your forever in the world's most romantic and breathtaking destinations.",
    image:
      "https://images.unsplash.com/photo-1454391304352-2bf4678b1a7a?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80",
  },
  {
    id: "umrah",
    tabId: "umrah",
    title: "Spiritual Umrah Journeys",
    subtitle:
      "Experience profound tranquility with our meticulously planned spiritual packages.",
    image:
      "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80",
  },
];

export function HeroSection() {
  const siteConfig = useSiteConfig();

  const activeCarouselSlides = useMemo(() => {
    return ALL_CAROUSEL_SLIDES.filter((slide) =>
      siteConfig.allowedTabs.includes(slide.tabId),
    );
  }, [siteConfig.allowedTabs]);

  const defaultTab = siteConfig.allowedTabs.includes("flight")
    ? "flight"
    : "umrah";

  const [activeIndex, setActiveIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<string>(defaultTab);

  // Auto-play interval
  useEffect(() => {
    if (activeCarouselSlides.length <= 1) return;
    const interval = setInterval(() => {
      setActiveIndex((current) => (current + 1) % activeCarouselSlides.length);
    }, 5000); // 5 seconds per slide

    return () => clearInterval(interval);
  }, [activeCarouselSlides.length]);

  const handleNext = () => {
    setActiveIndex((current) => (current + 1) % activeCarouselSlides.length);
  };

  const handlePrev = () => {
    setActiveIndex((current) =>
      current === 0 ? activeCarouselSlides.length - 1 : current - 1,
    );
  };

  const currentSlide =
    activeCarouselSlides[activeIndex] || activeCarouselSlides[0];

  if (!currentSlide) return null;

  return (
    <div className="relative min-h-[90vh] sm:min-h-[95vh] flex flex-col items-center justify-start overflow-x-clip bg-slate-900 group pt-32 pb-16">
      {/* Background Video Banner with Fallback Poster */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?ixlib=rb-4.0.3&auto=format&fit=crop&w=2074&q=80"
          className="w-full h-full object-cover"
          style={{ objectFit: "cover" }}
          ref={(el) => {
            if (el) {
              el.muted = true;
              el.defaultMuted = true;
              el.play().catch(() => {});
            }
          }}
          onLoadedData={(e) => {
            const v = e.currentTarget;
            v.muted = true;
            v.play().catch(() => {});
          }}
        >
          <source src="/terrific_travel_website_banner_loop_720p_web.mp4" type="video/mp4" />
          <source src="/terrific_travel_website_banner_loop_1080p.mp4" type="video/mp4" />
          <source src="/uploads/terrific_travel_website_banner_loop_1080p.mp4" type="video/mp4" />
        </video>

        {/* Subtle dark hero vignette overlay so video is clearly visible while text & form remain prominent */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/25 to-black/75" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(0,0,0,0.65)_100%)]" />
      </div>

      {/* Background Image Carousel (commented out in favor of video banner while preserving functionality)
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide.id}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 0.85, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
          className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url('${currentSlide.image}')` }}
        />
      </AnimatePresence>

      <div className="absolute inset-0 z-0 bg-gradient-to-b from-black/30 via-transparent to-black/70 pointer-events-none" />

      {activeCarouselSlides.length > 1 && (
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 z-40 flex justify-between px-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 hidden md:flex pointer-events-none">
          <button
            onClick={handlePrev}
            className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20 transition-colors border border-white/20 pointer-events-auto"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={handleNext}
            className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20 transition-colors border border-white/20 pointer-events-auto"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      )}
      */}

      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-8 flex flex-col items-center text-center">
        {/* Dynamic Text Content */}
        <div className="min-h-[110px] sm:min-h-[130px] flex flex-col items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.h1
              key={`title-${currentSlide.id}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mb-3 font-heading"
              style={{ color: "#ffffff" }}
            >
              <span
                className="drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)]"
                style={{ color: "#ffffff", textShadow: "0 2px 10px rgba(0,0,0,0.9)" }}
              >
                {currentSlide.title}
              </span>
            </motion.h1>
          </AnimatePresence>

          <AnimatePresence mode="wait">
            <motion.p
              key={`subtitle-${currentSlide.id}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-xs sm:text-sm md:text-base font-semibold mb-4 max-w-2xl text-balance"
              style={{ color: "#ffffff", textShadow: "0 2px 8px rgba(0,0,0,0.95)" }}
            >
              {currentSlide.subtitle}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Dynamic Forms with Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="w-full max-w-6xl relative z-30 flex flex-col items-center mt-2"
        >
          {/* Tab Navigation following website theme */}
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap justify-center gap-1.5 sm:gap-2 bg-[#2d1b1b]/90 backdrop-blur-xl p-1.5 sm:p-2 rounded-2xl sm:rounded-full mb-4 border border-[#eed6c4]/50 shadow-[0_12px_40px_rgba(0,0,0,0.6)] w-full max-w-3xl">
            {siteConfig.allowedTabs.includes("flight") && (
              <button
                onClick={() => setActiveTab("flight")}
                className={`px-3 py-2 sm:px-8 sm:py-2.5 rounded-xl sm:rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all duration-300 w-full sm:w-auto ${
                  activeTab === "flight"
                    ? "bg-[#6b4f4f] text-[#fff3e4] border border-[#eed6c4]/50 shadow-md"
                    : "text-[#eed6c4] hover:bg-[#eed6c4]/15 hover:text-white"
                }`}
              >
Live Flight Deals              </button>
            )}
            {siteConfig.allowedTabs.includes("umrah") && (
              <button
                onClick={() => setActiveTab("umrah")}
                className={`px-3 py-2 sm:px-8 sm:py-2.5 rounded-xl sm:rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all duration-300 w-full sm:w-auto ${
                  activeTab === "umrah"
                    ? "bg-[#6b4f4f] text-[#fff3e4] border border-[#eed6c4]/50 shadow-md"
                    : "text-[#eed6c4] hover:bg-[#eed6c4]/15 hover:text-white"
                }`}
              >
                Umrah Packages
              </button>
            )}
            {siteConfig.allowedTabs.includes("holiday") && (
              <button
                onClick={() => setActiveTab("holidays")}
                className={`px-3 py-2 sm:px-8 sm:py-2.5 rounded-xl sm:rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all duration-300 w-full sm:w-auto ${
                  activeTab === "holidays"
                    ? "bg-[#6b4f4f] text-[#fff3e4] border border-[#eed6c4]/50 shadow-md"
                    : "text-[#eed6c4] hover:bg-[#eed6c4]/15 hover:text-white"
                }`}
              >
                Holiday Packages
              </button>
            )}
            {siteConfig.allowedTabs.includes("visa") && (
              <button
                onClick={() => setActiveTab("visa")}
                className={`px-3 py-2 sm:px-8 sm:py-2.5 rounded-xl sm:rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all duration-300 w-full sm:w-auto ${
                  activeTab === "visa"
                    ? "bg-[#6b4f4f] text-[#fff3e4] border border-[#eed6c4]/50 shadow-md"
                    : "text-[#eed6c4] hover:bg-[#eed6c4]/15 hover:text-white"
                }`}
              >
                Visa Inquiry
              </button>
            )}
          </div>

          <div className="hero__transparent w-full transition-all duration-500 drop-shadow-[0_20px_40px_rgba(0,0,0,0.35)]">
            {activeTab === "flight" && (
              <div className="w-full animate-in fade-in zoom-in-95 duration-300 relative z-30 pb-4">
                <Suspense fallback={<div className="w-full h-32 bg-white/20 rounded-3xl animate-pulse" />}>
                  <TravelportFlightSearch isHome={true} />
                </Suspense>
              </div>
            )}

            {activeTab === "umrah" && (
              <div className="w-full animate-in fade-in zoom-in-95 duration-300 relative z-30 rounded-3xl pb-8">
                <UmrahBookingForm isHome={true} />
              </div>
            )}

            {activeTab === "holidays" && (
              <div className="w-full animate-in fade-in zoom-in-95 duration-300 relative z-30 rounded-3xl pb-8">
                <HolidaysBookingForm isHome={true} />
              </div>
            )}
            {activeTab === "visa" && (
              <div className="w-full animate-in fade-in zoom-in-95 duration-300 relative z-30 rounded-3xl pb-8">
                <VisaBookingForm isHome={true} />
              </div>
            )}
            {activeTab === "hajj" && (
              <div className="w-full animate-in fade-in zoom-in-95 duration-300 relative z-30 rounded-3xl pb-8">
                <HajjBookingForm isHome={true} />
              </div>
            )}
            {activeTab === "transport" && (
              <div className="w-full animate-in fade-in zoom-in-95 duration-300 relative z-30 rounded-3xl pb-8">
                <TransportBookingForm isHome={true} />
              </div>
            )}
          </div>
        </motion.div>

        {/* Carousel Indicators (commented out while video banner plays, functionality preserved)
        {activeCarouselSlides.length > 1 && (
          <div className="mt-12 flex gap-3 z-20">
            {activeCarouselSlides.map((slide, idx) => (
              <button
                key={slide.id}
                onClick={() => setActiveIndex(idx)}
                className={`h-2 rounded-full transition-all duration-500 ${
                  idx === activeIndex
                    ? "w-10 bg-secondary"
                    : "w-2 bg-white/40 hover:bg-white/60"
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        )}
        */}
      </div>
    </div>
  );
}
