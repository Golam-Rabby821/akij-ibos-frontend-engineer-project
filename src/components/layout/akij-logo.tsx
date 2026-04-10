import Image from "next/image";
import { cn } from "@/lib/utils";

export function AkijLogo({
  className,
  variant = "light",
}: {
  className?: string;
  variant?: "light" | "dark";
}) {
  const src =
    variant === "dark"
      ? "/Akij Resource Logo for dark bg.svg"
      : "/Akij Resource Logo for white bg.svg";

  return (
    <div className={cn("relative h-8 w-[116px] shrink-0", className)}>
      <Image
        src={src}
        alt="Akij Resource"
        fill
        sizes="116px"
        className="object-contain"
        priority
      />
    </div>
  );
}
