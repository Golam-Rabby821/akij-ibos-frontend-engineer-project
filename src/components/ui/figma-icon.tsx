import Image from "next/image";
import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

type ImageIconProps = {
  className?: string;
  size?: number;
  decorative?: boolean;
};

type StandardIconProps = Omit<ImageIconProps, "size">;

function SvgAssetIcon({
  src,
  alt,
  width,
  height,
  className,
  size,
  decorative = true,
}: ImageIconProps & {
  src: string;
  alt: string;
  width: number;
  height: number;
}) {
  const resolvedWidth = size ?? width;
  const resolvedHeight = size ?? height;

  return (
    <Image
      src={src}
      alt={decorative ? "" : alt}
      aria-hidden={decorative}
      width={resolvedWidth}
      height={resolvedHeight}
      className={cn("shrink-0", className)}
    />
  );
}

function StandardSvgIcon({
  src,
  alt,
  className,
  decorative = true,
}: StandardIconProps & {
  src: string;
  alt: string;
}) {
  return (
    <Image
      src={src}
      alt={decorative ? "" : alt}
      aria-hidden={decorative}
      width={24}
      height={24}
      className={cn("h-6 w-6 shrink-0", className)}
    />
  );
}

function CheckCircle({
  className,
  color,
  ...props
}: SVGProps<SVGSVGElement> & { color: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn("shrink-0", className)} {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M1.25 12C1.25 17.937 6.063 22.75 12 22.75C17.937 22.75 22.75 17.937 22.75 12C22.75 6.063 17.937 1.25 12 1.25C6.063 1.25 1.25 6.063 1.25 12ZM16.676 8.263C16.7728 8.35177 16.8512 8.45873 16.9066 8.57779C16.9621 8.69684 16.9935 8.82565 16.9992 8.95687C17.0048 9.08808 16.9846 9.21912 16.9396 9.34251C16.8946 9.4659 16.8258 9.57922 16.737 9.676L11.237 15.676C11.1458 15.7754 11.0354 15.8554 10.9124 15.911C10.7895 15.9666 10.6565 15.9968 10.5216 15.9997C10.3867 16.0026 10.2526 15.9782 10.1274 15.9279C10.0022 15.8776 9.88842 15.8024 9.793 15.707L7.293 13.207C7.19749 13.1148 7.12131 13.0044 7.0689 12.8824C7.01649 12.7604 6.9889 12.6292 6.98775 12.4964C6.9866 12.3636 7.0119 12.2319 7.06218 12.109C7.11246 11.9861 7.18671 11.8745 7.2806 11.7806C7.3745 11.6867 7.48615 11.6125 7.60905 11.5622C7.73194 11.5119 7.86362 11.4866 7.9964 11.4877C8.12918 11.4889 8.2604 11.5165 8.3824 11.5689C8.50441 11.6213 8.61475 11.6975 8.707 11.793L10.469 13.554L15.263 8.324C15.3518 8.22721 15.4587 8.14885 15.5778 8.0934C15.6968 8.03795 15.8257 8.00649 15.9569 8.00083C16.0881 7.99516 16.2191 8.0154 16.3425 8.06038C16.4659 8.10537 16.5792 8.17422 16.676 8.263Z"
        fill={color}
      />
    </svg>
  );
}

export function BadgeIcon(props: StandardIconProps) {
  return <StandardSvgIcon src="/icons/badge icon.svg" alt="Profile badge" {...props} />;
}

export function BulletIcon(props: StandardIconProps) {
  return <StandardSvgIcon src="/icons/bullet icon.svg" alt="Bullet list" {...props} />;
}

export function CallIcon(props: StandardIconProps) {
  return <StandardSvgIcon src="/icons/call.svg" alt="Phone" {...props} />;
}

export function CancelCircleIcon(props: StandardIconProps) {
  return <StandardSvgIcon src="/icons/cancel-circle-half-dot.svg" alt="Negative marking" {...props} />;
}

export function BlueCheckIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return <CheckCircle className={cn("h-6 w-6", className)} color="#6633FF" {...props} />;
}

export function GreenCheckIcon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return <CheckCircle className={cn("h-6 w-6", className)} color="#22C55E" {...props} />;
}

export function ClockIcon(props: StandardIconProps) {
  return <StandardSvgIcon src="/icons/clock-01.svg" alt="Clock" {...props} />;
}

export function TestCompletedIcon(props: ImageIconProps) {
  return (
    <SvgAssetIcon
      src="/icons/test-completed icon.svg"
      alt="Test completed"
      width={84}
      height={84}
      decorative={false}
      {...props}
    />
  );
}

export function EditIcon(props: StandardIconProps) {
  return <StandardSvgIcon src="/icons/edit.svg" alt="Edit" {...props} />;
}

export function EmptyStateIcon(props: ImageIconProps) {
  return (
    <SvgAssetIcon
      src="/icons/no-online-test-available-svg.svg"
      alt="No online tests available"
      width={144}
      height={112}
      decorative={false}
      {...props}
    />
  );
}

export function FileIcon(props: StandardIconProps) {
  return <StandardSvgIcon src="/icons/file-02.svg" alt="File" {...props} />;
}

export function MailIcon(props: StandardIconProps) {
  return <StandardSvgIcon src="/icons/mail-01.svg" alt="Mail" {...props} />;
}

export function SearchIcon(props: StandardIconProps) {
  return <StandardSvgIcon src="/icons/ai-search-02.svg" alt="Search" {...props} />;
}

export function TestTimeoutIcon(props: ImageIconProps) {
  return (
    <SvgAssetIcon
      src="/icons/timeout icon.svg"
      alt="Timeout"
      width={74}
      height={74}
      decorative={false}
      {...props}
    />
  );
}

export function TimelineIcon(props: StandardIconProps) {
  return <StandardSvgIcon src="/icons/timeline.svg" alt="Timeline" {...props} />;
}

export function UserGroupIcon(props: StandardIconProps) {
  return <StandardSvgIcon src="/icons/user-group.svg" alt="Users" {...props} />;
}
