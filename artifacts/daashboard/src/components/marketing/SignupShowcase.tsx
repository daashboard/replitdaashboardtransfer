import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import Autoplay from "embla-carousel-autoplay";
import { useShowcaseScreenshots } from "@/hooks/useShowcaseScreenshots";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";
import { useSiteSetting } from "@/hooks/useSiteSettings";
import {
  SHOWCASE_DEFAULT_HEADING,
  SHOWCASE_DEFAULT_SUBHEADING,
} from "@/components/admin/ShowcaseScreenshotsManager";

/**
 * Interactive horizontal gallery of product screenshots, shown on the sign-up page
 * and homepage. Order is admin-controlled via Admin → Sign-Up Showcase.
 */
export const SignupShowcase = () => {
  const { screenshots, loading } = useShowcaseScreenshots();
  const { value: heading } = useSiteSetting<string>("showcase_heading", SHOWCASE_DEFAULT_HEADING);
  const { value: subheading } = useSiteSetting<string>(
    "showcase_subheading",
    SHOWCASE_DEFAULT_SUBHEADING
  );
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [count, setCount] = useState(0);
  const baseId = useId();
  const dotRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const storyFallbacks = [
    "Start with a listing",
    "Build the real deal",
    "Spot hidden costs",
    "Compare before you commit",
  ];
  const autoplay = useMemo(
    () =>
      Autoplay({
        delay: 3200,
        stopOnInteraction: false,
        stopOnMouseEnter: true,
        stopOnFocusIn: true,
      }),
    []
  );

  const onSelect = useCallback(() => {
    if (!api) return;
    setCurrent(api.selectedScrollSnap());
    setCount(api.scrollSnapList().length);
  }, [api]);

  useEffect(() => {
    if (!api) return;
    onSelect();
    api.on("reInit", onSelect);
    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api, onSelect]);

  const scrollTo = useCallback((index: number) => {
    api?.scrollTo(index);
    dotRefs.current[index]?.focus();
  }, [api]);

  const handleDotKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (count <= 1) return;


    let nextIndex = current;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      nextIndex = current === count - 1 ? 0 : current + 1;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      nextIndex = current === 0 ? count - 1 : current - 1;
    } else if (event.key === "Home") {
      event.preventDefault();
      nextIndex = 0;
    } else if (event.key === "End") {
      event.preventDefault();
      nextIndex = count - 1;
    } else {
      return;
    }

    scrollTo(nextIndex);
  };

  if (loading || screenshots.length === 0) return null;

  return (
    <section
      className="w-full flex flex-col items-center"
      aria-label="Product screenshot gallery"
    >
      <div className="text-center mb-8 max-w-xs">
        {heading && (
          <h2 className="text-2xl font-bold tracking-tight text-foreground">{heading}</h2>
        )}
        {subheading && <p className="mt-2 text-sm text-muted-foreground">{subheading}</p>}
      </div>

      <div className="w-full px-2 sm:px-6 lg:px-10 lg:max-w-4xl lg:mx-auto">
        <Carousel
          setApi={setApi}
          plugins={[autoplay]}
          opts={{ loop: true, align: "start", duration: 55, dragFree: false }}
          className="w-full"
          aria-label="Product screenshots"
        >
          <CarouselContent className="-ml-2 py-2">
            {screenshots.map((shot, index) => {
              const slideId = `${baseId}-slide-${index}`;
              const storyLabel = shot.caption || storyFallbacks[index] || "Keep your deal organized";
              return (
                <CarouselItem
                  key={shot.id}
                  id={slideId}
                  className="pl-2 basis-[60%] sm:basis-[55%] md:basis-[45%] lg:basis-[35%]"
                  aria-label={`${index + 1} of ${count}: ${storyLabel} — ${shot.title}`}
                >
                  <figure
                    className="rounded-2xl border border-border bg-card shadow-2xl overflow-hidden flex flex-col"
                    style={{ animationDelay: `${(index % 3) * 0.9}s` }}
                  >
                    <div className="bg-accent px-4 py-2.5 border-b border-border">
                      <p className="text-sm font-bold text-accent-foreground leading-tight">{shot.title}</p>
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-[11px] text-muted-foreground leading-none">{storyLabel}</p>
                      </div>
                    </div>
                    <div className="relative w-full flex items-center justify-center">
                      <img
                        src={shot.imageUrl}
                        alt={`${shot.title} — Daashboard screenshot`}
                        loading="lazy"
                        className="max-h-[65vh] sm:max-h-[70vh] lg:max-h-[75vh] aspect-[1/2] object-contain object-top"
                      />
                    </div>
                  </figure>
                </CarouselItem>
              );
            })}
          </CarouselContent>
          <CarouselPrevious
            aria-label="Previous screenshot"
            variant="outline"
            size="icon"
            className="left-0 h-9 w-9 border-border bg-background/80 hover:bg-accent hover:text-accent-foreground"
          />
          <CarouselNext
            aria-label="Next screenshot"
            variant="outline"
            size="icon"
            className="right-0 h-9 w-9 border-border bg-background/80 hover:bg-accent hover:text-accent-foreground"
          />
        </Carousel>
      </div>

      {count > 1 && (
        <div
          className="mt-5 flex items-center gap-2"
          role="tablist"
          aria-label="Screenshot slides"
          onKeyDown={handleDotKeyDown}
        >
          {Array.from({ length: count }).map((_, index) => {
            const isActive = current === index;
            return (
              <button
                key={index}
                ref={(el) => {
                  dotRefs.current[index] = el;
                }}
                type="button"
                role="tab"
                onClick={() => scrollTo(index)}
                aria-label={`Go to screenshot ${index + 1} of ${count}`}
                aria-selected={isActive}
                aria-controls={`${baseId}-slide-${index}`}
                tabIndex={isActive ? 0 : -1}
                className={cn(
                  "h-2 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  isActive
                    ? "w-6 bg-primary"
                    : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50"
                )}
              />
            );
          })}
        </div>
      )}

      <div className="sr-only" aria-live="polite" aria-atomic="true">
        Showing screenshot {current + 1} of {count}
      </div>
    </section>
  );
};
