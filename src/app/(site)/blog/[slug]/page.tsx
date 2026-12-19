"use client";

import { useEffect, useState } from "react";
import { use } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { AnimateOnScroll } from "@/components/ui/animate-on-scroll";
import { cn } from "@/lib/utils";

interface Article {
  id: string;
  created_at: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  category: string;
  layout: string;
  images: string[];
}

function ContentParagraphs({ content }: { content: string }) {
  const paragraphs = content.split(/\n\s*\n/).filter((p) => p.trim());
  return (
    <div className="space-y-4">
      {paragraphs.map((p, i) => (
        <p key={i} className="text-base leading-relaxed text-foreground/85">
          {p.trim()}
        </p>
      ))}
    </div>
  );
}

function LayoutClassique({ article }: { article: Article }) {
  return (
    <div>
      {article.images[0] && (
        <AnimateOnScroll variant="fade-up">
          <div className="overflow-hidden rounded-2xl">
            <img
              src={article.images[0]}
              alt={article.title}
              className="aspect-21/9 w-full object-cover"
            />
          </div>
        </AnimateOnScroll>
      )}
      <AnimateOnScroll variant="fade-up" delay={200}>
        <div className="mx-auto mt-10 max-w-3xl">
          <ContentParagraphs content={article.content} />
          {article.images.length > 1 && (
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {article.images.slice(1).map((img, i) => (
                <img
                  key={i}
                  src={img}
                  alt=""
                  className="rounded-xl object-cover"
                />
              ))}
            </div>
          )}
        </div>
      </AnimateOnScroll>
    </div>
  );
}

function LayoutMagazine({ article }: { article: Article }) {
  return (
    <div>
      {article.images[0] && (
        <AnimateOnScroll variant="fade">
          <div className="relative -mx-4 overflow-hidden rounded-2xl sm:-mx-6 md:mx-0">
            <img
              src={article.images[0]}
              alt={article.title}
              className="aspect-21/9 w-full object-cover brightness-50"
            />
            <div className="absolute inset-0 flex items-end bg-linear-to-t from-black/70 to-transparent p-8 sm:p-12">
              <div>
                <Badge className="bg-bleu text-white hover:bg-bleu">{article.category}</Badge>
                <h2 className="mt-3 font-heading text-3xl font-bold uppercase tracking-wide text-white sm:text-4xl">
                  {article.title}
                </h2>
              </div>
            </div>
          </div>
        </AnimateOnScroll>
      )}
      <AnimateOnScroll variant="fade-up" delay={200}>
        <div className="mx-auto mt-10 max-w-3xl">
          <ContentParagraphs content={article.content} />
          {article.images.length > 1 && (
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {article.images.slice(1).map((img, i) => (
                <img key={i} src={img} alt="" className="rounded-xl object-cover" />
              ))}
            </div>
          )}
        </div>
      </AnimateOnScroll>
    </div>
  );
}

function LayoutLateral({ article }: { article: Article }) {
  return (
    <div>
      <AnimateOnScroll variant="fade-up">
        <div className="grid items-start gap-8 lg:grid-cols-2">
          {article.images[0] && (
            <div className="overflow-hidden rounded-2xl">
              <img
                src={article.images[0]}
                alt={article.title}
                className="aspect-4/3 w-full object-cover"
              />
            </div>
          )}
          <div className="lg:py-4">
            <ContentParagraphs content={article.content} />
          </div>
        </div>
      </AnimateOnScroll>
      {article.images.length > 1 && (
        <AnimateOnScroll variant="fade-up" delay={200}>
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {article.images.slice(1).map((img, i) => (
              <img key={i} src={img} alt="" className="aspect-square rounded-xl object-cover" />
            ))}
          </div>
        </AnimateOnScroll>
      )}
    </div>
  );
}

function LayoutGalerie({ article }: { article: Article }) {
  return (
    <div>
      {article.images.length > 0 && (
        <AnimateOnScroll variant="fade-up">
          <div className={cn(
            "grid gap-3",
            article.images.length === 1 && "grid-cols-1",
            article.images.length === 2 && "grid-cols-2",
            article.images.length >= 3 && "grid-cols-2 sm:grid-cols-3"
          )}>
            {article.images.map((img, i) => (
              <div
                key={i}
                className={cn(
                  "overflow-hidden rounded-xl",
                  i === 0 && article.images.length >= 3 && "col-span-2 sm:col-span-1"
                )}
              >
                <img
                  src={img}
                  alt=""
                  className="aspect-4/3 w-full object-cover transition-transform duration-500 hover:scale-105"
                />
              </div>
            ))}
          </div>
        </AnimateOnScroll>
      )}
      <AnimateOnScroll variant="fade-up" delay={200}>
        <div className="mx-auto mt-10 max-w-3xl">
          <ContentParagraphs content={article.content} />
        </div>
      </AnimateOnScroll>
    </div>
  );
}

const layoutComponents: Record<string, React.ComponentType<{ article: Article }>> = {
  classique: LayoutClassique,
  magazine: LayoutMagazine,
  lateral: LayoutLateral,
  galerie: LayoutGalerie,
};

export default function BlogArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("articles")
      .select("*")
      .eq("slug", slug)
      .eq("published", true)
      .single()
      .then(({ data }) => {
        if (data) {
          setArticle(data as Article);
        }
        setLoading(false);
      });
  }, [slug]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <span className="h-6 w-6 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-muted-foreground" />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center text-center">
        <h1 className="font-heading text-3xl font-bold uppercase">Article introuvable</h1>
        <p className="mt-2 text-muted-foreground">Cet article n&apos;existe pas ou n&apos;est plus disponible.</p>
        <Link
          href="/blog"
          className="mt-6 inline-flex h-10 items-center rounded-full border px-6 text-sm font-medium transition-colors hover:bg-muted"
        >
          Retour au blog
        </Link>
      </div>
    );
  }

  const LayoutComponent = layoutComponents[article.layout] || LayoutClassique;
  const showTitleAbove = article.layout !== "magazine";

  return (
    <div className="min-h-screen pt-28 pb-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <AnimateOnScroll variant="fade" duration={400}>
          <Link
            href="/blog"
            className="group inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            Retour au blog
          </Link>
        </AnimateOnScroll>

        {showTitleAbove && (
          <AnimateOnScroll variant="fade-up" delay={100}>
            <div className="mt-8 mb-8">
              <div className="flex items-center gap-3">
                <Badge variant="secondary">{article.category}</Badge>
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  {new Date(article.created_at).toLocaleDateString("fr-FR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </div>
              <h1 className="mt-4 font-heading text-3xl font-bold uppercase tracking-wide sm:text-4xl lg:text-5xl">
                {article.title}
              </h1>
              {article.excerpt && (
                <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{article.excerpt}</p>
              )}
            </div>
          </AnimateOnScroll>
        )}

        <LayoutComponent article={article} />

        <AnimateOnScroll variant="fade-up" delay={400}>
          <div className="mx-auto mt-16 max-w-3xl border-t pt-8">
            <Link
              href="/blog"
              className="group inline-flex items-center gap-2 text-sm font-medium text-primary transition-colors hover:text-primary/80"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
              Voir tous les articles
            </Link>
          </div>
        </AnimateOnScroll>
      </div>
    </div>
  );
}
