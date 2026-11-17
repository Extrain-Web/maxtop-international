"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  Sparkles,
  Building2,
  ShieldCheck,
  MessageCircle,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useI18n } from "@/i18n/I18nProvider";
import { Rich } from "@/i18n/Rich";
import { useSiteData } from "@/lib/site-data";
import { submitInquiry } from "@/lib/inquiry-client";

export default function ContactPage() {
  const { t } = useI18n();
  const { img, settings } = useSiteData();
  // ফর্ম সাবমিশন স্টেট
  const [isSubmitted, setIsSubmitted] = useState(false);

  // কাস্টম লিখে দেওয়ার টগল স্টেট
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [isCustomQuantity, setIsCustomQuantity] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    country: "",
    category: "knitwear",
    customCategory: "",
    quantity: "1000-5000",
    customQuantity: "",
    message: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitInquiry({
      source: "contact",
      name: formData.name,
      email: formData.email,
      company: formData.company,
      country: formData.country,
      category: isCustomCategory ? formData.customCategory : formData.category,
      quantity: isCustomQuantity ? formData.customQuantity : formData.quantity,
      message: formData.message,
    }).catch((err) => console.error("Inquiry failed", err));
    setIsSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      <Navbar />

      <main className="flex-grow">
        {/* ═════════════════════════════════════════════════════════════════
            ১. হিরো ব্যানার (সুষম হাইট ও প্রিমিয়াম লুক)
        ═════════════════════════════════════════════════════════════════ */}
        <section className="relative bg-[#071D2E] text-white py-14 sm:py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-25 mix-blend-luminosity scale-105"
            style={{
              backgroundImage:
                `url('${img("contactPage.hero")}')`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#071D2E]/95 via-[#071D2E]/85 to-[#071D2E]" />

          <div className="relative max-w-7xl mx-auto text-center">
            {/* ব্রেডক্রাম্ব */}
            <div className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-widest text-emerald-400 mb-3">
              <Link href="/" className="hover:text-white transition-colors">
                {t.nav.home}
              </Link>
              <span>/</span>
              <span className="text-slate-300">{t.contactPage.breadcrumbContact}</span>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold mb-4 shadow-sm">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.contactPage.heroBadge}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white mb-4 max-w-4xl mx-auto leading-tight">
              {t.contactPage.heroTitle}
            </h1>

            <p className="text-sm sm:text-base text-slate-200 max-w-2xl mx-auto leading-relaxed font-light">
              {t.contactPage.heroSubtitle}
            </p>

            {/* দ্রুত আস্থার ৩টি ব্যাজ */}
            <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-8 mt-7 text-xs sm:text-sm font-medium text-slate-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{t.contactPage.badge1}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{t.contactPage.badge2}</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{t.contactPage.badge3}</span>
              </div>
            </div>
          </div>
        </section>

        {/* ═════════════════════════════════════════════════════════════════
            ২. মূল যোগাযোগ ও RFQ ফরম (Clean Balanced Split Layout)
        ═════════════════════════════════════════════════════════════════ */}
        <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            
            {/* ── বাম কলাম: RFQ কোটেশন ও ইনকোয়ারি ফর্ম (৭ কলাম) ── */}
            <div className="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 lg:p-10 border border-slate-200 shadow-md">
              <div className="mb-6">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                  {t.contactPage.rfqBadge}
                </span>
                <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#071D2E] tracking-tight mt-3">
                  {t.contactPage.rfqTitle}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed">
                  {t.contactPage.rfqSubtitle}
                </p>
              </div>

              {isSubmitted ? (
                <div className="p-8 bg-emerald-50 border border-emerald-200 rounded-2xl text-center">
                  <div className="w-14 h-14 bg-emerald-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-md">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-extrabold text-emerald-950">
                    {t.contactPage.successTitle}
                  </h3>
                  <p className="text-sm text-emerald-800 mt-2 max-w-md mx-auto leading-relaxed">
                    {t.contactPage.successTextLead}{" "}
                    <span className="font-bold">{formData.name || t.contactPage.successFallbackName}</span>. {t.contactPage.successTextMid}{" "}
                    <span className="font-bold text-emerald-950 underline">
                      {isCustomCategory ? formData.customCategory : formData.category}
                    </span>{" "}
                    {t.contactPage.successTextTail}
                  </p>
                  <button
                    onClick={() => {
                      setIsSubmitted(false);
                      setIsCustomCategory(false);
                      setIsCustomQuantity(false);
                    }}
                    className="mt-6 px-6 py-2.5 rounded-xl bg-[#071D2E] text-white text-xs font-bold hover:bg-emerald-700 transition-all shadow-sm"
                  >
                    {t.contactPage.submitAnother}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                        {t.contactPage.fullName} <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder={t.contactPage.fullNamePh}
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 text-sm bg-slate-50/50"
                      />
                    </div>

                    <div>
                      <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                        {t.contactPage.workEmail} <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        placeholder={t.contactPage.workEmailPh}
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 text-sm bg-slate-50/50"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                        {t.contactPage.companyBrand} <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder={t.contactPage.companyBrandPh}
                        value={formData.company}
                        onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 text-sm bg-slate-50/50"
                      />
                    </div>

                    <div>
                      <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                        {t.contactPage.countryMarket} <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder={t.contactPage.countryMarketPh}
                        value={formData.country}
                        onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 text-sm bg-slate-50/50"
                      />
                    </div>
                  </div>

                  {/* ── ড্রপডাউন + কাস্টম লেখার অপশন (Category & Quantity) ── */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    
                    {/* গার্মেন্টস ক্যাটাগরি ফিল্ড */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs sm:text-sm font-bold text-slate-700">
                          {t.contactPage.garmentCategory} <span className="text-rose-500">*</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setIsCustomCategory(!isCustomCategory);
                            if (!isCustomCategory) {
                              setFormData({ ...formData, category: "custom" });
                            } else {
                              setFormData({ ...formData, category: "knitwear", customCategory: "" });
                            }
                          }}
                          className="text-xs font-bold text-emerald-600 hover:text-emerald-700 hover:underline"
                        >
                          {isCustomCategory ? t.contactPage.selectFromList : t.contactPage.typeCustom}
                        </button>
                      </div>

                      {isCustomCategory ? (
                        <input
                          type="text"
                          required
                          placeholder={t.contactPage.customCategoryPh}
                          value={formData.customCategory}
                          onChange={(e) => setFormData({ ...formData, customCategory: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl border-2 border-emerald-500 focus:outline-none text-sm bg-white shadow-sm"
                          autoFocus
                        />
                      ) : (
                        <select
                          value={formData.category}
                          onChange={(e) => {
                            if (e.target.value === "custom") {
                              setIsCustomCategory(true);
                            }
                            setFormData({ ...formData, category: e.target.value });
                          }}
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 text-sm bg-slate-50/50 text-slate-800 cursor-pointer"
                        >
                          <option value="knitwear">{t.contactPage.categoryOptions.knitwear}</option>
                          <option value="denim">{t.contactPage.categoryOptions.denim}</option>
                          <option value="woven">{t.contactPage.categoryOptions.woven}</option>
                          <option value="outerwear">{t.contactPage.categoryOptions.outerwear}</option>
                          <option value="activewear">{t.contactPage.categoryOptions.activewear}</option>
                          <option value="sweater">{t.contactPage.categoryOptions.sweater}</option>
                          <option value="custom">{t.contactPage.categoryOptions.custom}</option>
                        </select>
                      )}
                    </div>

                    {/* অর্ডার ভলিউম / কোয়ান্টিটি ফিল্ড */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs sm:text-sm font-bold text-slate-700">
                          {t.contactPage.estimatedQuantity}
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setIsCustomQuantity(!isCustomQuantity);
                            if (!isCustomQuantity) {
                              setFormData({ ...formData, quantity: "custom" });
                            } else {
                              setFormData({ ...formData, quantity: "1000-5000", customQuantity: "" });
                            }
                          }}
                          className="text-xs font-bold text-emerald-600 hover:text-emerald-700 hover:underline"
                        >
                          {isCustomQuantity ? t.contactPage.selectFromList : t.contactPage.typeExactPcs}
                        </button>
                      </div>

                      {isCustomQuantity ? (
                        <input
                          type="text"
                          required
                          placeholder={t.contactPage.customQuantityPh}
                          value={formData.customQuantity}
                          onChange={(e) => setFormData({ ...formData, customQuantity: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl border-2 border-emerald-500 focus:outline-none text-sm bg-white shadow-sm"
                          autoFocus
                        />
                      ) : (
                        <select
                          value={formData.quantity}
                          onChange={(e) => {
                            if (e.target.value === "custom") {
                              setIsCustomQuantity(true);
                            }
                            setFormData({ ...formData, quantity: e.target.value });
                          }}
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 text-sm bg-slate-50/50 text-slate-800 cursor-pointer"
                        >
                          <option value="sample">{t.contactPage.quantityOptions.sample}</option>
                          <option value="500-1000">{t.contactPage.quantityOptions.q1}</option>
                          <option value="1000-5000">{t.contactPage.quantityOptions.q2}</option>
                          <option value="5000-20000">{t.contactPage.quantityOptions.q3}</option>
                          <option value="20000+">{t.contactPage.quantityOptions.q4}</option>
                          <option value="custom">{t.contactPage.quantityOptions.custom}</option>
                        </select>
                      )}
                    </div>

                  </div>

                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                      {t.contactPage.orderDetails} <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      rows={4}
                      required
                      placeholder={t.contactPage.orderDetailsPh}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 text-sm bg-slate-50/50 leading-relaxed"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-[#071D2E] hover:bg-emerald-600 text-white font-bold text-sm sm:text-base shadow-sm transition-all flex items-center justify-center gap-2 hover:shadow cursor-pointer"
                  >
                    <span>{t.contactPage.submit}</span>
                    <Send className="w-4 h-4" />
                  </button>

                  <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400 text-center pt-1">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{t.contactPage.nda}</span>
                  </div>
                </form>
              )}
            </div>

            {/* ── ডান কলাম: হেডকোয়ার্টার ও সরাসরি যোগাযোগের তথ্য (৫ কলাম) ── */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* ঢাকা হেড অফিস ও ডিরেক্ট যোগাযোগ কার্ড */}
              <div className="bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-md">
                <div className="flex items-center gap-3 mb-6 pb-5 border-b border-slate-100">
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-sm shrink-0">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-extrabold text-[#071D2E]">
                      {t.contactPage.hqTitle}
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">{t.contactPage.hqCity}</p>
                  </div>
                </div>

                <div className="space-y-5 text-slate-700">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <strong className="text-xs sm:text-sm font-bold text-[#071D2E] block">
                        {t.contactPage.officeAddressLabel}
                      </strong>
                      <span className="text-xs sm:text-sm text-slate-600 leading-relaxed block mt-0.5">
                        {t.contactPage.address}
                      </span>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {t.contactPage.airportNote}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div>
                      <strong className="text-xs sm:text-sm font-bold text-[#071D2E] block">
                        {t.contactPage.emailLabel}
                      </strong>
                      <a
                        href={`mailto:${settings.contactEmail}`}
                        className="text-xs sm:text-sm font-semibold text-emerald-600 hover:text-emerald-700 hover:underline transition mt-0.5 block"
                      >
                        {settings.contactEmail}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div>
                      <strong className="text-xs sm:text-sm font-bold text-[#071D2E] block">
                        {t.contactPage.phoneLabel}
                      </strong>
                      <a href={`tel:${settings.contactPhone.replace(/[^+\d]/g, "")}`} className="text-xs sm:text-sm font-semibold text-slate-800 mt-0.5 block hover:text-emerald-700">
                        {settings.contactPhone}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <strong className="text-xs sm:text-sm font-bold text-[#071D2E] block">
                        {t.contactPage.hoursLabel}
                      </strong>
                      <span className="text-xs sm:text-sm text-slate-600 mt-0.5 block">
                        {t.contactPage.hours}
                      </span>
                    </div>
                  </div>
                </div>

                {/* সরাসরি WhatsApp চ্যাট বাটন */}
                <div className="mt-7 pt-5 border-t border-slate-100">
                  <a
                    href={settings.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-sm transition-all"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{t.contactPage.whatsappChat}</span>
                  </a>
                </div>

                <div className="mt-3.5 p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
                  <p className="text-[11px] sm:text-xs text-slate-500">
                    <Rich text={t.contactPage.quickResponse} strongClassName="text-slate-700" />
                  </p>
                </div>
              </div>

            </div>

          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}