"use client";

import { useEffect, useMemo, useState } from "react";
import { EyeOff, Plus, Radio, Save, Search, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AdminAccessGuard } from "@/features/admin/components/AdminAccessGuard";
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
import type { YouRadioCategory, YouRadioCategoryRequest, YouRadioEpisode, YouRadioEpisodeRequest, YouRadioEpisodeStatus } from "@/types/youRadio";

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

function getStatusLabel(status: YouRadioEpisodeStatus) {
  return status === "PUBLISHED" ? "Đã xuất bản" : "Đang ẩn";
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Không thể xử lý yêu cầu.";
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

export function AdminYouRadioPage() {
  const [episodeKeyword, setEpisodeKeyword] = useState("");
  const [categoryKeyword, setCategoryKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState<YouRadioEpisodeStatus | "ALL">("ALL");
  const [selectedCategory, setSelectedCategory] = useState<YouRadioCategory | null>(null);
  const [selectedEpisode, setSelectedEpisode] = useState<YouRadioEpisode | null>(null);
  const [categoryDraft, setCategoryDraft] = useState<YouRadioCategoryRequest>(emptyCategoryDraft);
  const [episodeDraft, setEpisodeDraft] = useState<YouRadioEpisodeRequest>(emptyEpisodeDraft);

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
    try {
      if (selectedCategory) {
        await updateCategory.mutateAsync({ categoryId: selectedCategory.id, payload: categoryDraft });
        toast.success("Đã cập nhật chủ đề YOU RADIO.");
      } else {
        await createCategory.mutateAsync(categoryDraft);
        toast.success("Đã tạo chủ đề YOU RADIO.");
        setCategoryDraft(emptyCategoryDraft);
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleDeleteCategory = async () => {
    if (!selectedCategory) return;
    try {
      await deleteCategory.mutateAsync(selectedCategory.id);
      toast.success("Đã xóa chủ đề YOU RADIO.");
      handleNewCategory();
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
    try {
      const payload = {
        ...episodeDraft,
        slug: episodeDraft.slug?.trim() || null,
        thumbnailUrl: episodeDraft.thumbnailUrl?.trim() || null,
        featuredOrder: episodeDraft.featured ? episodeDraft.featuredOrder ?? 0 : null,
      };
      if (selectedEpisode) {
        await updateEpisode.mutateAsync({ episodeId: selectedEpisode.id, payload });
        toast.success("Đã cập nhật tập YOU RADIO.");
      } else {
        await createEpisode.mutateAsync(payload);
        toast.success("Đã tạo tập YOU RADIO.");
        handleNewEpisode();
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleChangeStatus = async (episode: YouRadioEpisode, status: YouRadioEpisodeStatus) => {
    try {
      await updateStatus.mutateAsync({ episodeId: episode.id, status });
      toast.success(status === "PUBLISHED" ? "Đã xuất bản tập YOU RADIO." : "Đã ẩn tập YOU RADIO.");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleDeleteEpisode = async () => {
    if (!selectedEpisode) return;
    try {
      await deleteEpisode.mutateAsync(selectedEpisode.id);
      toast.success("Đã xóa tập YOU RADIO.");
      handleNewEpisode();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const isSavingCategory = createCategory.isPending || updateCategory.isPending;
  const isSavingEpisode = createEpisode.isPending || updateEpisode.isPending;
  const error = categoriesQuery.error || episodesQuery.error;

  return (
    <AdminAccessGuard allowedRoles={["ADMIN"]}>
      <main className="mx-auto max-w-[1480px] space-y-8 px-6 py-10 lg:px-10">
        <section className="rounded-[36px] border border-emerald-100 bg-[linear-gradient(135deg,#f7f4ec,#eefcf4)] p-6 shadow-sm md:p-8">
          <Badge className="bg-[#014D2D] text-white"><Radio className="mr-2 h-3.5 w-3.5" /> Quản trị YOU RADIO</Badge>
          <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <h1 className="text-4xl font-black tracking-tight text-slate-950">Quản lý nội dung YOU RADIO</h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">Tạo chủ đề, quản lý tập podcast, xuất bản hoặc ẩn nội dung chính thức của hệ sinh thái YOU BELONG.</p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="rounded-3xl bg-white p-4 shadow-sm"><p className="text-3xl font-black text-slate-950">{episodes.length}</p><p className="text-xs font-semibold text-slate-500">Tập đang quản lý</p></div>
              <div className="rounded-3xl bg-white p-4 shadow-sm"><p className="text-3xl font-black text-emerald-700">{publishedCount}</p><p className="text-xs font-semibold text-slate-500">Đã xuất bản</p></div>
            </div>
          </div>
        </section>

        {error && <div className="rounded-[24px] border border-rose-100 bg-rose-50 p-4 text-sm font-semibold text-rose-700">{getErrorMessage(error)}</div>}

        <div className="grid gap-8 xl:grid-cols-[0.8fr_1.2fr]">
          <Card className="rounded-[32px] border-emerald-100">
            <CardHeader className="flex-row items-center justify-between gap-3">
              <CardTitle>Chủ đề</CardTitle>
              <Button type="button" variant="outline" onClick={handleNewCategory} className="rounded-2xl"><Plus className="mr-2 h-4 w-4" /> Mới</Button>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input value={categoryKeyword} onChange={(event) => setCategoryKeyword(event.target.value)} placeholder="Tìm chủ đề" className="rounded-2xl pl-9" />
              </div>
              <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                {categoriesQuery.isLoading ? <div className="h-24 animate-pulse rounded-2xl bg-emerald-50" /> : categories.map((category) => (
                  <button key={category.id} type="button" onClick={() => handleSelectCategory(category)} className={`w-full rounded-2xl border p-3 text-left transition ${selectedCategory?.id === category.id ? "border-emerald-300 bg-emerald-50" : "border-slate-100 bg-white hover:bg-slate-50"}`}>
                    <p className="font-bold text-slate-950">{category.name}</p>
                    <p className="mt-1 text-xs text-slate-500">/{category.slug}</p>
                  </button>
                ))}
              </div>
              <div className="space-y-3 rounded-3xl bg-slate-50 p-4">
                <Field label="Tên chủ đề" value={categoryDraft.name} onChange={(value) => setCategoryDraft((current) => ({ ...current, name: value }))} />
                <Field label="Slug" value={categoryDraft.slug ?? ""} onChange={(value) => setCategoryDraft((current) => ({ ...current, slug: value }))} />
                <Field label="Mô tả" value={categoryDraft.description ?? ""} onChange={(value) => setCategoryDraft((current) => ({ ...current, description: value }))} textarea />
                <Field label="Thứ tự" type="number" value={String(categoryDraft.displayOrder)} onChange={(value) => setCategoryDraft((current) => ({ ...current, displayOrder: Number(value) || 0 }))} />
                <div className="flex gap-2">
                  <Button type="button" onClick={handleSaveCategory} disabled={isSavingCategory || !categoryDraft.name.trim()} className="flex-1 rounded-2xl bg-[#014D2D]"><Save className="mr-2 h-4 w-4" /> Lưu</Button>
                  {selectedCategory && (
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      onClick={handleDeleteCategory}
                      aria-label="Xóa chủ đề YOU RADIO"
                      title="Xóa chủ đề YOU RADIO"
                      className="rounded-2xl"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-[32px] border-emerald-100">
            <CardHeader className="flex-row items-center justify-between gap-3">
              <CardTitle>Tập YOU RADIO</CardTitle>
              <Button type="button" variant="outline" onClick={handleNewEpisode} className="rounded-2xl"><Plus className="mr-2 h-4 w-4" /> Mới</Button>
            </CardHeader>
            <CardContent className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
              <div className="space-y-4">
                <div className="grid gap-3 md:grid-cols-[1fr_auto]">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input value={episodeKeyword} onChange={(event) => setEpisodeKeyword(event.target.value)} placeholder="Tìm tập" className="rounded-2xl pl-9" />
                  </div>
                  <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as YouRadioEpisodeStatus | "ALL")} className="rounded-2xl border border-input bg-background px-3 py-2 text-sm">
                    <option value="ALL">Tất cả</option>
                    <option value="PUBLISHED">Đã xuất bản</option>
                    <option value="DRAFT">Đang ẩn</option>
                  </select>
                </div>
                <div className="max-h-[620px] space-y-3 overflow-y-auto pr-1">
                  {episodesQuery.isLoading ? <div className="h-40 animate-pulse rounded-2xl bg-emerald-50" /> : episodes.map((episode) => (
                    <button key={episode.id} type="button" onClick={() => handleSelectEpisode(episode)} className={`w-full rounded-3xl border p-4 text-left transition ${selectedEpisode?.id === episode.id ? "border-emerald-300 bg-emerald-50" : "border-slate-100 bg-white hover:bg-slate-50"}`}>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-bold text-slate-950">{episode.title}</p>
                          <p className="mt-1 text-xs text-slate-500">{episode.category.name}</p>
                        </div>
                        <Badge variant={episode.status === "PUBLISHED" ? "success" : "muted"}>{getStatusLabel(episode.status)}</Badge>
                      </div>
                      <p className="mt-3 line-clamp-2 text-sm text-slate-600">{episode.description}</p>
                      <div className="mt-3 flex gap-2">
                        {episode.status === "PUBLISHED" ? (
                          <Button type="button" size="sm" variant="outline" onClick={(event) => { event.stopPropagation(); void handleChangeStatus(episode, "DRAFT"); }} className="rounded-xl"><EyeOff className="mr-1.5 h-3.5 w-3.5" /> Ẩn</Button>
                        ) : (
                          <Button type="button" size="sm" onClick={(event) => { event.stopPropagation(); void handleChangeStatus(episode, "PUBLISHED"); }} className="rounded-xl bg-[#014D2D]"><Send className="mr-1.5 h-3.5 w-3.5" /> Xuất bản</Button>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3 rounded-3xl bg-slate-50 p-4">
                <Label>Chủ đề</Label>
                <select value={episodeDraft.categoryId} onChange={(event) => setEpisodeDraft((current) => ({ ...current, categoryId: event.target.value }))} className="w-full rounded-2xl border border-input bg-background px-3 py-2 text-sm">
                  {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                </select>
                <Field label="Tiêu đề" value={episodeDraft.title} onChange={(value) => setEpisodeDraft((current) => ({ ...current, title: value }))} />
                <Field label="Slug" value={episodeDraft.slug ?? ""} onChange={(value) => setEpisodeDraft((current) => ({ ...current, slug: value }))} />
                <Field label="Mô tả" value={episodeDraft.description} onChange={(value) => setEpisodeDraft((current) => ({ ...current, description: value }))} textarea />
                <Field label="URL audio/video" value={episodeDraft.videoUrl} onChange={(value) => setEpisodeDraft((current) => ({ ...current, videoUrl: value }))} />
                <Field label="URL thumbnail" value={episodeDraft.thumbnailUrl ?? ""} onChange={(value) => setEpisodeDraft((current) => ({ ...current, thumbnailUrl: value }))} />
                <Field label="Thời lượng giây" type="number" value={String(episodeDraft.durationSeconds)} onChange={(value) => setEpisodeDraft((current) => ({ ...current, durationSeconds: Number(value) || 0 }))} />
                <div className="grid gap-3 md:grid-cols-2">
                  <label className="flex items-center gap-2 rounded-2xl border bg-white px-3 py-2 text-sm font-semibold text-slate-700">
                    <input type="checkbox" checked={episodeDraft.featured} onChange={(event) => setEpisodeDraft((current) => ({ ...current, featured: event.target.checked }))} />
                    Tập nổi bật
                  </label>
                  <Field label="Thứ tự nổi bật" type="number" value={String(episodeDraft.featuredOrder ?? 0)} onChange={(value) => setEpisodeDraft((current) => ({ ...current, featuredOrder: Number(value) || 0 }))} />
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  <Button type="button" onClick={handleSaveEpisode} disabled={isSavingEpisode || !episodeDraft.title.trim() || !episodeDraft.categoryId} className="rounded-2xl bg-[#014D2D]"><Save className="mr-2 h-4 w-4" /> Lưu tập</Button>
                  {selectedEpisode && <Button type="button" variant="destructive" onClick={handleDeleteEpisode} className="rounded-2xl"><Trash2 className="mr-2 h-4 w-4" /> Xóa</Button>}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </AdminAccessGuard>
  );
}

function Field({ label, value, onChange, type = "text", textarea = false }: { label: string; value: string; onChange: (value: string) => void; type?: string; textarea?: boolean }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {textarea ? (
        <textarea value={value} onChange={(event) => onChange(event.target.value)} className="min-h-24 w-full rounded-2xl border border-input bg-background px-3 py-2 text-sm outline-none focus:border-[#014D2D]" />
      ) : (
        <Input type={type} value={value} onChange={(event) => onChange(event.target.value)} className="rounded-2xl" />
      )}
    </div>
  );
}
