import { cn } from "@/lib/utils";

/** Add or replace with your ad creatives (absolute URLs or paths under `public/`). */
export const BLOG_AD_IMAGE_URLS: string[] = [
  "https://res.cloudinary.com/dacrc4ddi/image/upload/v1774196694/3_hi6cro.jpg",
  "https://res.cloudinary.com/dacrc4ddi/image/upload/v1774196694/2_vulk8p.jpg",
  "https://res.cloudinary.com/dacrc4ddi/image/upload/v1774196693/4_phe8no.jpg",
  "https://res.cloudinary.com/dacrc4ddi/image/upload/v1774196687/9_m9nzod.jpg",
  "https://res.cloudinary.com/dacrc4ddi/image/upload/v1774196684/1_awfmer.jpg",
  "https://res.cloudinary.com/dacrc4ddi/image/upload/v1774196685/8_clvzb1.jpg",
  "https://res.cloudinary.com/dacrc4ddi/image/upload/v1774196685/7_ygixv4.jpg",
  "https://res.cloudinary.com/dacrc4ddi/image/upload/v1774196685/6_ythiwt.jpg",
  "https://res.cloudinary.com/dacrc4ddi/image/upload/v1774196685/10_nmeupo.jpg"
];

/**
 * Picks two different URLs for left and right rails (new pair each call / page load).
 * If only one URL exists, both sides use it.
 */
export function pickDistinctAdPair(urls: string[]): { left: string; right: string } {
  if (urls.length === 0) {
    return { left: "/ads/rail.svg", right: "/ads/rail.svg" };
  }
  if (urls.length === 1) {
    return { left: urls[0], right: urls[0] };
  }
  const i = Math.floor(Math.random() * urls.length);
  let j = Math.floor(Math.random() * urls.length);
  let guard = 0;
  while (j === i && guard++ < 100) {
    j = Math.floor(Math.random() * urls.length);
  }
  if (j === i) {
    j = (i + 1) % urls.length;
  }
  return { left: urls[i], right: urls[j] };
}

type BlogAdRailProps = {
  side: "left" | "right";
  imageUrl: string;
  className?: string;
};

/**
 * Fixed side rails — image fills the rail edge-to-edge (`object-cover`).
 * No horizontal padding on the rail; blog content gets `px-*` on the page, not here.
 *
 * **Recommended resolution** (rails are 240px / 300px wide)
 * - **300 × 1125 px** (`xl`), **240 × 900 px** (`lg`), or larger @2x for sharpness.
 */
export function BlogAdRail({ side, imageUrl, className }: BlogAdRailProps) {
  return (
    <aside
      className={cn(
        "pointer-events-auto fixed z-30 hidden w-[240px] overflow-hidden h-full lg:block xl:w-[300px]",
        "top-14 bottom-24",
        side === "left" ? "left-0" : "right-0",
        className
      )}
      aria-label={side === "left" ? "Advertisement (left)" : "Advertisement (right)"}
      data-ad-rail={side}
    >
      <div className="relative h-full w-full">
        
        {/* eslint-disable-next-line @next/next/no-img-element -- remote + public ad URLs */}
        <img
          src={imageUrl}
          alt=""
          className="absolute inset-0 h-full w-full  object-center"
          draggable={false}
        />
      </div>
    </aside>
  );
}
