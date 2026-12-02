import type { StaticImageData } from "next/image";
import avocado from "@/assets/avocado.jpg";
import banana from "@/assets/banana.jpg";
import strawberry from "@/assets/strawberry.jpg";
import milk from "@/assets/milk.jpg";
import bread from "@/assets/bread.jpg";
import eggs from "@/assets/eggs.jpg";
import tomato from "@/assets/tomato.jpg";
import broccoli from "@/assets/broccoli.jpg";
import orange from "@/assets/orange.jpg";
import beverages from "@/assets/beverages.jpg";
import freshMarket from "@/assets/fresh-market.jpg";
import catVegetables from "@/assets/cat-vegetables.jpg";
import catDairy from "@/assets/cat-dairy.jpg";

export type ImageAsset = string | StaticImageData;
type ImportedImage = string | { src: string };

export function assetSrc(image: ImportedImage): string {
  return typeof image === "string" ? image : image.src;
}

export const productImageAssets: Record<string, ImageAsset> = {
  avocado,
  banana,
  strawberry,
  milk,
  bread,
  eggs,
  tomato,
  broccoli,
  orange,
  beverages,
};

export const productImages: Record<string, string> = {
  avocado: assetSrc(avocado),
  banana: assetSrc(banana),
  strawberry: assetSrc(strawberry),
  milk: assetSrc(milk),
  bread: assetSrc(bread),
  eggs: assetSrc(eggs),
  tomato: assetSrc(tomato),
  broccoli: assetSrc(broccoli),
  orange: assetSrc(orange),
  beverages: assetSrc(beverages),
};

export const categoryPhotographyAssets: Record<string, ImageAsset> = {
  vegetables: catVegetables,
  dairy: catDairy,
  fruits: strawberry,
  bakery: bread,
  meat: tomato,
  snacks: orange,
  beverages,
  grains: avocado,
  spices: broccoli,
  frozen: milk,
  personal: banana,
  household: freshMarket,
};

export const categoryPhotography: Record<string, string> = {
  vegetables: assetSrc(catVegetables),
  dairy: assetSrc(catDairy),
  fruits: assetSrc(strawberry),
  bakery: assetSrc(bread),
  meat: assetSrc(tomato),
  snacks: assetSrc(orange),
  beverages: assetSrc(beverages),
  grains: assetSrc(avocado),
  spices: assetSrc(broccoli),
  frozen: assetSrc(milk),
  personal: assetSrc(banana),
  household: assetSrc(freshMarket),
};

export const heroBannerAssets: Record<string, ImageAsset> = {
  "fresh-market": freshMarket,
  ...productImageAssets,
};

export const heroBannerImages: Record<string, string> = {
  "fresh-market": assetSrc(freshMarket),
  ...productImages,
};

export function resolveBannerImage(image: string): string {
  return heroBannerImages[image] ?? (image || assetSrc(freshMarket));
}

export function resolveBannerAsset(image: string): ImageAsset {
  return heroBannerAssets[image] ?? (image || freshMarket);
}
