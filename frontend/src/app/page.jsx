"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronRight, Mail } from "lucide-react";

import { api } from "@/lib/api";
import bannerSlides from "@/dummybannerdata";
import { clothingItems } from "@/dummycategorieshome";
import { items as accessoryItems } from "@/dummyaccessorieshome";
import groomingItems from "@/dummytrendingdata";
import { quickLinks, socialIcons } from "@/dummyData";
import {
  bannerStyles,
  clothingHomeStyles,
  EditorialBannerStyles,
  FooterStyles,
  groomingHomeStyles,
  HomePageStyles,
  TrendingNowStyles,
} from "@/app/styles/dummyStyles";

function getProductHref(product) {
  const category = String(product?.category || "").toLowerCase();
  const sub = String(product?.subCategory || "").trim().toLowerCase();

  if (category === "clothing") {
    return `/clothing/${encodeURIComponent(sub || "shirts")}`;
  }

  if (category === "accessories") {
    const map = {
      belt: "belt",
      belts: "belt",
      socks: "socks",
      "cotton socks": "socks",
      cap: "cap",
      "dad cap": "cap",
      perfume: "perfume",
      "eau de parfum": "perfume",
      handbags: "handbags",
      "chain necklace": "necklace",
      necklace: "necklace",
      goggles: "goggles",
      "tie set": "tie-set",
      "tie-set": "tie-set",
    };
    return `/accessories/${encodeURIComponent(map[sub] || sub || "belt")}`;
  }

  if (category === "grooming") {
    const map = {
      "face wash": "facewash",
      facewash: "facewash",
      "trimmer pro": "trimmer",
      trimmer: "trimmer",
      "hair wax": "hairwax",
      hairwax: "hairwax",
      "premium cologne": "cologne",
      cologne: "cologne",
      "hair serum": "hairserum",
      hairserum: "hairserum",
      "body lotion": "bodylotion",
      bodylotion: "bodylotion",
      "vitamin c serum": "vitamincserum",
      vitamincserum: "vitamincserum",
      "night cream": "nightcream",
      nightcream: "nightcream",
    };
    return `/grooming/${encodeURIComponent(map[sub] || sub.replace(/\s+/g, "") || "facewash")}`;
  }

  return "/clothing/shirts";
}

export default function HomePage() {
  const [slideIndex, setSlideIndex] = useState(0);
  const [showAllClothing, setShowAllClothing] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [liveProducts, setLiveProducts] = useState([]);

  useEffect(() => {
    let active = true;
    api("/products")
      .then((res) => {
        if (!active) return;
        setLiveProducts(Array.isArray(res?.products) ? res.products.slice(0, 8) : []);
      })
      .catch(() => {
        if (!active) return;
        setLiveProducts([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const currentSlide = bannerSlides[slideIndex] || bannerSlides[0];
  const titleWords = String(currentSlide.title || "").split(" ");
  const firstWord = titleWords[0] || "";
  const remainingTitle = titleWords.slice(1).join(" ");

  const visibleClothing = showAllClothing
    ? clothingItems
    : clothingItems.slice(0, 5);

  const handleNextSlide = () => {
    setSlideIndex((prev) => (prev + 1) % bannerSlides.length);
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribed(true);
    setNewsletterEmail("");
  };

  return (
    <div className={HomePageStyles.shell}>
      <main className={HomePageStyles.content}>
        {/* Hero Banner */}
        <section className={bannerStyles.section}>
          <div className={bannerStyles.container}>
            <div className={bannerStyles.bannerCard}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSlide.id}
                  initial={{ opacity: 0.7 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0.7 }}
                  transition={{ duration: 0.35 }}
                  className={bannerStyles.slideContainer}
                >
                  <Image
                    src={currentSlide.image}
                    alt={currentSlide.title}
                    fill
                    priority
                    className={bannerStyles.backgroundImage}
                  />
                  <div className={bannerStyles.gradientOverlay} />

                  <div className={bannerStyles.contentContainer}>
                    <span className={bannerStyles.newArrivalText}>
                      NEW COLLECTION
                    </span>
                    <h1 className={bannerStyles.title}>
                      <span className={bannerStyles.titleStrong}>
                        {firstWord}
                      </span>
                      {remainingTitle && (
                        <span className={bannerStyles.titleLight}>
                          {remainingTitle}
                        </span>
                      )}
                    </h1>
                    <p className={bannerStyles.subtitle}>
                      {currentSlide.subtitle}
                    </p>

                    <div className={bannerStyles.contentActions}>
                      <Link
                        href={currentSlide.href}
                        className={bannerStyles.ctaButton}
                      >
                        {currentSlide.cta}
                        <ArrowRight size={16} />
                      </Link>
                      <Link
                        href="/clothing/shirts"
                        className={bannerStyles.exploreButton}
                      >
                        Explore All
                      </Link>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleNextSlide}
                    className={bannerStyles.nextButton}
                    aria-label="Next banner slide"
                  >
                    <ChevronRight size={20} />
                  </button>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className={bannerStyles.controlsContainer}>
              <span className={bannerStyles.slideCounter}>
                {String(slideIndex + 1).padStart(2, "0")} /{" "}
                {String(bannerSlides.length).padStart(2, "0")}
              </span>
            </div>
          </div>
        </section>

        {/* Clothing Categories */}
        <section className={clothingHomeStyles.section}>
          <div className={clothingHomeStyles.container}>
            <div className={clothingHomeStyles.headingContainer}>
              <h2 className={clothingHomeStyles.headingTitle}>
                Shop by Category
              </h2>
              <button
                type="button"
                onClick={() => setShowAllClothing((prev) => !prev)}
                className={clothingHomeStyles.toggleButton}
              >
                {showAllClothing ? "Show Less" : "View All"}
                <ChevronRight size={16} />
              </button>
            </div>

            <div className={clothingHomeStyles.gridContainer}>
              {visibleClothing.map((item) => (
                <div key={item.id} className={clothingHomeStyles.gridItem}>
                  <Link href={item.href} className={clothingHomeStyles.cardLink}>
                    <div className={clothingHomeStyles.cardContainer}>
                      <Image
                        src={item.src}
                        alt={item.name}
                        width={400}
                        height={500}
                        className={clothingHomeStyles.cardImage}
                      />
                      <span className={clothingHomeStyles.clothingName}>
                        {item.name}
                      </span>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Editorial Feature Banner */}
        <section className={EditorialBannerStyles.section}>
          <div className={EditorialBannerStyles.banner}>
            <Image
              src="/Banner4.png"
              alt="Curated seasonal essentials"
              fill
              className={EditorialBannerStyles.image}
            />
            <div className={EditorialBannerStyles.overlay} />
            <div className={EditorialBannerStyles.content}>
              <h2 className={EditorialBannerStyles.title}>
                Crafted for Every Season
              </h2>
              <p className={EditorialBannerStyles.description}>
                Tailored silhouettes, signature fragrances, and everyday
                accessories built for modern wardrobes.
              </p>
              <Link
                href="/accessories/perfume"
                className={EditorialBannerStyles.action}
              >
                Shop Accessories
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className={EditorialBannerStyles.links}>
              <Link href="/clothing/jackets" className={EditorialBannerStyles.link}>
                Jackets
              </Link>
              <Link
                href="/accessories/handbags"
                className={EditorialBannerStyles.link}
              >
                Handbags
              </Link>
              <Link
                href="/grooming/facewash"
                className={EditorialBannerStyles.link}
              >
                Grooming
              </Link>
            </div>
          </div>
        </section>

        {/* Live Catalog Arrivals (managed via Admin) */}
        {liveProducts.length > 0 && (
          <section className={TrendingNowStyles.section}>
            <h2 className={TrendingNowStyles.heading}>Latest in Store</h2>
            <div className={TrendingNowStyles.grid}>
              {liveProducts.map((product) => {
                const imgSrc =
                  product.variants?.[0]?.images?.[0]?.url || "/SM1.png";
                const price = product.variants?.[0]?.sizes?.[0]?.price;
                return (
                  <Link
                    key={product.id || product._id}
                    href={getProductHref(product)}
                    className={TrendingNowStyles.link}
                  >
                    <div className={TrendingNowStyles.imageContainer}>
                      <Image
                        src={imgSrc}
                        alt={product.name}
                        fill
                        className={TrendingNowStyles.image}
                      />
                    </div>
                    <div className={TrendingNowStyles.bottomDiv}>
                      <span className={TrendingNowStyles.productName}>
                        {product.name}
                      </span>
                      <span className={TrendingNowStyles.shopNowSpan}>
                        {price != null ? `₹${price}` : "Shop Now"}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Accessories */}
        <section className={TrendingNowStyles.section}>
          <h2 className={TrendingNowStyles.heading}>
            Trending Accessories
          </h2>
          <div className={TrendingNowStyles.grid}>
            {accessoryItems.map((item) => (
              <Link
                key={item.name}
                href={`/${item.url.replace(/^\/+/, "")}`}
                className={TrendingNowStyles.link}
              >
                <div className={TrendingNowStyles.imageContainer}>
                  <Image
                    src={item.src}
                    alt={item.name}
                    fill
                    className={TrendingNowStyles.image}
                  />
                </div>
                <div className={TrendingNowStyles.bottomDiv}>
                  <span className={TrendingNowStyles.productName}>
                    {item.name}
                  </span>
                  <span className={TrendingNowStyles.shopNowSpan}>
                    Shop Now
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Grooming Essentials */}
        <section className={groomingHomeStyles.section}>
          <div className={groomingHomeStyles.container}>
            <div className={groomingHomeStyles.headerContainer}>
              <div className={groomingHomeStyles.headerLeft}>
                <h2 className={groomingHomeStyles.heading}>
                  Grooming Essentials
                </h2>
                <p className={groomingHomeStyles.description}>
                  Daily skincare, haircare, and signature grooming staples.
                </p>
              </div>
            </div>

            <div className={groomingHomeStyles.gridContainer}>
              {groomingItems.map((item) => (
                <article key={item.id} className={groomingHomeStyles.article}>
                  <Link href={item.href}>
                    <div className={groomingHomeStyles.imageContainer}>
                      <Image
                        src={item.src}
                        alt={item.alt || item.name}
                        fill
                        className={groomingHomeStyles.image}
                      />
                    </div>
                  </Link>
                  <div className={groomingHomeStyles.contentContainer}>
                    <div className={groomingHomeStyles.titleContainer}>
                      <h3 className={groomingHomeStyles.title}>{item.name}</h3>
                    </div>
                    <div className={groomingHomeStyles.buttonContainer}>
                      <Link
                        href={item.href}
                        className={groomingHomeStyles.button}
                      >
                        Explore {item.category}
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className={FooterStyles.footer}>
        <div className={FooterStyles.container}>
          <div className={FooterStyles.grid}>
            <div className={FooterStyles.brandContainer}>
              <Image
                src="/logo.png"
                alt="NagoMD"
                width={128}
                height={48}
                className={FooterStyles.logoImage}
              />
              <p className={FooterStyles.brandTitle}>NagoMD</p>
              <p className={FooterStyles.brandSubtitle}>
                Style sharper. Checkout faster.
              </p>
              <div className={FooterStyles.socialIconsContainer}>
                {socialIcons.map((social) => (
                  <Link
                    key={social.name}
                    href={social.link}
                    className={FooterStyles.socialIconLink}
                    aria-label={social.name}
                  >
                    {social.icon}
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <h3 className={FooterStyles.columnTitle}>Collections</h3>
              <ul className={FooterStyles.linkList}>
                <li>
                  <Link href="/clothing/shirts" className={FooterStyles.footerLink}>
                    Clothing
                  </Link>
                </li>
                <li>
                  <Link
                    href="/accessories/belt"
                    className={FooterStyles.footerLink}
                  >
                    Accessories
                  </Link>
                </li>
                <li>
                  <Link
                    href="/grooming/facewash"
                    className={FooterStyles.footerLink}
                  >
                    Grooming
                  </Link>
                </li>
                <li>
                  <Link href="/orders" className={FooterStyles.footerLink}>
                    Track Orders
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className={FooterStyles.columnTitle}>Quick Links</h3>
              <ul className={FooterStyles.linkList}>
                {quickLinks.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href === "#" ? "/clothing/shirts" : link.href}
                      className={FooterStyles.footerLink}
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className={FooterStyles.ctaContainer}>
              <h3 className={FooterStyles.columnTitle}>Stay Updated</h3>
              <p className={FooterStyles.ctaDescription}>
                Get early access to new seasonal drops and restocks.
              </p>
              <form onSubmit={handleSubscribe} className={FooterStyles.ctaForm}>
                <div className={FooterStyles.ctaFormInputContainer}>
                  <Mail size={16} className={FooterStyles.ctaFormInputIcon} />
                  <input
                    type="email"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Enter your email"
                    className={FooterStyles.ctaFormInput}
                    required
                  />
                </div>
                <button type="submit" className={FooterStyles.ctaFormButton}>
                  {subscribed ? "Joined" : "Join"}
                </button>
              </form>
              <div className={FooterStyles.supportStatusContainer}>
                <div className={FooterStyles.supportStatusTextContainer}>
                  <span className={FooterStyles.supportStatusIndicator} />
                  <span>Support Online</span>
                </div>
                <p className={FooterStyles.supportHours}>
                  Mon–Sat • 10:00 AM – 7:00 PM
                </p>
              </div>
            </div>
          </div>

          <div className={FooterStyles.separator}>
            <div className={FooterStyles.copyrightContainer}>
              <p className={FooterStyles.copyrightText}>
                © {new Date().getFullYear()} NagoMD. All rights reserved.
              </p>
              <Link href="/contact" className={FooterStyles.footerLink}>
                Contact Support
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
