import { LocationPhoto } from "./location-photo";
import styles from "./event-map.module.css";

const activities = [
  { name: "Showcase", location: "ใต้ตึก 100 ปี", photo: "showcase" },
  { name: "Stage", location: "ชั้น 2 201A", photo: "stage" },
  { name: "Q&A", location: "ชั้น 4 402, 403", photo: "qa" },
  { name: "Workshop", location: "ชั้น 5 501, 502, 503, 504", photo: "workshop" },
];

export function ZoneDetails() {
  return (
    <section aria-labelledby="building-title" className={styles.sheet}>
      <div className={styles.sheetBody}>
        <h2 id="building-title" className="mb-6 rotate-[5deg] text-center text-[32px] leading-tight font-bold text-deep-midnight">
          อาคารวิศวฯ 100 ปี
        </h2>
        <LocationPhoto src="/images/event-map/entrance.webp" alt="ทางเข้าอาคารวิศวฯ 100 ปี" width={280} height={210} className="mx-auto w-[70%]" />
        <div className={styles.activities}>
          {activities.map(({ name, location, photo }) => (
            <figure className={styles.activity} key={name}>
              <figcaption>
                <h3 className="font-display text-2xl font-bold">{name}</h3>
                <span className="text-sm font-light">{location}</span>
              </figcaption>
              <LocationPhoto src={`/images/event-map/${photo}.webp`} alt={`พื้นที่จัดกิจกรรม ${name}`} width={248} height={140} />
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
