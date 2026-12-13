import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/** The Superoutine mark, redrawn flat from public/logo.png: the roof and wall in brand green, the slab in a lighter step of it. */
export const LogoMark = ({ className }: { className?: string }) => (
  <svg viewBox="119 108 272 272" aria-hidden="true" className={cn("h-7 w-7 shrink-0 text-primary", className)}>
    <path fill="currentColor" d="M144 372V228L256 116L366 226V288L260 182L188 254V372Z" />
    <path fill="currentColor" opacity="0.55" d="M260 212L366 318V372H352L260 280Z" />
  </svg>
);

/** Mark plus wordmark. Use size="sm" in dense chrome like the app sidebar. */
export const Logo = ({ className, size = "md", showName = true }: { className?: string; size?: "sm" | "md"; showName?: boolean }) => (
  <span className={cn("inline-flex items-center gap-2", className)}>
    <LogoMark className={size === "sm" ? "h-6 w-6" : "h-7 w-7"} />
    {showName && (
      <span className={cn("font-display font-semibold leading-none text-foreground", size === "sm" ? "text-[17px]" : "text-lg")}>
        Superoutine
      </span>
    )}
  </span>
);

/** The signature tick cell, used as a list bullet. */
export const TickBullet = ({ className }: { className?: string }) => (
  <span className={cn("tick-cell mt-0.5", className)} aria-hidden="true">
    <Check className="h-3 w-3" strokeWidth={3} />
  </span>
);
