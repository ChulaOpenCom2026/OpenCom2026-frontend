import Image from "next/image";

/**
 * Sponsors footer section (Figma node 611:9940).
 * Positioned so its decorative ocean wave borders extend behind the content card above it;
 * the parent `<main>` should apply `overflow-hidden` to clip the waves cleanly to the viewport.
 */
export function SponsorsSection() {
  return (
    <section
      aria-label="สนับสนุนโดย"
      className="relative z-10 h-[408px] w-full max-w-[402px] shrink-0"
    >
      {/* Decorative layered wave borders (Figma node 611:9941) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 h-full w-[402px] -translate-x-1/2"
      >
        <div className="absolute top-[-462px] left-[-331px] flex h-[1042.905px] w-[1045.502px] items-center justify-center">
          <div className="flex-none rotate-[-48.5deg]">
            <div className="relative h-[754.785px] w-[724.703px]">
              <Image
                src="/images/sponsors/border-wave-1.png"
                alt=""
                fill
                sizes="725px"
                className="object-cover"
              />
            </div>
          </div>
        </div>

        <div className="absolute top-[-349px] left-[-292px] flex h-[951.341px] w-[966.94px] items-center justify-center">
          <div className="flex-none rotate-[-143.63deg]">
            <div className="relative h-[649.219px] w-[722.739px] overflow-hidden">
              <Image
                src="/images/sponsors/border-wave-2.png"
                alt=""
                fill
                sizes="723px"
                className="object-fill"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Curved "สนับสนุนโดย" heading + Sponsor logos (Figma node 611:9944) */}
      <div className="relative z-10 mx-auto flex w-[306px] max-w-[calc(100%-48px)] flex-col items-center pt-[64px]">
        <h2 className="sr-only">สนับสนุนโดย</h2>
        <svg
          aria-hidden="true"
          viewBox="0 0 180 54"
          width={180}
          height={54}
          className="h-[54px] w-[180px] overflow-visible"
        >
          <defs>
            <path id="sponsors-heading-curve" d="M 10 22 Q 90 48 170 24" />
          </defs>
          <text
            fill="#ffffff"
            className="font-sans text-[24px] font-bold tracking-[0.24px]"
          >
            <textPath
              href="#sponsors-heading-curve"
              startOffset="50%"
              textAnchor="middle"
            >
              สนับสนุนโดย
            </textPath>
          </text>
        </svg>

        <div className="mt-[52px] flex w-full flex-col items-center gap-8">
          <div className="flex w-full items-center justify-center gap-8">
            <div className="relative h-[118px] w-[74px] shrink-0">
              <Image
                src="/images/sponsors/major-cineplex.png"
                alt="Major Cineplex"
                width={74}
                height={118}
                className="block h-[118px] w-[74px] object-cover"
              />
            </div>
            <div className="relative h-[118px] w-[200px] shrink-0">
              <Image
                src="/images/sponsors/bright-hair-studio.png"
                alt="Bright Hair Studio"
                width={200}
                height={118}
                className="block h-[118px] w-[200px] object-cover"
              />
            </div>
          </div>

          <div className="relative h-[62px] w-[200px] shrink-0">
            <Image
              src="/images/sponsors/escape-room.png"
              alt="EscapeRoom Thailand"
              width={200}
              height={62}
              className="block h-[62px] w-[200px] object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
