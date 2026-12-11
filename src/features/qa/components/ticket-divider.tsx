import Image from "next/image";

export type TicketDividerTone = "white" | "blush";
export type TicketDividerBottomTone = TicketDividerTone | "indigo";

export interface TicketDividerProps {
  tone?: TicketDividerTone;
  bottomTone?: TicketDividerBottomTone;
}

export function TicketDivider({
  tone = "white",
  bottomTone = tone,
}: TicketDividerProps) {
  const topNotch =
    tone === "blush" ? "/images/qa/notch-blush-top.svg" : "/images/qa/notch-white-top.svg";
  const bottomNotch =
    bottomTone === "indigo"
      ? "/images/qa/notch-indigo-bottom.png"
      : bottomTone === "blush"
        ? "/images/qa/notch-blush-bottom.svg"
        : "/images/qa/notch-white-bottom.svg";

  return (
    <div
      aria-hidden="true"
      className="relative flex w-full shrink-0 flex-col items-center justify-center"
    >
      <Image
        src={topNotch}
        alt=""
        width={354}
        height={8}
        unoptimized
        loading="eager"
        className="block h-[8px] w-full shrink-0"
      />
      <div className="pointer-events-none absolute top-1/2 left-1/2 z-10 w-[calc(100%-16px)] -translate-x-1/2 -translate-y-1/2">
        <Image
          src="/images/qa/ticket-divider-line.svg"
          alt=""
          width={338}
          height={4}
          unoptimized
          loading="eager"
          className="block h-[4px] w-full shrink-0"
        />
      </div>
      <Image
        src={bottomNotch}
        alt=""
        width={354}
        height={8}
        unoptimized
        loading="eager"
        className="block h-[8px] w-full shrink-0 -scale-y-100"
      />
    </div>
  );
}
