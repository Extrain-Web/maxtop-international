/* eslint-disable @typescript-eslint/no-explicit-any */
// src/app/products/page.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import type { ProductCategory, ProductItem } from "@/data/productsData";
import { useSiteData } from "@/lib/site-data";
import { sendFormInquiry } from "@/lib/inquiry-client";
import {
  ArrowRight,
  Search,
  Sparkles,
  X,
  CheckCircle2,
  Send,
  Layers,
  Ruler,
  DollarSign,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useI18n } from "@/i18n/I18nProvider";
import { Rich } from "@/i18n/Rich";

// আন্তর্জাতিক সাইজ কনভার্সন ডেটা (US, UK, EU, AU)
const internationalSizeGuide = [
  { standard: "XS", usa: "0~2", uk_au: "2~4", eu: "30~32" },
  { standard: "S", usa: "4~6", uk_au: "6~8", eu: "34~36" },
  { standard: "M", usa: "8~10", uk_au: "10~12", eu: "38~40" },
  { standard: "L", usa: "12~14", uk_au: "14~16", eu: "42~44" },
  { standard: "XL", usa: "16~18", uk_au: "18~20", eu: "46~48" },
  { standard: "2XL", usa: "20~22", uk_au: "22~24", eu: "50~52" },
];

// কার্ডের সাইজ: অ্যাডমিনে দেওয়া সাইজ দেখায়; XS–2XL হলে রিজিয়ন অনুযায়ী কনভার্সন দেখায়
const cardSizes = (sizes?: string[]) =>
  sizes && sizes.length ? sizes : internationalSizeGuide.map((s) => s.standard);
function sizeLabel(size: string, region: "us" | "uk" | "eu" | "au") {
  const g = internationalSizeGuide.find((s) => s.standard === size);
  if (!g) return size;
  const v = region === "us" ? g.usa : region === "eu" ? g.eu : g.uk_au;
  return `${v} (${g.standard})`;
}

export default function ProductsPage() {
  const { t } = useI18n();
  const { productCategoryAssets, productAssets, img } = useSiteData();
  // বাই ডিফল্ট "all" সিলেক্টেড থাকবে (সব প্রোডাক্ট দেখাবে)
  const [selectedCatId, setSelectedCatId] = useState<string>("all");
  const [selectedAudience, setSelectedAudience] = useState<"all" | "men" | "women" | "kids">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [inquiryProduct, setInquiryProduct] = useState<ProductItem | null>(null);
  const [inquiryType, setInquiryType] = useState<"price" | "sample">("price");
  const [isSubmitted, setIsSubmitted] = useState(false);

  // সাইজ চার্ট মোডাল স্টেট
  const [showSizeModal, setShowSizeModal] = useState(false);

  // প্রতিটি প্রোডাক্টের সিলেক্টেড সাইজ রিজিয়ন (ডিফল্ট: US)
  const [cardRegions, setCardRegions] = useState<Record<string, "us" | "uk" | "eu" | "au">>({});

  // সক্রিয় ক্যাটাগরি তথ্য
  const productCategories: ProductCategory[] = productCategoryAssets.map((a, i) => ({
    ...a,
    ...t.productCategories[i],
  }));
  const allProductsCatalog: ProductItem[] = productAssets.map((a, i) => ({
    ...a,
    ...t.productItems[i],
  }));

  const activeCategory: ProductCategory | undefined =
    productCategories.find((c) => c.id === selectedCatId);

  // বর্তমান ক্যাটাগরির জন্য অডিয়েন্স কাউন্ট
  const audienceCounts = {
    all: allProductsCatalog.filter((item) =>
      selectedCatId === "all" ? true : item.categoryId === selectedCatId
    ).length,
    men: allProductsCatalog.filter(
      (item) =>
        (selectedCatId === "all" ? true : item.categoryId === selectedCatId) &&
        item.audience === "men"
    ).length,
    women: allProductsCatalog.filter(
      (item) =>
        (selectedCatId === "all" ? true : item.categoryId === selectedCatId) &&
        item.audience === "women"
    ).length,
    kids: allProductsCatalog.filter(
      (item) =>
        (selectedCatId === "all" ? true : item.categoryId === selectedCatId) &&
        item.audience === "kids"
    ).length,
  };

  const availableAudienceTabs = [
    { id: "all", label: t.products.tabs.all, count: audienceCounts.all },
    { id: "men", label: t.products.tabs.men, count: audienceCounts.men },
    { id: "women", label: t.products.tabs.women, count: audienceCounts.women },
    { id: "kids", label: t.products.tabs.kids, count: audienceCounts.kids },
  ].filter((tab) => tab.id === "all" || tab.count > 0);

  // ফিল্টার করা প্রোডাক্ট তালিকা (ক্যাটাগরি + অডিয়েন্স + সার্চ)
  const filteredProducts = allProductsCatalog.filter((item) => {
    const matchCat = selectedCatId === "all" ? true : item.categoryId === selectedCatId;
    const matchAudience =
      selectedAudience === "all" || item.audience === selectedAudience;
    const matchSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.material.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.desc && item.desc.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchCat && matchAudience && matchSearch;
  });

  const handleCategorySelect = (id: string) => {
    setSelectedCatId(id);
    setSelectedAudience("all");
    const el = document.getElementById("products-grid");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleSampleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void sendFormInquiry(e.currentTarget, {
      source: "product",
      category: `${inquiryType === "price" ? "Price quote" : "Sample request"}: ${inquiryProduct?.name ?? ""} (#${inquiryProduct?.id ?? ""})`,
    });
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      setInquiryProduct(null);
    }, 2800);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">
      <Navbar />

      <main className="flex-grow">
        {/* ── ১. টপ হেডার ব্যানার (মার্জিত ডার্ক নেভি ও এমারেল্ড অ্যাকসেন্ট) ── */}
        <section
          className="relative py-20 sm:py-24 px-4 sm:px-6 lg:px-8 text-center text-white bg-cover bg-center overflow-hidden"
          style={{
            backgroundImage: `linear-gradient(rgba(7, 29, 46, 0.85), rgba(7, 29, 46, 0.92)), url('${img("productsPage.hero")}')`,
          }}
        >
          <div className="relative max-w-4xl mx-auto z-10 space-y-3">
            <span className="inline-block px-3.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 uppercase tracking-widest backdrop-blur-md">
              {t.productsPage.heroBadge}
            </span>
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight text-white drop-shadow-sm">
              {t.productsPage.heroTitle}
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-slate-200 max-w-2xl mx-auto leading-relaxed">
              {t.productsPage.heroSubtitle}
            </p>
          </div>
        </section>

        {/* ── ২. ১২টি ক্যাটাগরি ফটো গ্রিড ("ALL" অপশন সহ) ── */}
        <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center mb-10 space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold uppercase tracking-wider">
              <span>{t.productsPage.divisionsBadge}</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-[#0B2B43] tracking-tight">
              {t.productsPage.selectCategory}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              {t.productsPage.selectCategorySub}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            
            {/* বিশেষ "ALL PRODUCTS" কার্ড */}
            <button
              onClick={() => handleCategorySelect("all")}
              className={`group relative h-28 sm:h-36 rounded-2xl overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 border-2 text-center flex items-center justify-center cursor-pointer ${
                selectedCatId === "all"
                  ? "border-emerald-500 ring-4 ring-emerald-500/20 scale-[1.02]"
                  : "border-slate-200 hover:border-emerald-400"
              }`}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-[#0B2B43] to-[#071D2E]" />
              <div className="relative z-10 p-3">
                <span className="block text-base sm:text-xl font-black text-white tracking-wide">
                  {t.productsPage.allCollections}
                </span>
                <span className="text-[10px] sm:text-xs text-emerald-400 font-bold block mt-0.5">
                  {t.productsPage.viewFullCatalog} &rarr;
                </span>
              </div>
            </button>

            {/* ১২টি ক্যাটাগরি কার্ড */}
            {productCategories.map((cat) => {
              const isSelected = selectedCatId === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => handleCategorySelect(cat.id)}
                  className={`group relative h-28 sm:h-36 rounded-2xl overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 border-2 text-center flex items-center justify-center cursor-pointer ${
                    isSelected
                      ? "border-emerald-500 ring-4 ring-emerald-500/20 scale-[1.02]"
                      : "border-transparent hover:border-slate-300"
                  }`}
                >
                  <img
                    src={cat.coverImg}
                    alt={cat.name}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div
                    className={`absolute inset-0 transition-opacity ${
                      isSelected
                        ? "bg-[#071D2E]/80"
                        : "bg-slate-950/60 group-hover:bg-slate-950/40"
                    }`}
                  />
                  <span className="relative z-10 text-base sm:text-lg font-black text-white tracking-wide drop-shadow-md group-hover:scale-105 transition-transform px-2">
                    {cat.name}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* ── ৩. অ্যাক্টিভ ক্যাটাগরি ব্যানার (যদি ক্যাটাগরি ফিল্টার করা থাকে) ── */}
        <div id="products-grid" className="scroll-mt-24">
          {selectedCatId !== "all" && activeCategory && (
            <section
              className="relative py-12 sm:py-16 px-4 sm:px-6 lg:px-8 text-white bg-cover bg-center overflow-hidden mb-8"
              style={{
                backgroundImage: `linear-gradient(rgba(11, 43, 67, 0.88), rgba(11, 43, 67, 0.94)), url('${activeCategory.bannerImg}')`,
              }}
            >
              <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                    {t.productsPage.activeFilter}
                  </span>
                  <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
                    {activeCategory.fullName}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-200 max-w-xl">
                    {activeCategory.desc}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleCategorySelect("all")}
                    className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs transition border border-white/20 cursor-pointer"
                  >
                    {t.productsPage.clearFilter}
                  </button>
                  <Link
                    href="/contact"
                    className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#071D2E] font-bold text-xs uppercase tracking-wider transition-all shadow-md flex items-center gap-1.5"
                  >
                    <span>{t.productsPage.requestMoq}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </section>
          )}
        </div>

        {/* ── ৪. জেন্ডার ফিল্টার ট্যাব, সাইজ চার্ট বাটন ও সার্চ বার ── */}
        <section className="py-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
            
            {/* জেন্ডার ট্যাব */}
            <div className="flex items-center gap-2 flex-wrap">
              {availableAudienceTabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setSelectedAudience(tab.id as any)}
                  className={`px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
                    selectedAudience === tab.id
                      ? "bg-[#0B2B43] text-white shadow-sm"
                      : "bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:text-slate-900"
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.id !== "all" && (
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold ${
                      selectedAudience === tab.id ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                    }`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* সাইজ চার্ট বাটন ও সার্চ ইনপুট */}
            <div className="flex items-center gap-3 w-full md:w-auto">
              <button
                type="button"
                onClick={() => setShowSizeModal(true)}
                className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-300 transition shadow-2xs cursor-pointer"
              >
                <Ruler className="w-3.5 h-3.5 text-emerald-600" />
                <span>{t.products.sizeChartBtn}</span>
              </button>

              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder={t.productsPage.searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-2xs"
                />
              </div>
            </div>

          </div>

          {/* স্ট্যাটাস বার: কতগুলো প্রোডাক্ট দেখাচ্ছে */}
          <div className="pt-3 flex items-center justify-between text-xs text-slate-500">
            <span>
              {t.productsPage.showingPrefix}{" "}
              <strong className="text-[#0B2B43]">{filteredProducts.length}</strong> {t.productsPage.stylesIn}{" "}
              <strong className="text-emerald-700">
                {selectedCatId === "all" ? t.productsPage.allDivisions : activeCategory?.name}
              </strong>
            </span>
            {selectedCatId !== "all" && (
              <button
                onClick={() => handleCategorySelect("all")}
                className="text-emerald-700 font-bold hover:underline cursor-pointer"
              >
                {t.productsPage.switchBack}
              </button>
            )}
          </div>
        </section>

        {/* ── ৫. প্রোডাক্ট কার্ড গ্রিড (স্ক্রিনশটের মতো নিখুঁত ৩×২ সাইজ গ্রিড সহ) ── */}
        <section className="pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          {filteredProducts.length === 0 ? (
            <div className="py-16 text-center bg-white rounded-3xl border border-dashed border-slate-300 p-8">
              <Layers className="w-10 h-10 text-slate-400 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-slate-800">{t.productsPage.noResultsTitle}</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                {t.productsPage.noResultsText}
              </p>
              <button
                onClick={() => {
                  setSelectedCatId("all");
                  setSelectedAudience("all");
                  setSearchQuery("");
                }}
                className="mt-4 px-5 py-2.5 rounded-xl bg-[#0B2B43] text-white text-xs font-bold transition hover:bg-emerald-600"
              >
                {t.productsPage.resetFilters}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
              {filteredProducts.map((item) => {
                const productColors: string[] =
                  Array.isArray(item.colors) && item.colors.length > 0
                    ? item.colors
                    : ["#0B2B43", "#334155", "#64748B", "#FFFFFF"];

                // কার্ডের বর্তমান সিলেক্টেড রিজিয়ন (ডিফল্ট: US)
                const activeRegion = cardRegions[item.id] || "us";

                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl overflow-hidden border border-slate-200/90 flex flex-col justify-between group shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div>
                      {/* ১. প্রোডাক্ট ছবি (১:১ স্কয়ার স্টুডিও ক্যানভাস - কোনো কাপড়/হ্যাং-ট্যাগ কাটবে না) */}
                      <div className="relative aspect-square w-full overflow-hidden bg-[#F8FAFC] flex items-center justify-center border-b border-slate-100 group/img">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-500"
                          loading="lazy"
                        />
                        <div className="absolute top-2.5 left-2.5 z-10">
                          <span className="px-2 py-0.5 rounded-md bg-[#0B2B43]/85 backdrop-blur-xs text-emerald-300 text-[10px] font-black uppercase tracking-wider shadow-xs">
                            {t.products.audience[item.audience]}
                          </span>
                        </div>
                        {item.gsm && (
                          <div className="absolute top-2.5 right-2.5 z-10">
                            <span className="px-2 py-0.5 rounded-md bg-white/95 backdrop-blur-xs text-slate-800 text-[10px] font-black uppercase tracking-wider shadow-xs border border-slate-200">
                              {item.gsm}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* ২. বিবরণী ও জিএসএম */}
                      <div className="p-3.5 sm:p-4 space-y-2.5">
                        <div>
                          <h4 className="text-sm sm:text-base font-black text-[#0B2B43] leading-snug line-clamp-1 group-hover:text-emerald-700 transition-colors">
                            {item.name}
                          </h4>
                          <p className="text-xs font-semibold text-emerald-700 mt-0.5 line-clamp-1">
                            {item.material}
                          </p>
                          {item.desc && (
                            <p className="text-[11px] text-slate-500 leading-normal mt-0.5 line-clamp-1">
                              {item.desc}
                            </p>
                          )}
                        </div>

                        {/* কালার ও সাইজ সেকশন (এক কমপ্যাক্ট লাইনে) */}
                        <div className="pt-2 border-t border-slate-100 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              {productColors.map((color: string, i: number) => (
                                <span
                                  key={i}
                                  className="w-3.5 h-3.5 rounded-full border border-slate-300 shadow-2xs hover:scale-110 transition-transform"
                                  style={{ backgroundColor: color }}
                                  title={`${t.products.colorOption} ${i + 1}`}
                                />
                              ))}
                            </div>

                            <div className="inline-flex items-center p-0.5 rounded-md bg-slate-100 border border-slate-200">
                              {(["us", "uk", "eu", "au"] as const).map((reg) => (
                                <button
                                  type="button"
                                  key={reg}
                                  onClick={() =>
                                    setCardRegions((prev) => ({ ...prev, [item.id]: reg }))
                                  }
                                  className={`px-1.5 py-0.5 rounded text-[10px] font-black uppercase transition-all cursor-pointer ${
                                    activeRegion === reg
                                      ? "bg-[#0B2B43] text-white shadow-2xs"
                                      : "text-slate-500 hover:text-slate-900"
                                  }`}
                                >
                                  {reg}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* কমপ্যাক্ট ৩×২ সাইজ গ্রিড */}
                          <div className="grid grid-cols-3 gap-1 pt-0.5">
                            {cardSizes(item.sizes).map((size) => (
                              <div
                                key={size}
                                className="py-1 px-0.5 rounded-md bg-slate-50 border border-slate-200 text-slate-800 text-[10px] sm:text-[11px] font-bold text-center whitespace-nowrap hover:border-emerald-300 hover:bg-emerald-50/50 transition-colors"
                              >
                                {sizeLabel(size, activeRegion)}
                              </div>
                            ))}
                          </div>
                        </div>

                      </div>
                    </div>

                    {/* ৩. ডুয়াল অ্যাকশন বাটন [ Get Price ] + [ Get Sample ] */}
                    <div className="p-3.5 sm:p-4 pt-0">
                      <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setInquiryProduct(item);
                            setInquiryType("price");
                            setIsSubmitted(false);
                          }}
                          className="py-2.5 px-1.5 sm:px-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] sm:text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer shadow-2xs active:scale-95 whitespace-nowrap"
                        >
                          <DollarSign className="w-3.5 h-3.5 shrink-0" />
                          <span>{t.products.priceForm.getPrice}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setInquiryProduct(item);
                            setInquiryType("sample");
                            setIsSubmitted(false);
                          }}
                          className="py-2.5 px-1.5 sm:px-2 rounded-xl bg-[#0B2B43] hover:bg-[#071D2E] text-white text-[11px] sm:text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer shadow-2xs active:scale-95 whitespace-nowrap"
                        >
                          <Send className="w-3 h-3 shrink-0" />
                          <span>{t.products.priceForm.getSample}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* কাস্টম আরএফকিউ ব্যানার */}
          <div className="mt-16 bg-gradient-to-r from-[#071D2E] to-[#0B2B43] rounded-3xl p-8 sm:p-10 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left">
              <div className="inline-flex items-center gap-1.5 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-4 h-4" /> {t.productsPage.customRndBadge}
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {t.productsPage.customTitle}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
                {t.productsPage.customText}
              </p>
            </div>

            <div className="shrink-0">
              <Link
                href="/contact"
                className="px-7 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#071D2E] font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-emerald-500/25 flex items-center gap-2"
              >
                <span>{t.productsPage.submitTechpack}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* ── ৬. আন্তর্জাতিক সাইজ চার্ট মোডাল ── */}
        {showSizeModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden">
              
              <button
                onClick={() => setShowSizeModal(false)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="p-6 bg-slate-50 border-b border-slate-200">
                <span className="text-[10px] font-bold tracking-widest text-emerald-600 uppercase">
                  {t.sizeChart.kicker}
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-[#0B2B43] mt-1">
                  {t.sizeChart.title}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {t.sizeChart.subtitle}
                </p>
              </div>

              <div className="p-6 overflow-x-auto">
                <table className="w-full text-center border-collapse border border-slate-200 text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-100 text-[#0B2B43] font-black">
                      <th className="border border-slate-200 py-3 px-3 text-left">{t.sizeChart.standardRegion}</th>
                      {internationalSizeGuide.map((item) => (
                        <th
                          key={item.standard}
                          className={`border border-slate-200 py-3 px-2 ${
                            ["XS", "M", "XL"].includes(item.standard)
                              ? "bg-emerald-50 text-emerald-800"
                              : ""
                          }`}
                        >
                          {item.standard}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-semibold text-slate-700">
                    <tr className="hover:bg-slate-50 transition-colors">
                      <td className="border border-slate-200 py-3 px-3 text-left font-bold text-slate-900 bg-slate-50/50">
                        {t.sizeChart.usaRow}
                      </td>
                      {internationalSizeGuide.map((item) => (
                        <td key={item.standard} className="border border-slate-200 py-3 px-2 font-mono">
                          {item.usa}
                        </td>
                      ))}
                    </tr>

                    <tr className="hover:bg-slate-50 transition-colors">
                      <td className="border border-slate-200 py-3 px-3 text-left font-bold text-slate-900 bg-slate-50/50">
                        {t.sizeChart.ukAuRow}
                      </td>
                      {internationalSizeGuide.map((item) => (
                        <td key={item.standard} className="border border-slate-200 py-3 px-2 font-mono">
                          {item.uk_au}
                        </td>
                      ))}
                    </tr>

                    <tr className="hover:bg-slate-50 transition-colors">
                      <td className="border border-slate-200 py-3 px-3 text-left font-bold text-slate-900 bg-slate-50/50">
                        {t.sizeChart.euRow}
                      </td>
                      {internationalSizeGuide.map((item) => (
                        <td key={item.standard} className="border border-slate-200 py-3 px-2 font-mono">
                          {item.eu}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>

                <div className="mt-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed">
                  <Rich text={t.sizeChart.customNote} strongClassName="text-slate-800" />
                </div>
              </div>

              <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowSizeModal(false)}
                  className="px-5 py-2.5 rounded-lg bg-[#0B2B43] hover:bg-emerald-600 text-white text-xs font-bold transition cursor-pointer"
                >
                  {t.sizeChart.closeChart}
                </button>
              </div>

            </div>
          </div>
        )}

        {/* ── ৭. স্যাম্পল ও প্রাইস কোটেশন মোডাল ── */}
        {inquiryProduct && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
            <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden max-h-[92vh] flex flex-col">
              <button
                onClick={() => setInquiryProduct(null)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition cursor-pointer z-10"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="p-5 sm:p-6 bg-slate-50 border-b border-slate-100">
                <span className="text-[10px] font-bold tracking-widest text-emerald-600 uppercase">
                  {inquiryType === "price" ? t.products.priceForm.fobTitle : t.products.sampleProtocol}
                </span>
                <h3 className="text-lg sm:text-xl font-extrabold text-[#0B2B43] mt-1">
                  {inquiryProduct.name}
                </h3>
                <div className="flex items-center gap-3 mt-3 p-2.5 rounded-xl bg-white border border-slate-200 text-xs">
                  <img
                    src={inquiryProduct.image}
                    alt={inquiryProduct.name}
                    className="w-12 h-12 rounded-lg object-cover bg-slate-100 shrink-0"
                  />
                  <div className="flex-1 truncate">
                    <span className="font-bold text-slate-800">{inquiryProduct.material}</span>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {t.products.weightLabel} <strong className="text-slate-800">{inquiryProduct.gsm}</strong> · MOQ: <strong className="text-emerald-700">{inquiryProduct.moq}</strong>
                    </div>
                  </div>
                </div>

                {/* টাইপ সুইচার */}
                <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-200/80 rounded-xl mt-3 border border-slate-300">
                  <button
                    type="button"
                    onClick={() => setInquiryType("price")}
                    className={`py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      inquiryType === "price"
                        ? "bg-white text-emerald-700 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <DollarSign className="w-3.5 h-3.5" />
                    <span>{t.products.priceForm.requestFob}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setInquiryType("sample")}
                    className={`py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      inquiryType === "sample"
                        ? "bg-white text-[#0B2B43] shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{t.products.priceForm.inquireSample}</span>
                  </button>
                </div>
              </div>

              <div className="p-5 sm:p-6 overflow-y-auto flex-1">
                {isSubmitted ? (
                  <div className="py-8 text-center space-y-3">
                    <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <h4 className="text-lg font-bold text-[#0B2B43]">
                      {inquiryType === "price" ? t.products.priceForm.receivedTitle : t.products.sampleReceivedTitle}
                    </h4>
                    <p className="text-xs text-slate-500 max-w-xs mx-auto">
                      {t.products.priceForm.receivedText}
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSampleSubmit} className="space-y-3.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          {t.products.form.name}
                        </label>
                        <input
                          type="text"
                          required
                          name="name"
                          placeholder={t.products.form.namePh2}
                          className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          {t.products.form.email}
                        </label>
                        <input
                          type="email"
                          required
                          name="email"
                          placeholder={t.products.form.emailPh2}
                          className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          {t.products.form.company}
                        </label>
                        <input
                          type="text"
                          required
                          name="company"
                          placeholder={t.products.form.companyPh}
                          className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          {inquiryType === "price" ? t.products.priceForm.qtyLabel : t.products.form.targetSizing}
                        </label>
                        {inquiryType === "price" ? (
                          <input
                            type="text"
                            required
                            name="quantity"
                            placeholder={t.products.priceForm.qtyPh}
                            className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                        ) : (
                          <select name="sizing" className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
                            <option>{t.products.form.sizingUsa}</option>
                            <option>{t.products.form.sizingUk}</option>
                            <option>{t.products.form.sizingEu}</option>
                            <option>{t.products.form.sizingCustom}</option>
                          </select>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {inquiryType === "price" ? t.products.priceForm.notesLabel : t.products.form.colorNotes2}
                      </label>
                      <textarea
                        name="message"
                        rows={2}
                        placeholder={
                          inquiryType === "price"
                            ? t.products.priceForm.notesPh
                            : t.products.form.colorNotesPh2
                        }
                        className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      ></textarea>
                    </div>

                    <button
                      type="submit"
                      className={`w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer active:scale-98 ${
                        inquiryType === "price"
                          ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                          : "bg-[#0B2B43] hover:bg-[#071D2E] text-white"
                      }`}
                    >
                      {inquiryType === "price" ? (
                        <>
                          <DollarSign className="w-3.5 h-3.5" />
                          <span>{t.products.priceForm.submit}</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" />
                          <span>{t.products.form.submit}</span>
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}