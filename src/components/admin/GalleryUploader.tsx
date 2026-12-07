"use client";
import { useRouter } from "next/navigation";
import { ImageUpload } from "./ImageUpload";
export function GalleryUploader() {
  const router = useRouter();
  return <div className="bg-white p-5"><ImageUpload folder="gallery" label="Upload to gallery" value="" onChange={(u) => u && router.refresh()} /></div>;
}
