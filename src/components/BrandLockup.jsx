import { ASSETS } from "../lib/assets";
// The shop logo in one line: icon on the left, English and Urdu name on the right.
// Both images come from the original logo file, so the art is unchanged.
export default function BrandLockup({
  iconClass = "h-12",
  wordmarkClass = "w-44",
  gapClass = "gap-2.5",
  className = "",
  alt = "Sadaat Electrical Store, Saidu Sharif",
}) {
  return (
    <span className={`inline-flex items-center ${gapClass} ${className}`}>
      <img
        src={ASSETS.logoMark}
        alt=""
        width="480"
        height="482"
        loading="eager" decoding="async"
        className={`${iconClass} w-auto object-contain`}
      />
      <img
        src={ASSETS.logoWordmark}
        alt={alt}
        width="1200"
        height="186"
        loading="eager" decoding="async"
        className={`${wordmarkClass} h-auto object-contain`}
      />
    </span>
  );
}
