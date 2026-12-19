"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { supabase, getUserRole } from "@/lib/supabase";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import {
  Flame,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  X,
  ArrowLeft,
  Image as ImageIcon,
  Upload,
  FileText,
  RefreshCw,
  Check,
  Shield,
} from "lucide-react";

type ArticleLayout = "classique" | "magazine" | "lateral" | "galerie";

interface Article {
  id: string;
  created_at: string;
  updated_at: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  category: string;
  layout: ArticleLayout;
  images: string[];
  published: boolean;
}

const LAYOUTS: { value: ArticleLayout; label: string; description: string }[] = [
  { value: "classique", label: "Classique", description: "Image principale en haut, texte en dessous" },
  { value: "magazine", label: "Magazine", description: "Grande image hero pleine largeur, texte superposé" },
  { value: "lateral", label: "Latéral", description: "Image à gauche, texte à droite côte à côte" },
  { value: "galerie", label: "Galerie", description: "Grille d'images en haut, texte en dessous" },
];

const CATEGORIES = ["Actualité", "Événement", "Formation", "Vie de section", "Résultats"];

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function LayoutPreview({ layout, selected }: { layout: ArticleLayout; selected: boolean }) {
  const blocks: Record<ArticleLayout, React.ReactNode> = {
    classique: (
      <div className="flex flex-col gap-1">
        <div className="h-6 rounded bg-bleu/20" />
        <div className="space-y-0.5">
          <div className="h-1 rounded bg-muted-foreground/20" />
          <div className="h-1 w-3/4 rounded bg-muted-foreground/20" />
          <div className="h-1 w-1/2 rounded bg-muted-foreground/20" />
        </div>
      </div>
    ),
    magazine: (
      <div className="relative h-10 rounded bg-bleu/20">
        <div className="absolute bottom-1 left-1 right-1 space-y-0.5">
          <div className="h-1 w-2/3 rounded bg-white/80" />
          <div className="h-0.5 w-1/2 rounded bg-white/60" />
        </div>
      </div>
    ),
    lateral: (
      <div className="flex gap-1">
        <div className="h-10 w-1/2 rounded bg-bleu/20" />
        <div className="w-1/2 space-y-0.5 pt-1">
          <div className="h-1 rounded bg-muted-foreground/20" />
          <div className="h-1 w-3/4 rounded bg-muted-foreground/20" />
          <div className="h-1 w-1/2 rounded bg-muted-foreground/20" />
        </div>
      </div>
    ),
    galerie: (
      <div className="flex flex-col gap-1">
        <div className="grid grid-cols-3 gap-0.5">
          <div className="h-4 rounded bg-bleu/20" />
          <div className="h-4 rounded bg-bleu/30" />
          <div className="h-4 rounded bg-bleu/20" />
        </div>
        <div className="space-y-0.5">
          <div className="h-1 rounded bg-muted-foreground/20" />
          <div className="h-1 w-2/3 rounded bg-muted-foreground/20" />
        </div>
      </div>
    ),
  };

  return (
    <div
      className={cn(
        "rounded-lg border-2 p-2 transition-all",
        selected ? "border-bleu bg-bleu/5" : "border-border hover:border-muted-foreground/30"
      )}
    >
      {blocks[layout]}
    </div>
  );
}

function ArticleEditor({
  article,
  onSave,
  onCancel,
}: {
  article: Partial<Article> | null;
  onSave: () => void;
  onCancel: () => void;
}) {
  const isNew = !article?.id;
  const [title, setTitle] = useState(article?.title || "");
  const [slug, setSlug] = useState(article?.slug || "");
  const [content, setContent] = useState(article?.content || "");
  const [excerpt, setExcerpt] = useState(article?.excerpt || "");
  const [category, setCategory] = useState(article?.category || "Actualité");
  const [layout, setLayout] = useState<ArticleLayout>((article?.layout as ArticleLayout) || "classique");
  const [images, setImages] = useState<string[]>(article?.images || []);
  const [published, setPublished] = useState(article?.published ?? false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [autoSlug, setAutoSlug] = useState(isNew);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (autoSlug) setSlug(slugify(val));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);

    const newImages: string[] = [];
    for (const file of Array.from(files)) {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("blog").upload(path, file, {
        contentType: file.type,
      });
      if (!error) {
        const { data } = supabase.storage.from("blog").getPublicUrl(path);
        newImages.push(data.publicUrl);
      }
    }
    setImages((prev) => [...prev, ...newImages]);
    setUploading(false);
    e.target.value = "";
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!title.trim() || !slug.trim()) return;
    setSaving(true);

    const data = {
      title,
      slug,
      content,
      excerpt: excerpt || content.slice(0, 160),
      category,
      layout,
      images,
      published,
      updated_at: new Date().toISOString(),
    };

    if (isNew) {
      await supabase.from("articles").insert(data);
    } else {
      await supabase.from("articles").update(data).eq("id", article!.id!);
    }

    setSaving(false);
    onSave();
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="sticky top-0 z-40 border-b bg-background">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <button
            onClick={onCancel}
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour
          </button>
          <div className="flex items-center gap-3">
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="h-4 w-4 rounded accent-bleu"
              />
              <span className={cn("font-medium", published ? "text-green-600" : "text-muted-foreground")}>
                {published ? "Publié" : "Brouillon"}
              </span>
            </label>
            <button
              onClick={handleSave}
              disabled={saving || !title.trim()}
              className="inline-flex items-center gap-2 rounded-lg bg-bleu px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-nuit disabled:opacity-50"
            >
              {saving ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              ) : (
                <Check className="h-4 w-4" />
              )}
              {isNew ? "Créer l'article" : "Enregistrer"}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div>
              <Label htmlFor="title">Titre de l&apos;article</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Ex: Retour sur la cérémonie de remise des brevets"
                className="mt-1.5 text-lg font-semibold"
                autoFocus
              />
            </div>

            <div>
              <Label htmlFor="slug">URL (slug)</Label>
              <div className="mt-1.5 flex items-center gap-2">
                <span className="text-sm text-muted-foreground">/blog/</span>
                <Input
                  id="slug"
                  value={slug}
                  onChange={(e) => {
                    setSlug(e.target.value);
                    setAutoSlug(false);
                  }}
                  placeholder="mon-article"
                  className="flex-1"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="excerpt">Résumé (affiché dans les aperçus)</Label>
              <Textarea
                id="excerpt"
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Un court résumé de l'article..."
                className="mt-1.5"
                rows={2}
              />
            </div>

            <div>
              <Label htmlFor="content">Contenu de l&apos;article</Label>
              <Textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Rédigez votre article ici...

Vous pouvez structurer avec des paragraphes en laissant une ligne vide entre chaque bloc de texte."
                className="mt-1.5 min-h-64"
                rows={12}
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Séparez les paragraphes avec une ligne vide.
              </p>
            </div>

            <div>
              <Label>Images</Label>
              <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {images.map((url, i) => (
                  <div key={i} className="group relative aspect-video overflow-hidden rounded-lg border bg-muted">
                    <img src={url} alt="" className="h-full w-full object-cover" />
                    <button
                      onClick={() => removeImage(i)}
                      className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100"
                    >
                      <X className="h-3 w-3" />
                    </button>
                    {i === 0 && (
                      <span className="absolute bottom-1 left-1 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-medium text-white">
                        Principale
                      </span>
                    )}
                  </div>
                ))}
                <label className={cn(
                  "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-4 transition-colors hover:border-primary/30 hover:bg-primary/5",
                  images.length === 0 ? "col-span-full aspect-video" : "aspect-video"
                )}>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  {uploading ? (
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-muted-foreground" />
                  ) : (
                    <>
                      <Upload className="h-5 w-5 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">Ajouter des images</span>
                    </>
                  )}
                </label>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-xl border bg-card p-5">
              <p className="text-sm font-bold">Catégorie</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                      category === cat
                        ? "border-red-300 bg-red-50 text-red-700"
                        : "hover:bg-muted"
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border bg-card p-5">
              <p className="text-sm font-bold">Mise en page</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Choisissez comment l&apos;article sera affiché.
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {LAYOUTS.map((l) => (
                  <button key={l.value} onClick={() => setLayout(l.value)} className="text-left">
                    <LayoutPreview layout={l.value} selected={layout === l.value} />
                    <p className={cn(
                      "mt-1 text-[11px] font-medium",
                      layout === l.value ? "text-bleu" : "text-muted-foreground"
                    )}>
                      {l.label}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminBlogPage() {
  const router = useRouter();
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<Partial<Article> | null | "new">(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchArticles = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("articles")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setArticles(data as Article[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session || getUserRole(session.user) !== "admin") {
        router.replace("/admin");
      } else {
        fetchArticles();
      }
    });
  }, [router, fetchArticles]);

  const handleDelete = async (id: string) => {
    setDeleting(true);
    await supabase.from("articles").delete().eq("id", id);
    setArticles((prev) => prev.filter((a) => a.id !== id));
    setDeleting(false);
    setConfirmDeleteId(null);
  };

  const togglePublished = async (article: Article) => {
    const newVal = !article.published;
    await supabase.from("articles").update({ published: newVal }).eq("id", article.id);
    setArticles((prev) =>
      prev.map((a) => (a.id === article.id ? { ...a, published: newVal } : a))
    );
  };

  if (editing) {
    return (
      <ArticleEditor
        article={editing === "new" ? null : editing}
        onSave={() => {
          setEditing(null);
          fetchArticles();
        }}
        onCancel={() => setEditing(null)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="sticky top-0 z-40 border-b bg-background">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-bleu">
              <Flame className="h-4 w-4 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold leading-tight">JSP Astaffort</p>
              <p className="text-[11px] text-muted-foreground">Blog — Administration</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => router.push("/admin/candidatures")}
              className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <FileText className="h-3.5 w-3.5" />
              Candidatures
            </button>
            <button
              onClick={() => router.push("/admin/rgpd")}
              className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Shield className="h-3.5 w-3.5" />
              RGPD
            </button>
            <button
              onClick={async () => { await supabase.auth.signOut(); router.push("/admin"); }}
              className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <LogOut className="h-3.5 w-3.5" />
              Déconnexion
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-heading text-3xl font-bold uppercase tracking-wide">Blog</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {articles.length} article{articles.length !== 1 ? "s" : ""}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchArticles}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
            >
              <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
            </button>
            <button
              onClick={() => setEditing("new")}
              className="inline-flex items-center gap-2 rounded-lg bg-bleu px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-nuit"
            >
              <Plus className="h-4 w-4" />
              Nouvel article
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <span className="h-6 w-6 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-muted-foreground" />
          </div>
        ) : articles.length === 0 ? (
          <div className="mt-12 flex flex-col items-center justify-center rounded-xl border border-dashed py-16 text-center">
            <FileText className="h-10 w-10 text-muted-foreground/40" />
            <p className="mt-4 text-sm font-medium text-muted-foreground">Aucun article</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Créez votre premier article pour alimenter le blog.
            </p>
            <button
              onClick={() => setEditing("new")}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-bleu px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-nuit"
            >
              <Plus className="h-4 w-4" />
              Créer un article
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-4">
            {articles.map((article) => (
              <div
                key={article.id}
                className="group flex items-center gap-4 rounded-xl border bg-card p-4 transition-all hover:shadow-sm"
              >
                {article.images[0] ? (
                  <img
                    src={article.images[0]}
                    alt=""
                    className="h-16 w-24 shrink-0 rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-24 shrink-0 items-center justify-center rounded-lg bg-muted">
                    <ImageIcon className="h-5 w-5 text-muted-foreground/40" />
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="truncate text-sm font-bold">{article.title}</h3>
                    <span className={cn(
                      "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                      article.published
                        ? "bg-green-100 text-green-700"
                        : "bg-amber-100 text-amber-700"
                    )}>
                      {article.published ? "Publié" : "Brouillon"}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{article.category}</span>
                    <span>·</span>
                    <span>{new Date(article.created_at).toLocaleDateString("fr-FR")}</span>
                    <span>·</span>
                    <span className="capitalize">{article.layout}</span>
                  </div>
                  {article.excerpt && (
                    <p className="mt-1 truncate text-xs text-muted-foreground">{article.excerpt}</p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    onClick={() => togglePublished(article)}
                    className={cn(
                      "rounded-lg p-2 transition-colors",
                      article.published
                        ? "text-green-600 hover:bg-green-50"
                        : "text-muted-foreground hover:bg-muted"
                    )}
                    title={article.published ? "Dépublier" : "Publier"}
                  >
                    {article.published ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  </button>
                  <button
                    onClick={() => setEditing(article)}
                    className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setConfirmDeleteId(article.id)}
                    className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-red-50 hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {confirmDeleteId && (() => {
        const a = articles.find((a) => a.id === confirmDeleteId);
        return (
          <div className="fixed inset-0 z-60 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/50" onClick={() => setConfirmDeleteId(null)} />
            <div className="relative w-full max-w-sm rounded-2xl bg-background p-6 shadow-2xl">
              <div className="flex flex-col items-center text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
                  <Trash2 className="h-6 w-6 text-red-600" />
                </div>
                <h3 className="mt-4 text-lg font-bold">Supprimer cet article ?</h3>
                {a && <p className="mt-1 text-sm text-muted-foreground">{a.title}</p>}
                <p className="mt-3 text-xs text-muted-foreground">
                  Cette action est irréversible.
                </p>
                <div className="mt-6 flex w-full gap-3">
                  <button
                    onClick={() => setConfirmDeleteId(null)}
                    disabled={deleting}
                    className="flex h-10 flex-1 items-center justify-center rounded-lg border text-sm font-medium transition-colors hover:bg-muted disabled:opacity-50"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={() => handleDelete(confirmDeleteId)}
                    disabled={deleting}
                    className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-red-600 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-50"
                  >
                    {deleting ? (
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    ) : (
                      <>
                        <Trash2 className="h-4 w-4" />
                        Supprimer
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
