import { AkijLogo } from "@/components/layout/akij-logo";
import { CallIcon, MailIcon } from "@/components/ui/figma-icon";
import { cn } from "@/lib/utils";

interface AppFooterProps {
  showIcons?: boolean;
  className?: string;
  innerClassName?: string;
}

export function AppFooter({
  showIcons = true,
  className,
  innerClassName,
}: AppFooterProps) {
  return (
    <footer className={cn("bg-[var(--background-blue)] text-white", className)}>
      <div
        className={cn(
          "mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-5 py-6 md:h-[80px] md:flex-row md:items-center md:justify-between md:px-20 md:py-0",
          innerClassName,
        )}
      >
        <div className="flex flex-col items-start gap-3 text-white md:flex-row md:items-center md:gap-4">
          <span className="text-[20px] font-normal leading-[130%]">Powered by</span>
          <AkijLogo variant="dark" />
        </div>

        <div className="flex flex-col items-start gap-3 text-white md:flex-row md:items-center md:gap-4">
          <span className="text-[16px] font-medium leading-[150%]">Helpline</span>
          <div className="flex items-center gap-2">
            {showIcons ? <CallIcon size={24} className="h-6 w-6" /> : null}
            <span className="text-[16px] font-normal leading-[150%]">+88 011020202505</span>
          </div>
          <div className="flex items-center gap-2">
            {showIcons ? <MailIcon size={24} className="h-6 w-6" /> : null}
            <span className="text-[16px] font-normal leading-[150%]">support@akij.work</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
