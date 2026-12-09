"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const INSTAGRAM_URL = "https://www.instagram.com/opencom_cu2026/";
const FACEBOOK_URL = "https://www.facebook.com/OpenComChula";

export interface ContactSectionProps {
  id?: string;
  className?: string;
}

/**
 * Contact / Social Media Links section (Figma 574:1628 / 611:4697).
 * Motion choreography follows the Landing page specification (491:2096)
 * with interactive hover/pressed mascot glow & lift (576:1653, 576:1792).
 */
export function ContactSection({ id = "contact-section", className }: ContactSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || isVisible) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [isVisible]);

  return (
    <section
      ref={sectionRef}
      id={id}
      aria-label="ช่องทางการติดต่อ OpenCom CU 2026"
      className={cn(
        "relative z-20 mx-auto h-[596px] w-full max-w-[402px] shrink-0 scroll-mt-24 select-none",
        className
      )}
    >
      {/* 441.025px canvas centered over the 402px column so corals bleed softly past the viewport edges */}
      <div className="relative left-1/2 h-[595.1px] w-[441.025px] -translate-x-1/2 origin-top max-[380px]:scale-[0.92] max-[345px]:scale-[0.84]">
        {/* Top row: Instagram mascot + Pink coral (opencom_cu2026) + Decorative jellyfish & bubble */}
        <div className="absolute top-0 left-[47.13px] h-[291.1px] w-[393.9px]">
          {/* Instagram Link (Figma 574:1638 + Contact / Instagram feedback 576:1653) */}
          <div
            className={cn(
              "absolute top-0 left-0 h-[192px] w-[160px] origin-center will-change-transform",
              isVisible
                ? "animate-[contact-mascot-enter_549ms_cubic-bezier(0.34,1.56,0.64,1)_117ms_both] motion-reduce:animate-none"
                : "opacity-0 motion-reduce:opacity-100"
            )}
          >
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="ติดต่อผ่าน Instagram @opencom_cu2026"
              className="group relative block size-full animate-[contact-ig-bob_3.2s_ease-in-out_infinite] rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lotus-pink motion-reduce:animate-none"
            >
              {/* Social glow (Hover / Pressed state) */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-[112px] left-[37px] size-[80px] rounded-[13.333px] bg-lotus-pink opacity-0 blur-[6.5px] transition-opacity duration-300 ease-out group-hover:opacity-[0.38] group-focus-visible:opacity-[0.38] group-active:opacity-[0.48] motion-reduce:transition-none"
              />
              {/* Instagram Icon (80x80) */}
              <span className="pointer-events-none absolute top-[112px] left-[37px] block size-[80px] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] group-active:scale-[0.97] motion-reduce:transition-none">
                <Image
                  src="/images/contact/instagram-icon.svg"
                  alt=""
                  width={80}
                  height={80}
                  unoptimized
                  className="block shrink-0"
                />
              </span>
              {/* Octopus mascot — GPU-composited scale & lift on hover/press */}
              <span className="pointer-events-none absolute top-0 left-0 block size-[160px] origin-center will-change-transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-[6px] group-hover:scale-[1.05] group-focus-visible:-translate-y-[6px] group-focus-visible:scale-[1.05] group-active:-translate-y-[4px] group-active:scale-[1.03] motion-reduce:transition-none">
                <Image
                  src="/images/contact/octopus-mascot.png"
                  alt=""
                  fill
                  unoptimized
                  className="object-cover"
                />
              </span>
            </a>
          </div>

          {/* Pink Coral + Handle (Figma 574:1641) */}
          <div
            className={cn(
              "absolute top-0 left-[168px] h-[288px] w-[225.9px] will-change-transform",
              isVisible
                ? "animate-[contact-coral-right-in_648ms_cubic-bezier(0.34,1.56,0.64,1)_both] motion-reduce:animate-none"
                : "opacity-0 motion-reduce:opacity-100"
            )}
          >
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="เปิด Instagram opencom_cu2026"
              className="group relative block size-full origin-[91.362%_50%] animate-[contact-coral-right-sway_5s_ease-in-out_infinite] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lotus-pink motion-reduce:animate-none"
            >
              <div className="pointer-events-none absolute top-0 left-0 flex h-[288px] w-[225.769px] items-center justify-center">
                <div className="flex-none -rotate-90">
                  <div className="relative h-[225.769px] w-[288px]">
                    <Image
                      src="/images/contact/coral-pink.png"
                      alt=""
                      fill
                      unoptimized
                      className="object-cover transition-transform duration-200 group-hover:scale-[1.02] motion-reduce:transition-none"
                    />
                  </div>
                </div>
              </div>
              <span className="absolute top-[119px] left-[3.45px] text-[24px] leading-[1.2] font-bold tracking-[0.24px] whitespace-nowrap text-deep-ocean">
                opencom_cu2026
              </span>
            </a>
          </div>

          {/* Decorative jellyfish + bubble (Figma 574:1644) */}
          <div aria-hidden="true" className="pointer-events-none">
            <div className="absolute top-[162.73px] left-[63.28px] flex size-[128.367px] items-center justify-center">
              <div className="flex-none [transform:matrix(-0.7071068,-0.7071068,-0.7071068,0.7071068,0,0)]">
                <div className="relative h-[101.538px] w-[80px] animate-[contact-jellyfish-drift_4.5s_ease-in-out_infinite] opacity-70 will-change-transform motion-reduce:animate-none">
                  <Image
                    src="/images/contact/jellyfish-deco.png"
                    alt=""
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
            <div className="absolute top-[203px] left-[15px] flex size-[48px] items-center justify-center">
              <div className="flex-none -scale-y-100 rotate-180">
                <div className="relative size-[48px] opacity-70">
                  <Image
                    src="/images/landing/bubble.png"
                    alt=""
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom row: Purple coral (OpenCom Chula) + Facebook jellyfish mascot + Decorative squid */}
        <div className="absolute top-[307.1px] left-0 h-[288px] w-[393px]">
          {/* Purple Coral + Handle (Figma 574:1630) */}
          <div
            className={cn(
              "absolute top-0 left-0 h-[288px] w-[225px] will-change-transform",
              isVisible
                ? "animate-[contact-coral-left-in_648ms_cubic-bezier(0.34,1.56,0.64,1)_both] motion-reduce:animate-none"
                : "opacity-0 motion-reduce:opacity-100"
            )}
          >
            <a
              href={FACEBOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="เปิด Facebook OpenCom Chula"
              className="group relative block size-full origin-[8.672%_50%] animate-[contact-coral-left-sway_5s_ease-in-out_infinite] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-moonlit-lavender motion-reduce:animate-none"
            >
              <div className="pointer-events-none absolute top-0 left-0 flex h-[288px] w-[225px] items-center justify-center">
                <div className="flex-none rotate-90">
                  <div className="relative h-[225px] w-[288px]">
                    <Image
                      src="/images/landing/countdown-octopus.png"
                      alt=""
                      fill
                      unoptimized
                      className="object-cover transition-transform duration-200 group-hover:scale-[1.02] motion-reduce:transition-none"
                    />
                  </div>
                </div>
              </div>
              <span className="absolute top-[123px] left-[31.13px] text-[24px] leading-[1.2] font-bold tracking-[0.24px] whitespace-nowrap text-deep-ocean">
                OpenCom Chula
              </span>
            </a>
          </div>

          {/* Facebook Link (Figma 574:1633 + Contact / Facebook feedback 576:1792) */}
          <div
            className={cn(
              "absolute top-0 left-[233px] size-[160px] origin-center will-change-transform",
              isVisible
                ? "animate-[contact-mascot-enter_549ms_cubic-bezier(0.34,1.56,0.64,1)_117ms_both] motion-reduce:animate-none"
                : "opacity-0 motion-reduce:opacity-100"
            )}
          >
            <a
              href={FACEBOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="ติดต่อผ่าน Facebook OpenCom Chula"
              className="group relative block size-full animate-[contact-fb-bob_3.2s_ease-in-out_infinite] rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-moonlit-lavender motion-reduce:animate-none"
            >
              {/* Social glow (Hover / Pressed state) */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-[80px] left-[36px] size-[80px] rounded-[13.333px] bg-moonlit-lavender opacity-0 blur-[6.5px] transition-opacity duration-300 ease-out group-hover:opacity-[0.38] group-focus-visible:opacity-[0.38] group-active:opacity-[0.48] motion-reduce:transition-none"
              />
              {/* Jellyfish mascot — GPU-composited scale & lift on hover/press */}
              <span className="pointer-events-none absolute top-0 left-0 block size-[160px] origin-center will-change-transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-[6px] group-hover:scale-[1.05] group-focus-visible:-translate-y-[6px] group-focus-visible:scale-[1.05] group-active:-translate-y-[4px] group-active:scale-[1.03] motion-reduce:transition-none">
                <Image
                  src="/images/contact/jellyfish-mascot.png"
                  alt=""
                  fill
                  unoptimized
                  className="object-cover"
                />
              </span>
              {/* Facebook Icon (80x80) */}
              <span className="pointer-events-none absolute top-[80px] left-[36px] block size-[80px] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] group-active:scale-[0.97] motion-reduce:transition-none">
                <Image
                  src="/images/contact/facebook-icon.svg"
                  alt=""
                  width={80}
                  height={80}
                  unoptimized
                  className="block shrink-0"
                />
              </span>
            </a>
          </div>

          {/* Mirrored decorative squid (Figma 574:1636) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[176px] left-[233.13px] flex h-[87px] w-[80px] items-center justify-center"
          >
            <div className="flex-none -scale-x-100">
              <div className="relative h-[87px] w-[80px] animate-[contact-squid-drift_4.5s_ease-in-out_infinite] opacity-70 will-change-transform motion-reduce:animate-none">
                <Image
                  src="/images/landing/squid.png"
                  alt=""
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
