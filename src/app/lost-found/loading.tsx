import { LostFoundLoadingScreen } from "@/features/lost-found/components/lost-found-loading";

export default function LostFoundLoading() {
  return (
    <LostFoundLoadingScreen
      backgroundSrc="/images/landing/background.png"
      label="กำลังโหลดรายการ Lost & Found..."
    />
  );
}
