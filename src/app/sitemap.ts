import type { MetadataRoute } from "next";
import { getAllPages } from "@/lib/wordpress";
import { ICBC_GUIDE_PATH, ICBC_GUIDE_UPDATED_AT, MARKETING_CONTENT_UPDATES } from "@/lib/icbc-guide";
import { buildMarketingSitemap } from "@/lib/public-seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = await getAllPages();

  return buildMarketingSitemap([...pages, { uri: ICBC_GUIDE_PATH, modified: ICBC_GUIDE_UPDATED_AT }], MARKETING_CONTENT_UPDATES);
}
