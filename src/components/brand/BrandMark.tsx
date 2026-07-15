import lion from "@/assets/bastion-kern-lion.jpg.asset.json";

interface Props {
  size?: number;
  className?: string;
  rounded?: boolean;
  glow?: boolean;
  alt?: string;
}

/**
 * Official BASTION-KERN™ mark — the lion of OFFENTLOGSPOT™.
 * The source image is preserved as-is (no filters, no color overrides).
 */
export function BrandMark({
  size = 36,
  className = "",
  rounded = true,
  glow = false,
  alt = "BASTION-KERN",
}: Props) {
  return (
    <img
      src={lion.url}
      alt={alt}
      width={size}
      height={size}
      draggable={false}
      className={`shrink-0 select-none ${rounded ? "rounded-[22%]" : ""} ${
        glow ? "shadow-[0_8px_30px_-6px_rgba(30,79,163,0.55)]" : ""
      } ${className}`}
      style={{ width: size, height: size, objectFit: "cover" }}
    />
  );
}

export function BrandLockup({ size = 36 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2.5">
      <BrandMark size={size} glow />
      <div className="leading-none">
        <div className="text-[15px] font-semibold tracking-[0.14em] text-gradient-gold">
          BASTION-KERN
        </div>
        <div className="text-[9.5px] uppercase tracking-[0.32em] text-white/50 mt-1">
          Global Intelligence
        </div>
      </div>
    </div>
  );
}
