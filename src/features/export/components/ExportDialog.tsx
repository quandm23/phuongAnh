"use client";

import { Copy, Download, ExternalLink, FileImage, FileText, Loader2, QrCode, Share2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useDownloadExportFile, useExportPin } from "@/features/export/hooks/useExportQueries";
import { AppDialogContent } from "@/shared/components/AppDialog";
import { AppImage } from "@/shared/components/AppImage";
import { PixelQrCode } from "@/shared/components/PixelQrCode";
import {
  copyExportShareLink,
  shareExportResult,
  type PinExportFormat,
  type PinExportResponse,
} from "@/services/export/exportService";
import type { MapPin } from "@/types/app";

interface ExportDialogProps {
  pin: (MapPin & { moderationStatus?: string }) | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function formatBytes(value: number) {
  if (value < 1024) {
    return `${value} B`;
  }

  if (value < 1024 * 1024) {
    return `${(value / 1024).toFixed(1)} KB`;
  }

  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
}

function getModerationLabel(status?: string) {
  if (status === "APPROVED") {
    return "Đã duyệt";
  }

  if (status === "REJECTED") {
    return "Bị từ chối";
  }

  return status ?? "Chưa xác định";
}

export function ExportDialog({ pin, open, onOpenChange }: ExportDialogProps) {
  const [format, setFormat] = useState<PinExportFormat>("PNG");
  const [includeQr, setIncludeQr] = useState(true);
  const [createShareLink, setCreateShareLink] = useState(true);
  const [result, setResult] = useState<PinExportResponse | null>(null);
  const exportPinMutation = useExportPin();
  const downloadMutation = useDownloadExportFile();

  const isPublished = pin?.moderationStatus === "APPROVED";

  const handleExport = async () => {
    if (!pin) {
      return;
    }

    try {
      const response = await exportPinMutation.mutateAsync({
        pinId: pin.id,
        payload: { format, includeQr, createShareLink },
      });
      setResult(response);
      toast.success("Đã tạo tệp xuất.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể tạo tệp xuất.");
    }
  };

  const handleDownload = async () => {
    if (!result) {
      return;
    }

    try {
      await downloadMutation.mutateAsync({
        downloadUrl: result.downloadUrl,
        fileName: result.fileName,
      });
      toast.success("Đã bắt đầu tải xuống.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể tải tệp xuất.");
    }
  };

  const handleCopy = async () => {
    if (!result?.publicShareUrl) {
      return;
    }

    await copyExportShareLink(result.publicShareUrl);
    toast.success("Đã sao chép liên kết chia sẻ.");
  };

  const handleShare = async () => {
    if (!result) {
      return;
    }

    try {
      const mode = await shareExportResult(result);
      toast.success(mode === "shared" ? "Đã mở chia sẻ hệ thống." : "Đã sao chép liên kết.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể chia sẻ tệp xuất.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <AppDialogContent size="xl">
        <div className="grid max-h-[92vh] overflow-y-auto lg:grid-cols-[1fr_0.92fr]">
          <section className="relative overflow-hidden bg-card p-5 md:p-6">
            <div className="pointer-events-none absolute right-[-56px] top-[-56px] h-40 w-40 rounded-full bg-primary-soft blur-3xl" />
            <div className="pointer-events-none absolute bottom-[-72px] left-[-72px] h-44 w-44 rounded-full bg-info-soft blur-3xl" />
            <DialogHeader>
              <div className="mb-3 inline-flex w-fit items-center gap-2 rounded-full border border-primary/15 bg-primary-soft px-4 py-2 text-caption font-bold uppercase tracking-eyebrow text-primary shadow-sm">
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                Hộp xuất bản
              </div>
              <DialogTitle className="text-h3 font-bold tracking-title text-foreground md:text-h2">
                Tạo tệp chia sẻ cho ghim.
              </DialogTitle>
              <DialogDescription className="text-body-sm leading-relaxed text-muted-foreground">
                Chọn PNG hoặc PDF, thêm QR nếu cần và tạo liên kết công khai an toàn cho nội dung đã duyệt.
              </DialogDescription>
            </DialogHeader>

            {pin && (
              <div className="relative mt-6 rounded-3xl border border-border bg-primary-soft/35 p-4">
                <div className="mt-4 flex items-start gap-4">
                  <AppImage
                    src={pin.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80"}
                    alt={pin.scholarDisplayName || pin.scholarName}
                    width={80}
                    height={80}
                    className="h-20 w-20 rounded-2xl object-cover ring-4 ring-primary-soft"
                    referrerPolicy="no-referrer"
                  />
                  <div className="min-w-0">
                    <p className="text-caption font-bold uppercase tracking-eyebrow text-primary">Bản xem trước</p>
                    <h3 className="text-h4 font-bold text-foreground">
                      {pin.scholarDisplayName || pin.scholarName}
                    </h3>
                    <p className="mt-1 text-body-sm text-muted-foreground">{pin.headline || pin.note}</p>
                    <div className="mt-3 flex flex-wrap gap-2 text-caption font-bold">
                      <span className="rounded-full bg-primary-soft px-3 py-1 text-primary">
                        {pin.provinceName}
                      </span>
                      <span className="rounded-full bg-info-soft px-3 py-1 text-primary">
                        {pin.islandName}
                      </span>
                      <span className="rounded-full bg-muted px-3 py-1 text-muted-foreground">
                        {getModerationLabel(pin.moderationStatus)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-6">
              <p className="text-body-sm font-bold text-foreground">Chọn định dạng</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {(["PNG", "PDF"] as PinExportFormat[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFormat(item)}
                  aria-pressed={format === item}
                  className={`rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring ${
                    format === item
                      ? "border-primary/25 bg-primary text-primary-foreground shadow-card"
                      : "border-border bg-card text-muted-foreground hover:border-primary/20 hover:bg-primary-soft"
                  }`}
                >
                  {item === "PNG" ? <FileImage className="h-5 w-5" aria-hidden="true" /> : <FileText className="h-5 w-5" aria-hidden="true" />}
                  <p className="mt-4 text-body-sm font-bold">
                    {item === "PNG" ? "PNG độ phân giải cao" : "PDF khổ A4"}
                  </p>
                  <p className="mt-1 text-caption leading-relaxed opacity-75">
                    {item === "PNG"
                      ? "Ảnh 2400x1350 phù hợp chia sẻ mạng xã hội và trình chiếu."
                      : "PDF A4 sẵn sàng lưu trữ và in ấn."}
                  </p>
                </button>
              ))}
              </div>
            </div>

            <div className="mt-6 space-y-3 rounded-3xl border border-border bg-card p-4 shadow-card">
              <div className="flex items-center justify-between gap-4 rounded-2xl bg-primary-soft/35 px-4 py-3">
                <div>
                  <Label htmlFor="include-qr" className="text-body-sm font-bold text-foreground">
                    Nhúng QR
                  </Label>
                  <p className="mt-1 text-caption text-muted-foreground">Giúp người xem mở nhanh hồ sơ hoặc nội dung chia sẻ.</p>
                </div>
                <Switch id="include-qr" checked={includeQr} onCheckedChange={setIncludeQr} />
              </div>
              <div className="flex items-center justify-between gap-4 rounded-2xl bg-info-soft/45 px-4 py-3">
                <div>
                  <Label htmlFor="share-link" className="text-body-sm font-bold text-foreground">
                    Tạo link chia sẻ
                  </Label>
                  <p className="mt-1 text-caption text-muted-foreground">Liên kết công khai có chữ ký, phù hợp gửi cho cộng đồng.</p>
                </div>
                <Switch id="share-link" checked={createShareLink} onCheckedChange={setCreateShareLink} />
              </div>
            </div>

            {!isPublished && (
              <div className="mt-5 rounded-2xl border border-warning/25 bg-warning/10 px-4 py-3 text-body-sm font-semibold text-warning">
                Ghim này chưa được duyệt nên hệ thống sẽ từ chối xuất.
              </div>
            )}

            <Button
              type="button"
              onClick={() => void handleExport()}
              disabled={!pin || exportPinMutation.isPending}
              className="mt-6 h-14 w-full rounded-2xl text-body font-bold shadow-card"
            >
              {exportPinMutation.isPending ? <Loader2 className="mr-2 h-5 w-5 animate-spin" aria-hidden="true" /> : <Download className="mr-2 h-5 w-5" aria-hidden="true" />}
              Tạo tệp {format}
            </Button>
          </section>

          <aside className="border-t border-border bg-background p-5 md:p-6 lg:border-l lg:border-t-0">
            <p className="text-caption font-bold uppercase tracking-eyebrow text-primary">Kết quả xuất</p>
            {result ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-3xl border border-border bg-card p-5 shadow-card">
                  <p className="text-body-sm font-bold text-foreground">{result.fileName}</p>
                  <p className="mt-2 text-caption text-muted-foreground">
                    {result.contentType} • {formatBytes(result.sizeBytes)}
                  </p>
                  <Button
                    type="button"
                    onClick={() => void handleDownload()}
                    disabled={downloadMutation.isPending}
                    className="mt-4 h-10 w-full rounded-2xl"
                  >
                    {downloadMutation.isPending ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Download className="mr-2 h-4 w-4" aria-hidden="true" />
                    )}
                    Tải xuống
                  </Button>
                </div>

                <div className="rounded-3xl border border-primary/15 bg-primary-soft/70 p-5">
                  <div className="flex items-center gap-2 text-body-sm font-bold text-primary">
                    <QrCode className="h-4 w-4" aria-hidden="true" />
                    Nội dung QR
                  </div>
                  <div className="mt-4 flex justify-center">
                    <PixelQrCode code={result.qrPayload} className="rounded-2xl border border-border bg-card p-3 shadow-sm" />
                  </div>
                  <p className="mt-4 break-all text-caption leading-relaxed text-primary">
                    {result.qrPayload}
                  </p>
                </div>

                {result.publicShareUrl && (
                  <div className="space-y-3 rounded-3xl border border-border bg-card p-5 shadow-card">
                    <div className="flex items-center gap-2 text-body-sm font-bold text-foreground">
                      <Share2 className="h-4 w-4 text-primary" aria-hidden="true" />
                      Liên kết chia sẻ
                    </div>
                    <p className="break-all rounded-2xl bg-muted px-3 py-2 text-caption leading-relaxed text-muted-foreground">
                      {result.publicShareUrl}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <Button type="button" variant="outline" onClick={() => void handleCopy()} className="rounded-xl">
                        <Copy className="mr-2 h-4 w-4" aria-hidden="true" />
                        Sao chép
                      </Button>
                      <Button type="button" variant="outline" onClick={() => void handleShare()} className="rounded-xl">
                        <Share2 className="mr-2 h-4 w-4" aria-hidden="true" />
                        Chia sẻ
                      </Button>
                    </div>
                    <Button asChild type="button" variant="ghost" className="w-full rounded-xl">
                      <a href={result.publicShareUrl} target="_blank" rel="noreferrer">
                        Mở liên kết công khai
                        <ExternalLink className="ml-2 h-4 w-4" aria-hidden="true" />
                      </a>
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-5 rounded-3xl border border-dashed border-border bg-card/70 p-6 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-3xl bg-primary-soft text-primary">
                  <QrCode className="h-8 w-8" aria-hidden="true" />
                </div>
                <p className="mt-4 text-body-sm font-bold text-muted-foreground">
                  Chưa có tệp xuất
                </p>
                <p className="mt-2 text-caption leading-relaxed text-muted-foreground">
                  Chọn định dạng và bấm tạo tệp xuất để hệ thống render tệp thật.
                </p>
              </div>
            )}
          </aside>
        </div>
      </AppDialogContent>
    </Dialog>
  );
}
