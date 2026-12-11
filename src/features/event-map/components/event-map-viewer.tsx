import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { EventMapFrame } from "./event-map-frame";
import { ScrollReveal } from "./scroll-reveal";
import { ZoneDetails } from "./zone-details";
import styles from "./event-map.module.css";

const buildingHref = "/event-map/100-years";
const imageDir = "/images/event-map";

export function EventMapViewer({ showDetails = false }: { showDetails?: boolean }) {
  return (
    <EventMapFrame backHref={showDetails ? "/event-map" : "/"}>
      <main className="mx-auto w-full max-w-[402px]">
        <h1 className="mt-4 animate-[home-section-enter_500ms_cubic-bezier(0.22,1,0.36,1)_60ms_both] text-center font-display text-5xl leading-[1.2] font-bold tracking-[0.02em] motion-reduce:animate-none">
          Map
        </h1>

        <div
          className={cn(
            showDetails ? styles.mapPreview : styles.mapOverview,
            showDetails
              ? "animate-[home-section-enter_440ms_cubic-bezier(0.22,1,0.36,1)_100ms_both] motion-reduce:animate-none"
              : "animate-[home-card-enter_520ms_cubic-bezier(0.22,1,0.36,1)_140ms_both] will-change-transform motion-reduce:animate-none"
          )}
        >
          <div className="relative">
            <Image
              src={imageDir + "/campus-map.png"}
              width={386}
              height={254}
              priority
              unoptimized
              alt={showDetails ? "" : "ผังคณะวิศวกรรมศาสตร์ ตึก 100 ปีอยู่ทางขวาของตึก 2"}
              className="h-auto w-full"
            />
            {!showDetails && (
              <Link
                href={buildingHref}
                className={styles.building}
                aria-label="ดูรายละเอียดกิจกรรมในตึก 100 ปี"
              >
                <span>ตึก 100 ปี</span>
              </Link>
            )}
          </div>
        </div>

        {showDetails ? (
          <ZoneDetails />
        ) : (
          <>
            <div className="animate-[landing-fade-up_480ms_cubic-bezier(0.22,1,0.36,1)_240ms_both] motion-reduce:animate-none">
              <Link
                href={buildingHref}
                className="mx-6 mt-3 flex items-center gap-2 text-base leading-relaxed font-bold transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:underline active:translate-y-0.5 motion-reduce:transition-none"
              >
                <Image
                  src={imageDir + "/tap.png"}
                  alt=""
                  width={23}
                  height={21}
                  className={styles.tapIcon}
                />
                แตะบนตึก 100 ปีเพื่อดูรายละเอียดกิจกรรม
              </Link>
            </div>
            <section
              aria-labelledby="floor-title"
              className="mx-auto mt-8 w-[calc(100%-48px)] max-w-[354px]"
            >
              <ScrollReveal>
                <h2
                  id="floor-title"
                  className="mb-2 text-center text-[32px] leading-tight font-bold"
                >
                  ตึก 100 ปี
                </h2>
              </ScrollReveal>
              <ScrollReveal
                delayMs={90}
                animationClassName="animate-[home-card-enter_560ms_cubic-bezier(0.22,1,0.36,1)_both]"
              >
                <Image
                  src={imageDir + "/floor-plan.png"}
                  alt="ผังตึก 100 ปี โซน Showcase Session บูธ 1 ถึง 5 บูธ 6 และ 7 ฝั่งลิฟต์ และทางออกไปลานอินทาเนีย"
                  width={803}
                  height={550}
                  unoptimized
                  className="h-auto w-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 motion-reduce:transition-none"
                />
              </ScrollReveal>
            </section>
            <section
              aria-labelledby="intania-title"
              className="mx-auto mt-8 w-[calc(100%-48px)] max-w-[354px]"
            >
              <ScrollReveal>
                <h2
                  id="intania-title"
                  className="mb-2 text-center text-[32px] leading-tight font-bold"
                >
                  ลานอินทาเนีย
                </h2>
              </ScrollReveal>
              <ScrollReveal
                delayMs={90}
                animationClassName="animate-[home-card-enter_560ms_cubic-bezier(0.22,1,0.36,1)_both]"
              >
                <Image
                  src={imageDir + "/lan-intania.png"}
                  alt="ผังลานอินทาเนีย จุดพักรอ Workshop ที่นั่งที่มีหลังคา บูธ 1 และ 2 และทางไปตึกวิศวฯ 100 ปี"
                  width={796}
                  height={550}
                  unoptimized
                  className="h-auto w-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 motion-reduce:transition-none"
                />
              </ScrollReveal>
            </section>
          </>
        )}
      </main>
    </EventMapFrame>
  );
}
