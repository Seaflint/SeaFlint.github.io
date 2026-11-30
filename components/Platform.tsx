"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type GalleryImage = {
  id: string;
  src: string;
  w: number;
  h: number;
  title: string;
  caption: string;
  alt: string;
  /**
   * An explanatory diagram rather than a genuine platform screenshot. These
   * illustrate features that have no real captured output.
   */
  diagram?: boolean;
};

type Feature = {
  id: string;
  menuLabel: string;
  imageIds: string[];
};

const IMAGES: GalleryImage[] = [
  {
    id: "dash-1",
    src: "/assets/dash-1.webp",
    w: 1200,
    h: 700,
    title: "Voyage map",
    caption: "Interactive voyage map tracing a vessel's route between ports.",
    alt: "Map of a vessel voyage from the UK down to Spain and Portugal with anchor markers at each port call.",
  },
  {
    id: "dash-4",
    src: "/assets/dash-4.webp",
    w: 1200,
    h: 700,
    title: "Integrated dashboard",
    caption: "The full SeaFlint dashboard — selection, voyage map, histograms and model variables in one view.",
    alt: "Full dashboard with vessel selection, a voyage map, wind histograms and a fuel-consumption time series.",
  },
  {
    id: "dash-3",
    src: "/assets/dash-3.webp",
    w: 1200,
    h: 700,
    title: "Fuel consumption — observed vs predicted",
    caption: "Observed fuel consumption against predicted fouled and clean-hull baselines across voyages.",
    alt: "Time-series chart of fuel oil consumed showing observed, predicted fouled and predicted clean lines across several port legs.",
  },
  {
    id: "dash-2",
    src: "/assets/dash-2.webp",
    w: 1200,
    h: 700,
    title: "Histograms — wind speed and direction",
    caption: "Wind-speed histogram and wind-direction rose summarising a vessel's conditions.",
    alt: "Dashboard histograms panel showing a wind-speed distribution bar chart and a wind-direction rose chart.",
  },
  // Explanatory diagrams for features with no captured platform output.
  {
    id: "diagram-savings",
    src: "/assets/diagram-fuel-savings.svg",
    w: 800,
    h: 450,
    diagram: true,
    title: "The cost trade-off being optimised",
    caption:
      "Diagram: an optimised schedule lowers fuel cost by more than it raises cleaning cost, leaving a net reduction. Illustration of the trade-off, not vessel data.",
    alt: "Schematic stacked bars comparing total cost for a fixed schedule and an optimised schedule, with the net reduction marked between the two bar tops.",
  },
  {
    id: "diagram-data",
    src: "/assets/diagram-data-access.svg",
    w: 800,
    h: 450,
    diagram: true,
    title: "Data sources and access conditions",
    caption:
      "Diagram: the data that feeds the models, and the non-commercial limits that apply to the current weather and marine source.",
    alt: "Schematic showing vessel sensor data, voyage and port records and weather and marine data feeding the SeaFlint models, which produce cleaning decision support, with a note that the weather source is non-commercial with limited downloads.",
  },
];

const FEATURES: Feature[] = [
  { id: "predictive-modelling", menuLabel: "Predictive modelling", imageIds: ["dash-3"] },
  { id: "dashboard-overview", menuLabel: "Dashboard overview", imageIds: ["dash-4"] },
  { id: "voyage-visibility", menuLabel: "Voyage visibility", imageIds: ["dash-1"] },
  { id: "model-evaluation", menuLabel: "Model evaluation", imageIds: ["dash-2"] },
  { id: "fuel-savings", menuLabel: "Fuel savings research", imageIds: ["diagram-savings"] },
  { id: "data-access", menuLabel: "Data requirements and access", imageIds: ["diagram-data"] },
];

const DEFAULT_ID = "voyage-visibility";
const DEFAULT_INDEX = Math.max(0, FEATURES.findIndex((f) => f.id === DEFAULT_ID));
const imageById = (id: string) => IMAGES.find((i) => i.id === id)!;

export default function Platform() {
  // A slideshow across the features (one image each).
  const [featureIndex, setFeatureIndex] = useState(DEFAULT_INDEX);
  const [lightbox, setLightbox] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);

  const viewLargerRef = useRef<HTMLButtonElement>(null);
  const lightboxCloseRef = useRef<HTMLButtonElement>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);

  const feature = FEATURES[featureIndex];

  // Resolve deep links on mount: ?feature=<id> and #about (open disclosure).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const f = params.get("feature");
    const i = FEATURES.findIndex((x) => x.id === f);
    if (i >= 0) setFeatureIndex(i);
    if (window.location.hash.replace("#", "") === "about") setAboutOpen(true);
  }, []);

  const currentImage = feature.imageIds.length > 0 ? imageById(feature.imageIds[0]) : undefined;

  // Slideshow navigation. Features wrap around at both ends.
  const goPrev = () => setFeatureIndex((n) => (n - 1 + FEATURES.length) % FEATURES.length);
  const goNext = () => setFeatureIndex((n) => (n + 1) % FEATURES.length);

  // Auto-advance the slideshow every 6s. Paused while the lightbox is open, or
  // when the user prefers reduced motion. The timer resets on featureIndex, so
  // manual navigation gets a full interval.
  useEffect(() => {
    if (lightbox) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setFeatureIndex((n) => (n + 1) % FEATURES.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [lightbox, featureIndex]);

  // Lightbox: focus management, focus containment and Escape.
  useEffect(() => {
    if (!lightbox) return;
    lightboxCloseRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightbox(false);
        viewLargerRef.current?.focus();
        return;
      }
      if (e.key !== "Tab") return;
      // Contain focus within the dialog.
      const dialog = lightboxRef.current;
      if (!dialog) return;
      const focusable = dialog.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  const closeLightbox = () => {
    setLightbox(false);
    viewLargerRef.current?.focus();
  };

  return (
    <section
      id="platform"
      data-screen-label="Platform"
      className="relative bg-pale py-12 md:py-20"
    >
      {/* Legacy anchor aliases → this section */}
      <span id="features" className="absolute -top-24" aria-hidden="true" />
      <span id="dashboard" className="absolute -top-24" aria-hidden="true" />

      <div className="mx-auto max-w-[1200px] px-5 sm:px-6">
        <div className="mb-10 text-center fade-in-up">
          <h2 className="font-h2 text-[clamp(1.9rem,3.4vw,2.75rem)] font-bold tracking-[-0.02em] text-navy">
            Explore the SeaFlint dashboard
          </h2>
          <p className="mt-3 text-[1.05rem] text-navy/70 max-w-2xl mx-auto">
            View vessel data, compare fuel performance and examine model predictions.
          </p>
        </div>

        {/* Content card */}
        <div className="overflow-hidden rounded-xl border border-navy/10 bg-white shadow-[0_18px_50px_rgba(5,40,61,0.12)] fade-in-up">
          {/* Image viewer */}
          <div className="flex flex-col bg-pale/60 p-5 sm:p-7">
            {currentImage ? (
              <>
                <div className="relative mx-auto flex aspect-[16/9] w-full max-w-3xl items-center justify-center overflow-hidden rounded-xl border border-navy/10 bg-white">
                  {currentImage.diagram ? (
                    // SVG diagrams are already vector; next/image would need dangerouslyAllowSVG.
                    <img
                      src={currentImage.src}
                      alt={currentImage.alt}
                      width={currentImage.w}
                      height={currentImage.h}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <Image
                      src={currentImage.src}
                      alt={currentImage.alt}
                      width={currentImage.w}
                      height={currentImage.h}
                      sizes="(max-width: 1024px) 100vw, 60vw"
                      className="h-full w-full object-contain"
                    />
                  )}
                </div>
                <div className="mx-auto mt-4 flex w-full max-w-3xl items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={goPrev}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-navy/20 bg-white text-navy transition-colors hover:border-cyan"
                    aria-label="Previous feature"
                  >
                    <span className="material-symbols-outlined">chevron_left</span>
                  </button>

                  <div className="min-w-0 flex-1 text-center">
                    <p className="truncate text-sm font-semibold text-navy">{currentImage.title}</p>
                    <p className="text-xs text-navy/60">
                      Feature {featureIndex + 1} of {FEATURES.length}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={goNext}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-navy/20 bg-white text-navy transition-colors hover:border-cyan"
                    aria-label="Next feature"
                  >
                    <span className="material-symbols-outlined">chevron_right</span>
                  </button>
                </div>

                <p className="mx-auto mt-3 max-w-3xl text-center text-sm text-navy/65">{currentImage.caption}</p>

                <button
                  ref={viewLargerRef}
                  type="button"
                  onClick={() => setLightbox(true)}
                  className="mx-auto mt-3 inline-flex items-center gap-1 text-sm font-bold text-cyan-dark hover:underline"
                >
                  <span className="material-symbols-outlined text-base">zoom_in</span>
                  View larger
                </button>

                <div className="mx-auto mt-5 flex flex-wrap items-center justify-center gap-2">
                  {FEATURES.map((f, i) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFeatureIndex(i)}
                      aria-label={`Show ${f.menuLabel}`}
                      aria-current={i === featureIndex ? "true" : undefined}
                      className={`h-2.5 rounded-full transition-all ${
                        i === featureIndex
                          ? "w-7 bg-cyan-dark"
                          : "w-2.5 bg-navy/25 hover:bg-navy/45"
                      }`}
                    />
                  ))}
                </div>
              </>
            ) : (
              <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-navy/15 bg-white/60 p-8 text-center">
                <span className="material-symbols-outlined text-4xl text-navy/30">image</span>
                <p className="max-w-sm text-sm text-navy/60">No screenshot for this feature yet.</p>
              </div>
            )}
          </div>
        </div>

        {/* About SeaFlint disclosure (not a 9th feature) */}
        <details
          id="about"
          open={aboutOpen}
          onToggle={(e) => setAboutOpen((e.currentTarget as HTMLDetailsElement).open)}
          className="mt-6 overflow-hidden rounded-2xl border border-navy/10 bg-white/70"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-6 py-4 text-left font-bold text-navy marker:content-none">
            <span className="inline-flex items-center gap-2">
              <span className="material-symbols-outlined text-cyan-dark">info</span>
              About SeaFlint — why it matters
            </span>
            <span className="material-symbols-outlined text-navy/50 transition-transform group-open:rotate-180">
              expand_more
            </span>
          </summary>
          <div className="grid grid-cols-1 gap-6 px-6 pb-7 pt-1 lg:grid-cols-2 lg:items-center">
            <div className="space-y-3 text-[0.97rem] leading-relaxed text-navy/75">
              <p>
                SeaFlint is a research-driven decision-support platform that helps shipping companies
                improve fuel efficiency, reduce emissions, and support more sustainable maritime
                operations. Developed through a collaboration between researchers and industry
                partners, SeaFlint combines machine learning, optimisation, and operational vessel
                data to identify actionable opportunities for performance improvement.
              </p>
              <p>
                One of SeaFlint&apos;s core innovations is the use of data-driven models to quantify
                the impact of hull fouling on fuel consumption and to determine optimal hull-cleaning
                schedules that balance environmental benefits and operational costs. Built on
                real-world data from commercial vessels, the platform provides practical insights
                that can help operators reduce fuel consumption, lower carbon emissions, and improve
                compliance with evolving maritime sustainability regulations.
              </p>
              <p>
                Accessed through an interactive web dashboard, SeaFlint translates these optimisation
                insights into actionable, evidence-based recommendations for fleet managers, analysts
                and researchers — moving beyond fixed maintenance schedules to support timely,
                data-informed operational decisions.
              </p>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-navy/10">
              <Image
                src="/assets/about-hull.webp"
                alt="Biofouled vessel hull showing marine growth that increases drag"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute left-3 top-3 flex gap-2">
                <span className="rounded-full bg-navy/70 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                  Biofouled hull
                </span>
                <span className="rounded-full bg-cyan/80 px-3 py-1 text-xs font-semibold text-navy backdrop-blur">
                  Increased drag
                </span>
              </div>
            </div>
          </div>
        </details>
      </div>

      {/* Lightbox dialog */}
      {lightbox && currentImage && (
        <div
          ref={lightboxRef}
          role="dialog"
          aria-modal="true"
          aria-label={`${currentImage.title} — enlarged`}
          className="fixed inset-0 z-[70] flex flex-col bg-navy/90 p-4 backdrop-blur-sm"
          onClick={closeLightbox}
        >
          <div className="flex items-center justify-between text-white">
            <p className="text-sm font-semibold">{currentImage.title}</p>
            <button
              ref={lightboxCloseRef}
              type="button"
              onClick={closeLightbox}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 text-white hover:bg-white/10"
              aria-label="Close enlarged image"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
          <div
            className="flex min-h-0 flex-1 items-center justify-center py-4"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={currentImage.src}
              alt={currentImage.alt}
              className="max-h-full max-w-full object-contain"
            />
          </div>
          <p className="text-center text-sm text-white/80">{currentImage.caption}</p>
        </div>
      )}
    </section>
  );
}
