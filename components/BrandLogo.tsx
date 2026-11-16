import Image from "next/image";

type BrandLogoProps = {
  className?: string;
  eager?: boolean;
};

export function BrandLogo({ className = "", eager = false }: BrandLogoProps) {
  return (
    <span className={`brand-logo-frame ${className}`.trim()}>
      <Image
        className="brand-logo-image"
        src="/images/brand/arch-design-studio-logo.png"
        width={2172}
        height={724}
        alt="ARCH DESIGN STUDIO"
        preload={eager}
      />
    </span>
  );
}
