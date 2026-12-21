import Image from "next/image";
import type { ComponentProps } from "react";

type BrandIconProps = Omit<
  ComponentProps<typeof Image>,
  "src" | "alt" | "width" | "height"
> & { size?: number };

function BrandIcon({
  name,
  size = 20,
  ...props
}: BrandIconProps & { name: string }) {
  return (
    <Image
      src={`/icons/brands/${name}.svg`}
      alt=""
      width={size}
      height={size}
      {...props}
    />
  );
}

export function FacebookLogo(props: BrandIconProps) {
  return <BrandIcon name="facebook" {...props} />;
}

export function InstagramLogo(props: BrandIconProps) {
  return <BrandIcon name="instagram" {...props} />;
}

export function LinkedinLogo(props: BrandIconProps) {
  return <BrandIcon name="linkedin" {...props} />;
}

export function XLogo(props: BrandIconProps) {
  return <BrandIcon name="x" {...props} />;
}

export function YoutubeLogo(props: BrandIconProps) {
  return <BrandIcon name="youtube" {...props} />;
}

export function WhatsappLogo(props: BrandIconProps) {
  return <BrandIcon name="whatsapp" {...props} />;
}
