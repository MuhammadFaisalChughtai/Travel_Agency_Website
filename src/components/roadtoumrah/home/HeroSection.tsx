"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/roadtoumrah/ui/Button";
import Image from "next/image";
import {
  MapPin,
  Calendar,
  Users,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { UmrahBookingForm } from "../umrah/UmrahBookingForm";
import { VisaBookingForm } from "../visa/VisaBookingForm";
import { TransportBookingForm } from "../transport/TransportBookingForm";
import { FlightBookingForm } from "../flights/FlightBookingForm";
import { HolidaysBookingForm } from "../holiday/HolidaysBookingForm";
import { HajjBookingForm } from "../hajj/HajjBookingForm";
import { useSiteConfig } from "@/components/SiteProvider";
import type { HeroBannerItem } from "@/lib/heroBanners";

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
  {
    id: "umrah-2",
    tabId: "umrah",
    title: "Visit The Sacred City",
    subtitle:
      "Embark on a life-changing journey to Makkah with our premium and affordable packages.",
    image:
      "https://images.unsplash.com/photo-1565552645632-d725f8bfc19a?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80",
  },
  {
    id: "umrah-3",
    tabId: "umrah",
    title: "Serenity in Madinah",
    subtitle:
      "Find peace at the Prophet's Mosque with our carefully curated spiritual itineraries.",
    image:
      "https://images.unsplash.com/photo-1581451556948-2b8e39f37c35?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80",
  },
];

export function HeroSection({ banners }: { banners?: HeroBannerItem[] } = {}) {
  const siteConfig = useSiteConfig();

  const sourceSlides =
    banners && banners.length > 0 ? banners : ALL_CAROUSEL_SLIDES;

  const activeCarouselSlides = useMemo(() => {
    const filtered = sourceSlides.filter(
      (slide) =>
        slide.tabId === "all" || siteConfig.allowedTabs.includes(slide.tabId),
    );
    return filtered.length > 0 ? filtered : sourceSlides;
  }, [sourceSlides, siteConfig.allowedTabs]);

  const defaultTab = siteConfig.allowedTabs.includes("flight") ? "flight" : "umrah";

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

  const currentSlide = activeCarouselSlides[activeIndex] || activeCarouselSlides[0];

  if (!currentSlide) return null;

  return (
    <div className="relative min-h-[90vh] sm:min-h-[95vh] flex flex-col items-center justify-start overflow-hidden bg-slate-100 group pt-32 pb-16">
      {/* Background Image / Video Carousel (Swipe Left) */}
      <div className="absolute inset-0 z-0 overflow-hidden bg-slate-900 pointer-events-none">
        <AnimatePresence initial={false}>
          {/\.(mp4|webm|ogg|mov)(\?|$)/i.test(currentSlide.image) ? (
            <motion.div
              key={currentSlide.id}
              initial={{ x: "100%" }}
              animate={{ x: "0%" }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 overflow-hidden"
            >
              <video
                autoPlay
                muted
                loop
                playsInline
                className="w-full h-full object-cover"
              >
                <source src={currentSlide.image} />
              </video>
            </motion.div>
          ) : (
            <motion.div
              key={currentSlide.id}
              initial={{ x: "100%" }}
              animate={{ x: "0%" }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 bg-cover bg-center bg-no-repeat"
              style={{ backgroundImage: `url('${currentSlide.image}')` }}
            />
          )}
        </AnimatePresence>
      </div>

      <div className="absolute inset-0 z-0 bg-gradient-to-b from-black/30 via-transparent to-black/70 pointer-events-none" />

      {/* Manual Navigation Arrows (Visible on Hover) */}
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

      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-8 flex flex-col items-center text-center">
        {/* Dynamic Text Content */}
        <div className="min-h-[120px] sm:min-h-[140px] flex flex-col items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.h1
              key={`title-${currentSlide.id}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white mb-4 font-heading"
            >
              <span className="text-white drop-shadow-[0_4px_8px_rgba(0,0,0,0.6)]">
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
              className="text-base sm:text-lg text-white font-medium mb-8 max-w-2xl text-balance drop-shadow-md"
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
          className="w-full max-w-5xl relative z-30 flex flex-col items-center mt-4"
        >
          {/* Tab Navigation */}
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap justify-center gap-2 bg-slate-900/50 backdrop-blur-md p-2 rounded-2xl sm:rounded-lg mb-4 border border-white/20 shadow-lg w-full max-w-3xl">
            {siteConfig.allowedTabs.includes("flight") && (
              <button
                onClick={() => setActiveTab("flight")}
                className={`px-1 py-2.5 sm:px-8 sm:py-2.5 rounded-xl sm:rounded-md text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all duration-300 w-full sm:w-auto ${
                  activeTab === "flight"
                    ? "bg-white text-slate-900 shadow-md"
                    : "text-white hover:bg-white/20"
                }`}
              >
                Find Flight
              </button>
            )}
            {siteConfig.allowedTabs.includes("umrah") && (
              <button
                onClick={() => setActiveTab("umrah")}
                className={`px-1 py-2.5 sm:px-8 sm:py-2.5 rounded-xl sm:rounded-md text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all duration-300 w-full sm:w-auto ${
                  activeTab === "umrah"
                    ? "bg-white text-slate-900 shadow-md"
                    : "text-white hover:bg-white/20"
                }`}
              >
                Umrah Packages
              </button>
            )}
            {siteConfig.allowedTabs.includes("holiday") && (
              <button
                onClick={() => setActiveTab("holidays")}
                className={`px-1 py-2.5 sm:px-8 sm:py-2.5 rounded-xl sm:rounded-md text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all duration-300 w-full sm:w-auto ${
                  activeTab === "holidays"
                    ? "bg-white text-slate-900 shadow-md"
                    : "text-white hover:bg-white/20"
                }`}
              >
                Holiday Packages
              </button>
            )}
            {siteConfig.allowedTabs.includes("visa") && (
              <button
                onClick={() => setActiveTab("visa")}
                className={`px-1 py-2.5 sm:px-8 sm:py-2.5 rounded-xl sm:rounded-md text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all duration-300 w-full sm:w-auto ${
                  activeTab === "visa"
                    ? "bg-white text-slate-900 shadow-md"
                    : "text-white hover:bg-white/20"
                }`}
              >
                Visa Inquiry
              </button>
            )}
            {siteConfig.allowedTabs.includes("hajj") && (
              <button
                onClick={() => setActiveTab("hajj")}
                className={`px-1 py-2.5 sm:px-8 sm:py-2.5 rounded-xl sm:rounded-md text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all duration-300 w-full sm:w-auto ${
                  activeTab === "hajj"
                    ? "bg-white text-slate-900 shadow-md"
                    : "text-white hover:bg-white/20"
                }`}
              >
                Hajj Interest
              </button>
            )}
            {siteConfig.allowedTabs.includes("transport") && (
              <button
                onClick={() => setActiveTab("transport")}
                className={`px-1 py-2.5 sm:px-8 sm:py-2.5 rounded-xl sm:rounded-md text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all duration-300 w-full sm:w-auto ${
                  activeTab === "transport"
                    ? "bg-white text-slate-900 shadow-md"
                    : "text-white hover:bg-white/20"
                }`}
              >
                VIP Transfers
              </button>
            )}
          </div>

          <div className="hero__transparent w-full transition-all duration-500 overflow-hidden">
            {activeTab === "flight" && (
              <div className="w-full animate-in fade-in zoom-in-95 duration-300 relative z-30 rounded-3xl pb-8">
                <FlightBookingForm isHome={true} />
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

        {/* Carousel Indicators */}
        {activeCarouselSlides.length > 1 && (
          <div className="mt-12 flex gap-3 z-20">
            {activeCarouselSlides.map((slide, idx) => (
              <button
                key={slide.id}
                onClick={() => setActiveIndex(idx)}
                className={`h-2 rounded-full transition-all duration-500 ${
                  idx === activeIndex
                    ? "w-10 bg-[#d4af37]"
                    : "w-2 bg-white/40 hover:bg-white/60"
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
