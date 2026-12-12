export type InDevelopmentPageKey =
  | "qa"
  | "workshop"
  | "map"
  | "myTicket"
  | "lostFound";

export interface InDevelopmentPageConfig {
  /** Display heading rendered in the Baloo 2 display font. */
  title: string;
  /** Friendly Thai description tailored to the page. */
  description: string;
  /** Navbar icon asset path representing this page. */
  iconSrc: string;
}

/**
 * Toggle each page's "In Development" gate on (`true`) or off (`false`).
 * Set a page flag to `false` once that page is ready to go live.
 */
export const IN_DEVELOPMENT_PAGES: Record<InDevelopmentPageKey, boolean> = {
  qa: false,
  workshop: false,
  map: false,
  myTicket: false,
  lostFound: false,
};

export const IN_DEVELOPMENT_PAGE_META: Record<
  InDevelopmentPageKey,
  InDevelopmentPageConfig
> = {
  qa: {
    title: "Q&A Session",
    description:
      "ระบบเข้าคิวถาม-ตอบตัวต่อตัวกับรุ่นพี่วิศวะคอม จุฬาฯ กำลังอยู่ในระหว่างการพัฒนา อดใจรออีกนิดนะ!",
    iconSrc: "/images/navbar/qa-active.svg",
  },
  workshop: {
    title: "Workshop",
    description:
      "หน้ารายละเอียดและการลงทะเบียน Workshop กิจกรรมลงมือทำกำลังอยู่ในระหว่างการพัฒนา เร็ว ๆ นี้เจอกันแน่นอน!",
    iconSrc: "/images/navbar/workshop-active.svg",
  },
  map: {
    title: "Event Map",
    description:
      "แผนที่ภายในงานและจุดจัดกิจกรรมทั้งหมดของ OpenCom CU 2026 กำลังอยู่ในระหว่างการพัฒนา",
    iconSrc: "/images/navbar/map-active.svg",
  },
  myTicket: {
    title: "My Ticket",
    description:
      "หน้าดูบัตรเข้าร่วมงาน บัตรคิว Q&A และรอบ Workshop ของคุณกำลังอยู่ในระหว่างการพัฒนา",
    iconSrc: "/images/navbar/ticket-active.svg",
  },
  lostFound: {
    title: "Lost & Found",
    description:
      "ระบบประกาศของหายและเก็บของได้ภายในงาน OpenCom CU 2026 กำลังอยู่ในระหว่างการพัฒนา อดใจรออีกนิดนะ!",
    iconSrc: "/images/lost-found/search.svg",
  },
};

export const DEFAULT_IN_DEVELOPMENT_META: InDevelopmentPageConfig = {
  title: "Coming Soon",
  description:
    "หน้านี้กำลังอยู่ในระหว่างการพัฒนา เตรียมพบกันในงาน OpenCom CU 2026 เร็ว ๆ นี้!",
  iconSrc: "/images/navbar/workshop-active.svg",
};

export function isPageInDevelopment(page: InDevelopmentPageKey): boolean {
  return IN_DEVELOPMENT_PAGES[page];
}
