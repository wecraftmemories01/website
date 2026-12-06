"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import ProductCardClient from "./ProductCardClient";
import type { Product } from "@/types/product";

export default function HomeProductGrid({ products }: { products: Product[] }) {
    return (
        <section id="products" aria-label="Popular products">
            <div className="boutique-section-heading mb-5 sm:mb-7">
                <div>
                    <p className="text-xs uppercase tracking-widest font-bold text-[#c04753] mb-2">
                        Handpicked favourites
                    </p>
                    <h2 className="site-section-title">
                        Find your next favourite
                    </h2>
                    <p className="text-sm text-slate-500 mt-2">
                        Discover popular handmade crochet gifts, from keychains to flowers and accessories.
                    </p>
                </div>
                <Link
                    href="/products"
                    className="site-text-link text-sm inline-flex items-center gap-1.5 shrink-0"
                >
                    View all <ArrowRight size={17} />
                </Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4 2xl:gap-7">
                {products.slice(0, 8).map((product, i) => (
                    <motion.div
                        key={product._id}
                        initial={false}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.1 }}
                        transition={{
                            duration: 0.32,
                            delay: Math.min(i, 4) * 0.055,
                        }}
                        className="min-w-0 h-full"
                    >
                        <ProductCardClient product={product} />
                    </motion.div>
                ))}
            </div>
        </section>
    );
}