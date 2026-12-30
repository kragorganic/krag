"use client";

import React, { useRef, useState } from "react";
import { Upload, Link as LinkIcon, Trash2, Star, AlertCircle } from "lucide-react";

interface ProductImageManagerProps {
  images: string[];
  onChange: (images: string[]) => void;
  stepTitle?: string;
}

const MAX_DIMENSION = 1200;
const TARGET_QUALITY = 0.84;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Could not read image file."));
      }
    };
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });
}

async function compressImageToDataUrl(file: File): Promise<string> {
  const rawDataUrl = await readFileAsDataUrl(file);
  if (file.type === "image/gif") return rawDataUrl;

  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => {
      const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      const outputType = file.type === "image/png" ? "image/png" : "image/jpeg";
      const compressed = canvas.toDataURL(outputType, TARGET_QUALITY);
      resolve(compressed.length < rawDataUrl.length ? compressed : rawDataUrl);
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}

function isSupportedUrlInput(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed.length > 1;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function ProductImageManager({
  images,
  onChange,
  stepTitle = "Product Imagery (Upload or URL)",
}: ProductImageManagerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError("");
    setIsProcessing(true);

    try {
      const added: string[] = [];
      for (const file of Array.from(fileList)) {
        if (!file.type.startsWith("image/")) {
          setError(`"${file.name}" is not a supported image file.`);
          continue;
        }
        if (file.size > 10 * 1024 * 1024) {
          setError(`"${file.name}" exceeds the 10 MB upload limit.`);
          continue;
        }
        const dataUrl = await compressImageToDataUrl(file);
        if (dataUrl.length > 2_000_000) {
          setError(`"${file.name}" is still too large after compression. Try a smaller image.`);
          continue;
        }
        added.push(dataUrl);
      }

      if (added.length > 0) {
        onChange([...images, ...added]);
      }
    } catch {
      setError("Failed to process one or more selected images.");
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleAddUrl = () => {
    const trimmed = imageUrl.trim();
    if (!trimmed) return;
    if (!isSupportedUrlInput(trimmed)) {
      setError("Enter a valid https:// image URL or a local path starting with /.");
      return;
    }
    setError("");
    onChange([...images, trimmed]);
    setImageUrl("");
  };

  const handleRemoveImage = (index: number) => {
    onChange(images.filter((_, idx) => idx !== index));
  };

  const handleMakePrimary = (index: number) => {
    if (index === 0) return;
    const selected = images[index];
    onChange([selected, ...images.filter((_, idx) => idx !== index)]);
  };

  return (
    <div className="atelier-card rounded-2xl p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-2">
        <h2 className="font-serif text-base font-semibold text-[#f5efe6]">
          {stepTitle}
        </h2>
        <span className="text-[11px] text-[#7d7468]">
          {images.length} {images.length === 1 ? "image" : "images"} attached
        </span>
      </div>

      {/* Upload from Device / Drag & Drop */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          void handleFiles(e.dataTransfer.files);
        }}
        className={`rounded-2xl border-2 border-dashed p-5 text-center transition-colors ${
          isDragging
            ? "border-[#d9a760] bg-[#d9a760]/10"
            : "border-white/[0.12] bg-[#0e0c0a] hover:border-[#d9a760]/50"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          multiple
          onChange={(e) => void handleFiles(e.target.files)}
          className="hidden"
        />
        <div className="flex flex-col items-center space-y-2">
          <div className="w-10 h-10 rounded-xl bg-[#d9a760]/12 border border-[#d9a760]/30 text-[#d9a760] flex items-center justify-center">
            <Upload className="w-5 h-5" />
          </div>
          <div className="text-xs">
            <p className="font-semibold text-[#f5efe6]">
              {isProcessing ? "Processing image..." : "Upload product images from your device"}
            </p>
            <p className="text-[11px] text-[#7d7468] mt-0.5">
              Drag &amp; drop PNG, JPG, WEBP, or GIF files here, or click to browse
            </p>
          </div>
          <button
            type="button"
            disabled={isProcessing}
            onClick={() => fileInputRef.current?.click()}
            className="mt-1 px-4 py-2 bg-[#d9a760] text-[#110e0a] font-bold text-xs rounded-xl hover:bg-[#e7be82] transition-colors disabled:opacity-50"
          >
            {isProcessing ? "Uploading..." : "Choose Image File"}
          </button>
        </div>
      </div>

      {/* Add via URL */}
      <div className="space-y-1.5">
        <label className="block font-semibold text-[#f5efe6] text-xs">
          Or Paste Image URL / Path
        </label>
        <div className="flex space-x-2">
          <div className="relative flex-1">
            <LinkIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#7d7468]" />
            <input
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddUrl();
                }
              }}
              placeholder="https://example.com/product.jpg or /images/Prokam.jpeg"
              className="w-full pl-9 pr-3.5 py-2 atelier-input rounded-xl"
            />
          </div>
          <button
            type="button"
            onClick={handleAddUrl}
            className="px-4 py-2 bg-white/[0.06] border border-white/[0.12] text-[#f5efe6] font-semibold rounded-xl hover:bg-[#d9a760] hover:text-[#110e0a] hover:border-[#d9a760] transition-colors"
          >
            Add URL
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-rose-500/12 border border-rose-500/30 rounded-xl text-xs text-rose-300 flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Previews Grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          {images.map((img, idx) => (
            <div
              key={`${idx}-${img.slice(0, 32)}`}
              className={`relative rounded-xl border overflow-hidden bg-[#181512] aspect-square group ${
                idx === 0 ? "border-[#d9a760]/60 ring-1 ring-[#d9a760]/30" : "border-white/[0.08]"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img} alt={`Product preview ${idx + 1}`} className="w-full h-full object-cover" />

              {idx === 0 ? (
                <span className="absolute top-2 left-2 px-2 py-0.5 bg-[#d9a760] text-[#110e0a] text-[10px] font-bold rounded-md">
                  Primary
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => handleMakePrimary(idx)}
                  title="Set as primary image"
                  className="absolute top-2 left-2 px-2 py-0.5 bg-[#0a0908]/80 backdrop-blur-md text-[#f5efe6] hover:text-[#e7be82] border border-white/15 text-[10px] font-semibold rounded-md flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Star className="w-3 h-3" />
                  <span>Primary</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => handleRemoveImage(idx)}
                aria-label={`Remove image ${idx + 1}`}
                className="absolute top-2 right-2 p-1.5 bg-rose-600/90 text-white rounded-md hover:bg-rose-600 shadow"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
