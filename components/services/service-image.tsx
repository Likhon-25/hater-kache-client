"use client";

import { Wrench } from "lucide-react";

import { cn } from "@/lib/utils";

// Shows the service photo. If the image is missing or fails to load, a
// friendly wrench icon stays visible behind it.
export function ServiceImage({
  src,
  alt,
  className,
  imageClassName,
  iconClassName,
}: {
  src?: string | null;
  alt: string;
  className?: string;
  imageClassName?: string;
  iconClassName?: string;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden bg-gradient-to-br from-orange-100 via-amber-50 to-orange-50",
        className
      )}
    >
      <span className="absolute inset-0 flex items-center justify-center text-orange-300">
        <Wrench className={cn("size-10", iconClassName)} />
      </span>

      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className={cn(
            "absolute inset-0 size-full object-cover",
            imageClassName
          )}
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />
      ) : null}
    </div>
  );
}
