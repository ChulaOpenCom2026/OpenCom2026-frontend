"use client";

import imageCompression from "browser-image-compression";
import { Loader2, Trash2 } from "lucide-react";
import Image from "next/image";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { LostFoundUploadContentType } from "../types";
import { resolveUploadContentType } from "../utils";

export interface PreparedUploadImage {
  blob: Blob;
  contentType: LostFoundUploadContentType;
  fileName: string;
}

export interface AdminImageDropzoneProps {
  /** Newly selected local file awaiting upload. */
  file: File | null;
  /** Existing remote image URL (used when editing an item). */
  existingImageUrl?: string | null;
  /** Called whenever a valid image file is selected or cleared. */
  onFileChange: (file: File | null) => void;
  /** Called when the user explicitly clears an existing remote image (only when `allowClear` is true). */
  onClearExisting?: () => void;
  allowClear?: boolean;
  tall?: boolean;
  disabled?: boolean;
  isUploading?: boolean;
  error?: string | null;
  onValidationError?: (message: string) => void;
  className?: string;
}

const MAX_RAW_FILE_BYTES = 15 * 1024 * 1024; // 15MB raw guard before compression

/** Compresses a browser File into a JPEG/PNG/WebP Blob ready for presigned PUT upload. */
export async function compressImageForUpload(file: File): Promise<PreparedUploadImage> {
  const contentType = resolveUploadContentType(file);
  if (!contentType) {
    throw new Error("รองรับเฉพาะไฟล์รูปภาพ JPEG, PNG หรือ WebP เท่านั้น");
  }

  try {
    const compressed = await imageCompression(file, {
      maxSizeMB: 1.5,
      maxWidthOrHeight: 1600,
      useWebWorker: true,
      fileType: contentType,
    });
    return {
      blob: compressed,
      contentType,
      fileName: file.name,
    };
  } catch {
    // Fall back to original blob if browser compression worker fails
    return {
      blob: file,
      contentType,
      fileName: file.name,
    };
  }
}

/**
 * Drag-and-drop & file picker image upload area matching Figma 777:8478 / 777:9107 / 777:9528.
 */
export function AdminImageDropzone({
  file,
  existingImageUrl,
  onFileChange,
  onClearExisting,
  allowClear = true,
  tall = false,
  disabled = false,
  isUploading = false,
  error,
  onValidationError,
  className,
}: AdminImageDropzoneProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const objectPreviewUrl = useMemo(() => {
    if (!file) return null;
    return URL.createObjectURL(file);
  }, [file]);

  useEffect(() => {
    if (!objectPreviewUrl) return;
    return () => URL.revokeObjectURL(objectPreviewUrl);
  }, [objectPreviewUrl]);

  const previewSrc = objectPreviewUrl ?? existingImageUrl ?? null;

  function acceptCandidateFile(candidate: File | undefined) {
    if (!candidate) return;

    if (!resolveUploadContentType(candidate)) {
      onValidationError?.("รองรับเฉพาะไฟล์รูปภาพ JPG, PNG หรือ WebP เท่านั้น");
      return;
    }

    if (candidate.size > MAX_RAW_FILE_BYTES) {
      onValidationError?.("ขนาดไฟล์ต้องไม่เกิน 15 MB");
      return;
    }

    onFileChange(candidate);
  }

  function handleInputChange(event: React.ChangeEvent<HTMLInputElement>) {
    acceptCandidateFile(event.target.files?.[0]);
    event.target.value = "";
  }

  function handleDragOver(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    if (!disabled) {
      setIsDragging(true);
    }
  }

  function handleDragLeave(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
  }

  function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    acceptCandidateFile(event.dataTransfer.files?.[0]);
  }

  return (
    <div className={cn("flex w-full flex-col gap-1.5", className)}>
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "relative flex w-full flex-col items-center justify-center gap-2 overflow-hidden rounded-[4px] bg-deep-ocean px-3 py-3 transition-[border-color,background-color] duration-150",
          tall ? "min-h-[188px]" : "min-h-[124px]",
          isDragging && "ring-2 ring-lotus-pink bg-deep-midnight",
          error && "ring-2 ring-lotus-pink",
        )}
      >
        <input
          id={inputId}
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={disabled || isUploading}
          onChange={handleInputChange}
          className="sr-only"
        />

        {isUploading ? (
          <div className="flex flex-col items-center gap-2 text-dreamy-sky">
            <Loader2 className="size-7 animate-spin text-lotus-pink" aria-hidden="true" />
            <span className="text-[14px] font-medium">กำลังอัปโหลดรูปภาพ...</span>
          </div>
        ) : previewSrc ? (
          <div className="flex w-full items-center gap-2.5 px-0.5 sm:gap-3 sm:px-1">
            <div className="relative size-[72px] shrink-0 overflow-hidden rounded-[6px] border border-dreamy-sky/30 bg-deep-midnight sm:size-[92px]">
              <Image
                src={previewSrc}
                alt="ตัวอย่างรูปภาพที่เลือก"
                fill
                unoptimized
                className="object-cover"
              />
            </div>

            <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
              <p className="w-full truncate text-[14px] leading-[1.4] font-medium text-white">
                {file ? file.name : "รูปภาพปัจจุบัน"}
              </p>

              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => inputRef.current?.click()}
                  className="relative flex h-[34px] cursor-pointer items-center justify-center bg-white px-3 text-[13px] leading-[1.6] font-bold whitespace-nowrap text-lotus-pink shadow-[0_3px_0_0_var(--color-lotus-pink-shadow),0_-3px_0_0_var(--color-lotus-pink-shadow),3px_0_0_0_var(--color-lotus-pink-shadow),-3px_0_0_0_var(--color-lotus-pink-shadow),inset_-3px_0_0_0_var(--color-lotus-pink),inset_0_-3px_0_0_var(--color-lotus-pink)] transition-[filter,transform] duration-150 hover:brightness-105 active:translate-y-0.5 disabled:opacity-60 sm:px-4"
                >
                  เปลี่ยนรูป
                </button>

                {allowClear ? (
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      if (file) {
                        onFileChange(null);
                      } else {
                        onClearExisting?.();
                      }
                    }}
                    className="inline-flex h-[34px] cursor-pointer items-center gap-1 rounded-[4px] border border-white/25 bg-white/10 px-2.5 text-[13px] font-bold whitespace-nowrap text-white transition-colors hover:bg-white/20 disabled:opacity-60 sm:px-3"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                    <span>ลบรูป</span>
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-center gap-2 text-center">
              <Image
                src="/images/admin/upload-camera.svg"
                alt=""
                width={24}
                height={24}
                unoptimized
                className="block size-5 shrink-0 sm:size-6"
              />
              <p className="text-[14px] leading-[1.5] font-light text-dreamy-sky sm:text-[16px] sm:leading-[1.6]">
                ลากรูปหรือเลือกไฟล์มาวาง
              </p>
            </div>

            <button
              type="button"
              disabled={disabled}
              onClick={() => inputRef.current?.click()}
              className="relative flex h-[40px] w-full max-w-[182px] cursor-pointer items-center justify-center bg-white px-4 py-2 text-[14px] leading-[1.6] font-bold whitespace-nowrap text-lotus-pink shadow-[0_4px_0_0_var(--color-lotus-pink-shadow),0_-4px_0_0_var(--color-lotus-pink-shadow),4px_0_0_0_var(--color-lotus-pink-shadow),-4px_0_0_0_var(--color-lotus-pink-shadow),inset_-4px_0_0_0_var(--color-lotus-pink),inset_0_-4px_0_0_var(--color-lotus-pink)] transition-[transform,filter] duration-150 hover:brightness-105 active:translate-y-0.5 disabled:opacity-60"
            >
              เลือกไฟล์
            </button>
          </>
        )}
      </div>

      {error ? (
        <p role="alert" className="text-[13px] leading-[1.4] font-medium text-lotus-pink">
          {error}
        </p>
      ) : null}
    </div>
  );
}
