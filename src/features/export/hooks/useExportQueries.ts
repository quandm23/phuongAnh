"use client";

import { useMutation } from "@tanstack/react-query";
import {
  downloadExportFile,
  exportPin,
  exportYearbook,
  type PinExportRequest,
  type YearbookExportRequest,
} from "@/services/export/exportService";

export function useExportPin() {
  return useMutation({
    mutationFn: ({ pinId, payload }: { pinId: string; payload: PinExportRequest }) =>
      exportPin(pinId, payload),
  });
}

export function useDownloadExportFile() {
  return useMutation({
    mutationFn: ({ downloadUrl, fileName }: { downloadUrl: string; fileName: string }) =>
      downloadExportFile(downloadUrl, fileName),
  });
}

export function useExportYearbook() {
  return useMutation({
    mutationFn: (payload: YearbookExportRequest) => exportYearbook(payload),
  });
}
