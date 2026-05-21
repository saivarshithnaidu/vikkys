"use client";

import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { 
  Search, 
  Leaf, 
  Flame, 
  Sparkles, 
  ChevronUp,
  Coffee, 
  Menu as MenuIcon, 
  X, 
  Info, 
  MapPin, 
  Clock, 
  Phone,
  ExternalLink
} from "lucide-react";
import { featuredItems, menuCategories, MenuItem } from "../lib/data/menu";

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [vegFilter, setVegFilter] = useState<"all" | "veg" | "non-veg">("all");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotification, setShowNotification] = useState(true);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [headerScrolled, setHeaderScrolled] = useState(false);

  // 3D Carousel States & Refs
  const [activeCarouselIndex, setActiveCarouselIndex] = useState(0);
  const [isCarouselHovered, setIsCarouselHovered] = useState(false);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  // Auto-play for 3D Carousel
  useEffect(() => {
    if (isCarouselHovered) return;
    const interval = setInterval(() => {
      setActiveCarouselIndex((prev) => (prev + 1) % featuredItems.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [isCarouselHovered]);

  const getCarouselOffset = useCallback((index: number) => {
    let diff = index - activeCarouselIndex;
    const half = Math.floor(featuredItems.length / 2);
    while (diff > half) diff -= featuredItems.length;
    while (diff < -half) diff += featuredItems.length;
    return diff;
  }, [activeCarouselIndex]);

  const handleSwipe = useCallback(() => {
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        setActiveCarouselIndex((prev) => (prev + 1) % featuredItems.length);
      } else {
        setActiveCarouselIndex((prev) => (prev - 1 + featuredItems.length) % featuredItems.length);
      }
    }
  }, []);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    touchEndX.current = e.changedTouches[0].clientX;
    handleSwipe();
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    touchStartX.current = e.clientX;
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    touchEndX.current = e.clientX;
    handleSwipe();
  };

  const handleCardClick = (index: number, item: any) => {
    const offset = getCarouselOffset(index);
    if (offset !== 0) {
      setActiveCarouselIndex(index);
    } else {
      // Smooth scroll to menu-book and search/highlight item
      setSearchQuery(item.name);
      setSelectedCategory("all");
      setVegFilter("all");
      const menuSection = document.getElementById("menu-book");
      if (menuSection) {
        menuSection.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  // Refs for scroll reveal
  const revealRefs = useRef<(HTMLElement | null)[]>([]);
  const categoryBarRef = useRef<HTMLDivElement>(null);

  // Scroll effects
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 600);
      setHeaderScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // IntersectionObserver for scroll reveal
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -60px 0px" }
    );

    const elements = document.querySelectorAll(".scroll-reveal");
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  // Filter items based on search query, category and veg/non-veg filters
  const filteredCategories = useMemo(() => {
    return menuCategories.map((category) => {
      const matchedItems = category.items.filter((item) => {
        const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                              item.description.toLowerCase().includes(searchQuery.toLowerCase());
        
        const matchesVeg = vegFilter === "all" ||
                           (vegFilter === "veg" && item.isVeg) ||
                           (vegFilter === "non-veg" && !item.isVeg);
        
        return matchesSearch && matchesVeg;
      });

      return {
        ...category,
        items: matchedItems
      };
    }).filter((category) => {
      const matchesCategoryFilter = selectedCategory === "all" || category.id === selectedCategory;
      return matchesCategoryFilter && category.items.length > 0;
    });
  }, [searchQuery, selectedCategory, vegFilter]);

  // Count total matches
  const totalMatchesCount = useMemo(() => {
    return filteredCategories.reduce((acc, cat) => acc + cat.items.length, 0);
  }, [filteredCategories]);

  // Total items count
  const totalItemsCount = useMemo(() => {
    return menuCategories.reduce((acc, cat) => acc + cat.items.length, 0);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#F7F4EB] text-[#2B1D11] font-sans grain-overlay">
      {/* ═══════════════ Top Announcement Banner ═══════════════ */}
      {showNotification && (
        <div className="bg-gradient-to-r from-[#2B1D11] via-[#3D2A1A] to-[#2B1D11] text-[#F7F4EB] px-4 py-2.5 text-xs md:text-sm font-medium flex justify-between items-center relative overflow-hidden">
          {/* Animated shimmer on banner */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.03] to-transparent animate-[shimmer_4s_ease-in-out_infinite]" />
          <div className="flex items-center gap-2.5 mx-auto relative z-10">
            <Sparkles className="h-3.5 w-3.5 text-[#C8956D] animate-pulse" />
            <span className="tracking-wide">Welcome to Vikky&apos;s Gardens – Savor the Fine Editorial Blend of Nature &amp; Gastronomy</span>
            <Sparkles className="h-3.5 w-3.5 text-[#C8956D] animate-pulse hidden sm:block" />
          </div>
          <button 
            onClick={() => setShowNotification(false)}
            className="hover:text-[#C8956D] transition-colors focus:outline-none relative z-10 ml-4"
            aria-label="Close alert"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* ═══════════════ Header Navigation ═══════════════ */}
      <header className={`sticky top-0 z-40 backdrop-blur-xl py-4 px-6 md:px-12 flex justify-between items-center transition-all duration-500 ${
        headerScrolled 
          ? "header-scrolled bg-[#F7F4EB]/85 shadow-[0_1px_12px_rgba(43,29,17,0.04)]" 
          : "bg-[#F7F4EB]/70 border-b border-[#2B1D11]/[0.03]"
      }`}>
        <div className="flex items-center gap-3">
          {/* Logo mark */}
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#2B1D11] to-[#4A3728] flex items-center justify-center shadow-sm">
            <Coffee className="h-4 w-4 text-[#C8956D]" />
          </div>
          <div className="flex flex-col">
            <span className="font-display text-xl md:text-2xl font-bold tracking-tight text-[#2B1D11] leading-none">
              Vikkys
            </span>
            <span className="text-[8px] font-bold tracking-[0.3em] uppercase text-[#9D6B43] leading-none mt-0.5">
              Gardens
            </span>
          </div>
        </div>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-8 text-[13px] font-medium text-[#6E5A4B]">
          <a href="#featured" className="hover:text-[#2B1D11] transition-colors relative group">
            Featured
            <span className="absolute -bottom-1 left-0 w-0 h-[1.5px] bg-[#9D6B43] group-hover:w-full transition-all duration-300" />
          </a>
          <a href="#menu-book" className="hover:text-[#2B1D11] transition-colors relative group">
            Menu Book
            <span className="absolute -bottom-1 left-0 w-0 h-[1.5px] bg-[#9D6B43] group-hover:w-full transition-all duration-300" />
          </a>
          <a href="#about" className="hover:text-[#2B1D11] transition-colors relative group">
            Our Story
            <span className="absolute -bottom-1 left-0 w-0 h-[1.5px] bg-[#9D6B43] group-hover:w-full transition-all duration-300" />
          </a>
          <a href="#contact" className="hover:text-[#2B1D11] transition-colors relative group">
            Contact
            <span className="absolute -bottom-1 left-0 w-0 h-[1.5px] bg-[#9D6B43] group-hover:w-full transition-all duration-300" />
          </a>
        </nav>

        {/* CTA Button */}
        <div className="hidden md:flex items-center gap-4">
          <a 
            href="#menu-book" 
            className="bg-gradient-to-r from-[#2B1D11] to-[#3D2A1A] text-[#F7F4EB] hover:from-[#9D6B43] hover:to-[#C8956D] px-6 py-2.5 rounded-full text-[11px] font-bold uppercase tracking-[0.15em] transition-all duration-400 shadow-[0_4px_14px_rgba(43,29,17,0.2)] hover:shadow-[0_6px_20px_rgba(157,107,67,0.3)] hover:scale-[1.02]"
          >
            Explore Menu
          </a>
        </div>

        {/* Mobile Menu Trigger */}
        <button 
          onClick={() => setMobileMenuOpen(true)}
          className="md:hidden p-2 text-[#2B1D11] hover:text-[#9D6B43] focus:outline-none transition-colors"
          aria-label="Open menu"
        >
          <MenuIcon className="h-6 w-6" />
        </button>
      </header>

      {/* ═══════════════ Mobile Sidebar Navigation ═══════════════ */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div 
            className="fixed inset-0 bg-[#2B1D11]/40 backdrop-blur-sm" 
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative flex flex-col w-4/5 max-w-sm h-full bg-[#F7F4EB] p-6 shadow-2xl animate-fade-in justify-between">
            <div>
              <div className="flex justify-between items-center pb-6 border-b border-[#2B1D11]/5">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#2B1D11] to-[#4A3728] flex items-center justify-center">
                    <Coffee className="h-3.5 w-3.5 text-[#C8956D]" />
                  </div>
                  <span className="font-display text-xl font-bold text-[#2B1D11]">Vikkys</span>
                </div>
                <button 
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 hover:text-[#9D6B43] focus:outline-none"
                  aria-label="Close menu"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <nav className="flex flex-col gap-1 py-6">
                {[
                  { href: "#featured", label: "Featured Showcase", icon: Sparkles },
                  { href: "#menu-book", label: "Interactive Menu", icon: Coffee },
                  { href: "#about", label: "Our Story", icon: Info },
                  { href: "#contact", label: "Contact", icon: Phone },
                ].map((link) => (
                  <a 
                    key={link.href}
                    href={link.href} 
                    onClick={() => setMobileMenuOpen(false)} 
                    className="flex items-center gap-3 px-4 py-3.5 rounded-xl text-base font-medium text-[#6E5A4B] hover:text-[#2B1D11] hover:bg-white/50 transition-all duration-200"
                  >
                    <link.icon className="h-4.5 w-4.5 text-[#9D6B43]" />
                    {link.label}
                  </a>
                ))}
              </nav>
            </div>

            <div className="pb-8 space-y-4">
              <div className="premium-divider" />
              <a 
                href="#menu-book" 
                onClick={() => setMobileMenuOpen(false)} 
                className="block text-center w-full bg-gradient-to-r from-[#2B1D11] to-[#3D2A1A] text-[#F7F4EB] hover:from-[#9D6B43] hover:to-[#C8956D] py-3.5 rounded-full text-sm font-bold uppercase tracking-[0.12em] transition-all duration-300 shadow-[0_4px_14px_rgba(43,29,17,0.2)]"
              >
                Explore Menu Book
              </a>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════ Hero Section: Premium 3D Carousel Showcase ═══════════════ */}
      <section id="featured" className="relative bg-[#F7F4EB] py-16 sm:py-24 border-b border-[#2B1D11]/5 overflow-hidden">
        {/* Decorative floating circles */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full border border-[#9D6B43]/[0.06] animate-float-slow" />
          <div className="absolute top-1/3 -left-32 w-64 h-64 rounded-full border border-[#9D6B43]/[0.04] animate-float" />
          <div className="absolute bottom-20 right-1/4 w-40 h-40 rounded-full bg-[#9D6B43]/[0.02] animate-float-slow" />
        </div>

        {/* Hero Title */}
        <div className="relative text-center mb-12 md:mb-16">
          <span className="inline-block text-[10px] font-bold tracking-[0.35em] uppercase text-[#9D6B43] bg-[#9D6B43]/[0.06] px-4 py-1.5 rounded-full mb-6 animate-fade-in-delay-1">
            Signature Collection
          </span>
          <h1 className="hero-title font-display text-7xl sm:text-8xl lg:text-[10rem] xl:text-[12rem] leading-[0.85] tracking-tight font-extrabold select-none animate-fade-in">
            <span className="number-accent">Vikkys</span>
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#6E5A4B] font-serif max-w-md mx-auto tracking-wide animate-fade-in-delay-2">
            An interactive horizontal 3D showcase of our finest garden delicacies
          </p>
        </div>

        {/* 3D Carousel Viewport */}
        <div className="max-w-6xl mx-auto w-full px-6 md:px-12 relative flex flex-col items-center">
          
          <div 
            className="w-full carousel-viewport select-none"
            onMouseEnter={() => setIsCarouselHovered(true)}
            onMouseLeave={() => setIsCarouselHovered(false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onMouseDown={handleMouseDown}
            onMouseUp={handleMouseUp}
          >
            {featuredItems.map((item, index) => {
              const offset = getCarouselOffset(index);
              const isActive = offset === 0;
              const isVisible = Math.abs(offset) <= 2;
              
              // Calculate dynamic inline styles for 3D layout
              let transformStyle = "";
              let opacityStyle = 0;
              let zIndexStyle = 0;
              let pointerEvents: "auto" | "none" = "none";

              if (isActive) {
                transformStyle = "translateX(0px) translateZ(80px) rotateY(0deg) scale(1)";
                opacityStyle = 1;
                zIndexStyle = 10;
                pointerEvents = "auto";
              } else if (offset === 1) {
                transformStyle = "translateX(105%) translateZ(-80px) rotateY(-35deg) scale(0.85)";
                opacityStyle = 0.7;
                zIndexStyle = 5;
                pointerEvents = "auto";
              } else if (offset === -1) {
                transformStyle = "translateX(-105%) translateZ(-80px) rotateY(35deg) scale(0.85)";
                opacityStyle = 0.7;
                zIndexStyle = 5;
                pointerEvents = "auto";
              } else if (offset === 2) {
                transformStyle = "translateX(190%) translateZ(-160px) rotateY(-45deg) scale(0.72)";
                opacityStyle = 0.25;
                zIndexStyle = 1;
              } else if (offset === -2) {
                transformStyle = "translateX(-190%) translateZ(-160px) rotateY(45deg) scale(0.72)";
                opacityStyle = 0.25;
                zIndexStyle = 1;
              } else {
                transformStyle = `translateX(${offset > 0 ? 250 : -250}%) translateZ(-250px) rotateY(${offset > 0 ? -50 : 50}deg) scale(0.6)`;
                opacityStyle = 0;
                zIndexStyle = 0;
              }

              if (!isVisible) return null;

              return (
                <div
                  key={item.id}
                  onClick={() => handleCardClick(index, item)}
                  style={{
                    transform: transformStyle,
                    opacity: opacityStyle,
                    zIndex: zIndexStyle,
                    pointerEvents: pointerEvents,
                  }}
                  className={`carousel-card ${isActive ? "carousel-card-active" : ""}`}
                >
                  <div className="absolute top-6 left-6 font-display text-4xl font-bold select-none number-accent opacity-30">
                    {item.id}
                  </div>

                  {/* Card Image */}
                  <div className="carousel-card-img-container">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image}
                      alt={item.name}
                      draggable={false}
                      className="carousel-card-img"
                    />
                  </div>

                  {/* Card Content Details */}
                  <div className="carousel-card-content mt-4">
                    <span className="text-[9px] font-bold tracking-[0.25em] uppercase text-[#9D6B43] bg-[#9D6B43]/[0.06] px-3 py-1 rounded-full inline-block mb-3">
                      ₹{item.price}
                    </span>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-[#2B1D11] leading-none mb-2">
                      {item.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#6E5A4B]/80 font-serif leading-relaxed max-w-xs mx-auto mb-4">
                      {item.description}
                    </p>

                    {/* Veg/Non-Veg Tag */}
                    <div className="flex items-center justify-center gap-1.5">
                      {item.isVeg ? (
                        <span className="w-3.5 h-3.5 border-[1.5px] border-green-600 rounded-[3px] flex items-center justify-center bg-green-50/50">
                          <span className="w-1 h-1 bg-green-600 rounded-full" />
                        </span>
                      ) : (
                        <span className="w-3.5 h-3.5 border-[1.5px] border-red-700 rounded-[3px] flex items-center justify-center bg-red-50/50">
                          <span className="w-0 h-0 border-l-[3px] border-l-transparent border-r-[3px] border-r-transparent border-b-[5px] border-b-red-700" />
                        </span>
                      )}
                      <span className="text-[9px] font-bold text-[#6E5A4B]/60 uppercase tracking-[0.1em]">
                        {item.isVeg ? "Veg" : "Non-Veg"}
                      </span>
                    </div>

                    {isActive && (
                      <span className="text-[8px] font-bold text-[#9D6B43] uppercase tracking-[0.2em] block mt-4 animate-pulse">
                        Click active card to view in menu
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Interactive Navigation controls */}
          <div className="flex items-center gap-8 mt-8 sm:mt-12 z-20">
            <button
              onClick={() => setActiveCarouselIndex((prev) => (prev - 1 + featuredItems.length) % featuredItems.length)}
              className="carousel-control-btn"
              aria-label="Previous signature item"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="h-5 w-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
            </button>

            {/* Pagination dots */}
            <div className="flex items-center gap-2">
              {featuredItems.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setActiveCarouselIndex(index)}
                  className={`carousel-dot ${index === activeCarouselIndex ? "carousel-dot-active" : ""}`}
                  aria-label={`Jump to signature item ${index + 1}`}
                />
              ))}
            </div>

            <button
              onClick={() => setActiveCarouselIndex((prev) => (prev + 1) % featuredItems.length)}
              className="carousel-control-btn"
              aria-label="Next signature item"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="h-5 w-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
              </svg>
            </button>
          </div>

        </div>
      </section>

      {/* ═══════════════ Stats Banner ═══════════════ */}
      <section className="bg-gradient-to-r from-[#2B1D11] via-[#3D2A1A] to-[#2B1D11] py-10 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03]">
          <div className="absolute top-0 left-1/4 w-60 h-60 rounded-full border border-white" />
          <div className="absolute bottom-0 right-1/4 w-40 h-40 rounded-full border border-white" />
        </div>
        <div className="max-w-5xl mx-auto px-6 md:px-12 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: `${totalItemsCount}+`, label: "Menu Items" },
              { value: `${menuCategories.length}`, label: "Categories" },
              { value: "100%", label: "Fresh Ingredients" },
              { value: "5★", label: "Customer Rating" },
            ].map((stat, i) => (
              <div key={i} className="scroll-reveal">
                <div className="font-display text-3xl md:text-4xl font-bold text-[#C8956D] mb-1">{stat.value}</div>
                <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#F7F4EB]/50">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ Philosophy & Botanicals Section ═══════════════ */}
      <section className="py-20 bg-gradient-to-b from-[#F7F4EB] to-[#F2EDE3] border-b border-[#2B1D11]/5">
        <div className="max-w-6xl mx-auto px-6 md:px-12">
          <div className="text-center mb-16 scroll-reveal">
            <span className="inline-block text-[10px] font-bold tracking-[0.35em] uppercase text-[#9D6B43] bg-[#9D6B43]/[0.06] px-4 py-1.5 rounded-full mb-4">
              The Garden Manifesto
            </span>
            <h2 className="font-serif text-4xl md:text-5xl font-semibold tracking-tight text-[#2B1D11] mb-4">
              The Three Pillars of Vikky&apos;s Gardens
            </h2>
            <p className="text-[#6E5A4B] text-sm md:text-base leading-relaxed max-w-lg mx-auto">
              We cultivate a unique harmony between botanical serenity, artisanal culinary craft, and premium hospitality.
            </p>
          </div>

          <div className="philosophy-grid">
            {/* Pillar 1: Nature */}
            <div 
              onClick={() => {
                setVegFilter("veg");
                setSelectedCategory("all");
                setSearchQuery("");
                const menuSection = document.getElementById("menu-book");
                if (menuSection) menuSection.scrollIntoView({ behavior: "smooth" });
              }}
              className="philosophy-card scroll-reveal cursor-pointer"
            >
              <div className="philosophy-card-icon">
                <Leaf className="h-6 w-6" />
              </div>
              <h3 className="font-serif text-2xl font-medium text-[#2B1D11] mb-3">01. Pure Nature</h3>
              <p className="text-xs sm:text-sm text-[#6E5A4B]/90 leading-relaxed font-medium">
                Our dishes feature organic, garden-grown herbs harvested directly from our botanical lawns. We believe in farm-to-table integrity and local sustainable cultivation.
              </p>
              <div className="mt-6 flex items-center gap-1.5 text-xs font-bold text-[#9D6B43] tracking-wide">
                <span>View Organic Items</span>
                <span>→</span>
              </div>
            </div>

            {/* Pillar 2: Craft */}
            <div 
              onClick={() => {
                setSelectedCategory("espresso-classics");
                setVegFilter("all");
                setSearchQuery("");
                const menuSection = document.getElementById("menu-book");
                if (menuSection) menuSection.scrollIntoView({ behavior: "smooth" });
              }}
              className="philosophy-card scroll-reveal cursor-pointer"
            >
              <div className="philosophy-card-icon">
                <Coffee className="h-6 w-6" />
              </div>
              <h3 className="font-serif text-2xl font-medium text-[#2B1D11] mb-3">02. Artisanal Craft</h3>
              <p className="text-xs sm:text-sm text-[#6E5A4B]/90 leading-relaxed font-medium">
                From slow-dripped single-origin espresso classics to wood-fired artisanal pizza crusts, every recipe is treated as an editorial masterpiece of taste, temperature, and technique.
              </p>
              <div className="mt-6 flex items-center gap-1.5 text-xs font-bold text-[#9D6B43] tracking-wide">
                <span>Explore Coffee Craft</span>
                <span>→</span>
              </div>
            </div>

            {/* Pillar 3: Harmony */}
            <div 
              onClick={() => {
                const aboutSection = document.getElementById("about");
                if (aboutSection) aboutSection.scrollIntoView({ behavior: "smooth" });
              }}
              className="philosophy-card scroll-reveal cursor-pointer"
            >
              <div className="philosophy-card-icon">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="font-serif text-2xl font-medium text-[#2B1D11] mb-3">03. Sensory Sanctuary</h3>
              <p className="text-xs sm:text-sm text-[#6E5A4B]/90 leading-relaxed font-medium">
                Our physical location is designed as a deep sensory retreat. Soft acoustic soundscapes, rich cream-and-chocolate wood textures, and lush green lawns offer a peaceful escape.
              </p>
              <div className="mt-6 flex items-center gap-1.5 text-xs font-bold text-[#9D6B43] tracking-wide">
                <span>Explore Location Details</span>
                <span>→</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ Interactive Menu Catalog ═══════════════ */}
      <section id="menu-book" className="py-20 max-w-7xl mx-auto px-6 md:px-12">
        <div className="text-center max-w-2xl mx-auto mb-16 scroll-reveal">
          <span className="inline-block text-[10px] font-bold tracking-[0.3em] uppercase text-[#9D6B43] bg-gradient-to-r from-[#9D6B43]/[0.08] to-[#C8956D]/[0.04] px-4 py-1.5 rounded-full mb-4">
            The Digital Volume
          </span>
          <h2 className="font-serif text-4xl md:text-5xl font-semibold tracking-tight text-[#2B1D11] mb-4">
            Interactive Menu Book
          </h2>
          <p className="text-[#6E5A4B] text-sm md:text-base leading-relaxed max-w-lg mx-auto">
            Browse through our complete catalog of {totalItemsCount}+ gourmet specialties. Filter by dietary choice or search for your favorite garden recipes.
          </p>
        </div>

        {/* Filter Controls & Search Bar Container */}
        <div className="glass-card rounded-3xl p-6 md:p-8 mb-12 scroll-reveal">
          <div className="flex flex-col lg:flex-row gap-6 justify-between items-center">
            
            {/* Search Input */}
            <div className="relative w-full lg:w-96 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6E5A4B]/60 group-focus-within:text-[#9D6B43] transition-colors duration-300" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search garden delicacies..."
                className="w-full pl-11 pr-4 py-3.5 rounded-full border border-[#2B1D11]/8 bg-white/50 focus:bg-white text-sm text-[#2B1D11] placeholder-[#6E5A4B]/40 focus:border-[#9D6B43] focus:ring-2 focus:ring-[#9D6B43]/20 transition-all duration-300 focus:outline-none shadow-[inset_0_2px_4px_rgba(43,29,17,0.03)]"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery("")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-[#6E5A4B] hover:text-[#9D6B43] transition-colors"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Diet Switch Toggle */}
            <div className="flex rounded-full border border-[#2B1D11]/8 bg-white/50 p-1 w-full sm:w-auto justify-between shadow-[inset_0_2px_4px_rgba(43,29,17,0.03)]">
              <button
                onClick={() => setVegFilter("all")}
                className={`px-5 py-2.5 rounded-full text-[11px] font-bold uppercase tracking-[0.1em] transition-all duration-300 flex-1 sm:flex-none text-center ${
                  vegFilter === "all"
                    ? "bg-gradient-to-r from-[#2B1D11] to-[#3D2A1A] text-[#F7F4EB] shadow-[0_4px_12px_rgba(43,29,17,0.2)]"
                    : "text-[#6E5A4B] hover:text-[#2B1D11]"
                }`}
              >
                All Dishes
              </button>
              <button
                onClick={() => setVegFilter("veg")}
                className={`px-5 py-2.5 rounded-full text-[11px] font-bold uppercase tracking-[0.1em] transition-all duration-300 flex items-center justify-center gap-1.5 flex-1 sm:flex-none text-center ${
                  vegFilter === "veg"
                    ? "bg-gradient-to-r from-green-700 to-green-600 text-white shadow-[0_4px_12px_rgba(21,128,61,0.25)]"
                    : "text-green-700 hover:bg-green-50"
                }`}
              >
                <Leaf className="h-3.5 w-3.5" />
                Veg Only
              </button>
              <button
                onClick={() => setVegFilter("non-veg")}
                className={`px-5 py-2.5 rounded-full text-[11px] font-bold uppercase tracking-[0.1em] transition-all duration-300 flex items-center justify-center gap-1.5 flex-1 sm:flex-none text-center ${
                  vegFilter === "non-veg"
                    ? "bg-gradient-to-r from-red-800 to-red-700 text-white shadow-[0_4px_12px_rgba(153,27,27,0.25)]"
                    : "text-red-800 hover:bg-red-50"
                }`}
              >
                <Flame className="h-3.5 w-3.5" />
                Non-Veg
              </button>
            </div>
          </div>

          {/* Horizontal Scrollbar of Categories */}
          <div className="mt-8 pt-6 border-t border-[#2B1D11]/[0.04]">
            <span className="text-[9px] font-bold tracking-[0.25em] uppercase text-[#6E5A4B]/50 block mb-4">
              Browse Categories
            </span>
            <div ref={categoryBarRef} className="flex gap-2 overflow-x-auto pb-3 -mx-2 px-2 scrollbar-none">
              <button
                onClick={() => setSelectedCategory("all")}
                className={`px-4 py-2.5 rounded-full text-[11px] font-semibold border whitespace-nowrap transition-all duration-300 ${
                  selectedCategory === "all"
                    ? "cat-badge-active"
                    : "bg-white/40 border-[#2B1D11]/5 text-[#6E5A4B] hover:border-[#9D6B43]/20 hover:text-[#2B1D11] hover:bg-white/60"
                }`}
              >
                All Categories ({menuCategories.length})
              </button>
              {menuCategories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-4 py-2.5 rounded-full text-[11px] font-semibold border whitespace-nowrap transition-all duration-300 ${
                    selectedCategory === cat.id
                      ? "cat-badge-active"
                      : "bg-white/40 border-[#2B1D11]/5 text-[#6E5A4B] hover:border-[#9D6B43]/20 hover:text-[#2B1D11] hover:bg-white/60"
                  }`}
                >
                  {cat.title}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results Info Counter */}
        {(searchQuery || selectedCategory !== "all" || vegFilter !== "all") && (
          <div className="flex justify-between items-center mb-8 px-2 animate-fade-in">
            <span className="text-xs text-[#6E5A4B] font-medium">
              Found <strong className="text-[#2B1D11] font-bold">{totalMatchesCount}</strong> matching items
            </span>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("all");
                setVegFilter("all");
              }}
              className="text-xs text-[#9D6B43] font-bold hover:text-[#C8956D] transition-colors flex items-center gap-1"
            >
              <X className="h-3 w-3" />
              Reset All
            </button>
          </div>
        )}

        {/* Categories Grid Showcase */}
        {filteredCategories.length > 0 ? (
          <div className="space-y-16">
            {filteredCategories.map((category) => (
              <div 
                key={category.id} 
                className="scroll-reveal pb-12 last:pb-0"
              >
                {/* Category Header */}
                <div className="flex items-center gap-4 mb-8">
                  <h3 className="font-serif text-2xl md:text-3xl font-semibold tracking-tight text-[#2B1D11]">
                    {category.title}
                  </h3>
                  <div className="h-[1px] flex-1 bg-gradient-to-r from-[#2B1D11]/12 via-[#9D6B43]/8 to-transparent" />
                  <span className="text-[10px] font-bold text-[#9D6B43] bg-[#9D6B43]/[0.06] px-2.5 py-1 rounded-full uppercase tracking-[0.15em]">
                    {category.items.length} {category.items.length === 1 ? "Item" : "Items"}
                  </span>
                </div>

                {/* Items Layout Grid */}
                <div className="grid md:grid-cols-2 gap-x-10 gap-y-3">
                  {category.items.map((item, idx) => (
                    <div 
                      key={idx} 
                      className="menu-item-card group p-4 rounded-2xl border border-transparent hover:border-[#2B1D11]/[0.04] hover:bg-white/40"
                    >
                      <div>
                        {/* Name and Price Header */}
                        <div className="flex justify-between items-baseline mb-2">
                          <h4 className="font-serif text-[17px] md:text-lg font-medium tracking-tight text-[#2B1D11] flex items-center gap-2 group-hover:text-[#9D6B43] transition-colors duration-300">
                            {item.name}
                            
                            {/* Popular badge */}
                            {item.isPopular && (
                              <span className="inline-flex items-center gap-0.5 text-[8px] font-bold text-[#9D6B43] bg-gradient-to-r from-[#9D6B43]/10 to-[#C8956D]/8 px-2 py-0.5 rounded-full uppercase tracking-[0.1em] animate-glow-pulse">
                                <Sparkles className="h-2 w-2" />
                                Popular
                              </span>
                            )}
                          </h4>
                          
                          {/* Dotted connector */}
                          <span className="flex-1 mx-3 dotted-connector" />
                          
                          <span className="font-serif text-[17px] font-semibold text-[#2B1D11] min-w-max">
                            ₹{item.price}
                          </span>
                        </div>

                        {/* Description & Diet Label */}
                        <p className="text-[12px] md:text-[13px] text-[#6E5A4B]/90 leading-relaxed pr-6 font-medium">
                          {item.description || "Freshly cooked to order using local high-quality ingredients and garden spices."}
                        </p>
                      </div>

                      {/* Veg/Non-veg dot indicator */}
                      <div className="mt-3 flex items-center gap-2">
                        {item.isVeg ? (
                          <div className="flex items-center gap-1.5">
                            <span className="w-4 h-4 border-[1.5px] border-green-600 rounded-[3px] flex items-center justify-center bg-green-50/80">
                              <span className="w-1.5 h-1.5 bg-green-600 rounded-full" />
                            </span>
                            <span className="text-[9px] font-bold text-green-700/70 uppercase tracking-[0.15em]">Pure Veg</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <span className="w-4 h-4 border-[1.5px] border-red-700 rounded-[3px] flex items-center justify-center bg-red-50/80">
                              <span className="w-0 h-0 border-l-[3.5px] border-l-transparent border-r-[3.5px] border-r-transparent border-b-[6px] border-b-red-700" />
                            </span>
                            <span className="text-[9px] font-bold text-red-800/70 uppercase tracking-[0.15em]">Non-Veg</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Category divider */}
                <div className="premium-divider mt-12" />
              </div>
            ))}
          </div>
        ) : (
          /* Empty Search Result */
          <div className="text-center py-20 glass-card rounded-3xl border border-dashed border-[#2B1D11]/10 animate-fade-in">
            <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-[#9D6B43]/[0.06] flex items-center justify-center">
              <Info className="h-7 w-7 text-[#6E5A4B]/50" />
            </div>
            <h3 className="font-serif text-2xl font-medium text-[#2B1D11] mb-2">No Garden Items Match Your Query</h3>
            <p className="text-sm text-[#6E5A4B] max-w-sm mx-auto mb-6 leading-relaxed">
              Double check your spelling or choose &quot;All Dishes&quot; to view the full editorial menu.
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("all");
                setVegFilter("all");
              }}
              className="bg-gradient-to-r from-[#2B1D11] to-[#3D2A1A] text-[#F7F4EB] hover:from-[#9D6B43] hover:to-[#C8956D] px-7 py-3 rounded-full text-[11px] font-bold uppercase tracking-[0.15em] transition-all duration-300 shadow-[0_4px_14px_rgba(43,29,17,0.2)]"
            >
              Reset All Filters
            </button>
          </div>
        )}
      </section>

      {/* ═══════════════ About / Story Section ═══════════════ */}
      <section id="about" className="py-20 bg-gradient-to-b from-[#2B1D11] via-[#322117] to-[#2B1D11] text-[#F7F4EB] relative overflow-hidden">
        {/* Parallax background decoration */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-10 left-10 w-96 h-96 border border-white/[0.02] rounded-full animate-float-slow" />
          <div className="absolute bottom-10 right-10 w-80 h-80 border border-white/[0.02] rounded-full animate-float" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#9D6B43]/[0.02] rounded-full blur-3xl" />
        </div>

        <div className="max-w-6xl mx-auto px-6 md:px-12 relative z-10">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div className="scroll-reveal">
              <span className="inline-block text-[10px] font-bold tracking-[0.3em] uppercase text-[#C8956D] bg-[#C8956D]/[0.08] px-3 py-1 rounded-full mb-5">
                The Heritage
              </span>
              <h2 className="font-serif text-4xl md:text-5xl font-semibold tracking-tight text-white mb-6 leading-[1.1]">
                Nature&apos;s Blend of<br />
                <span className="text-[#C8956D]">Harmony</span>
              </h2>
              <p className="text-[#F7F4EB]/70 text-sm md:text-base leading-[1.8] mb-5">
                Nestled amidst gorgeous botanical lawns, <strong className="text-[#C8956D] font-semibold">Vikky&apos;s Gardens</strong> offers a sanctuary of taste. We believe that fine dining is a sensory journey that unites freshly picked local ingredients, high-grade organic coffee beans, and luxurious culinary craftsmanship.
              </p>
              <p className="text-[#F7F4EB]/70 text-sm md:text-base leading-[1.8] mb-8">
                From our rich tandoori-baked recipes and wood-fired pizzas to our expertly layered artisanal tiramisu and smooth single-origin espressos, each dish is a carefully designed chapter of taste.
              </p>
              <div className="flex gap-3">
                <a
                  href="#menu-book"
                  className="bg-gradient-to-r from-[#9D6B43] to-[#C8956D] hover:from-white hover:to-white hover:text-[#2B1D11] text-white px-7 py-3.5 rounded-full text-[11px] font-bold uppercase tracking-[0.15em] transition-all duration-300 shadow-[0_4px_20px_rgba(157,107,67,0.3)]"
                >
                  View Menu Book
                </a>
              </div>
            </div>

            {/* Timings and Details Cards */}
            <div className="space-y-5 scroll-reveal">
              <div className="glass-card-dark rounded-3xl p-6 md:p-8 transition-all duration-300 hover:border-white/10">
                <div className="flex gap-4 items-start mb-5">
                  <div className="w-10 h-10 rounded-full bg-[#9D6B43]/10 flex items-center justify-center shrink-0">
                    <Clock className="h-5 w-5 text-[#C8956D]" />
                  </div>
                  <div>
                    <h4 className="font-serif text-lg font-medium text-white mb-0.5">Steadfast Hours</h4>
                    <p className="text-[11px] text-[#F7F4EB]/40 tracking-wide">Welcoming you throughout the week</p>
                  </div>
                </div>
                <div className="space-y-3 text-sm border-t border-white/[0.04] pt-5">
                  <div className="flex justify-between items-center">
                    <span className="text-[#F7F4EB]/50 text-[13px]">Monday – Friday</span>
                    <span className="font-medium text-white text-[13px]">11:00 AM – 11:00 PM</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[#F7F4EB]/50 text-[13px]">Saturday – Sunday</span>
                    <span className="font-medium text-white text-[13px]">08:00 AM – Midnight</span>
                  </div>
                </div>
              </div>

              <div className="glass-card-dark rounded-3xl p-6 md:p-8 transition-all duration-300 hover:border-white/10">
                <div className="flex gap-4 items-start mb-5">
                  <div className="w-10 h-10 rounded-full bg-[#9D6B43]/10 flex items-center justify-center shrink-0">
                    <MapPin className="h-5 w-5 text-[#C8956D]" />
                  </div>
                  <div>
                    <h4 className="font-serif text-lg font-medium text-white mb-0.5">Our Location</h4>
                    <p className="text-[11px] text-[#F7F4EB]/40 tracking-wide">A serene botanical retreat</p>
                  </div>
                </div>
                <div className="border-t border-white/[0.04] pt-5">
                  <p className="text-[13px] leading-relaxed text-[#F7F4EB]/70 mb-4">
                    Vikky&apos;s Gardens, Botanical Sanctuary Lane, Royal Pavilion Block, Bangalore - 560001
                  </p>
                  <div className="rounded-2xl overflow-hidden border border-white/[0.06]">
                    <iframe
                      src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3888.5966053070426!2d77.5945627!3d12.9715987!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bae1670c9b44e6d%3A0xf8dfc3e8517e4fe0!2sBangalore%2C%20Karnataka!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
                      width="100%"
                      height="180"
                      style={{ border: 0 }}
                      allowFullScreen
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      title="Vikky's Gardens Location"
                    />
                  </div>
                </div>
              </div>

              <div className="glass-card-dark rounded-3xl p-6 md:p-8 transition-all duration-300 hover:border-white/10">
                <div className="flex gap-4 items-start">
                  <div className="w-10 h-10 rounded-full bg-[#9D6B43]/10 flex items-center justify-center shrink-0">
                    <Phone className="h-5 w-5 text-[#C8956D]" />
                  </div>
                  <div>
                    <h4 className="font-serif text-lg font-medium text-white mb-0.5">Reservations</h4>
                    <p className="text-[#F7F4EB]/70 text-[14px] font-medium mt-1">+91 98765 43210</p>
                    <p className="text-[11px] text-[#F7F4EB]/40 tracking-wide mt-1">Call us for table bookings and private events</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ Footer ═══════════════ */}
      <footer id="contact" className="bg-[#F7F4EB] text-[#2B1D11] border-t border-[#2B1D11]/[0.04]">
        {/* Main footer content */}
        <div className="max-w-6xl mx-auto px-6 md:px-12 py-16">
          <div className="grid md:grid-cols-3 gap-12 md:gap-8 pb-12 border-b border-[#2B1D11]/[0.06]">
            {/* Brand Column */}
            <div className="md:col-span-1">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#2B1D11] to-[#4A3728] flex items-center justify-center">
                  <Coffee className="h-3.5 w-3.5 text-[#C8956D]" />
                </div>
                <span className="font-display text-2xl font-bold tracking-tight text-[#2B1D11]">
                  Vikkys
                </span>
              </div>
              <p className="text-[13px] text-[#6E5A4B] leading-relaxed max-w-xs font-medium mb-5">
                Savoring nature&apos;s finest. An elegant botanical café, artisanal bakery, and gourmet kitchen in the heart of Bangalore.
              </p>
              {/* Social Media Links */}
              <div className="flex gap-3">
                <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="Instagram">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><circle cx="12" cy="12" r="5"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.51"/>
                  </svg>
                </a>
                <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="Facebook">
                  <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                    <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/>
                  </svg>
                </a>
                <a href="https://zomato.com" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="Zomato">
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-[10px] font-bold tracking-[0.25em] uppercase text-[#9D6B43] mb-5">Quick Links</h4>
              <nav className="flex flex-col gap-3">
                {[
                  { href: "#featured", label: "Featured Showcase" },
                  { href: "#menu-book", label: "Interactive Menu" },
                  { href: "#about", label: "Our Story" },
                ].map((link) => (
                  <a key={link.href} href={link.href} className="text-[13px] text-[#6E5A4B] hover:text-[#2B1D11] font-medium transition-colors">
                    {link.label}
                  </a>
                ))}
              </nav>
            </div>

            {/* Contact Details */}
            <div>
              <h4 className="text-[10px] font-bold tracking-[0.25em] uppercase text-[#9D6B43] mb-5">Get In Touch</h4>
              <div className="space-y-3">
                <div className="flex items-center gap-2.5">
                  <Phone className="h-3.5 w-3.5 text-[#9D6B43]" />
                  <span className="text-[13px] text-[#6E5A4B] font-medium">+91 98765 43210</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="h-3.5 w-3.5 text-[#9D6B43]" />
                  <span className="text-[13px] text-[#6E5A4B] font-medium">Open Daily from 11:00 AM</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <MapPin className="h-3.5 w-3.5 text-[#9D6B43]" />
                  <span className="text-[13px] text-[#6E5A4B] font-medium">Bangalore, Karnataka</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
            <span className="text-[12px] text-[#6E5A4B]/60 font-medium">
              &copy; {new Date().getFullYear()} Vikky&apos;s Gardens. All rights preserved.
            </span>
            <div className="flex gap-6">
              <a href="#" className="text-[12px] text-[#6E5A4B]/60 hover:text-[#2B1D11] font-medium transition-colors">Privacy Policy</a>
              <a href="#" className="text-[12px] text-[#6E5A4B]/60 hover:text-[#2B1D11] font-medium transition-colors">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>

      {/* ═══════════════ Floating WhatsApp Button ═══════════════ */}
      <a
        href="https://wa.me/919876543210?text=Hi%20Vikky's%20Gardens!%20I'd%20like%20to%20make%20a%20reservation."
        target="_blank"
        rel="noopener noreferrer"
        className="btn-whatsapp animate-fade-in"
        aria-label="Chat on WhatsApp"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
      </a>

      {/* ═══════════════ Back to Top Button ═══════════════ */}
      {showBackToTop && (
        <button
          onClick={scrollToTop}
          className="btn-back-to-top animate-fade-in"
          aria-label="Back to top"
        >
          <ChevronUp className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}
