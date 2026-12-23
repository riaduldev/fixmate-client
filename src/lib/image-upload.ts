import { authFetch } from "@/lib/auth-fetch";

/**
 * Upload one image through the backend (POST /api/uploads/image) and get
 * the hosted URL back. The ImgBB API key never reaches the browser - the
 * server holds it and forwards the file to ImgBB.
 */
export async function uploadImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("image", file);

  const { url } = await authFetch<{ url: string }>("/api/uploads/image", {
    method: "POST",
    body: formData,
  });

  return url;
}
