import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { URL_SITE } from "@/content/section";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = URL_SITE;

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteUrl}/candidature`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/blog`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/mentions-legales`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) return staticPages;

  const supabase = createClient(supabaseUrl, supabaseKey);
  const { data: articles } = await supabase
    .from("articles")
    .select("slug, updated_at")
    .eq("published", true);

  const articlePages: MetadataRoute.Sitemap = (articles || []).map((article) => ({
    url: `${siteUrl}/blog/${article.slug}`,
    lastModified: new Date(article.updated_at),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...staticPages, ...articlePages];
}
