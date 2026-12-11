import { LostFoundLoadingScreen } from "@/features/lost-found/components/lost-found-loading";

export default function LostFoundDetailLoading() {
  return (
    <LostFoundLoadingScreen
      backgroundSrc="/images/lost-found/detail-bg.png"
      label="กำลังโหลดรายละเอียดสิ่งของ..."
    />
  );
}
