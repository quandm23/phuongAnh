import { apiClient, apiRequest } from "@/services/api/apiClient";

export type PinExportFormat = "PNG" | "PDF";
export type YearbookExportFormat = "PDF" | "FLIPBOOK";

export interface PinExportRequest {
  format: PinExportFormat;
  includeQr: boolean;
  createShareLink: boolean;
}

export interface PinExportResponse {
  pinId: string;
  scholarName: string;
  format: PinExportFormat;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  downloadUrl: string;
  publicShareUrl: string | null;
  qrPayload: string;
  shareExpiresAt: string | null;
  generatedAt: string;
}

export interface YearbookExportRequest {
  cycleId: string;
  format: YearbookExportFormat;
  verifiedOnly: boolean;
}

export interface YearbookExportResponse {
  fileName: string;
  format: YearbookExportFormat;
  contentType: string;
  sizeBytes: number;
  downloadUrl: string;
  cycleId: string;
  cycleName: string;
  cycleSlug: string;
  totalEntries: number;
  verifiedOnly: boolean;
  generatedBy: string;
  generatedAt: string;
  entries: unknown[];
}

export interface PublicShareResponse {
  pinId: string;
  scholarName: string;
  headline: string | null;
  avatarUrl: string | null;
  provinceName: string;
  islandName: string;
  cycleName: string;
  note: string;
  qrPayload: string;
  pngDownloadUrl: string;
  pdfDownloadUrl: string;
  expiresAt: string;
}

export function exportPin(pinId: string, payload: PinExportRequest) {
  return apiRequest<PinExportResponse>({
    url: `/api/v1/exports/pins/${pinId}`,
    method: "POST",
    data: payload,
  });
}

export function exportYearbook(payload: YearbookExportRequest) {
  return apiRequest<YearbookExportResponse>({
    url: "/api/v1/exports/yearbook",
    method: "POST",
    data: payload,
  });
}

export async function downloadExportFile(downloadUrl: string, fileName: string) {
  const response = await apiClient.request<Blob>({
    url: downloadUrl,
    method: "GET",
    responseType: "blob",
  });
  downloadBlob(response.data, fileName);
}

export async function copyExportShareLink(shareUrl: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(shareUrl);
    return;
  }

  const textarea = window.document.createElement("textarea");
  textarea.value = shareUrl;
  textarea.setAttribute("readonly", "true");
  textarea.style.position = "absolute";
  textarea.style.left = "-9999px";
  window.document.body.appendChild(textarea);
  textarea.select();
  window.document.execCommand("copy");
  textarea.remove();
}

export async function shareExportResult(result: PinExportResponse) {
  const url = result.publicShareUrl ?? result.downloadUrl;

  if (navigator.share && result.publicShareUrl) {
    await navigator.share({
      title: `${result.scholarName} • YOU BELONG`,
      text: `Xem thẻ Tinh Hoa Map của ${result.scholarName}.`,
      url,
    });
    return "shared" as const;
  }

  await copyExportShareLink(url);
  return "copied" as const;
}

function downloadBlob(blob: Blob, fileName: string) {
  const objectUrl = window.URL.createObjectURL(blob);
  const link = window.document.createElement("a");
  link.href = objectUrl;
  link.download = fileName;
  window.document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(objectUrl);
}
