import { ICBC_APPRAISAL_COST_POST_PATH, ICBC_APPRAISAL_COST_POST_DATE } from "@/lib/icbc-appraisal-cost-post";
import type { MetadataRoute } from "next";
import { getAllPages } from "@/lib/wordpress";
import { ICBC_GUIDE_PATH, ICBC_GUIDE_UPDATED_AT, MARKETING_CONTENT_UPDATES } from "@/lib/icbc-guide";
import { ICBC_TOTAL_LOSS_POST_PATH, ICBC_TOTAL_LOSS_POST_DATE } from "@/lib/icbc-total-loss-post";
import { buildMarketingSitemap } from "@/lib/public-seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = await getAllPages();

  return buildMarketingSitemap([...pages, {uri:"/law-firm-resources/family-law-vehicle-valuations",modified:"2026-12-16"}, {uri:"/law-firm-resources/family-law-vehicle-valuations/checklist",modified:"2026-12-16"}, { uri: ICBC_APPRAISAL_COST_POST_PATH, modified: ICBC_APPRAISAL_COST_POST_DATE }, { uri: ICBC_GUIDE_PATH, modified: ICBC_GUIDE_UPDATED_AT }, { uri: ICBC_TOTAL_LOSS_POST_PATH, modified: ICBC_TOTAL_LOSS_POST_DATE }], MARKETING_CONTENT_UPDATES);
}
