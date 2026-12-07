"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import Link from "next/link";
import { ShoppingCart, BookOpen } from "lucide-react";
import { useTranslation } from "../lib/useTranslation";

export default function BookCard({
  product,
  price,
  currency,
  formatCurrency,
  onAddToCart,
  readingLanguages = [],
}) {
  const { t, isLoading } = useTranslation();
  const [isHovered, setIsHovered] = useState(false);
  const isBook = product.type === "book";

  return (
    <motion.div
      className="group relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Main Card */}
      <div
        className="relative bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-shadow duration-500"
      >
        {/* Book Cover Section */}
        <div className="relative h-60 sm:h-80 bg-gradient-to-b from-stone-100 to-stone-50 overflow-hidden flex items-center justify-center p-8">
          {/* Subtle grid texture */}
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='20' height='20' xmlns='http://www.w3.org/2000/svg'%3E%3Crect width='20' height='20' fill='none' stroke='%23000' stroke-width='0.5'/%3E%3C/svg%3E")`,
            }}
          />

          {/* Book Image with 3D effect */}
          <motion.div
            className="relative h-48 w-36 sm:h-60 sm:w-44"
            animate={{
              rotateY: isHovered ? -8 : 0,
              y: isHovered ? -4 : 0,
            }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Book shadow on surface */}
            <div
              className="absolute -bottom-3 left-2 right-2 h-6 rounded-full bg-black/10 blur-lg transition-all duration-300"
              style={{
                transform: isHovered ? 'scaleX(1.1) translateY(4px)' : 'scaleX(1)',
              }}
            />

            {/* Book cover */}
            <div className="relative w-full h-full rounded-r-md overflow-hidden shadow-2xl">
              {product.image_url ? (
                <Image
                  src={product.image_url}
                  alt={product.name}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
                  <BookOpen className="w-14 h-14 text-white/60" />
                </div>
              )}

              {/* Book spine effect */}
              <div className="absolute left-0 top-0 bottom-0 w-3 bg-gradient-to-r from-black/25 via-black/10 to-transparent" />

              {/* Book page edges */}
              <div
                className="absolute right-0 top-2 bottom-2 w-1 bg-gradient-to-l from-stone-200 to-stone-100"
                style={{ boxShadow: 'inset -1px 0 2px rgba(0,0,0,0.06)' }}
              />
            </div>
          </motion.div>
        </div>

        {/* Content Section */}
        <div className="p-5 space-y-3">
          {/* Category tag */}
          <span className="inline-block px-2 py-0.5 bg-stone-100 text-stone-600 text-[11px] font-semibold rounded uppercase tracking-wider">
            {isLoading ? "" : t(product.type === 'book' ? "shopPage.novel" : "shopPage.cardGame")}
          </span>

          {/* Title */}
          <h3 className="text-lg font-bold text-gray-900 leading-snug line-clamp-2 group-hover:text-gray-700 transition-colors">
            {product.name}
          </h3>

          {/* Description */}
          <p className="text-sm text-gray-500 line-clamp-2 leading-relaxed">
            {product.description}
          </p>

          {/* Action Buttons */}
          <div className="space-y-2 pt-1">
            {/* Physical Book Button */}
            {!product.is_digital && (product.stock_quantity > 0 || isBook) && (
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => onAddToCart(product, false)}
                className="w-full px-4 py-3 bg-gray-900 text-white font-medium rounded-xl hover:bg-gray-800 transition-colors flex items-center justify-between gap-2 text-left"
              >
                <div className="flex items-center gap-2">
                  <ShoppingCart className="w-4 h-4" />
                  <span className="text-sm">{isLoading ? "" : t("shopPage.buyPrintedBook")}</span>
                </div>
                <span className="shrink-0 text-sm font-bold">{formatCurrency(price, currency)}</span>
              </motion.button>
            )}

            {isBook && <Link href="/library" className="flex min-h-11 w-full flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-950 transition hover:bg-amber-100"><span className="flex items-center gap-2"><BookOpen className="w-4 h-4"/>{isLoading ? "" : t("shopPage.readDigitally")}</span><span className="text-xs leading-4">{isLoading ? "" : t("shopPage.firstThreeFree")}</span></Link>}
            {readingLanguages.length > 1 && (
              <div className="flex flex-wrap gap-2" aria-label="Reading language">
                {readingLanguages.map((code) => (
                  <Link key={code} href={`/library?lang=${code}`} lang={code} className="inline-flex min-h-11 items-center rounded-lg border border-stone-300 px-3 py-2 text-sm font-medium text-stone-800 hover:bg-amber-50">
                    {{ es: "Español", en: "English", de: "Deutsch" }[code]}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
