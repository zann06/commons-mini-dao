import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-shimmer rounded-sm bg-[linear-gradient(90deg,#EFEBE0_0%,#E3DECD_50%,#EFEBE0_100%)] bg-[length:400px_100%]",
        className,
      )}
      aria-hidden
    />
  );
}
