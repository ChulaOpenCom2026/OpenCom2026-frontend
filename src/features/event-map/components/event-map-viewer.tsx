import Image from "next/image";
import Link from "next/link";
import { EventMapFrame } from "./event-map-frame";
import { ZoneDetails } from "./zone-details";
import styles from "./event-map.module.css";

const buildingHref = "/event-map/100-years";
const imageDir = "/images/event-map";

export function EventMapViewer({ showDetails = false }: { showDetails?: boolean }) {
  return (
    <EventMapFrame backHref={showDetails ? "/event-map" : "/"}>
      <main className="mx-auto w-full max-w-[402px]">
        <h1 className="mt-4 text-center font-display text-5xl leading-[1.2] font-bold tracking-[0.02em]">Map</h1>

        <div className={showDetails ? styles.mapPreview : styles.mapOverview}>
          <div className="relative">
            <Image src={imageDir + "/campus-map.png"} width={386} height={254} unoptimized
              alt={showDetails ? "" : "ผังคณะวิศวกรรมศาสตร์ ตึก 100 ปีอยู่ทางขวาของตึก 2"} className="h-auto w-full" />
            {!showDetails && (
              <Link href={buildingHref} className={styles.building} aria-label="ดูรายละเอียดกิจกรรมในตึก 100 ปี">
                <span>ตึก 100 ปี</span>
              </Link>
            )}
          </div>
        </div>

        {showDetails ? <ZoneDetails /> : (
          <>
            <Link href={buildingHref} className="mx-6 mt-3 flex items-center gap-2 text-base leading-relaxed font-bold hover:underline">
              <Image src={imageDir + "/tap.png"} alt="" width={23} height={21} />
              แตะบนตึก 100 ปีเพื่อดูรายละเอียดกิจกรรม
            </Link>
            <section aria-labelledby="floor-title" className="mx-auto mt-8 w-[calc(100%-48px)] max-w-[354px]">
              <h2 id="floor-title" className="mb-2 text-center text-[32px] leading-tight font-bold">ตึก 100 ปี</h2>
              <Image src={imageDir + "/floor-plan.png"} alt="ผังตึก 100 ปี จุดลงทะเบียนและทางขึ้นลิฟต์อยู่ฝั่งซ้าย โซนผลงานส่วนตัว ชมรม กิจกรรม วิชา และ AIS อยู่ฝั่งขวา" width={354} height={327} unoptimized className="h-auto w-full" />
            </section>
          </>
        )}
      </main>
    </EventMapFrame>
  );
}
