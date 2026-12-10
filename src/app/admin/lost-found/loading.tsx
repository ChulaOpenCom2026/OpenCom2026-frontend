import { LostFoundLoadingScreen } from "@/features/lost-found/components/lost-found-loading";

export default function AdminLostFoundLoading() {
  return (
    <LostFoundLoadingScreen
      backgroundSrc="/images/admin/lost-found-bg.png"
      label="กำลังโหลดหน้าจัดการ Lost & Found..."
    />
  );
}
