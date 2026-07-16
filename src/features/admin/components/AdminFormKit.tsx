"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  FileAudio,
  FileText,
  FileVideo,
  ImageIcon,
  LoaderCircle,
  RefreshCw,
  Trash2,
  Wand2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { uploadAdminMediaFile, type AdminMediaUploadType } from "@/services/admin/mediaUploadService";
import { AppDialogContent } from "@/shared/components/AppDialog";
import { AppImage } from "@/shared/components/AppImage";

export function buildSlug(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

interface AdminFieldShellProps {
  id?: string;
  label: string;
  helper?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}

export function AdminFieldShell({
  id,
  label,
  helper,
  error,
  required,
  children,
  className,
}: AdminFieldShellProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={id} className="text-body-sm font-bold text-foreground">
        {label}
        {required ? <span className="ml-1 text-destructive">*</span> : null}
      </Label>
      {children}
      {helper ? (
        <p id={id ? `${id}-helper` : undefined} className="text-caption leading-relaxed text-muted-foreground">
          {helper}
        </p>
      ) : null}
      {error ? (
        <p id={id ? `${id}-error` : undefined} className="text-caption font-semibold text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

interface AdminTextFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  helper?: string;
  error?: string;
  placeholder?: string;
  required?: boolean;
  type?: string;
  className?: string;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
}

export function AdminTextField({
  id,
  label,
  value,
  onChange,
  helper,
  error,
  placeholder,
  required,
  type = "text",
  className,
  min,
  max,
  step,
  disabled,
}: AdminTextFieldProps) {
  return (
    <AdminFieldShell id={id} label={label} helper={helper} error={error} required={required} className={className}>
      <Input
        id={id}
        type={type}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={[helper ? `${id}-helper` : null, error ? `${id}-error` : null].filter(Boolean).join(" ") || undefined}
        className="h-12 rounded-2xl border-border bg-primary-soft/35 focus-visible:bg-card disabled:cursor-not-allowed disabled:opacity-60"
      />
    </AdminFieldShell>
  );
}

interface AdminTextareaFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  helper?: string;
  error?: string;
  placeholder?: string;
  required?: boolean;
  maxLength?: number;
  rows?: number;
  className?: string;
}

export function AdminTextareaField({
  id,
  label,
  value,
  onChange,
  helper,
  error,
  placeholder,
  required,
  maxLength,
  rows = 4,
  className,
}: AdminTextareaFieldProps) {
  const counter = typeof maxLength === "number" ? `${value.length}/${maxLength}` : null;

  return (
    <AdminFieldShell
      id={id}
      label={label}
      helper={counter ? [helper, counter].filter(Boolean).join(" • ") : helper}
      error={error}
      required={required}
      className={className}
    >
      <Textarea
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        rows={rows}
        aria-invalid={Boolean(error)}
        aria-describedby={[helper || counter ? `${id}-helper` : null, error ? `${id}-error` : null].filter(Boolean).join(" ") || undefined}
        className="rounded-2xl border-border bg-primary-soft/35 focus-visible:bg-card"
      />
    </AdminFieldShell>
  );
}

interface AdminGeneratedSlugFieldProps {
  id: string;
  sourceValue: string;
  value: string;
  onChange: (value: string) => void;
  label?: string;
  helper?: string;
  required?: boolean;
}

export function AdminGeneratedSlugField({
  id,
  sourceValue,
  value,
  onChange,
  label = "Slug",
  helper = "Tự tạo từ tên/tiêu đề. Chỉ chỉnh khi cần SEO hoặc giữ URL cũ.",
  required,
}: AdminGeneratedSlugFieldProps) {
  const generatedSlug = useMemo(() => buildSlug(sourceValue), [sourceValue]);

  return (
    <AdminFieldShell id={id} label={label} helper={helper} required={required}>
      <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
        <Input
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={generatedSlug || "slug-tu-dong"}
          pattern="^[a-z0-9]+(?:-[a-z0-9]+)*$"
          aria-describedby={`${id}-helper`}
          className="h-12 rounded-2xl border-border bg-primary-soft/35 font-mono text-body-sm focus-visible:bg-card"
        />
        <Button
          type="button"
          variant="outline"
          onClick={() => onChange(generatedSlug)}
          disabled={!generatedSlug}
          className="h-12 rounded-2xl"
        >
          <Wand2 className="mr-2 h-4 w-4" aria-hidden="true" />
          Tạo
        </Button>
      </div>
    </AdminFieldShell>
  );
}

interface AdminMediaUploadFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  helper?: string;
  placeholder?: string;
  required?: boolean;
  previewAlt?: string;
  mediaType?: "image" | "audio" | "video" | "pdf";
}

export function AdminMediaUploadField({
  id,
  label,
  value,
  onChange,
  helper,
  placeholder,
  required,
  previewAlt = "Xem trước media",
  mediaType = "image",
}: AdminMediaUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const previewUrl = localPreviewUrl ?? value.trim();
  const icon = getMediaIcon(mediaType);
  const uploadType = getUploadType(mediaType);
  const uploadTitle = placeholder || getUploadTitle(mediaType);
  const uploadHelper = helper || getUploadHelper(mediaType);

  useEffect(() => {
    return () => {
      if (localPreviewUrl) {
        URL.revokeObjectURL(localPreviewUrl);
      }
    };
  }, [localPreviewUrl]);

  const handlePickFile = () => {
    inputRef.current?.click();
  };

  const handleRemove = () => {
    if (localPreviewUrl) {
      URL.revokeObjectURL(localPreviewUrl);
    }
    setLocalPreviewUrl(null);
    setFileName(null);
    setFileSize(null);
    setUploadError(null);
    onChange("");
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const validationError = validateAdminMediaFile(file, mediaType);
    if (validationError) {
      setUploadError(validationError);
      event.target.value = "";
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    if (localPreviewUrl) {
      URL.revokeObjectURL(localPreviewUrl);
    }
    setLocalPreviewUrl(objectUrl);
    setFileName(file.name);
    setFileSize(file.size);
    setUploadError(null);
    setUploading(true);

    try {
      const uploaded = await uploadAdminMediaFile(file, uploadType);
      onChange(uploaded.url);
      setFileName(uploaded.originalFilename || file.name);
      setFileSize(uploaded.sizeBytes || file.size);
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Không thể tải tệp lên. Vui lòng thử lại.");
      onChange("");
    } finally {
      setUploading(false);
    }
  };

  return (
    <AdminFieldShell
      id={id}
      label={label}
      helper={uploadHelper}
      error={uploadError ?? undefined}
      required={required}
    >
      <div className="space-y-3">
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={getAcceptedTypes(mediaType)}
          onChange={handleFileChange}
          className="sr-only"
          aria-describedby={[`${id}-helper`, uploadError ? `${id}-error` : null].filter(Boolean).join(" ")}
        />
        <button
          type="button"
          onClick={handlePickFile}
          disabled={uploading}
          className="group flex min-h-36 w-full flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-primary-soft/25 px-5 py-6 text-center transition hover:border-primary/35 hover:bg-primary-soft/45 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/60 disabled:cursor-wait disabled:opacity-70"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-card text-primary shadow-xs transition group-hover:scale-105">
            {uploading ? <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" /> : icon}
          </span>
          <span className="mt-3 text-body-sm font-bold text-foreground">{uploading ? "Đang tải lên..." : uploadTitle}</span>
          <span className="mt-1 max-w-md text-caption leading-relaxed text-muted-foreground">
            Nhấn để chọn tệp từ thiết bị. Hệ thống sẽ tự động tải lên và lưu vào biểu mẫu.
          </span>
        </button>
        {previewUrl ? (
          <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-xs">
            {renderMediaPreview(mediaType, previewUrl, previewAlt)}
            <div className="flex flex-col gap-3 border-t border-border p-4 md:flex-row md:items-center md:justify-between">
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-body-sm font-bold text-foreground">
                  <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />
                  {fileName || "Media đã lưu"}
                </p>
                <p className="mt-1 text-caption text-muted-foreground">
                  {fileSize ? formatFileSize(fileSize) : "Tệp đã sẵn sàng trong biểu mẫu."}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" onClick={handlePickFile} disabled={uploading} className="rounded-xl">
                  <RefreshCw className="mr-2 h-4 w-4" aria-hidden="true" />
                  Thay tệp
                </Button>
                <Button type="button" variant="destructive" onClick={handleRemove} disabled={uploading} className="rounded-xl">
                  <Trash2 className="mr-2 h-4 w-4" aria-hidden="true" />
                  Xóa
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-2xl border border-dashed border-border bg-primary-soft/25 px-4 py-3 text-caption text-muted-foreground">
            {icon}
            Chưa có tệp để xem trước.
          </div>
        )}
        {value.trim() ? <input type="hidden" name={id} value={value} readOnly /> : null}
      </div>
    </AdminFieldShell>
  );
}

function getAcceptedTypes(mediaType: NonNullable<AdminMediaUploadFieldProps["mediaType"]>) {
  return {
    image: "image/jpeg,image/png,image/webp",
    video: "video/mp4,video/webm",
    audio: "audio/mpeg,audio/mp4,audio/wav,audio/webm",
    pdf: "application/pdf",
  }[mediaType];
}

function getUploadType(mediaType: NonNullable<AdminMediaUploadFieldProps["mediaType"]>): AdminMediaUploadType {
  const typeMap = {
    image: "IMAGE",
    video: "VIDEO",
    audio: "AUDIO",
    pdf: "PDF",
  } as const satisfies Record<NonNullable<AdminMediaUploadFieldProps["mediaType"]>, AdminMediaUploadType>;

  return typeMap[mediaType];
}

function getUploadTitle(mediaType: NonNullable<AdminMediaUploadFieldProps["mediaType"]>) {
  return {
    image: "Upload ảnh",
    video: "Upload video",
    audio: "Upload audio",
    pdf: "Upload PDF",
  }[mediaType];
}

function getUploadHelper(mediaType: NonNullable<AdminMediaUploadFieldProps["mediaType"]>) {
  return {
    image: "Chọn ảnh từ thiết bị. Hệ thống sẽ tự động tải lên và lưu.",
    video: "Chọn video từ thiết bị. Hệ thống sẽ tự động tải lên và lưu.",
    audio: "Chọn file âm thanh từ thiết bị. Hệ thống sẽ tự động tải lên và lưu.",
    pdf: "Chọn tài liệu PDF từ thiết bị. Hệ thống sẽ tự động tải lên và lưu.",
  }[mediaType];
}

function getMediaIcon(mediaType: NonNullable<AdminMediaUploadFieldProps["mediaType"]>) {
  if (mediaType === "image") {
    return <ImageIcon className="h-5 w-5" aria-hidden="true" />;
  }
  if (mediaType === "audio") {
    return <FileAudio className="h-5 w-5" aria-hidden="true" />;
  }
  if (mediaType === "video") {
    return <FileVideo className="h-5 w-5" aria-hidden="true" />;
  }
  return <FileText className="h-5 w-5" aria-hidden="true" />;
}

function validateAdminMediaFile(file: File, mediaType: NonNullable<AdminMediaUploadFieldProps["mediaType"]>) {
  const maxSizeBytes = 25 * 1024 * 1024;
  if (file.size > maxSizeBytes) {
    return "Tệp vượt quá giới hạn 25 MB.";
  }

  const accepted = getAcceptedTypes(mediaType).split(",");
  if (!accepted.includes(file.type)) {
    return "Định dạng tệp chưa được hỗ trợ.";
  }

  return null;
}

function formatFileSize(sizeBytes: number) {
  if (sizeBytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(sizeBytes / 1024))} KB`;
  }
  return `${(sizeBytes / 1024 / 1024).toFixed(1)} MB`;
}

function renderMediaPreview(
  mediaType: NonNullable<AdminMediaUploadFieldProps["mediaType"]>,
  src: string,
  previewAlt: string,
) {
  if (mediaType === "image") {
    return (
      <div className="relative h-48 bg-primary-soft/35">
        <AppImage src={src} alt={previewAlt} fill className="object-cover" />
      </div>
    );
  }

  if (mediaType === "audio") {
    return (
      <div className="p-4">
        <audio controls src={src} className="w-full">
          Trình duyệt không hỗ trợ phát audio.
        </audio>
      </div>
    );
  }

  if (mediaType === "video") {
    return (
      <video controls src={src} className="max-h-72 w-full bg-muted">
        Trình duyệt không hỗ trợ phát video.
      </video>
    );
  }

  return (
    <div className="flex items-center gap-3 p-4">
      <FileText className="h-8 w-8 text-primary" aria-hidden="true" />
      <a href={src} target="_blank" rel="noreferrer" className="text-body-sm font-bold text-primary underline-offset-4 hover:underline">
        Mở tài liệu PDF
      </a>
    </div>
  );
}

interface AdminReadOnlyFieldProps {
  label: string;
  value: ReactNode;
  helper?: string;
  className?: string;
}

export function AdminReadOnlyField({ label, value, helper, className }: AdminReadOnlyFieldProps) {
  return (
    <div className={cn("rounded-2xl border border-border bg-muted px-4 py-3", className)}>
      <p className="text-caption font-bold tracking-eyebrow text-muted-foreground">{label}</p>
      <div className="mt-1 text-body-sm font-semibold text-foreground">{value}</div>
      {helper ? <p className="mt-1 text-caption text-muted-foreground">{helper}</p> : null}
    </div>
  );
}

interface AdminConfirmReasonDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  destructive?: boolean;
  reasonRequired?: boolean;
  reasonLabel?: string;
  reasonPlaceholder?: string;
  reasonHelper?: string;
  onConfirm: (reason: string) => void;
  pending?: boolean;
}

export function AdminConfirmReasonDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  destructive,
  reasonRequired,
  reasonLabel = "Lý do",
  reasonPlaceholder = "Nhập ghi chú cho hành động này...",
  reasonHelper,
  onConfirm,
  pending,
}: AdminConfirmReasonDialogProps) {
  const [reason, setReason] = useState("");
  const reasonMissing = reasonRequired && reason.trim().length === 0;

  const handleConfirm = () => {
    if (reasonMissing || pending) {
      return;
    }
    onConfirm(reason.trim());
    setReason("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <AppDialogContent size="md" className="p-6 md:p-6">
        <DialogHeader>
          <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-warning/10 text-warning">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <DialogTitle className="text-h4 font-bold text-foreground">{title}</DialogTitle>
          <DialogDescription className="text-body-sm leading-relaxed text-muted-foreground">
            {description}
          </DialogDescription>
        </DialogHeader>
        <AdminTextareaField
          id="admin-confirm-reason"
          label={reasonLabel}
          value={reason}
          onChange={setReason}
          placeholder={reasonPlaceholder}
          helper={reasonHelper}
          error={reasonMissing ? "Vui lòng nhập lý do trước khi tiếp tục." : undefined}
          required={reasonRequired}
          maxLength={500}
          rows={4}
        />
        <DialogFooter className="gap-2 sm:space-x-0">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl">
            Hủy
          </Button>
          <Button
            type="button"
            variant={destructive ? "destructive" : "default"}
            onClick={handleConfirm}
            disabled={reasonMissing || pending}
            className="rounded-xl"
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </AppDialogContent>
    </Dialog>
  );
}

export function CopyableReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <AdminReadOnlyField
      label={label}
      value={
        <span className="inline-flex min-w-0 items-center gap-2">
          <span className="truncate font-mono text-caption">{value}</span>
          <Copy className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
        </span>
      }
    />
  );
}
