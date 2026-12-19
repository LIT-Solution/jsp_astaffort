import type { Metadata } from "next";
import { createClient } from "@supabase/supabase-js";
import { URL_SITE } from "@/content/section";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const siteUrl = URL_SITE;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return { title: "Article" };
  }

  const supabase = createClient(supabaseUrl, supabaseKey);
  const { data: article } = await supabase
    .from("articles")
    .select("title, excerpt, images, category")
    .eq("slug", slug)
    .eq("published", true)
    .single();

  if (!article) {
    return { title: "Article introuvable" };
  }

  return {
    title: article.title,
    description: article.excerpt || `${article.title} — JSP d'Astaffort`,
    openGraph: {
      title: article.title,
      description: article.excerpt || `${article.title} — JSP d'Astaffort`,
      url: `${siteUrl}/blog/${slug}`,
      type: "article",
      images: article.images?.[0]
        ? [{ url: article.images[0], alt: article.title }]
        : undefined,
    },
  };
}

export default function ArticleLayout({ children }: { children: React.ReactNode }) {
  return children;
}
