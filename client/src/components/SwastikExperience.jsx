
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { getGalleryEvents, resolveImageUrl } from "../api/client";
import { SectionKites } from "./LazyKites";

function thumbFor(event) {
  if (event.thumbnailUrl) return event.thumbnailUrl;

  const match = event.images?.find(
    (img) => String(img._id) === String(event.thumbnailId),
  );

  return (match || event.images?.[0])?.url || "";
}

const SLOT_CLASSES = [
  "md:col-span-2 md:row-span-2",
  "",
  "",
  "md:col-span-2",
];

function Tile({ event, className }) {
  return (
    <Link
      to="/gallery"
      className={`group relative block min-h-[220px] overflow-hidden rounded-2xl ${className}`}
    >
      <img
        src={resolveImageUrl(thumbFor(event), { width: 1200 })}
        alt={event.title}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />

      <div className="absolute inset-0 bg-[radial-gradient(ellipse_180%_100%_at_bottom_left,rgba(0,0,0,0.8)_0%,rgba(0,0,0,0.5)_30%,rgba(0,0,0,0.15)_55%,transparent_75%)]" />

      <div className="absolute bottom-0 left-0 right-0 p-5">
        <h3 className="font-display text-lg font-bold uppercase tracking-wide text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
          {event.title}
        </h3>

        {event.description && (
          <p className="mt-1 line-clamp-2 text-sm text-slate-200/90">
            {event.description}
          </p>
        )}
      </div>
    </Link>
  );
}

export default function SwastikExperience() {
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    let cancelled = false;

    getGalleryEvents()
      .then((data) => {
        if (cancelled) return;

        const items = (data || [])
          .filter((event) => event.featuredOnHome)
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
          .slice(0, 4);

        setFeatured(items);
      })
      .catch((error) => {
        console.error("Failed to load featured gallery events:", error);

        if (!cancelled) {
          setFeatured([]);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (featured.length === 0) return null;

  return (
    <section className="relative isolate w-full overflow-hidden bg-paper py-16 transition-colors dark:bg-navy-900 sm:py-20">
      <SectionKites section="experience" />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
            THE SWASTIK{" "}
            <span className="text-[#D9383A] dark:text-[#3B82F6]">
              EXPERIENCE
            </span>
          </h2>

          <p className="mt-3 text-sm text-slate-500 dark:text-navy-100/70 sm:text-base">
            A college experience transcends beyond just classrooms and lecture
            theatres. Celebrate our fun-filled events throughout the academic
            year. Come and live the Swastik Experience!
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-4 md:grid-rows-2">
          {featured.map((event, i) => (
            <Tile
              key={event._id || event.id}
              event={event}
              className={SLOT_CLASSES[i]}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
