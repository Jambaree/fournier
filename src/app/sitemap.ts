import type { MetadataRoute } from "next";
import { getAllPages } from "@/lib/wordpress";
import { buildMarketingSitemap } from "@/lib/public-seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = await getAllPages();

  return buildMarketingSitemap(pages);
}
