"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { MathChallenge } from "@/components/ui/MathChallenge";
import { PhoneInput } from "@/components/ui/PhoneInput";
import {
  Mail,
  User,
  Send,
  CheckCircle,
  AlertCircle,
  X,
  Plane,
  Calendar,
  Briefcase,
  Users,
  ShieldCheck,
  MessageSquare,
} from "lucide-react";

export interface FlightInquiryCriteria {
  tripType: "return" | "one-way" | "multi-city";
  origin: string;
  originCode: string;
  destination: string;
  destinationCode: string;
  departureDate: string;
  returnDate?: string;
  legs?: Array<{
    from: string;
    fromCode: string;
    to: string;
    toCode: string;
    date: string;
  }>;
  passengers: {
    adults: number;
    children: number;
    infants: number;
  };
  cabin: string;
  bags: number;
  reason?: "api_error" | "no_flights";
}

interface FlightFallbackInquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  criteria: FlightInquiryCriteria | null;
}

export function FlightFallbackInquiryModal({
  isOpen,
  onClose,
  criteria,
}: FlightFallbackInquiryModalProps) {
  const [mounted, setMounted] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [isMathValid, setIsMathValid] = useState(false);
  const [challengeData, setChallengeData] = useState<any>(null);
  const [resetMathKey, setResetMathKey] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setStatus("idle");
      setErrorMsg("");
      setIsMathValid(false);
      setResetMathKey((prev) => prev + 1);

      if (typeof window !== "undefined" && (window as any).Tawk_API) {
        try {
          if (typeof (window as any).Tawk_API.hideWidget === "function") {
            (window as any).Tawk_API.hideWidget();
          }
        } catch {}
      }
    } else {
      if (typeof window !== "undefined" && (window as any).Tawk_API) {
        try {
          if (typeof (window as any).Tawk_API.showWidget === "function") {
            (window as any).Tawk_API.showWidget();
          }
        } catch {}
      }
    }

    return () => {
      if (typeof window !== "undefined" && (window as any).Tawk_API) {
        try {
          if (typeof (window as any).Tawk_API.showWidget === "function") {
            (window as any).Tawk_API.showWidget();
          }
        } catch {}
      }
    };
  }, [isOpen]);

  if (!isOpen || !criteria || !mounted) return null;

  const totalPassengers =
    (criteria.passengers.adults || 1) +
    (criteria.passengers.children || 0) +
    (criteria.passengers.infants || 0);

  const routeSummary =
    criteria.tripType === "multi-city" && criteria.legs && criteria.legs.length > 0
      ? criteria.legs
          .map((l) => `${l.from || l.fromCode} → ${l.to || l.toCode}`)
          .join(" | ")
      : `${criteria.origin || criteria.originCode} ${
          criteria.tripType === "return" ? "⇄" : "→"
        } ${criteria.destination || criteria.destinationCode}`;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "loading") return;

    if (!isMathValid) {
      setErrorMsg("Please solve the human verification question correctly.");
      setStatus("error");
      return;
    }

    setStatus("loading");
    setErrorMsg("");

    try {
      const multiCityDetail =
        criteria.tripType === "multi-city" && criteria.legs
          ? criteria.legs
              .map(
                (l, i) =>
                  `Leg ${i + 1}: ${l.from || l.fromCode} to ${l.to || l.toCode} on ${l.date}`
              )
              .join("\n")
          : `Route: ${criteria.origin || criteria.originCode} to ${criteria.destination || criteria.destinationCode}\nDeparture: ${criteria.departureDate}${
              criteria.tripType === "return" && criteria.returnDate
                ? `\nReturn: ${criteria.returnDate}`
                : ""
            }`;

      const fullMessage = `
Flight Inquiry (Live Search Fallback)
Trip Type: ${criteria.tripType.toUpperCase()}
${multiCityDetail}
Passengers: ${totalPassengers} (${criteria.passengers.adults} Adult(s)${
        criteria.passengers.children ? `, ${criteria.passengers.children} Child(ren)` : ""
      }${criteria.passengers.infants ? `, ${criteria.passengers.infants} Infant(s)` : ""})
Cabin: ${criteria.cabin}
Baggage: ${criteria.bags} bag(s)

Customer Notes:
${form.message || "None"}
      `.trim();

      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          challenge: challengeData,
          name: form.name,
          email: form.email,
          phone: form.phone,
          type: "Flight Inquiry",
          airport:
            criteria.tripType === "multi-city" && criteria.legs
              ? criteria.legs.map((l) => `${l.fromCode} to ${l.toCode}`).join(" | ")
              : `${criteria.originCode || criteria.origin} to ${criteria.destinationCode || criteria.destination}`,
          date:
            criteria.tripType === "multi-city" && criteria.legs?.[0]?.date
              ? criteria.legs[0].date
              : criteria.departureDate,
          returnDate:
            criteria.tripType === "return"
              ? criteria.returnDate || "N/A"
              : criteria.tripType === "multi-city" && criteria.legs && criteria.legs.length > 1
                ? criteria.legs[criteria.legs.length - 1].date
                : "One-Way",
          travelers: totalPassengers,
          cabin: criteria.cabin,
          message: fullMessage,
          source: "Flight Search Fallback",
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to submit your flight inquiry. Please try again.");
      }

      setStatus("success");
      setForm({ name: "", email: "", phone: "", message: "" });
      setResetMathKey((prev) => prev + 1);
      setIsMathValid(false);
    } catch (err: any) {
      setStatus("error");
      setErrorMsg(err.message || "Something went wrong. Please try again.");
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-[#2c1e1e]/70 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-[#eed6c4]/60 overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#483434] to-[#6b4f4f] px-6 py-5 text-[#fff3e4] flex items-start justify-between gap-4 shrink-0">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] bg-white/15 px-2.5 py-1 rounded-full mb-2">
              <Plane className="w-3 h-3 text-[#eed6c4]" />
              Priority Flight Desk
            </span>
            <h3 className="text-xl font-heading font-black tracking-tight">
              Request Your Best Flight Fare
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-[#fff3e4] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* Apology Banner */}
          <div className="rounded-2xl bg-[#fff3e4] border border-[#eed6c4] p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-[#6b4f4f] shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-[#483434] leading-relaxed">
              <p className="font-bold mb-1">
                We sincerely apologize for the inconvenience.
              </p>
              <p className="text-[#6b4f4f]">
                {criteria.reason === "no_flights"
                  ? "We could not display live online fares for these exact dates right now. Please leave your details below and our flight specialists will check exclusive unpublished airline fares and contact you shortly."
                  : "Our live flight fare feed is temporarily busy and could not load instant results. Please share your contact details below — our IATA & ATOL accredited flight specialists will personally source the lowest available fares for your trip and get back to you right away."}
              </p>
            </div>
          </div>

          {/* Searched Trip Summary */}
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#483434]">
              <Plane className="w-3.5 h-3.5 text-[#6b4f4f]" />
              <span>Your Searched Itinerary</span>
            </div>
            <p className="text-sm font-bold text-slate-900">{routeSummary}</p>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-600 pt-1">
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#6b4f4f]" />
                {criteria.tripType === "return"
                  ? `${criteria.departureDate} – ${criteria.returnDate}`
                  : criteria.tripType === "multi-city"
                    ? `${criteria.legs?.length || 2} Flight Legs`
                    : criteria.departureDate}
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-[#6b4f4f]" />
                {totalPassengers} Passenger{totalPassengers > 1 ? "s" : ""} · {criteria.cabin}
              </span>
              <span className="inline-flex items-center gap-1">
                <Briefcase className="w-3.5 h-3.5 text-[#6b4f4f]" />
                {criteria.bags} Bag{criteria.bags !== 1 ? "s" : ""}
              </span>
            </div>
          </div>

          {status === "success" ? (
            <div className="py-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
                <CheckCircle className="w-9 h-9" />
              </div>
              <div>
                <h4 className="text-xl font-heading font-black text-[#483434]">
                  Inquiry Received!
                </h4>
                <p className="text-sm text-slate-600 mt-1 max-w-md mx-auto">
                  Thank you for your patience. Our flight specialist has received your itinerary and will contact you shortly with the best available fares.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <a
                  href="https://wa.me/447888461474"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  Chat on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl bg-[#6b4f4f] hover:bg-[#483434] text-[#fff3e4] text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#483434] uppercase tracking-wider mb-1.5">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      name="name"
                      required
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Your full name"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#6b4f4f]/30 focus:border-[#6b4f4f]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#483434] uppercase tracking-wider mb-1.5">
                    Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      name="email"
                      required
                      value={form.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#6b4f4f]/30 focus:border-[#6b4f4f]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#483434] uppercase tracking-wider mb-1.5">
                  Phone / WhatsApp Number *
                </label>
                <PhoneInput
                  value={form.phone}
                  onChange={(val) => setForm((prev) => ({ ...prev, phone: val }))}
                  brand="tt"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#483434] uppercase tracking-wider mb-1.5">
                  Additional Preferences (Optional)
                </label>
                <div className="relative">
                  <MessageSquare className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <textarea
                    name="message"
                    rows={2}
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Preferred airline, direct flights only, flexible dates, etc."
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#6b4f4f]/30 focus:border-[#6b4f4f]"
                  />
                </div>
              </div>

              <MathChallenge
                resetKey={resetMathKey}
                brand="tt"
                onValidChange={(isValid, data) => {
                  setIsMathValid(isValid);
                  setChallengeData(data);
                }}
              />

              {status === "error" && errorMsg && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-red-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={status === "loading"}
                className="w-full py-3.5 rounded-xl bg-[#6b4f4f] hover:bg-[#483434] text-[#fff3e4] font-heading font-black text-xs uppercase tracking-widest shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                <span>
                  {status === "loading" ? "Submitting Inquiry..." : "Submit Flight Inquiry"}
                </span>
              </button>

              <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                ATOL &amp; IATA Protected · Fast Response Guaranteed
              </p>
            </form>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
