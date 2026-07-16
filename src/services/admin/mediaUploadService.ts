import { apiRequest } from "@/services/api/apiClient";

export type AdminMediaUploadType = "IMAGE" | "VIDEO" | "AUDIO" | "PDF";

export interface AdminMediaUploadResponse {
  url: string;
  publicId: string;
  originalFilename: string;
  contentType: string;
  sizeBytes: number;
  type: AdminMediaUploadType;
}

export async function uploadAdminMediaFile(file: File, type: AdminMediaUploadType) {
  const formData = new FormData();
  formData.append("file", file);

  return apiRequest<AdminMediaUploadResponse>({
    url: `/api/v1/admin/media/uploads?type=${type}`,
    method: "POST",
    data: formData,
  });
}
