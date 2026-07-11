"use client";

import { Copy, Download, ExternalLink, FileImage, FileText, Loader2, QrCode, Share2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { AppImage } from "@/shared/components/AppImage";
import { PixelQrCode } from "@/shared/components/PixelQrCode";
import { useDownloadExportFile, useExportPin } from "@/features/export/hooks/useExportQueries";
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
      toast.success("Đã tạo tệp export.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể tạo export.");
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
      toast.error(error instanceof Error ? error.message : "Không thể tải tệp export.");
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
      toast.error(error instanceof Error ? error.message : "Không thể chia sẻ export.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl overflow-hidden rounded-[32px] border-emerald-100 bg-white p-0">
        <div className="grid gap-0 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="bg-[linear-gradient(135deg,#fbf8ef_0%,#f5fbf7_55%,#ffffff_100%)] p-6 md:p-8">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black tracking-tight text-slate-950">
                Export ghim Tinh Hoa Map
              </DialogTitle>
              <DialogDescription className="text-sm leading-relaxed text-slate-600">
                Backend chỉ cho phép export ghim đã duyệt và hồ sơ công khai, để tránh lộ nội dung ẩn.
              </DialogDescription>
            </DialogHeader>

            {pin && (
              <div className="mt-6 rounded-[28px] border border-white/90 bg-white/90 p-5 shadow-sm">
                <p className="text-xs font-black uppercase tracking-[0.22em] text-emerald-700">
                  Bản xem trước
                </p>
                <div className="mt-4 flex items-start gap-4">
                  <AppImage
                    src={pin.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80"}
                    alt={pin.scholarDisplayName || pin.scholarName}
                    width={80}
                    height={80}
                    className="h-20 w-20 rounded-[24px] object-cover ring-4 ring-emerald-100"
                    referrerPolicy="no-referrer"
                  />
                  <div className="min-w-0">
                    <h3 className="text-xl font-black text-slate-950">
                      {pin.scholarDisplayName || pin.scholarName}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">{pin.headline || pin.note}</p>
                    <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-700">
                        {pin.provinceName}
                      </span>
                      <span className="rounded-full bg-amber-50 px-3 py-1 text-amber-700">
                        {pin.islandName}
                      </span>
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">
                        {pin.moderationStatus ?? "UNKNOWN"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {(["PNG", "PDF"] as PinExportFormat[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFormat(item)}
                  className={`rounded-[24px] border p-4 text-left transition ${
                    format === item
                      ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                      : "border-white bg-white/80 text-slate-700 hover:border-emerald-100"
                  }`}
                >
                  {item === "PNG" ? <FileImage className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
                  <p className="mt-4 text-sm font-black">
                    {item === "PNG" ? "High-resolution PNG" : "A4 PDF"}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed opacity-75">
                    {item === "PNG"
                      ? "Ảnh 2400x1350 phù hợp chia sẻ social và slide."
                      : "PDF A4 sẵn sàng lưu trữ và in ấn."}
                  </p>
                </button>
              ))}
            </div>

            <div className="mt-6 space-y-4 rounded-[24px] border border-white/80 bg-white/80 p-5">
              <div className="flex items-center justify-between gap-4">
                <Label htmlFor="include-qr" className="text-sm font-bold text-slate-800">
                  Nhúng QR vào export
                </Label>
                <Switch id="include-qr" checked={includeQr} onCheckedChange={setIncludeQr} />
              </div>
              <div className="flex items-center justify-between gap-4">
                <Label htmlFor="share-link" className="text-sm font-bold text-slate-800">
                  Tạo public share link có chữ ký
                </Label>
                <Switch id="share-link" checked={createShareLink} onCheckedChange={setCreateShareLink} />
              </div>
            </div>

            {!isPublished && (
              <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">
                Ghim này chưa ở trạng thái APPROVED nên backend sẽ từ chối export.
              </div>
            )}

            <Button
              type="button"
              onClick={() => void handleExport()}
              disabled={!pin || exportPinMutation.isPending}
              className="mt-6 h-12 w-full rounded-2xl"
            >
              {exportPinMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Tạo export
            </Button>
          </section>

          <aside className="border-l border-emerald-50 bg-white p-6 md:p-8">
            <p className="text-xs font-black uppercase tracking-[0.22em] text-slate-400">Kết quả</p>
            {result ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-[28px] border border-slate-100 bg-slate-50 p-5">
                  <p className="text-sm font-black text-slate-950">{result.fileName}</p>
                  <p className="mt-2 text-xs text-slate-500">
                    {result.contentType} • {formatBytes(result.sizeBytes)}
                  </p>
                  <Button
                    type="button"
                    onClick={() => void handleDownload()}
                    disabled={downloadMutation.isPending}
                    className="mt-4 h-10 w-full rounded-2xl"
                  >
                    {downloadMutation.isPending ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Download className="mr-2 h-4 w-4" />
                    )}
                    Download
                  </Button>
                </div>

                <div className="rounded-[28px] border border-emerald-100 bg-emerald-50/50 p-5">
                  <div className="flex items-center gap-2 text-sm font-black text-emerald-900">
                    <QrCode className="h-4 w-4" />
                    QR payload
                  </div>
                  <div className="mt-4 flex justify-center">
                    <PixelQrCode code={result.qrPayload} className="bg-white p-3 shadow-sm" />
                  </div>
                  <p className="mt-4 break-all text-xs leading-relaxed text-emerald-900">
                    {result.qrPayload}
                  </p>
                </div>

                {result.publicShareUrl && (
                  <div className="space-y-3 rounded-[28px] border border-slate-100 p-5">
                    <p className="break-all text-xs leading-relaxed text-slate-600">
                      {result.publicShareUrl}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <Button type="button" variant="outline" onClick={() => void handleCopy()}>
                        <Copy className="mr-2 h-4 w-4" />
                        Copy
                      </Button>
                      <Button type="button" variant="outline" onClick={() => void handleShare()}>
                        <Share2 className="mr-2 h-4 w-4" />
                        Share
                      </Button>
                    </div>
                    <Button asChild type="button" variant="ghost" className="w-full">
                      <a href={result.publicShareUrl} target="_blank" rel="noreferrer">
                        Mở public link
                        <ExternalLink className="ml-2 h-4 w-4" />
                      </a>
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-5 rounded-[28px] border border-dashed border-slate-200 p-8 text-center">
                <QrCode className="mx-auto h-10 w-10 text-slate-300" />
                <p className="mt-4 text-sm font-bold text-slate-700">
                  Chưa có artifact
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  Chọn định dạng và bấm tạo export để backend render file thật.
                </p>
              </div>
            )}
          </aside>
        </div>
      </DialogContent>
    </Dialog>
  );
}
