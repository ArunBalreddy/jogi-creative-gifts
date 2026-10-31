import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { getCatalog, visible } from "@/lib/catalog";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const catalog = await getCatalog();
  return [
    { url: site.url, priority: 1 },
    { url: `${site.url}/shop`, priority: 0.9 },
    { url: `${site.url}/review`, priority: 0.3 },
    ...visible(catalog).map((p) => ({ url: `${site.url}/product/${p.slug}`, priority: 0.7 })),
  ];
}
