"use client";

import { CheckCircle2, Loader2, RefreshCw, Trash2, UserCheck, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  getLostFoundErrorMessage,
  useAdminLostFoundItem,
  useCompleteLostFoundItem,
  useDeleteLostFoundItem,
  useLookupUserByUsername,
  useUpdateLostFoundItem,
  useUploadLostFoundImage,
} from "../hooks/use-lost-found";
import type {
  AdminLostFoundItem,
  LostFoundClaimerType,
  UpdateLostFoundItemInput,
  UserLookupSummary,
} from "../types";
import {
  bangkokTimeInputToIso,
  formatBangkokTimeWithUnit,
  isoToBangkokTimeInput,
} from "../utils";
import {
  AdminImageDropzone,
  compressImageForUpload,
} from "./admin-image-dropzone";

const INPUT_CLASS =
  "h-[40px] w-full min-w-0 rounded-[4px] bg-deep-ocean px-3 py-1.5 text-[16px] leading-[1.6] font-light text-white placeholder:text-[14px] placeholder:text-dreamy-sky/65 focus:outline-none focus:ring-2 focus:ring-lotus-pink sm:placeholder:text-[16px]";

const THAI_PHONE_REGEX = /^0[0-9]{8,9}$/;
const USERNAME_REGEX = /^[a-zA-Z0-9._]{4,20}$/;

function useModalEscape(open: boolean, onClose: () => void, disabled = false) {
  useEffect(() => {
    if (!open || disabled) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose, disabled]);
}

/* -------------------------------------------------------------------------- */
/* 1. Figma Pixel Success Modal (777:9557 / 777:9574 / 777:9587)              */
/* -------------------------------------------------------------------------- */

export interface AdminSuccessModalState {
  title: string;
  message: string;
}

export function AdminSuccessModal({
  modal,
  onClose,
}: {
  modal: AdminSuccessModalState | null;
  onClose: () => void;
}) {
  useModalEscape(Boolean(modal), onClose);

  if (!modal) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-success-modal-title"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-deep-ocean/70 p-3 backdrop-blur-[3px] sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex w-full max-w-[354px] animate-[home-popover-enter_220ms_cubic-bezier(0.22,1,0.36,1)_both] flex-col gap-2 bg-azure-blue p-3 shadow-[inset_0_-4px_0_0_var(--color-twilight-indigo),inset_-4px_0_0_0_var(--color-twilight-indigo),inset_0_4px_0_0_var(--color-morning-blue),inset_4px_0_0_0_var(--color-morning-blue)] motion-reduce:animate-none sm:p-4"
      >
        <div className="flex w-full items-center justify-between gap-2">
          <h3
            id="admin-success-modal-title"
            className="min-w-0 text-[24px] leading-[1.2] font-bold tracking-[0.36px] text-white sm:text-[32px] sm:tracking-[0.48px]"
          >
            {modal.title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="flex size-8 shrink-0 cursor-pointer items-center justify-center transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <Image
              src="/images/qa/modal-close.svg"
              alt=""
              width={32}
              height={32}
              unoptimized
              className="block shrink-0"
            />
          </button>
        </div>

        <div className="flex min-h-[112px] w-full flex-col items-center justify-center gap-2 bg-white p-4 sm:min-h-[120px]">
          <Image
            src="/images/qa/circle-check-navy.svg"
            alt=""
            width={56}
            height={56}
            unoptimized
            className="block shrink-0"
          />
          <p className="text-center text-[17px] leading-[1.2] font-bold tracking-[0.1px] text-deep-ocean sm:text-[20px]">
            {modal.message}
          </p>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Edit Item Modal (Figma 777:9486)                                        */
/* -------------------------------------------------------------------------- */

export interface AdminEditItemModalProps {
  item: AdminLostFoundItem | null;
  onClose: () => void;
  onSaved: () => void;
  onDeleted: () => void;
}

export function AdminEditItemModal(props: AdminEditItemModalProps) {
  if (!props.item) return null;
  return (
    <AdminEditItemModalInner
      key={`${props.item.id}:${props.item.updated_at}`}
      item={props.item}
      onClose={props.onClose}
      onSaved={props.onSaved}
      onDeleted={props.onDeleted}
    />
  );
}

function AdminEditItemModalInner({
  item,
  onClose,
  onSaved,
  onDeleted,
}: Omit<AdminEditItemModalProps, "item"> & { item: AdminLostFoundItem }) {
  const [name, setName] = useState(item.name);
  const [timeValue, setTimeValue] = useState(() =>
    isoToBangkokTimeInput(item.occurred_at),
  );
  const [location, setLocation] = useState(item.location ?? "");
  const [reporterNickname, setReporterNickname] = useState(
    item.reporter_nickname ?? "",
  );
  const [reporterPhone, setReporterPhone] = useState(item.reporter_phone ?? "");
  const [description, setDescription] = useState(item.description ?? "");
  const [newImageFile, setNewImageFile] = useState<File | null>(null);
  const [clearExistingImage, setClearExistingImage] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const uploadImage = useUploadLostFoundImage();
  const updateItem = useUpdateLostFoundItem();
  const deleteItem = useDeleteLostFoundItem();

  const isBusy =
    uploadImage.isPending || updateItem.isPending || deleteItem.isPending;

  useModalEscape(true, onClose, isBusy);

  const isLost = item.type === "lost";
  const effectiveExistingImageUrl = clearExistingImage ? null : item.image_url;

  function validate(): boolean {
    const errors: Record<string, string> = {};
    if (!name.trim()) {
      errors.name = "กรุณาระบุชื่อหรือลักษณะของสิ่งของ";
    }
    if (!timeValue.trim()) {
      errors.time = isLost ? "กรุณาระบุเวลาที่หาย" : "กรุณาระบุเวลาที่เจอ";
    }
    if (isLost) {
      if (!reporterNickname.trim()) {
        errors.reporterNickname = "กรุณาระบุชื่อเล่นผู้แจ้ง";
      }
      const normalizedPhone = reporterPhone.replace(/[-\s]/g, "");
      if (!normalizedPhone) {
        errors.reporterPhone = "กรุณาระบุเบอร์โทรศัพท์";
      } else if (!THAI_PHONE_REGEX.test(normalizedPhone)) {
        errors.reporterPhone =
          "กรุณาระบุเบอร์โทรศัพท์ 9-10 หลัก (ขึ้นต้นด้วย 0)";
      }
    } else if (!newImageFile && !effectiveExistingImageUrl) {
      errors.image = "รายการเจอของต้องมีรูปภาพประกอบ";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isBusy || !validate()) return;

    try {
      let nextImagePath: string | null | undefined;
      if (newImageFile) {
        const prepared = await compressImageForUpload(newImageFile);
        const uploaded = await uploadImage.mutateAsync({
          file: prepared.blob,
          purpose: "item",
          contentType: prepared.contentType,
        });
        nextImagePath = uploaded.path;
      } else if (clearExistingImage && isLost) {
        nextImagePath = null;
      }

      const payload: UpdateLostFoundItemInput = {
        name: name.trim(),
        description: description.trim() || null,
        occurred_at: bangkokTimeInputToIso(timeValue, item.occurred_at),
      };

      if (isLost) {
        payload.location = location.trim() || null;
        payload.reporter_nickname = reporterNickname.trim();
        payload.reporter_phone = reporterPhone.replace(/[-\s]/g, "");
      }

      if (nextImagePath !== undefined) {
        payload.image_path = nextImagePath;
      }

      await updateItem.mutateAsync({ itemId: item.id, input: payload });
      onSaved();
    } catch (error) {
      toast.error(
        getLostFoundErrorMessage(
          error,
          "แก้ไขข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
        ),
      );
    }
  }

  async function handleDelete() {
    if (isBusy) return;
    try {
      await deleteItem.mutateAsync(item.id);
      toast.success("ลบรายการเรียบร้อยแล้ว");
      onDeleted();
    } catch (error) {
      toast.error(
        getLostFoundErrorMessage(
          error,
          "ลบรายการไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
        ),
      );
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-edit-modal-title"
      className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-deep-ocean/75 px-3 py-4 backdrop-blur-[4px] sm:p-4"
      onClick={() => {
        if (!isBusy) onClose();
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="my-auto flex w-full max-w-[486px] animate-[home-popover-enter_220ms_cubic-bezier(0.22,1,0.36,1)_both] flex-col gap-4 rounded-[16px] border border-white/20 bg-twilight-indigo/95 px-4 py-5 shadow-[0_24px_60px_rgba(10,18,48,0.65)] backdrop-blur-md motion-reduce:animate-none sm:px-6 sm:py-7"
      >
        <div className="flex items-center justify-between gap-2">
          <h3
            id="admin-edit-modal-title"
            className="min-w-0 text-[17px] leading-[1.2] font-bold tracking-[0.1px] text-white sm:text-[20px]"
          >
            แก้ไขประกาศ ({isLost ? "ตามหาของหาย" : "เจอของ"})
          </h3>
          <button
            type="button"
            disabled={isBusy}
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex w-full flex-col gap-3"
        >
          {/* Name */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="edit-lf-name"
              className="flex items-center gap-1 text-[16px] leading-[1.6] font-bold text-white"
            >
              <span>ชื่อหรือลักษณะของ</span>
              <span className="text-lotus-pink">*</span>
            </label>
            <input
              id="edit-lf-name"
              type="text"
              maxLength={200}
              value={name}
              disabled={isBusy}
              onChange={(e) => {
                setName(e.target.value);
                if (fieldErrors.name)
                  setFieldErrors((prev) => ({ ...prev, name: "" }));
              }}
              placeholder="เช่น กระเป๋าสตางค์สีดำ"
              className={cn(
                INPUT_CLASS,
                fieldErrors.name && "ring-2 ring-lotus-pink",
              )}
            />
            {fieldErrors.name ? (
              <p className="text-[13px] font-medium text-lotus-pink">
                {fieldErrors.name}
              </p>
            ) : null}
          </div>

          {/* Time */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="edit-lf-time"
              className="flex items-center gap-1 text-[16px] leading-[1.6] font-bold text-white"
            >
              <span>{isLost ? "เวลาที่หาย" : "เวลาที่เจอ"}</span>
              <span className="text-lotus-pink">*</span>
            </label>
            <div className="relative flex h-[40px] w-full items-center rounded-[4px] bg-deep-ocean px-3 focus-within:ring-2 focus-within:ring-lotus-pink">
              <input
                id="edit-lf-time"
                type="time"
                value={timeValue}
                disabled={isBusy}
                onChange={(e) => {
                  setTimeValue(e.target.value);
                  if (fieldErrors.time)
                    setFieldErrors((prev) => ({ ...prev, time: "" }));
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
              <p className="text-[13px] font-medium text-lotus-pink">
                {fieldErrors.time}
              </p>
            ) : null}
          </div>

          {/* Lost-only fields */}
          {isLost ? (
            <>
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="edit-lf-location"
                  className="text-[16px] leading-[1.6] font-bold text-white"
                >
                  สถานที่เจอครั้งล่าสุด
                </label>
                <input
                  id="edit-lf-location"
                  type="text"
                  maxLength={200}
                  value={location}
                  disabled={isBusy}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="เช่น ลานเกียร์"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="edit-lf-nickname"
                    className="flex items-center gap-1 text-[16px] leading-[1.6] font-bold text-white"
                  >
                    <span>ชื่อเล่นผู้แจ้ง</span>
                    <span className="text-lotus-pink">*</span>
                  </label>
                  <input
                    id="edit-lf-nickname"
                    type="text"
                    maxLength={100}
                    value={reporterNickname}
                    disabled={isBusy}
                    onChange={(e) => {
                      setReporterNickname(e.target.value);
                      if (fieldErrors.reporterNickname) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          reporterNickname: "",
                        }));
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
                    htmlFor="edit-lf-phone"
                    className="flex items-center gap-1 text-[16px] leading-[1.6] font-bold text-white"
                  >
                    <span>เบอร์โทร</span>
                    <span className="text-lotus-pink">*</span>
                  </label>
                  <input
                    id="edit-lf-phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={12}
                    value={reporterPhone}
                    disabled={isBusy}
                    onChange={(e) => {
                      setReporterPhone(e.target.value);
                      if (fieldErrors.reporterPhone) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          reporterPhone: "",
                        }));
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

          {/* Description */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="edit-lf-description"
              className="text-[16px] leading-[1.6] font-bold text-white"
            >
              รายละเอียดเพิ่มเติม
            </label>
            <input
              id="edit-lf-description"
              type="text"
              maxLength={1000}
              value={description}
              disabled={isBusy}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="รายละเอียดหรือจุดสังเกตเพิ่มเติม (ไม่บังคับ)"
              className={INPUT_CLASS}
            />
          </div>

          {/* Image Upload */}
          <div className="flex flex-col gap-1">
            <span className="flex items-center gap-1 text-[16px] leading-[1.6] font-bold text-white">
              <span>{isLost ? "รูปภาพของที่หาย" : "รูปภาพของที่เจอ"}</span>
              {!isLost ? <span className="text-lotus-pink">*</span> : null}
            </span>
            <AdminImageDropzone
              file={newImageFile}
              existingImageUrl={effectiveExistingImageUrl}
              onFileChange={(file) => {
                setNewImageFile(file);
                if (file) setClearExistingImage(false);
                if (fieldErrors.image)
                  setFieldErrors((prev) => ({ ...prev, image: "" }));
              }}
              onClearExisting={() => setClearExistingImage(true)}
              allowClear={isLost}
              disabled={isBusy}
              isUploading={uploadImage.isPending}
              error={fieldErrors.image}
              onValidationError={(msg) =>
                setFieldErrors((prev) => ({ ...prev, image: msg }))
              }
            />
          </div>

          {/* Primary Actions (Figma 777:9533) */}
          <div className="mt-2 grid w-full grid-cols-2 gap-3 sm:gap-4">
            <button
              type="button"
              disabled={isBusy}
              onClick={onClose}
              className="relative flex h-[48px] w-full cursor-pointer items-center justify-center bg-white px-3 py-2.5 text-[15px] leading-[1.2] font-bold tracking-[0.1px] whitespace-nowrap text-deep-ocean shadow-[0_3px_0_0_var(--color-deep-ocean),0_-3px_0_0_var(--color-deep-ocean),3px_0_0_0_var(--color-deep-ocean),-3px_0_0_0_var(--color-deep-ocean),inset_-6px_0_0_0_var(--color-dreamy-sky),inset_0_-6px_0_0_var(--color-dreamy-sky)] transition-[transform,filter] duration-150 hover:brightness-105 active:translate-y-0.5 disabled:opacity-60 min-[400px]:text-[17px] sm:h-[56px] sm:px-6 sm:py-3 sm:text-[20px] sm:shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-8px_0_0_0_var(--color-dreamy-sky),inset_0_-8px_0_0_var(--color-dreamy-sky)]"
            >
              ยกเลิก
            </button>

            <button
              type="submit"
              disabled={isBusy}
              className="relative flex h-[48px] w-full cursor-pointer items-center justify-center gap-1.5 bg-lotus-pink px-3 py-2.5 text-[15px] leading-[1.2] font-bold tracking-[0.1px] whitespace-nowrap text-white shadow-[0_3px_0_0_var(--color-deep-ocean),0_-3px_0_0_var(--color-deep-ocean),3px_0_0_0_var(--color-deep-ocean),-3px_0_0_0_var(--color-deep-ocean),inset_-6px_0_0_0_var(--color-lotus-pink-shadow),inset_0_-6px_0_0_var(--color-lotus-pink-shadow)] transition-[transform,filter] duration-150 hover:brightness-105 active:translate-y-0.5 disabled:opacity-60 min-[400px]:text-[17px] sm:h-[56px] sm:gap-2 sm:px-6 sm:py-3 sm:text-[20px] sm:shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-8px_0_0_0_var(--color-lotus-pink-shadow),inset_0_-8px_0_0_var(--color-lotus-pink-shadow)]"
            >
              {updateItem.isPending || uploadImage.isPending ? (
                <>
                  <Loader2 className="size-4 shrink-0 animate-spin sm:size-5" aria-hidden="true" />
                  <span>กำลังบันทึก...</span>
                </>
              ) : (
                "แก้ไข"
              )}
            </button>
          </div>

          {/* Discreet Delete Option */}
          <div className="mt-1 flex items-center justify-between border-t border-white/15 pt-3">
            {confirmDelete ? (
              <div className="flex w-full flex-wrap items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-lotus-pink">
                  ยืนยันการลบประกาศนี้ถาวร?
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => setConfirmDelete(false)}
                    className="cursor-pointer rounded-[4px] bg-white/10 px-3 py-1 text-[13px] font-bold text-white hover:bg-white/20"
                  >
                    ยกเลิก
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleDelete()}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-[4px] bg-deep-coral px-3 py-1 text-[13px] font-bold text-white hover:brightness-110 disabled:opacity-60"
                  >
                    {deleteItem.isPending ? (
                      <Loader2
                        className="size-3.5 animate-spin"
                        aria-hidden="true"
                      />
                    ) : null}
                    <span>ยืนยันลบ</span>
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                disabled={isBusy}
                onClick={() => setConfirmDelete(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-medium text-dreamy-sky/80 transition-colors hover:text-lotus-pink disabled:opacity-50"
              >
                <Trash2 className="size-4" aria-hidden="true" />
                <span>ลบประกาศนี้ (กรณีลงซ้ำ/ผิดพลาด)</span>
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Close Case / Handover Verification Modal                                */
/* -------------------------------------------------------------------------- */

export interface AdminCompleteItemModalProps {
  item: AdminLostFoundItem | null;
  onClose: () => void;
  onCompleted: () => void;
}

export function AdminCompleteItemModal(props: AdminCompleteItemModalProps) {
  if (!props.item) return null;
  return (
    <AdminCompleteItemModalInner
      key={props.item.id}
      item={props.item}
      onClose={props.onClose}
      onCompleted={props.onCompleted}
    />
  );
}

function AdminCompleteItemModalInner({
  item,
  onClose,
  onCompleted,
}: Omit<AdminCompleteItemModalProps, "item"> & { item: AdminLostFoundItem }) {
  const [claimerType, setClaimerType] =
    useState<LostFoundClaimerType>("participant");
  const [claimerUsername, setClaimerUsername] = useState("");
  const [verifiedUser, setVerifiedUser] = useState<UserLookupSummary | null>(
    null,
  );
  const [lookupError, setLookupError] = useState<string | null>(null);

  const [claimerName, setClaimerName] = useState("");
  const [claimerPhone, setClaimerPhone] = useState("");
  const [phoneVerified, setPhoneVerified] = useState(false);

  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const lookupUser = useLookupUserByUsername();
  const uploadImage = useUploadLostFoundImage();
  const completeItem = useCompleteLostFoundItem();

  const isBusy = uploadImage.isPending || completeItem.isPending;

  useModalEscape(true, onClose, isBusy);

  async function handleVerifyUsername() {
    const trimmed = claimerUsername.trim();
    if (!trimmed) {
      setLookupError("กรุณากรอก Username ก่อนตรวจสอบ");
      return;
    }
    if (!USERNAME_REGEX.test(trimmed)) {
      setLookupError(
        "รูปแบบ Username ไม่ถูกต้อง (4-20 ตัวอักษรภาษาอังกฤษ ตัวเลข . หรือ _)",
      );
      return;
    }

    setLookupError(null);
    setVerifiedUser(null);
    try {
      const user = await lookupUser.mutateAsync(trimmed);
      setVerifiedUser(user);
      setFieldErrors((prev) => ({ ...prev, claimerUsername: "" }));
    } catch (error) {
      setLookupError(
        getLostFoundErrorMessage(error, "ไม่พบผู้ร่วมงานที่ใช้ Username นี้"),
      );
    }
  }

  function validate(): boolean {
    const errors: Record<string, string> = {};

    if (claimerType === "participant") {
      const trimmed = claimerUsername.trim();
      if (!trimmed) {
        errors.claimerUsername = "กรุณาระบุ Username ผู้มารับคืน";
      } else if (!USERNAME_REGEX.test(trimmed)) {
        errors.claimerUsername = "รูปแบบ Username ไม่ถูกต้อง";
      }
    } else {
      if (!claimerName.trim()) {
        errors.claimerName = "กรุณาระบุชื่อ-นามสกุลผู้มารับคืน";
      }
      const normalizedPhone = claimerPhone.replace(/[-\s]/g, "");
      if (!normalizedPhone) {
        errors.claimerPhone = "กรุณาระบุเบอร์โทรศัพท์ผู้มารับคืน";
      } else if (!THAI_PHONE_REGEX.test(normalizedPhone)) {
        errors.claimerPhone =
          "กรุณาระบุเบอร์โทรศัพท์ 9-10 หลัก (ขึ้นต้นด้วย 0)";
      }
      if (!phoneVerified) {
        errors.phoneVerified = "กรุณายืนยันว่าได้โทรตรวจสอบเบอร์โทรศัพท์แล้ว";
      }
    }

    if (!evidenceFile) {
      errors.evidence = "กรุณาอัปโหลดรูปหลักฐานการส่งมอบคืน";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isBusy || !validate() || !evidenceFile) return;

    try {
      const prepared = await compressImageForUpload(evidenceFile);
      const uploaded = await uploadImage.mutateAsync({
        file: prepared.blob,
        purpose: "claim_evidence",
        contentType: prepared.contentType,
      });

      if (claimerType === "participant") {
        await completeItem.mutateAsync({
          itemId: item.id,
          input: {
            claimer_type: "participant",
            claimer_username: claimerUsername.trim(),
            claim_evidence_image_path: uploaded.path,
          },
        });
      } else {
        await completeItem.mutateAsync({
          itemId: item.id,
          input: {
            claimer_type: "external",
            claimer_name: claimerName.trim(),
            claimer_phone: claimerPhone.replace(/[-\s]/g, ""),
            claimer_phone_verified: true,
            claim_evidence_image_path: uploaded.path,
          },
        });
      }

      onCompleted();
    } catch (error) {
      toast.error(
        getLostFoundErrorMessage(
          error,
          "ปิดเคสไม่สำเร็จ กรุณาตรวจสอบข้อมูลแล้วลองใหม่",
        ),
      );
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-complete-modal-title"
      className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-deep-ocean/75 px-3 py-4 backdrop-blur-[4px] sm:p-4"
      onClick={() => {
        if (!isBusy) onClose();
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="my-auto flex w-full max-w-[500px] animate-[home-popover-enter_220ms_cubic-bezier(0.22,1,0.36,1)_both] flex-col gap-4 rounded-[16px] border border-white/20 bg-twilight-indigo/95 px-4 py-5 shadow-[0_24px_60px_rgba(10,18,48,0.65)] backdrop-blur-md motion-reduce:animate-none sm:px-6 sm:py-7"
      >
        <div className="flex items-center justify-between gap-2">
          <h3
            id="admin-complete-modal-title"
            className="min-w-0 text-[17px] leading-[1.2] font-bold tracking-[0.1px] text-white sm:text-[20px]"
          >
            ปิดเคส &amp; ยืนยันผู้รับคืน
          </h3>
          <button
            type="button"
            disabled={isBusy}
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        {/* Item summary */}
        <div className="flex items-center gap-2.5 rounded-[8px] bg-deep-ocean/85 p-2.5 sm:gap-3 sm:p-3">
          <div className="relative size-12 shrink-0 overflow-hidden rounded-[6px] bg-blush-dawn sm:size-14">
            {item.image_url ? (
              <Image
                src={item.image_url}
                alt={item.name}
                fill
                unoptimized
                className="object-cover"
              />
            ) : (
              <div className="flex size-full items-center justify-center">
                <Image
                  src="/images/lost-found/search.svg"
                  alt=""
                  width={22}
                  height={22}
                  unoptimized
                />
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-bold text-white sm:text-[16px]">
              {item.name}
            </p>
            <p className="text-[12px] font-light break-words text-dreamy-sky sm:text-[13px]">
              {item.type === "lost" ? "ของหาย" : "เจอของ"} ·{" "}
              {formatBangkokTimeWithUnit(item.occurred_at)}
              {item.location ? ` · ${item.location}` : ""}
            </p>
          </div>
        </div>

        {/* Claimer Type Switcher */}
        <div
          role="tablist"
          aria-label="ประเภทผู้มารับคืน"
          className="grid w-full grid-cols-2 gap-2.5 bg-deep-ocean p-1.5 shadow-[0_4px_0_0_var(--color-sapphire-blue),0_-4px_0_0_var(--color-sapphire-blue),4px_0_0_0_var(--color-sapphire-blue),-4px_0_0_0_var(--color-sapphire-blue)] sm:gap-3 sm:p-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={claimerType === "participant"}
            onClick={() => {
              setClaimerType("participant");
              setFieldErrors({});
            }}
            className={cn(
              "relative flex min-h-[40px] w-full cursor-pointer items-center justify-center px-1.5 py-1.5 text-center text-[13px] leading-[1.25] font-bold transition-[background-color,color,box-shadow] duration-200 min-[400px]:text-[14px] sm:h-[40px] sm:p-2 sm:text-[16px] sm:whitespace-nowrap",
              claimerType === "participant"
                ? "bg-lotus-pink text-deep-ocean shadow-[0_3px_0_0_var(--color-deep-coral),0_-3px_0_0_var(--color-deep-coral),3px_0_0_0_var(--color-deep-coral),-3px_0_0_0_var(--color-deep-coral),inset_0_-3px_0_0_var(--color-lotus-pink-shadow),inset_-3px_0_0_0_var(--color-lotus-pink-shadow)]"
                : "text-white hover:bg-white/10",
            )}
          >
            ผู้ร่วมงาน (Username)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={claimerType === "external"}
            onClick={() => {
              setClaimerType("external");
              setFieldErrors({});
            }}
            className={cn(
              "relative flex min-h-[40px] w-full cursor-pointer items-center justify-center px-1.5 py-1.5 text-center text-[13px] leading-[1.25] font-bold transition-[background-color,color,box-shadow] duration-200 min-[400px]:text-[14px] sm:h-[40px] sm:p-2 sm:text-[16px] sm:whitespace-nowrap",
              claimerType === "external"
                ? "bg-lotus-pink text-deep-ocean shadow-[0_3px_0_0_var(--color-deep-coral),0_-3px_0_0_var(--color-deep-coral),3px_0_0_0_var(--color-deep-coral),-3px_0_0_0_var(--color-deep-coral),inset_0_-3px_0_0_var(--color-lotus-pink-shadow),inset_-3px_0_0_0_var(--color-lotus-pink-shadow)]"
                : "text-white hover:bg-white/10",
            )}
          >
            บุคคลภายนอก
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex w-full flex-col gap-3"
        >
          {claimerType === "participant" ? (
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="complete-lf-username"
                className="flex items-center gap-1 text-[16px] leading-[1.6] font-bold text-white"
              >
                <span>Username ผู้มารับคืน</span>
                <span className="text-lotus-pink">*</span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="complete-lf-username"
                  type="text"
                  value={claimerUsername}
                  disabled={isBusy}
                  onChange={(e) => {
                    setClaimerUsername(e.target.value);
                    setVerifiedUser(null);
                    setLookupError(null);
                    if (fieldErrors.claimerUsername) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        claimerUsername: "",
                      }));
                    }
                  }}
                  placeholder="เช่น somchai01"
                  className={cn(
                    INPUT_CLASS,
                    "flex-1",
                    (fieldErrors.claimerUsername || lookupError) &&
                      "ring-2 ring-lotus-pink",
                  )}
                />
                <button
                  type="button"
                  disabled={isBusy || lookupUser.isPending}
                  onClick={() => void handleVerifyUsername()}
                  className="inline-flex h-[40px] shrink-0 cursor-pointer items-center gap-1.5 bg-azure-blue px-3 text-[13px] font-bold whitespace-nowrap text-white shadow-[0_3px_0_0_var(--color-deep-ocean),0_-3px_0_0_var(--color-deep-ocean),3px_0_0_0_var(--color-deep-ocean),-3px_0_0_0_var(--color-deep-ocean)] transition-[filter,transform] hover:brightness-110 active:translate-y-0.5 disabled:opacity-60 sm:px-4 sm:text-[14px]"
                >
                  {lookupUser.isPending ? (
                    <Loader2
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <UserCheck className="size-4" aria-hidden="true" />
                  )}
                  <span>ตรวจสอบ</span>
                </button>
              </div>

              {fieldErrors.claimerUsername ? (
                <p className="text-[13px] font-medium text-lotus-pink">
                  {fieldErrors.claimerUsername}
                </p>
              ) : null}
              {lookupError ? (
                <p className="text-[13px] font-medium text-lotus-pink">
                  {lookupError}
                </p>
              ) : null}

              {verifiedUser ? (
                <div className="flex items-start gap-2 rounded-[6px] border border-dreamy-sky/40 bg-deep-ocean/90 p-3 text-[14px] text-white">
                  <CheckCircle2
                    className="mt-0.5 size-4 shrink-0 text-dreamy-sky"
                    aria-hidden="true"
                  />
                  <div className="min-w-0 break-words">
                    <p className="font-bold">
                      {`${verifiedUser.title} ${verifiedUser.first_name} ${verifiedUser.last_name} (${verifiedUser.nickname})`}
                    </p>
                    <p className="text-[13px] font-light text-dreamy-sky">
                      @{verifiedUser.username} · {verifiedUser.school}
                    </p>
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="complete-lf-ext-name"
                  className="flex items-center gap-1 text-[16px] leading-[1.6] font-bold text-white"
                >
                  <span>ชื่อ-นามสกุลผู้มารับคืน</span>
                  <span className="text-lotus-pink">*</span>
                </label>
                <input
                  id="complete-lf-ext-name"
                  type="text"
                  maxLength={150}
                  value={claimerName}
                  disabled={isBusy}
                  onChange={(e) => {
                    setClaimerName(e.target.value);
                    if (fieldErrors.claimerName) {
                      setFieldErrors((prev) => ({ ...prev, claimerName: "" }));
                    }
                  }}
                  placeholder="เช่น สมหญิง รักดี"
                  className={cn(
                    INPUT_CLASS,
                    fieldErrors.claimerName && "ring-2 ring-lotus-pink",
                  )}
                />
                {fieldErrors.claimerName ? (
                  <p className="text-[13px] font-medium text-lotus-pink">
                    {fieldErrors.claimerName}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="complete-lf-ext-phone"
                  className="flex items-center gap-1 text-[16px] leading-[1.6] font-bold text-white"
                >
                  <span>เบอร์โทรศัพท์ผู้มารับคืน</span>
                  <span className="text-lotus-pink">*</span>
                </label>
                <input
                  id="complete-lf-ext-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={12}
                  value={claimerPhone}
                  disabled={isBusy}
                  onChange={(e) => {
                    setClaimerPhone(e.target.value);
                    if (fieldErrors.claimerPhone) {
                      setFieldErrors((prev) => ({ ...prev, claimerPhone: "" }));
                    }
                  }}
                  placeholder="เช่น 0898765432"
                  className={cn(
                    INPUT_CLASS,
                    fieldErrors.claimerPhone && "ring-2 ring-lotus-pink",
                  )}
                />
                {fieldErrors.claimerPhone ? (
                  <p className="text-[13px] font-medium text-lotus-pink">
                    {fieldErrors.claimerPhone}
                  </p>
                ) : null}
              </div>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-[6px] bg-deep-ocean/80 p-3 text-[14px] leading-[1.5] text-white">
                <input
                  type="checkbox"
                  checked={phoneVerified}
                  disabled={isBusy}
                  onChange={(e) => {
                    setPhoneVerified(e.target.checked);
                    if (fieldErrors.phoneVerified) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        phoneVerified: "",
                      }));
                    }
                  }}
                  className="mt-1 size-4 shrink-0 accent-lotus-pink"
                />
                <span>
                  ยืนยันว่า Staff
                  ได้โทรตรวจสอบเบอร์โทรศัพท์ของผู้มารับคืนเรียบร้อยแล้ว{" "}
                  <span className="text-lotus-pink">*</span>
                </span>
              </label>
              {fieldErrors.phoneVerified ? (
                <p className="text-[13px] font-medium text-lotus-pink">
                  {fieldErrors.phoneVerified}
                </p>
              ) : null}
            </>
          )}

          {/* Handover Evidence Image (Required) */}
          <div className="flex flex-col gap-1">
            <span className="flex items-center gap-1 text-[16px] leading-[1.6] font-bold text-white">
              <span>รูปหลักฐานการส่งมอบคืน</span>
              <span className="text-lotus-pink">*</span>
            </span>
            <AdminImageDropzone
              file={evidenceFile}
              onFileChange={(file) => {
                setEvidenceFile(file);
                if (fieldErrors.evidence)
                  setFieldErrors((prev) => ({ ...prev, evidence: "" }));
              }}
              onValidationError={(msg) =>
                setFieldErrors((prev) => ({ ...prev, evidence: msg }))
              }
              disabled={isBusy}
              isUploading={uploadImage.isPending}
              error={fieldErrors.evidence}
            />
          </div>

          <div className="mt-2 grid w-full grid-cols-2 gap-3 sm:gap-4">
            <button
              type="button"
              disabled={isBusy}
              onClick={onClose}
              className="relative flex h-[48px] w-full cursor-pointer items-center justify-center bg-white px-2.5 py-2.5 text-[15px] leading-[1.2] font-bold tracking-[0.1px] whitespace-nowrap text-deep-ocean shadow-[0_3px_0_0_var(--color-deep-ocean),0_-3px_0_0_var(--color-deep-ocean),3px_0_0_0_var(--color-deep-ocean),-3px_0_0_0_var(--color-deep-ocean),inset_-6px_0_0_0_var(--color-dreamy-sky),inset_0_-6px_0_0_var(--color-dreamy-sky)] transition-[transform,filter] duration-150 hover:brightness-105 active:translate-y-0.5 disabled:opacity-60 min-[400px]:text-[17px] sm:h-[56px] sm:px-6 sm:py-3 sm:text-[20px] sm:shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-8px_0_0_0_var(--color-dreamy-sky),inset_0_-8px_0_0_var(--color-dreamy-sky)]"
            >
              ยกเลิก
            </button>

            <button
              type="submit"
              disabled={isBusy}
              className="relative flex h-[48px] w-full cursor-pointer items-center justify-center gap-1.5 bg-lotus-pink px-2.5 py-2.5 text-[15px] leading-[1.2] font-bold tracking-[0.1px] whitespace-nowrap text-white shadow-[0_3px_0_0_var(--color-deep-ocean),0_-3px_0_0_var(--color-deep-ocean),3px_0_0_0_var(--color-deep-ocean),-3px_0_0_0_var(--color-deep-ocean),inset_-6px_0_0_0_var(--color-lotus-pink-shadow),inset_0_-6px_0_0_var(--color-lotus-pink-shadow)] transition-[transform,filter] duration-150 hover:brightness-105 active:translate-y-0.5 disabled:opacity-60 min-[400px]:text-[17px] sm:h-[56px] sm:gap-2 sm:px-6 sm:py-3 sm:text-[20px] sm:shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-8px_0_0_0_var(--color-lotus-pink-shadow),inset_0_-8px_0_0_var(--color-lotus-pink-shadow)]"
            >
              {isBusy ? (
                <>
                  <Loader2 className="size-4 shrink-0 animate-spin sm:size-5" aria-hidden="true" />
                  <span>กำลังปิดเคส...</span>
                </>
              ) : (
                "ยืนยันปิดเคส"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Completed Case Read-Only Detail Modal (Done Tab)                        */
/* -------------------------------------------------------------------------- */

export interface AdminDoneDetailModalProps {
  item: AdminLostFoundItem | null;
  onClose: () => void;
  onDeleted: () => void;
}

export function AdminDoneDetailModal(props: AdminDoneDetailModalProps) {
  if (!props.item) return null;
  return (
    <AdminDoneDetailModalInner
      key={props.item.id}
      item={props.item}
      onClose={props.onClose}
      onDeleted={props.onDeleted}
    />
  );
}

function AdminDoneDetailModalInner({
  item,
  onClose,
  onDeleted,
}: Omit<AdminDoneDetailModalProps, "item"> & { item: AdminLostFoundItem }) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [evidenceLoadError, setEvidenceLoadError] = useState(false);
  const deleteItem = useDeleteLostFoundItem();
  const detailQuery = useAdminLostFoundItem(item.id);

  const displayItem = detailQuery.data ?? item;
  const hasClaimEvidencePath = Boolean(displayItem.claim_evidence_image_path);
  const claimEvidenceUrl = detailQuery.data?.claim_evidence_image_url ?? null;

  useModalEscape(true, onClose, deleteItem.isPending);

  function handleRetryEvidence() {
    setEvidenceLoadError(false);
    void detailQuery.refetch();
  }

  async function handleDelete() {
    if (deleteItem.isPending) return;
    try {
      await deleteItem.mutateAsync(item.id);
      toast.success("ลบรายการเรียบร้อยแล้ว");
      onDeleted();
    } catch (error) {
      toast.error(
        getLostFoundErrorMessage(
          error,
          "ลบรายการไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
        ),
      );
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-done-modal-title"
      className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-deep-ocean/75 px-3 py-4 backdrop-blur-[4px] sm:p-4"
      onClick={() => {
        if (!deleteItem.isPending) onClose();
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="my-auto flex w-full max-w-[520px] animate-[home-popover-enter_220ms_cubic-bezier(0.22,1,0.36,1)_both] flex-col gap-4 rounded-[16px] border border-white/20 bg-twilight-indigo/95 px-4 py-5 shadow-[0_24px_60px_rgba(10,18,48,0.65)] backdrop-blur-md motion-reduce:animate-none sm:px-6 sm:py-7"
      >
        <div className="flex items-center justify-between gap-2">
          <h3
            id="admin-done-modal-title"
            className="min-w-0 text-[17px] leading-[1.2] font-bold tracking-[0.1px] text-white sm:text-[20px]"
          >
            รายละเอียดเคสที่ปิดแล้ว
          </h3>
          <button
            type="button"
            disabled={deleteItem.isPending}
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <span className="text-[13px] font-bold text-dreamy-sky">
              รูปภาพสิ่งของ
            </span>
            <div className="relative aspect-square w-full overflow-hidden rounded-[8px] bg-deep-ocean">
              {displayItem.image_url ? (
                <Image
                  src={displayItem.image_url}
                  alt={displayItem.name}
                  fill
                  unoptimized
                  className="object-cover"
                />
              ) : (
                <div className="flex size-full items-center justify-center text-[13px] text-dreamy-sky/70">
                  ไม่มีรูปภาพ
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-[13px] font-bold text-dreamy-sky">
              หลักฐานการส่งมอบคืน
            </span>
            <div className="relative aspect-square w-full overflow-hidden rounded-[8px] bg-deep-ocean">
              {!hasClaimEvidencePath ? (
                <div className="flex size-full items-center justify-center text-[13px] text-dreamy-sky/70">
                  ไม่มีรูปภาพหลักฐาน
                </div>
              ) : detailQuery.isPending || detailQuery.isFetching ? (
                <div className="flex size-full flex-col items-center justify-center gap-2 px-3 text-center text-[13px] text-dreamy-sky">
                  <Loader2 className="size-6 animate-spin text-lotus-pink" aria-hidden="true" />
                  <span>กำลังโหลดรูปหลักฐาน...</span>
                </div>
              ) : detailQuery.isError || !claimEvidenceUrl || evidenceLoadError ? (
                <div className="flex size-full flex-col items-center justify-center gap-2.5 px-3 text-center text-[13px] text-dreamy-sky">
                  <span>ไม่สามารถโหลดรูปหลักฐานได้</span>
                  <button
                    type="button"
                    onClick={handleRetryEvidence}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] bg-azure-blue px-3 py-1.5 text-[12px] font-bold text-white transition-[filter] hover:brightness-110"
                  >
                    <RefreshCw className="size-3.5" aria-hidden="true" />
                    <span>โหลดใหม่</span>
                  </button>
                </div>
              ) : (
                <Image
                  key={claimEvidenceUrl}
                  src={claimEvidenceUrl}
                  alt="หลักฐานการส่งมอบคืน"
                  fill
                  unoptimized
                  className="object-cover"
                  onError={() => setEvidenceLoadError(true)}
                />
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 rounded-[8px] bg-deep-ocean/90 p-3 text-[14px] break-words text-white sm:p-4">
          <p className="text-[18px] font-bold">{displayItem.name}</p>
          <p className="text-dreamy-sky">
            ประเภท:{" "}
            <span className="text-white">
              {displayItem.type === "lost" ? "ของหาย" : "เจอของ"}
            </span>
            {" · "}
            เวลาแจ้ง:{" "}
            <span className="text-white">
              {formatBangkokTimeWithUnit(displayItem.occurred_at)}
            </span>
            {" · "}
            ปิดเคส:{" "}
            <span className="text-white">
              {formatBangkokTimeWithUnit(displayItem.completed_at ?? displayItem.updated_at)}
            </span>
          </p>

          {displayItem.location ? (
            <p className="text-dreamy-sky">
              สถานที่พบล่าสุด:{" "}
              <span className="text-white">{displayItem.location}</span>
            </p>
          ) : null}

          {displayItem.description ? (
            <p className="text-dreamy-sky">
              รายละเอียด: <span className="text-white">{displayItem.description}</span>
            </p>
          ) : null}

          {displayItem.reporter_nickname || displayItem.reporter_phone ? (
            <p className="text-dreamy-sky">
              ผู้แจ้ง:{" "}
              <span className="text-white">
                {displayItem.reporter_nickname ?? "-"}
                {displayItem.reporter_phone ? ` (${displayItem.reporter_phone})` : ""}
              </span>
            </p>
          ) : null}

          <div className="mt-1 border-t border-white/15 pt-2">
            <p className="font-bold text-lotus-pink">ข้อมูลผู้รับคืน</p>
            {displayItem.claimer_type === "participant" ? (
              <p className="text-white">
                ผู้ร่วมงาน: @{displayItem.claimer_username ?? "-"}
                {displayItem.claimer_name ? ` (${displayItem.claimer_name})` : ""}
              </p>
            ) : (
              <p className="text-white">
                บุคคลภายนอก: {displayItem.claimer_name ?? "-"}{" "}
                {displayItem.claimer_phone ? `· ${displayItem.claimer_phone}` : ""}
                {displayItem.claimer_phone_verified ? " (โทรยืนยันแล้ว)" : ""}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          {confirmDelete ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={deleteItem.isPending}
                onClick={() => setConfirmDelete(false)}
                className="cursor-pointer rounded-[4px] bg-white/10 px-3 py-1.5 text-[13px] font-bold text-white hover:bg-white/20"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                disabled={deleteItem.isPending}
                onClick={() => void handleDelete()}
                className="inline-flex cursor-pointer items-center gap-1 rounded-[4px] bg-deep-coral px-3 py-1.5 text-[13px] font-bold text-white hover:brightness-110 disabled:opacity-60"
              >
                {deleteItem.isPending ? (
                  <Loader2
                    className="size-3.5 animate-spin"
                    aria-hidden="true"
                  />
                ) : null}
                <span>ยืนยันลบ</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-medium text-dreamy-sky/80 transition-colors hover:text-lotus-pink"
            >
              <Trash2 className="size-4" aria-hidden="true" />
              <span>ลบรายการ</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="relative flex h-[44px] cursor-pointer items-center justify-center bg-white px-6 text-[16px] font-bold text-deep-ocean shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-6px_0_0_0_var(--color-dreamy-sky),inset_0_-6px_0_0_var(--color-dreamy-sky)] transition-[filter,transform] hover:brightness-105 active:translate-y-0.5"
          >
            ปิด
          </button>
        </div>
      </div>
    </div>
  );
}
