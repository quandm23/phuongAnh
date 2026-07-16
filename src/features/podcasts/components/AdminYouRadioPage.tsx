"use client";

import { useEffect, useMemo, useState } from "react";
import { EyeOff, Plus, Radio, Save, Search, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Switch } from "@/components/ui/switch";
import {
  AdminConfirmReasonDialog,
  AdminGeneratedSlugField,
  AdminMediaUploadField,
  AdminReadOnlyField,
  AdminTextField,
  AdminTextareaField,
} from "@/features/admin/components/AdminFormKit";
import { AdminAccessGuard } from "@/features/admin/components/AdminAccessGuard";
import {
  AdminActionButton,
  AdminCard,
  AdminStatCard,
  AdminStatGrid,
  AdminStatusBadge,
} from "@/features/admin/components/AdminDesignSystem";
import {
  AdminTableEmpty,
  AdminTableFilter,
  AdminTableList,
  AdminTableLoading,
  AdminTableRow,
  AdminTableToolbar,
} from "@/shared/components/AdminTableSystem";
import {
  useAdminYouRadioCategories,
  useAdminYouRadioEpisodes,
  useCreateAdminYouRadioCategory,
  useCreateAdminYouRadioEpisode,
  useDeleteAdminYouRadioCategory,
  useDeleteAdminYouRadioEpisode,
  useUpdateAdminYouRadioCategory,
  useUpdateAdminYouRadioEpisode,
  useUpdateAdminYouRadioEpisodeStatus,
} from "@/features/podcasts/hooks/useYouRadioQueries";
import type {
  YouRadioCategory,
  YouRadioCategoryRequest,
  YouRadioEpisode,
  YouRadioEpisodeRequest,
  YouRadioEpisodeStatus,
} from "@/types/youRadio";

const emptyCategoryDraft: YouRadioCategoryRequest = {
  name: "",
  slug: "",
  description: "",
  displayOrder: 0,
};

const emptyEpisodeDraft: YouRadioEpisodeRequest = {
  categoryId: "",
  title: "",
  slug: "",
  description: "",
  videoUrl: "",
  thumbnailUrl: "",
  durationSeconds: 0,
  status: "DRAFT",
  featured: false,
  featuredOrder: null,
};

type DeleteTarget = { type: "category"; item: YouRadioCategory } | { type: "episode"; item: YouRadioEpisode };

function getStatusLabel(status: YouRadioEpisodeStatus) {
  return status === "PUBLISHED" ? "Ðã xu?t b?n" : "Ðang ?n";
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Không th? x? lý yêu c?u.";
}

function toEpisodeDraft(episode: YouRadioEpisode): YouRadioEpisodeRequest {
  return {
    categoryId: episode.category.id,
    title: episode.title,
    slug: episode.slug,
    description: episode.description,
    videoUrl: episode.videoUrl,
    thumbnailUrl: episode.thumbnailUrl ?? "",
    durationSeconds: episode.durationSeconds,
    status: episode.status,
    featured: episode.featured,
    featuredOrder: episode.featuredOrder,
  };
}

function isValidUrl(value: string) {
  if (!value.trim()) {
    return true;
  }

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function AdminYouRadioPage() {
  const [episodeKeyword, setEpisodeKeyword] = useState("");
  const [categoryKeyword, setCategoryKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState<YouRadioEpisodeStatus | "ALL">("ALL");
  const [selectedCategory, setSelectedCategory] = useState<YouRadioCategory | null>(null);
  const [selectedEpisode, setSelectedEpisode] = useState<YouRadioEpisode | null>(null);
  const [categoryDraft, setCategoryDraft] = useState<YouRadioCategoryRequest>(emptyCategoryDraft);
  const [episodeDraft, setEpisodeDraft] = useState<YouRadioEpisodeRequest>(emptyEpisodeDraft);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);

  const categoriesQuery = useAdminYouRadioCategories({ keyword: categoryKeyword, size: 100 });
  const episodesQuery = useAdminYouRadioEpisodes({ keyword: episodeKeyword, status: statusFilter, size: 50 });
  const createCategory = useCreateAdminYouRadioCategory();
  const updateCategory = useUpdateAdminYouRadioCategory();
  const deleteCategory = useDeleteAdminYouRadioCategory();
  const createEpisode = useCreateAdminYouRadioEpisode();
  const updateEpisode = useUpdateAdminYouRadioEpisode();
  const deleteEpisode = useDeleteAdminYouRadioEpisode();
  const updateStatus = useUpdateAdminYouRadioEpisodeStatus();

  const categories = useMemo(() => categoriesQuery.data?.content ?? [], [categoriesQuery.data?.content]);
  const episodes = useMemo(() => episodesQuery.data?.content ?? [], [episodesQuery.data?.content]);
  const publishedCount = useMemo(() => episodes.filter((episode) => episode.status === "PUBLISHED").length, [episodes]);

  useEffect(() => {
    if (!episodeDraft.categoryId && categories[0]) {
      setEpisodeDraft((current) => ({ ...current, categoryId: categories[0].id }));
    }
  }, [categories, episodeDraft.categoryId]);

  const categoryErrors = useMemo(() => {
    const errors: string[] = [];
    if (!categoryDraft.name.trim()) errors.push("Tên ch? d? là b?t bu?c.");
    if (categoryDraft.slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(categoryDraft.slug)) {
      errors.push("Slug ch? d? ch? dùng ch? thu?ng, s? và d?u g?ch ngang.");
    }
    return errors;
  }, [categoryDraft.name, categoryDraft.slug]);

  const episodeErrors = useMemo(() => {
    const errors: string[] = [];
    if (!episodeDraft.categoryId) errors.push("Ch? d? là b?t bu?c.");
    if (!episodeDraft.title.trim()) errors.push("Tiêu d? t?p là b?t bu?c.");
    if (!episodeDraft.description.trim()) errors.push("Mô t? t?p là b?t bu?c.");
    if (!episodeDraft.videoUrl.trim()) errors.push("File audio/video là b?t bu?c.");
    if (!isValidUrl(episodeDraft.videoUrl)) errors.push("File audio/video chua du?c t?i lên thành công.");
    if (episodeDraft.thumbnailUrl && !isValidUrl(episodeDraft.thumbnailUrl)) errors.push("?nh thumbnail chua du?c t?i lên thành công.");
    if (episodeDraft.durationSeconds < 0) errors.push("Th?i lu?ng không du?c âm.");
    if (episodeDraft.featured && (episodeDraft.featuredOrder ?? 0) < 0) errors.push("Th? t? n?i b?t không du?c âm.");
    return errors;
  }, [episodeDraft]);

  const handleSelectCategory = (category: YouRadioCategory) => {
    setSelectedCategory(category);
    setCategoryDraft({
      name: category.name,
      slug: category.slug,
      description: category.description ?? "",
      displayOrder: category.displayOrder,
    });
  };

  const handleNewCategory = () => {
    setSelectedCategory(null);
    setCategoryDraft(emptyCategoryDraft);
  };

  const handleSaveCategory = async () => {
    if (categoryErrors.length > 0) {
      toast.error(categoryErrors[0]);
      return;
    }

    try {
      const payload = {
        ...categoryDraft,
        name: categoryDraft.name.trim(),
        slug: categoryDraft.slug?.trim() || null,
        description: categoryDraft.description?.trim() || null,
      };

      if (selectedCategory) {
        await updateCategory.mutateAsync({ categoryId: selectedCategory.id, payload });
        toast.success("Ðã c?p nh?t ch? d? YOU RADIO.");
      } else {
        await createCategory.mutateAsync(payload);
        toast.success("Ðã t?o ch? d? YOU RADIO.");
        setCategoryDraft(emptyCategoryDraft);
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleDeleteTarget = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.type === "category") {
        await deleteCategory.mutateAsync(deleteTarget.item.id);
        toast.success("Ðã xóa ch? d? YOU RADIO.");
        handleNewCategory();
      } else {
        await deleteEpisode.mutateAsync(deleteTarget.item.id);
        toast.success("Ðã xóa t?p YOU RADIO.");
        handleNewEpisode();
      }
      setDeleteTarget(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleSelectEpisode = (episode: YouRadioEpisode) => {
    setSelectedEpisode(episode);
    setEpisodeDraft(toEpisodeDraft(episode));
  };

  const handleNewEpisode = () => {
    setSelectedEpisode(null);
    setEpisodeDraft({ ...emptyEpisodeDraft, categoryId: categories[0]?.id ?? "" });
  };

  const handleSaveEpisode = async () => {
    if (episodeErrors.length > 0) {
      toast.error(episodeErrors[0]);
      return;
    }

    try {
      const payload = {
        ...episodeDraft,
        title: episodeDraft.title.trim(),
        slug: episodeDraft.slug?.trim() || null,
        description: episodeDraft.description.trim(),
        videoUrl: episodeDraft.videoUrl.trim(),
        thumbnailUrl: episodeDraft.thumbnailUrl?.trim() || null,
        featuredOrder: episodeDraft.featured ? episodeDraft.featuredOrder ?? 0 : null,
      };
      if (selectedEpisode) {
        await updateEpisode.mutateAsync({ episodeId: selectedEpisode.id, payload });
        toast.success("Ðã c?p nh?t t?p YOU RADIO.");
      } else {
        await createEpisode.mutateAsync(payload);
        toast.success("Ðã t?o t?p YOU RADIO.");
        handleNewEpisode();
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleChangeStatus = async (episode: YouRadioEpisode, status: YouRadioEpisodeStatus) => {
    try {
      await updateStatus.mutateAsync({ episodeId: episode.id, status });
      toast.success(status === "PUBLISHED" ? "Ðã xu?t b?n t?p YOU RADIO." : "Ðã ?n t?p YOU RADIO.");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const isSavingCategory = createCategory.isPending || updateCategory.isPending;
  const isSavingEpisode = createEpisode.isPending || updateEpisode.isPending;
  const error = categoriesQuery.error || episodesQuery.error;

  return (
    <AdminAccessGuard allowedRoles={["ADMIN"]}>
      <main className="mx-auto max-w-[1480px] space-y-8 px-6 py-10 lg:px-8">
        <section className="rounded-hero border border-border bg-card p-6 shadow-card md:p-6">
          <AdminStatusBadge className="border-primary/15 bg-primary-soft text-primary">
            <Radio className="mr-2 h-3.5 w-3.5" aria-hidden="true" /> Qu?n tr? YOU RADIO
          </AdminStatusBadge>
          <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <h1 className="text-h1 font-bold tracking-title text-foreground">Qu?n lý n?i dung YOU RADIO</h1>
              <p className="mt-3 max-w-2xl text-body-sm leading-6 text-muted-foreground">T?o ch? d?, qu?n lý t?p podcast, xu?t b?n ho?c ?n n?i dung chính th?c c?a h? sinh thái YOU BELONG.</p>
            </div>
            <AdminStatGrid className="grid-cols-2 md:grid-cols-2 xl:grid-cols-2">
              <AdminStatCard label="T?p dang qu?n lý" value={episodes.length} />
              <AdminStatCard label="Ðã xu?t b?n" value={publishedCount} tone="primary" />
            </AdminStatGrid>
          </div>
        </section>

        {error && <div className="rounded-2xl border border-destructive/20 bg-destructive/10 p-4 text-body-sm font-semibold text-destructive">{getErrorMessage(error)}</div>}

        <div className="grid gap-8 xl:grid-cols-[0.8fr_1.2fr]">
          <AdminCard>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-h4 font-bold tracking-title text-foreground">Ch? d?</h2>
              <AdminActionButton type="button" variant="outline" onClick={handleNewCategory}>
                <Plus className="mr-2 h-4 w-4" aria-hidden="true" /> M?i
              </AdminActionButton>
            </div>

            <div className="mt-5 space-y-5">
              <AdminTableToolbar title="Tìm và ch?n ch? d?">
                <AdminTableFilter label="Tìm ch? d?" className="lg:col-span-5">
                  <label className="relative block">
                    <span className="sr-only">Tìm ch? d? YOU RADIO</span>
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
                    <Input value={categoryKeyword} onChange={(event) => setCategoryKeyword(event.target.value)} placeholder="Tìm ch? d?" className="h-12 rounded-2xl border-border bg-primary-soft/35 pl-9 focus-visible:bg-card" />
                  </label>
                </AdminTableFilter>
              </AdminTableToolbar>

              <div className="max-h-72 overflow-y-auto pr-1">
                {categoriesQuery.isLoading ? (
                  <AdminTableLoading rows={2} />
                ) : categories.length === 0 ? (
                  <AdminTableEmpty title="Chua có ch? d?" description="T?o ch? d? d?u tiên d? phân lo?i t?p YOU RADIO." />
                ) : (
                  <AdminTableList>
                    {categories.map((category) => (
                      <AdminTableRow key={category.id} selected={selectedCategory?.id === category.id} onClick={() => handleSelectCategory(category)}>
                        <p className="font-bold text-foreground">{category.name}</p>
                        <p className="mt-1 text-caption text-muted-foreground">/{category.slug}</p>
                      </AdminTableRow>
                    ))}
                  </AdminTableList>
                )}
              </div>
              <div className="space-y-4 rounded-3xl border border-border bg-card p-4 shadow-sm">
                <AdminTextField id="radio-category-name" label="Tên ch? d?" value={categoryDraft.name} onChange={(value) => setCategoryDraft((current) => ({ ...current, name: value }))} placeholder="Câu chuy?n h?c b?ng" helper="Tên hi?n th? trong b? l?c YOU RADIO." required />
                <AdminGeneratedSlugField id="radio-category-slug" sourceValue={categoryDraft.name} value={categoryDraft.slug ?? ""} onChange={(value) => setCategoryDraft((current) => ({ ...current, slug: value }))} />
                <AdminTextareaField id="radio-category-description" label="Mô t?" value={categoryDraft.description ?? ""} onChange={(value) => setCategoryDraft((current) => ({ ...current, description: value }))} placeholder="M?t câu mô t? ng?n v? ch? d?..." helper="Hi?n th? cho admin và có th? dùng cho mô t? danh m?c công khai." rows={3} />
                <AdminTextField id="radio-category-order" label="Th? t? hi?n th?" type="number" min={0} value={String(categoryDraft.displayOrder)} onChange={(value) => setCategoryDraft((current) => ({ ...current, displayOrder: Number(value) || 0 }))} helper="S? nh? hon s? d?ng tru?c." />
                <div className="flex gap-2">
                  <AdminActionButton type="button" onClick={handleSaveCategory} disabled={isSavingCategory || categoryErrors.length > 0} className="flex-1 bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active"><Save className="mr-2 h-4 w-4" aria-hidden="true" /> Luu</AdminActionButton>
                  {selectedCategory && (
                    <AdminActionButton type="button" variant="destructive" size="icon" onClick={() => setDeleteTarget({ type: "category", item: selectedCategory })} aria-label="Xóa ch? d? YOU RADIO" title="Xóa ch? d? YOU RADIO" className="h-11 w-11">
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </AdminActionButton>
                  )}
                </div>
              </div>
            </div>
          </AdminCard>

          <AdminCard>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-h4 font-bold tracking-title text-foreground">T?p YOU RADIO</h2>
              <AdminActionButton type="button" variant="outline" onClick={handleNewEpisode}>
                <Plus className="mr-2 h-4 w-4" aria-hidden="true" /> M?i
              </AdminActionButton>
            </div>

            <div className="mt-5 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
              <div className="space-y-4">
                <AdminTableToolbar title="L?c t?p YOU RADIO">
                  <AdminTableFilter label="Tìm t?p" className="lg:col-span-3">
                    <label className="relative block">
                      <span className="sr-only">Tìm t?p YOU RADIO</span>
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/70" />
                      <Input value={episodeKeyword} onChange={(event) => setEpisodeKeyword(event.target.value)} placeholder="Tìm t?p" className="h-12 rounded-2xl border-border bg-primary-soft/35 pl-9 focus-visible:bg-card" />
                    </label>
                  </AdminTableFilter>
                  <AdminTableFilter label="Tr?ng thái" className="lg:col-span-2">
                    <NativeSelect value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as YouRadioEpisodeStatus | "ALL")} aria-label="L?c tr?ng thái t?p YOU RADIO" className="h-12 rounded-2xl border-border bg-primary-soft/35 focus-visible:bg-card">
                      <option value="ALL">T?t c?</option>
                      <option value="PUBLISHED">Ðã xu?t b?n</option>
                      <option value="DRAFT">Ðang ?n</option>
                    </NativeSelect>
                  </AdminTableFilter>
                </AdminTableToolbar>

                <div className="max-h-[620px] overflow-y-auto pr-1">
                  {episodesQuery.isLoading ? (
                    <AdminTableLoading rows={4} />
                  ) : episodes.length === 0 ? (
                    <AdminTableEmpty title="Chua có t?p YOU RADIO" description="T?o t?p d?u tiên ho?c di?u ch?nh b? l?c." />
                  ) : (
                    <AdminTableList>
                      {episodes.map((episode) => (
                        <AdminTableRow key={episode.id} selected={selectedEpisode?.id === episode.id} onClick={() => handleSelectEpisode(episode)}>
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="font-bold text-foreground">{episode.title}</p>
                              <p className="mt-1 text-caption text-muted-foreground">{episode.category.name}</p>
                            </div>
                            <AdminStatusBadge className={episode.status === "PUBLISHED" ? "border-border bg-primary-soft text-primary" : "border-border bg-muted text-muted-foreground"}>
                              {getStatusLabel(episode.status)}
                            </AdminStatusBadge>
                          </div>
                          <p className="mt-3 line-clamp-2 text-body-sm text-muted-foreground">{episode.description}</p>
                          <div className="mt-3 flex gap-2">
                            {episode.status === "PUBLISHED" ? (
                              <AdminActionButton type="button" size="sm" variant="outline" onClick={(event) => { event.stopPropagation(); void handleChangeStatus(episode, "DRAFT"); }} className="rounded-xl"><EyeOff className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" /> ?n</AdminActionButton>
                            ) : (
                              <AdminActionButton type="button" size="sm" onClick={(event) => { event.stopPropagation(); void handleChangeStatus(episode, "PUBLISHED"); }} className="rounded-xl bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active"><Send className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" /> Xu?t b?n</AdminActionButton>
                            )}
                          </div>
                        </AdminTableRow>
                      ))}
                    </AdminTableList>
                  )}
                </div>
              </div>

              <div className="space-y-4 rounded-3xl border border-border bg-card p-4 shadow-sm">
                <div className="space-y-2">
                  <Label htmlFor="radio-episode-category">Ch? d? <span className="text-destructive">*</span></Label>
                  <NativeSelect id="radio-episode-category" value={episodeDraft.categoryId} onChange={(event) => setEpisodeDraft((current) => ({ ...current, categoryId: event.target.value }))}>
                    {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                  </NativeSelect>
                  <p className="text-caption text-muted-foreground">Ch?n t? master data ch? d? d? tránh nh?p sai.</p>
                </div>
                <AdminTextField id="radio-episode-title" label="Tiêu d?" value={episodeDraft.title} onChange={(value) => setEpisodeDraft((current) => ({ ...current, title: value }))} placeholder="T?p 01: Hành trình tìm th?y mình" required />
                <AdminGeneratedSlugField id="radio-episode-slug" sourceValue={episodeDraft.title} value={episodeDraft.slug ?? ""} onChange={(value) => setEpisodeDraft((current) => ({ ...current, slug: value }))} />
                <AdminTextareaField id="radio-episode-description" label="Mô t?" value={episodeDraft.description} onChange={(value) => setEpisodeDraft((current) => ({ ...current, description: value }))} placeholder="Tóm t?t n?i dung t?p và lý do nên nghe..." helper="Nên vi?t 1-2 do?n ng?n, d? quét trên mobile." required rows={4} />
                <AdminMediaUploadField id="radio-episode-media" label="File audio" value={episodeDraft.videoUrl} onChange={(value) => setEpisodeDraft((current) => ({ ...current, videoUrl: value }))} placeholder="Upload audio" helper="Ch?n file âm thanh t? thi?t b?. H? th?ng s? t? d?ng t?i lên và luu." mediaType="audio" required />
                <AdminMediaUploadField id="radio-episode-thumbnail" label="Thumbnail" value={episodeDraft.thumbnailUrl ?? ""} onChange={(value) => setEpisodeDraft((current) => ({ ...current, thumbnailUrl: value }))} placeholder="Upload thumbnail" helper="Ch?n ?nh vuông ho?c ?nh ngang rõ nét cho t?p YOU RADIO." previewAlt="Xem tru?c thumbnail YOU RADIO" />
                <AdminTextField id="radio-episode-duration" label="Th?i lu?ng (giây)" type="number" min={0} value={String(episodeDraft.durationSeconds)} onChange={(value) => setEpisodeDraft((current) => ({ ...current, durationSeconds: Number(value) || 0 }))} helper="Có th? d? 0 n?u chua có metadata chính xác." />
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="flex min-h-16 items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3">
                    <div>
                      <Label htmlFor="radio-featured" className="font-semibold">T?p n?i b?t</Label>
                      <p className="mt-1 text-caption text-muted-foreground">B?t n?u mu?n uu tiên trong danh sách.</p>
                    </div>
                    <Switch id="radio-featured" checked={episodeDraft.featured} onCheckedChange={(checked) => setEpisodeDraft((current) => ({ ...current, featured: checked }))} aria-label="Ðánh d?u t?p n?i b?t" />
                  </div>
                  <AdminTextField id="radio-featured-order" label="Th? t? n?i b?t" type="number" min={0} value={String(episodeDraft.featuredOrder ?? 0)} onChange={(value) => setEpisodeDraft((current) => ({ ...current, featuredOrder: Number(value) || 0 }))} disabled={!episodeDraft.featured} helper="Ch? dùng khi t?p n?i b?t du?c b?t." />
                </div>
                {selectedEpisode ? (
                  <div className="grid gap-3 md:grid-cols-2">
                    <AdminReadOnlyField label="Ngày t?o" value={selectedEpisode.createdAt ? new Date(selectedEpisode.createdAt).toLocaleString("vi-VN") : "Chua có d? li?u"} />
                    <AdminReadOnlyField label="Ngày xu?t b?n" value={selectedEpisode.publishedAt ? new Date(selectedEpisode.publishedAt).toLocaleString("vi-VN") : "Chua xu?t b?n"} />
                  </div>
                ) : null}
                <div className="flex flex-wrap gap-2 pt-2">
                  <AdminActionButton type="button" onClick={handleSaveEpisode} disabled={isSavingEpisode || episodeErrors.length > 0} className="bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active"><Save className="mr-2 h-4 w-4" aria-hidden="true" /> Luu t?p</AdminActionButton>
                  {selectedEpisode && <AdminActionButton type="button" variant="destructive" onClick={() => setDeleteTarget({ type: "episode", item: selectedEpisode })}><Trash2 className="mr-2 h-4 w-4" aria-hidden="true" /> Xóa</AdminActionButton>}
                </div>
              </div>
            </div>
          </AdminCard>
        </div>

        <AdminConfirmReasonDialog
          open={Boolean(deleteTarget)}
          onOpenChange={(open) => {
            if (!open) setDeleteTarget(null);
          }}
          title={deleteTarget?.type === "category" ? "Xóa ch? d? YOU RADIO" : "Xóa t?p YOU RADIO"}
          description={deleteTarget ? `B?n dang xóa "${deleteTarget.type === "category" ? deleteTarget.item.name : deleteTarget.item.title}". Hành d?ng này dùng API xóa hi?n có và không th? hoàn tác trong giao di?n.` : "B?n dang xóa n?i dung YOU RADIO."}
          confirmLabel="Xác nh?n xóa"
          destructive
          reasonLabel="Ghi chú n?i b?"
          reasonPlaceholder="Ví d?: N?i dung không còn s? d?ng..."
          reasonHelper="Ghi chú ch? h? tr? ngu?i v?n hành rà soát thao tác, không thay d?i API hi?n t?i."
          onConfirm={handleDeleteTarget}
        />
      </main>
    </AdminAccessGuard>
  );
}
