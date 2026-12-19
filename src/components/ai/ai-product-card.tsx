import { useState } from "react";
import Link from "next/link";
import Image from "next/image";

import {
  ArrowUpRight,
  MapPin,
  Package
} from "lucide-react";

import { motion } from "framer-motion";

import type { AIProduct } from "@/lib/ai-assistant";

interface AIProductCardProps {
  product: AIProduct;
  onNavigate: () => void;
}

const conditionLabels: Record<string, string> = {
  new: "New",
  "like-new": "Like New",
  used: "Used",
  refurbished: "Refurbished"
};

const conditionStyles: Record<string, string> = {
  new: "bg-emerald-50 text-emerald-700",
  "like-new": "bg-blue-50 text-blue-700",
  used: "bg-amber-50 text-amber-700",
  refurbished: "bg-purple-50 text-purple-700"
};

const priceFormatter = new Intl.NumberFormat("en-BD", {
  maximumFractionDigits: 2
});

export default function AIProductCard({
  product,
  onNavigate
}: AIProductCardProps) {
  const [imageError, setImageError] = useState(false);

  const condition =
    typeof product.condition === "string"
      ? product.condition.toLowerCase()
      : "";

  const imageUrl =
    typeof product.image === "string" &&
    /^https?:\/\//i.test(product.image)
      ? product.image
      : null;

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
    >
      <Link
        href={`/listings/${product._id}`}
        onClick={onNavigate}
        className="block p-3"
      >
        <div className="flex items-start gap-3">
          <div className="relative h-[88px] w-[88px] shrink-0 overflow-hidden rounded-xl bg-slate-100">
            {imageUrl && !imageError ? (
              <Image
                src={imageUrl}
                alt={product.title}
                fill
                unoptimized
                sizes="88px"
                onError={() => setImageError(true)}
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[#e8fff2] text-[#075e46]">
                <Package size={30} strokeWidth={1.5} />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h4 className="line-clamp-2 text-[13px] font-semibold leading-5 text-[#172033] transition-colors group-hover:text-[#075e46]">
              {product.title}
            </h4>

            <p className="mt-1 text-[18px] font-bold tracking-tight text-[#075e46]">
              ৳{priceFormatter.format(product.price)}
            </p>

            {typeof product.location === "string" &&
              product.location && (
                <div className="mt-1 flex items-center gap-1 text-[11px] text-slate-500">
                  <MapPin
                    size={12}
                    className="shrink-0"
                  />

                  <span className="truncate">
                    {product.location}
                  </span>
                </div>
              )}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
          {conditionLabels[condition] ? (
            <span
              className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                conditionStyles[condition] ??
                "bg-slate-100 text-slate-600"
              }`}
            >
              {conditionLabels[condition]}
            </span>
          ) : (
            <span />
          )}

          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#075e46] px-3 py-2 text-[11px] font-semibold text-white transition-colors group-hover:bg-[#064b39]">
            View Details
            <ArrowUpRight size={13} />
          </span>
        </div>
      </Link>
    </motion.article>
  );
}