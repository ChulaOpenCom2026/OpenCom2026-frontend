"use client";

import { Loader2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  getLostFoundErrorMessage,
  useCreateLostFoundItem,
  useUploadLostFoundImage,
} from "../hooks/use-lost-found";
import type { LostFoundItemType } from "../types";
import { bangkokTimeInputToIso, getCurrentBangkokTimeInput } from "../utils";
import { AdminImageDropzone, compressImageForUpload } from "./admin-image-dropzone";

export interface AdminCreateItemPanelProps {
  /** Called after an item is successfully created so parent can show Figma Announcement modal & switch tab. */
  onCreated: (createdType: LostFoundItemType) => void;
  className?: string;
}

const INPUT_CLASS =
  "h-[40px] w-full min-w-0 rounded-[4px] bg-deep-ocean px-3 py-1.5 text-[16px] leading-[1.6] font-light text-white placeholder:text-[14px] placeholder:text-dreamy-sky/65 focus:outline-none focus:ring-2 focus:ring-lotus-pink sm:placeholder:text-[16px]";

const THAI_PHONE_REGEX = /^0[0-9]{8,9}$/;

/**
 * Right-hand "เพิ่มประกาศใหม่" Panel on `/admin/lost-found` (Figma 777:8434 & 777:9065).
 * Supports both Lost ("ตามหาของหาย") and Found ("เจอของ") creation flows with presigned image uploads.
 */
export function AdminCreateItemPanel({ onCreated, className }: AdminCreateItemPanelProps) {
  const [itemType, setItemType] = useState<LostFoundItemType>("lost");
  const [name, setName] = useState("");
  const [timeValue, setTimeValue] = useState<string>(() => getCurrentBangkokTimeInput());
  const [location, setLocation] = useState("");
  const [reporterNickname, setReporterNickname] = useState("");
  const [reporterPhone, setReporterPhone] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const uploadImage = useUploadLostFoundImage();
  const createItem = useCreateLostFoundItem();
  const isSubmitting = uploadImage.isPending || createItem.isPending;

  function clearForm(nextType?: LostFoundItemType) {
    if (nextType) {
      setItemType(nextType);
    }
    setName("");
    setTimeValue(getCurrentBangkokTimeInput());
    setLocation("");
    setReporterNickname("");
    setReporterPhone("");
    setDescription("");
    setImageFile(null);
    setFieldErrors({});
  }

  function handleTypeSwitch(nextType: LostFoundItemType) {
    if (nextType === itemType) return;
    setItemType(nextType);
    setFieldErrors({});
  }

  function validate(): boolean {
    const errors: Record<string, string> = {};

    if (!name.trim()) {
      errors.name = "กรุณาระบุชื่อหรือลักษณะของสิ่งของ";
    }
    if (!timeValue.trim()) {
      errors.time = itemType === "lost" ? "กรุณาระบุเวลาที่หาย" : "กรุณาระบุเวลาที่เจอ";
    }

    if (itemType === "lost") {
      if (!reporterNickname.trim()) {
        errors.reporterNickname = "กรุณาระบุชื่อเล่นผู้แจ้ง";
      }
      const normalizedPhone = reporterPhone.replace(/[-\s]/g, "");
      if (!normalizedPhone) {
        errors.reporterPhone = "กรุณาระบุเบอร์โทรศัพท์";
      } else if (!THAI_PHONE_REGEX.test(normalizedPhone)) {
        errors.reporterPhone = "กรุณาระบุเบอร์โทรศัพท์ 9-10 หลัก (ขึ้นต้นด้วย 0)";
      }
    } else if (!imageFile) {
      errors.image = "กรุณาอัปโหลดรูปภาพของที่เจอ";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting || !validate()) return;

    try {
      let uploadedPath: string | null = null;
      if (imageFile) {
        const prepared = await compressImageForUpload(imageFile);
        const uploaded = await uploadImage.mutateAsync({
          file: prepared.blob,
          purpose: "item",
          contentType: prepared.contentType,
        });
        uploadedPath = uploaded.path;
      }

      const occurredAt = bangkokTimeInputToIso(timeValue);
      const trimmedDesc = description.trim() || null;

      if (itemType === "lost") {
        await createItem.mutateAsync({
          type: "lost",
          name: name.trim(),
          description: trimmedDesc,
          occurred_at: occurredAt,
          location: location.trim() || null,
          reporter_nickname: reporterNickname.trim(),
          reporter_phone: reporterPhone.replace(/[-\s]/g, ""),
          image_path: uploadedPath,
        });
      } else {
        if (!uploadedPath) {
          setFieldErrors({ image: "กรุณาอัปโหลดรูปภาพของที่เจอ" });
          return;
        }
        await createItem.mutateAsync({
          type: "found",
          name: name.trim(),
          description: trimmedDesc,
          occurred_at: occurredAt,
          image_path: uploadedPath,
        });
      }

      const createdType = itemType;
      clearForm();
      onCreated(createdType);
    } catch (error) {
      toast.error(getLostFoundErrorMessage(error, "ลงประกาศไม่สำเร็จ กรุณาลองใหม่อีกครั้ง"));
    }
  }

  return (
    <section
      aria-labelledby="admin-lf-create-heading"
      className={cn(
        "flex w-full flex-col gap-4 rounded-[16px] border border-white/15 bg-twilight-indigo/25 px-3 py-5 backdrop-blur-[2px] min-[400px]:px-4 sm:px-6 sm:py-7 lg:w-[486px] lg:shrink-0 lg:py-8",
        className,
      )}
    >
      <h2
        id="admin-lf-create-heading"
        className="text-[18px] leading-[1.2] font-bold tracking-[0.1px] text-white sm:text-[20px]"
      >
        เพิ่มประกาศใหม่
      </h2>

      {/* 2-Tab Type Selector (Figma 777:8562 / 777:9067) */}
      <div
        role="tablist"
        aria-label="ประเภทประกาศ"
        className="grid w-full grid-cols-2 gap-2.5 bg-deep-ocean p-1.5 shadow-[0_4px_0_0_var(--color-sapphire-blue),0_-4px_0_0_var(--color-sapphire-blue),4px_0_0_0_var(--color-sapphire-blue),-4px_0_0_0_var(--color-sapphire-blue)] min-[400px]:gap-3 min-[400px]:p-2 sm:gap-4"
      >
        <button
          type="button"
          role="tab"
          aria-selected={itemType === "lost"}
          onClick={() => handleTypeSwitch("lost")}
          className={cn(
            "relative flex h-[40px] w-full cursor-pointer items-center justify-center overflow-clip px-2 py-1.5 text-[15px] leading-[1.2] font-bold tracking-[0.1px] whitespace-nowrap transition-[background-color,color,box-shadow,transform] duration-200 active:scale-[0.98] min-[400px]:h-[44px] min-[400px]:text-[17px] sm:p-2 sm:text-[20px]",
            itemType === "lost"
              ? "bg-lotus-pink text-deep-ocean shadow-[0_3px_0_0_var(--color-deep-coral),0_-3px_0_0_var(--color-deep-coral),3px_0_0_0_var(--color-deep-coral),-3px_0_0_0_var(--color-deep-coral),inset_0_-3px_0_0_var(--color-lotus-pink-shadow),inset_-3px_0_0_0_var(--color-lotus-pink-shadow)] sm:shadow-[0_4px_0_0_var(--color-deep-coral),0_-4px_0_0_var(--color-deep-coral),4px_0_0_0_var(--color-deep-coral),-4px_0_0_0_var(--color-deep-coral),inset_0_-4px_0_0_var(--color-lotus-pink-shadow),inset_-4px_0_0_0_var(--color-lotus-pink-shadow)]"
              : "text-white hover:bg-white/10",
          )}
        >
          ตามหาของหาย
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={itemType === "found"}
          onClick={() => handleTypeSwitch("found")}
          className={cn(
            "relative flex h-[40px] w-full cursor-pointer items-center justify-center overflow-clip px-2 py-1.5 text-[15px] leading-[1.2] font-bold tracking-[0.1px] whitespace-nowrap transition-[background-color,color,box-shadow,transform] duration-200 active:scale-[0.98] min-[400px]:h-[44px] min-[400px]:text-[17px] sm:p-2 sm:text-[20px]",
            itemType === "found"
              ? "bg-lotus-pink text-deep-ocean shadow-[0_3px_0_0_var(--color-deep-coral),0_-3px_0_0_var(--color-deep-coral),3px_0_0_0_var(--color-deep-coral),-3px_0_0_0_var(--color-deep-coral),inset_0_-3px_0_0_var(--color-lotus-pink-shadow),inset_-3px_0_0_0_var(--color-lotus-pink-shadow)] sm:shadow-[0_4px_0_0_var(--color-deep-coral),0_-4px_0_0_var(--color-deep-coral),4px_0_0_0_var(--color-deep-coral),-4px_0_0_0_var(--color-deep-coral),inset_0_-4px_0_0_var(--color-lotus-pink-shadow),inset_-4px_0_0_0_var(--color-lotus-pink-shadow)]"
              : "text-white hover:bg-white/10",
          )}
        >
          เจอของ
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex w-full flex-col gap-3">
        {/* Item Name */}
        <div className="flex w-full flex-col gap-1">
          <label
            htmlFor="create-lf-name"
            className="flex items-center gap-1 text-[16px] leading-[1.6] font-bold text-white"
          >
            <span>ชื่อหรือลักษณะของ</span>
            <span className="text-lotus-pink">*</span>
          </label>
          <input
            id="create-lf-name"
            type="text"
            maxLength={200}
            value={name}
            disabled={isSubmitting}
            onChange={(e) => {
              setName(e.target.value);
              if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: "" }));
            }}
            placeholder="เช่น กระเป๋าสตางค์สีดำ"
            className={cn(INPUT_CLASS, fieldErrors.name && "ring-2 ring-lotus-pink")}
          />
          {fieldErrors.name ? (
            <p className="text-[13px] font-medium text-lotus-pink">{fieldErrors.name}</p>
          ) : null}
        </div>

        {/* Occurred Time */}
        <div className="flex w-full flex-col gap-1">
          <label
            htmlFor="create-lf-time"
            className="flex items-center gap-1 text-[16px] leading-[1.6] font-bold text-white"
          >
            <span>{itemType === "lost" ? "เวลาที่หาย" : "เวลาที่เจอ"}</span>
            <span className="text-lotus-pink">*</span>
          </label>
          <div className="relative flex h-[40px] w-full items-center rounded-[4px] bg-deep-ocean px-3 focus-within:ring-2 focus-within:ring-lotus-pink">
            <input
              id="create-lf-time"
              type="time"
              value={timeValue}
              disabled={isSubmitting}
              onChange={(e) => {
                setTimeValue(e.target.value);
                if (fieldErrors.time) setFieldErrors((prev) => ({ ...prev, time: "" }));
              }}
              className="w-full min-w-0 bg-transparent pr-7 text-[16px] leading-[1.6] font-bold text-white [color-scheme:dark] focus:outline-none [&::-webkit-calendar-picker-indicator]:opacity-0"
            />
            <Image
              src="/images/admin/time-picker.svg"
              alt=""
              width={20}
              height={20}
              unoptimized
              className="pointer-events-none absolute right-3 block shrink-0"
            />
          </div>
          {fieldErrors.time ? (
            <p className="text-[13px] font-medium text-lotus-pink">{fieldErrors.time}</p>
          ) : null}
        </div>

        {/* Lost-only fields: Last Known Location + Reporter Nickname & Phone */}
        {itemType === "lost" ? (
          <>
            <div className="flex w-full flex-col gap-1">
              <label
                htmlFor="create-lf-location"
                className="text-[16px] leading-[1.6] font-bold text-white"
              >
                สถานที่เจอครั้งล่าสุด
              </label>
              <input
                id="create-lf-location"
                type="text"
                maxLength={200}
                value={location}
                disabled={isSubmitting}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="เช่น ลานเกียร์"
                className={INPUT_CLASS}
              />
            </div>

            <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="create-lf-reporter-nickname"
                  className="flex items-center gap-1 text-[16px] leading-[1.6] font-bold text-white"
                >
                  <span>ชื่อเล่นผู้แจ้ง</span>
                  <span className="text-lotus-pink">*</span>
                </label>
                <input
                  id="create-lf-reporter-nickname"
                  type="text"
                  maxLength={100}
                  value={reporterNickname}
                  disabled={isSubmitting}
                  onChange={(e) => {
                    setReporterNickname(e.target.value);
                    if (fieldErrors.reporterNickname) {
                      setFieldErrors((prev) => ({ ...prev, reporterNickname: "" }));
                    }
                  }}
                  placeholder="เช่น มะนาว"
                  className={cn(
                    INPUT_CLASS,
                    fieldErrors.reporterNickname && "ring-2 ring-lotus-pink",
                  )}
                />
                {fieldErrors.reporterNickname ? (
                  <p className="text-[13px] font-medium text-lotus-pink">
                    {fieldErrors.reporterNickname}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="create-lf-reporter-phone"
                  className="flex items-center gap-1 text-[16px] leading-[1.6] font-bold text-white"
                >
                  <span>เบอร์โทร</span>
                  <span className="text-lotus-pink">*</span>
                </label>
                <input
                  id="create-lf-reporter-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={12}
                  value={reporterPhone}
                  disabled={isSubmitting}
                  onChange={(e) => {
                    setReporterPhone(e.target.value);
                    if (fieldErrors.reporterPhone) {
                      setFieldErrors((prev) => ({ ...prev, reporterPhone: "" }));
                    }
                  }}
                  placeholder="เช่น 0812345678"
                  className={cn(
                    INPUT_CLASS,
                    fieldErrors.reporterPhone && "ring-2 ring-lotus-pink",
                  )}
                />
                {fieldErrors.reporterPhone ? (
                  <p className="text-[13px] font-medium text-lotus-pink">
                    {fieldErrors.reporterPhone}
                  </p>
                ) : null}
              </div>
            </div>
          </>
        ) : null}

        {/* Optional Description */}
        <div className="flex w-full flex-col gap-1">
          <label
            htmlFor="create-lf-description"
            className="text-[16px] leading-[1.6] font-bold text-white"
          >
            รายละเอียดเพิ่มเติม
          </label>
          <input
            id="create-lf-description"
            type="text"
            maxLength={1000}
            value={description}
            disabled={isSubmitting}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="เช่น มีสติกเกอร์หรือพวงกุญแจห้อยอยู่ (ไม่บังคับ)"
            className={INPUT_CLASS}
          />
        </div>

        {/* Image Upload Area */}
        <div className="flex w-full flex-col gap-1">
          <span className="flex items-center gap-1 text-[16px] leading-[1.6] font-bold text-white">
            <span>{itemType === "lost" ? "รูปภาพของที่หาย" : "รูปภาพของที่เจอ"}</span>
            {itemType === "found" ? <span className="text-lotus-pink">*</span> : null}
          </span>
          <AdminImageDropzone
            file={imageFile}
            onFileChange={(file) => {
              setImageFile(file);
              if (fieldErrors.image) setFieldErrors((prev) => ({ ...prev, image: "" }));
            }}
            onValidationError={(msg) => setFieldErrors((prev) => ({ ...prev, image: msg }))}
            tall={itemType === "found"}
            disabled={isSubmitting}
            isUploading={uploadImage.isPending}
            error={fieldErrors.image}
          />
        </div>

        {/* Form Actions (Figma 777:8481 / 777:9112) */}
        <div className="mt-2 flex w-full items-center gap-3 sm:gap-4">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => clearForm()}
            className="relative flex h-[48px] shrink-0 cursor-pointer items-center justify-center bg-white px-3.5 py-2.5 text-[15px] leading-[1.2] font-bold tracking-[0.1px] whitespace-nowrap text-deep-ocean shadow-[0_3px_0_0_var(--color-deep-ocean),0_-3px_0_0_var(--color-deep-ocean),3px_0_0_0_var(--color-deep-ocean),-3px_0_0_0_var(--color-deep-ocean),inset_-6px_0_0_0_var(--color-dreamy-sky),inset_0_-6px_0_0_var(--color-dreamy-sky)] transition-[transform,filter] duration-150 hover:brightness-105 active:translate-y-0.5 disabled:opacity-60 min-[400px]:px-5 min-[400px]:text-[17px] sm:h-[56px] sm:px-7 sm:py-3 sm:text-[20px] sm:shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-8px_0_0_0_var(--color-dreamy-sky),inset_0_-8px_0_0_var(--color-dreamy-sky)]"
          >
            ล้างฟอร์ม
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="relative flex h-[48px] min-w-0 flex-1 cursor-pointer items-center justify-center gap-1.5 bg-lotus-pink px-3 py-2.5 text-[15px] leading-[1.2] font-bold tracking-[0.1px] whitespace-nowrap text-white shadow-[0_3px_0_0_var(--color-deep-ocean),0_-3px_0_0_var(--color-deep-ocean),3px_0_0_0_var(--color-deep-ocean),-3px_0_0_0_var(--color-deep-ocean),inset_-6px_0_0_0_var(--color-lotus-pink-shadow),inset_0_-6px_0_0_var(--color-lotus-pink-shadow)] transition-[transform,filter] duration-150 hover:brightness-105 active:translate-y-0.5 disabled:opacity-60 min-[400px]:px-4 min-[400px]:text-[17px] sm:h-[56px] sm:gap-2 sm:px-6 sm:py-3 sm:text-[20px] sm:shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-8px_0_0_0_var(--color-lotus-pink-shadow),inset_0_-8px_0_0_var(--color-lotus-pink-shadow)]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 shrink-0 animate-spin sm:size-5" aria-hidden="true" />
                <span>กำลังบันทึก...</span>
              </>
            ) : itemType === "lost" ? (
              "ลงประกาศตามหา"
            ) : (
              "ลงประกาศเจอของ"
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
