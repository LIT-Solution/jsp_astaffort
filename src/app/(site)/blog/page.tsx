"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, ArrowRight, Image as ImageIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { AnimateOnScroll } from "@/components/ui/animate-on-scroll";

interface Article {
  id: string;
  created_at: string;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  layout: string;
  images: string[];
}

export default function BlogPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("articles")
      .select("id, created_at, title, slug, excerpt, category, layout, images")
      .eq("published", true)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (data) setArticles(data as Article[]);
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen pt-28 pb-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <AnimateOnScroll variant="fade" duration={400}>
          <Link
            href="/"
            className="group inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            Retour à l&apos;accueil
          </Link>
        </AnimateOnScroll>

        <AnimateOnScroll variant="fade-up" delay={100}>
          <div className="mt-8">
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">
              Actualités
            </p>
            <h1 className="mt-2 font-heading text-4xl font-bold uppercase tracking-wide sm:text-5xl">
              Le blog des <span className="text-bleu">JSP</span>
            </h1>
            <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
              Retrouvez toutes les actualités, événements et moments forts
              de la section des Jeunes Sapeurs-Pompiers d&apos;Astaffort.
            </p>
          </div>
        </AnimateOnScroll>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <span className="h-6 w-6 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-muted-foreground" />
          </div>
        ) : articles.length === 0 ? (
          <div className="mt-16 flex flex-col items-center text-center">
            <ImageIcon className="h-12 w-12 text-muted-foreground/30" />
            <p className="mt-4 text-lg font-medium text-muted-foreground">Aucun article pour le moment</p>
            <p className="mt-1 text-sm text-muted-foreground">Revenez bientôt pour découvrir nos actualités.</p>
          </div>
        ) : (
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article, i) => (
              <AnimateOnScroll key={article.id} variant="fade-up" delay={i * 100}>
                <Link href={`/blog/${article.slug}`} className="group block">
                  <div className="overflow-hidden rounded-xl border bg-card transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                    {article.images[0] ? (
                      <div className="aspect-video overflow-hidden">
                        <img
                          src={article.images[0]}
                          alt={article.title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                    ) : (
                      <div className="flex aspect-video items-center justify-center bg-muted">
                        <ImageIcon className="h-8 w-8 text-muted-foreground/30" />
                      </div>
                    )}
                    <div className="p-5">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">{article.category}</Badge>
                        <span className="text-xs text-muted-foreground">
                          {new Date(article.created_at).toLocaleDateString("fr-FR", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                      <h2 className="mt-3 text-lg font-bold leading-snug transition-colors group-hover:text-primary">
                        {article.title}
                      </h2>
                      {article.excerpt && (
                        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                          {article.excerpt}
                        </p>
                      )}
                      <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                        Lire l&apos;article
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </div>
                </Link>
              </AnimateOnScroll>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
