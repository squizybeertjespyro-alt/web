"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import type { Game } from "@/config/games";
import { products } from "@/config/products";

interface ProductCardProps {
  game: Game;
}

export function ProductCard({ game }: ProductCardProps) {
  const [inStock, setInStock] = useState<boolean | null>(null);

  // Lowest price across this game's products, shown as "From $X"
  const prices = products
    .filter((p) => p.gameSlug === game.slug && !p.comingSoon)
    .flatMap((p) => p.options.filter((o) => !o.comingSoon).map((o) => o.salePrice ?? o.price));
  const fromPrice = prices.length > 0 ? Math.min(...prices) : null;

  useEffect(() => {
    if (game.comingSoon) return; // skip stock check for coming soon games

    const gameProducts = products.filter((p) => p.gameSlug === game.slug);
    if (gameProducts.length === 0) return;

    const checkStock = async () => {
      try {
        const results = await Promise.all(
          gameProducts.flatMap((product) =>
            product.options.map((option) =>
              fetch(`/api/stock?productId=${encodeURIComponent(product.id)}&optionName=${encodeURIComponent(option.name)}`)
                .then((r) => r.json())
                .then((d) => d.inStock as boolean)
            )
          )
        );
        setInStock(results.some(Boolean));
      } catch {
        setInStock(null);
      }
    };

    checkStock();
  }, [game.slug, game.comingSoon]);

  return (
    <Link
      href={`/product-category/${game.slug}`}
      className="cyber-card block overflow-hidden"
      style={{ padding: 0 }}
    >
      <div className="relative aspect-square overflow-hidden bg-black/30">
        <Image
          src={game.image}
          alt={game.name}
          fill
          className={game.imageFit === "contain" ? "object-contain p-5" : "object-cover"}
          sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, (max-width: 1280px) 20vw, 16vw"
        />

        {/* Badge */}
        {game.comingSoon ? (
          <div className="absolute top-2 right-2 rounded px-2 py-0.5 text-[10px] font-semibold bg-black/70 text-yellow-400 border border-yellow-500/30">
            Coming Soon
          </div>
        ) : inStock !== null ? (
          <div className={`absolute top-2 right-2 rounded px-2 py-0.5 text-[10px] font-semibold bg-black/70 border ${
            inStock
              ? "text-green-400 border-green-500/30"
              : "text-yellow-400 border-yellow-500/30"
          }`}>
            {inStock ? "In Stock" : "Stock Soon"}
          </div>
        ) : null}
      </div>

      <div className="px-3 py-2.5">
        <h3 className="text-sm font-semibold text-foreground md:text-base">{game.name}</h3>
        {!game.comingSoon && fromPrice !== null && (
          <p className="mt-0.5 text-xs text-muted-foreground">From ${fromPrice.toFixed(2)}</p>
        )}
      </div>
    </Link>
  );
}