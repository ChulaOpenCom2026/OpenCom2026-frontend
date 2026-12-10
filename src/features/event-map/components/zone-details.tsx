"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { LocationPhoto } from "./location-photo";
import styles from "./event-map.module.css";

const activities = [
  { name: "Showcase", location: "ใต้ตึก 100 ปี", photo: "showcase" },
  { name: "Stage", location: "ชั้น 2 201A", photo: "stage" },
  { name: "Q&A", location: "ชั้น 4 402, 403", photo: "qa" },
  { name: "Workshop", location: "ชั้น 5 501, 502, 503, 504", photo: "workshop" },
] as const;

function ZoneActivityFigure({
  name,
  location,
  photo,
}: (typeof activities)[number]) {
  const figureRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const node = figureRef.current;
    if (!node || isVisible) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.14, rootMargin: "0px 0px -24px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [isVisible]);

  return (
    <figure ref={figureRef} className={styles.activity}>
      <figcaption
        className={cn(
          "will-change-transform",
          isVisible
            ? "animate-[home-section-enter_500ms_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none"
            : "opacity-0 motion-reduce:opacity-100"
        )}
      >
        <h3 className="font-display text-2xl font-bold">{name}</h3>
        <span className="text-sm font-light">{location}</span>
      </figcaption>
      <div
        className={cn(
          "will-change-transform",
          isVisible
            ? "animate-[home-card-enter_540ms_cubic-bezier(0.22,1,0.36,1)_90ms_both] motion-reduce:animate-none"
            : "opacity-0 motion-reduce:opacity-100"
        )}
      >
        <LocationPhoto
          src={`/images/event-map/${photo}.webp`}
          alt={`พื้นที่จัดกิจกรรม ${name}`}
          width={248}
          height={140}
        />
      </div>
    </figure>
  );
}

export function ZoneDetails() {
  return (
    <section aria-labelledby="building-title" className={styles.sheet}>
      <div className={styles.sheetBody}>
        <div className="animate-[home-section-enter_520ms_cubic-bezier(0.22,1,0.36,1)_180ms_both] motion-reduce:animate-none">
          <h2
            id="building-title"
            className="mb-6 rotate-[5deg] text-center text-[32px] leading-tight font-bold text-deep-midnight"
          >
            อาคารวิศวฯ 100 ปี
          </h2>
        </div>

        <div className="animate-[home-card-enter_560ms_cubic-bezier(0.22,1,0.36,1)_260ms_both] will-change-transform motion-reduce:animate-none">
          <LocationPhoto
            src="/images/event-map/entrance.webp"
            alt="ทางเข้าอาคารวิศวฯ 100 ปี"
            width={280}
            height={210}
            className="mx-auto w-[70%]"
          />
        </div>

        <div className={styles.activities}>
          {activities.map((activity) => (
            <ZoneActivityFigure key={activity.name} {...activity} />
          ))}
        </div>
      </div>
    </section>
  );
}
