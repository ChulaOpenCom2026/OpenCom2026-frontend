"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import type {
  IDetectedBarcode,
  IScannerComponents,
  IScannerError,
  IScannerProps,
  IScannerStyles,
} from "@yudiel/react-qr-scanner";
import { Loader2 } from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  MODAL_BACKDROP_CLASS,
  MODAL_VIEWPORT_CLASS,
  MODAL_WINDOW_CLASS,
} from "@/features/qa/components/qa-modals";
import { API_BASE_URL } from "@/lib/api";
import { resolveWorkshopQrTarget } from "../utils";

const QrScanner = dynamic(
  () => import("@yudiel/react-qr-scanner").then((mod) => mod.Scanner),
  {
    ssr: false,
    loading: () => (
      <div className="flex size-full flex-col items-center justify-center gap-2 bg-deep-midnight text-white">
        <Loader2 className="size-8 animate-spin text-dreamy-sky" aria-hidden />
        <span className="text-[14px] font-light">กำลังเปิดกล้อง...</span>
      </div>
    ),
  },
);

const SCANNER_FORMATS: NonNullable<IScannerProps["formats"]> = ["qr_code"];

const SCANNER_CONSTRAINTS: MediaTrackConstraints = {
  facingMode: "environment",
};

const SCANNER_COMPONENTS: IScannerComponents = {
  finder: true,
  torch: false,
  onOff: false,
  zoom: false,
};

const SCANNER_STYLES: IScannerStyles = {
  container: {
    width: "100%",
    height: "100%",
    aspectRatio: "1 / 1",
  },
  video: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
};

function toThaiCameraError(error: IScannerError): string {
  switch (error.kind) {
    case "permission-denied":
      return "ไม่ได้รับอนุญาตให้เข้าถึงกล้อง กรุณาเปิดสิทธิ์การใช้กล้องในการตั้งค่าเบราว์เซอร์";
    case "no-camera":
      return "ไม่พบกล้องบนอุปกรณ์นี้";
    case "in-use":
      return "กล้องกำลังถูกใช้งานโดยแอปอื่นอยู่ กรุณาปิดแอปอื่นแล้วลองใหม่";
    case "insecure-context":
      return "ไม่สามารถเปิดกล้องผ่าน HTTP ได้ กรุณาใช้งานผ่าน HTTPS";
    case "unsupported":
      return "เบราว์เซอร์นี้ไม่รองรับการสแกน QR ผ่านกล้อง";
    default:
      return "ไม่สามารถเปิดกล้องได้ กรุณาลองใหม่อีกครั้ง";
  }
}

interface WorkshopQrScannerBodyProps {
  onClose: () => void;
}

function WorkshopQrScannerBody({ onClose }: WorkshopQrScannerBodyProps) {
  const router = useRouter();
  const hasRedirectedRef = useRef(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [invalidMessage, setInvalidMessage] = useState<string | null>(null);

  function handleScan(detectedCodes: IDetectedBarcode[]) {
    if (hasRedirectedRef.current || detectedCodes.length === 0) {
      return;
    }

    const allowedOrigins = [
      API_BASE_URL,
      process.env.NEXT_PUBLIC_SITE_URL ?? "",
    ].filter(Boolean);

    for (const code of detectedCodes) {
      const target = resolveWorkshopQrTarget(
        code.rawValue,
        window.location.origin,
        allowedOrigins,
      );
      if (target) {
        hasRedirectedRef.current = true;
        setInvalidMessage(null);
        setIsRedirecting(true);
        onClose();
        if (target.type === "internal") {
          router.push(target.path);
        } else {
          window.location.assign(target.url);
        }
        return;
      }
    }

    setInvalidMessage("QR Code นี้ไม่ใช่ลิงก์ของงาน OpenCom 2026 กรุณาสแกนใหม่");
  }

  function handleError(error: IScannerError) {
    setCameraError(toThaiCameraError(error));
  }

  return (
    <>
      <div className="relative aspect-square w-full overflow-hidden bg-deep-midnight">
        {cameraError ? (
          <div className="flex size-full flex-col items-center justify-center gap-3 p-5 text-center text-white">
            <Image
              src="/images/qa/triangle-alert.svg"
              alt=""
              width={48}
              height={48}
              unoptimized
              className="block shrink-0"
            />
            <p className="text-[14px] leading-[1.6] font-light">{cameraError}</p>
          </div>
        ) : (
          <QrScanner
            onScan={handleScan}
            onError={handleError}
            formats={SCANNER_FORMATS}
            constraints={SCANNER_CONSTRAINTS}
            components={SCANNER_COMPONENTS}
            styles={SCANNER_STYLES}
            paused={isRedirecting}
            sound={false}
          />
        )}
      </div>

      <DialogPrimitive.Description
        role={invalidMessage ? "alert" : undefined}
        className={
          invalidMessage
            ? "text-center text-[14px] leading-[1.5] font-medium text-deep-coral"
            : "text-center text-[14px] leading-[1.5] font-light text-twilight-indigo"
        }
      >
        {invalidMessage ?? "ส่องกล้องไปที่ QR Code บนโต๊ะลงทะเบียน Workshop"}
      </DialogPrimitive.Description>
    </>
  );
}

export interface WorkshopQrScannerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function WorkshopQrScannerModal({
  open,
  onOpenChange,
}: WorkshopQrScannerModalProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className={MODAL_BACKDROP_CLASS} />
        <DialogPrimitive.Viewport className={MODAL_VIEWPORT_CLASS}>
          <DialogPrimitive.Popup className={MODAL_WINDOW_CLASS}>
            <div className="flex w-full items-center justify-between">
              <DialogPrimitive.Title className="font-display text-[32px] leading-[1.2] font-bold tracking-[0.48px] text-white">
                Scan QR
              </DialogPrimitive.Title>
              <DialogPrimitive.Close
                aria-label="ปิดหน้าต่าง"
                className="flex size-8 shrink-0 cursor-pointer items-center justify-center transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:rotate-90 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-90 motion-reduce:transition-none"
              >
                <Image
                  src="/images/qa/modal-close.svg"
                  alt=""
                  width={32}
                  height={32}
                  unoptimized
                  className="block shrink-0"
                />
              </DialogPrimitive.Close>
            </div>

            <div className="flex w-full flex-col items-center justify-center gap-3 bg-white p-3">
              {open ? (
                <WorkshopQrScannerBody onClose={() => onOpenChange(false)} />
              ) : (
                <div className="aspect-square w-full bg-deep-midnight" />
              )}
            </div>
          </DialogPrimitive.Popup>
        </DialogPrimitive.Viewport>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
