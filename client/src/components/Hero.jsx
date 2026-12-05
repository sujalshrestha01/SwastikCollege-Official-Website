import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowUpRight } from "lucide-react";
import { useSettings } from "../context/SettingsContext";
import { resolveImageUrl } from "../api/client";
import { Section } from "./Visibility";
import img1 from "../../assets/img1.webp";
import { FlyingKites, DriftingKite } from "./LazyKites";

function isDashainActive(theme) {
  if (!theme?.enabled) return false;

  // Manual activation: enabled means active.
  if (!theme.autoSchedule) return true;

  // Automatic activation requires both dates.
  if (!theme.startDate || !theme.endDate) return false;

  const now = new Date();
  const start = new Date(`${theme.startDate}T00:00:00`);
  const end = new Date(`${theme.endDate}T23:59:59.999`);

  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime()) ||
    end < start
  ) {
    return false;
  }

  return now >= start && now <= end;
}

// Hero photos fill the screen width; 1920px is sharp on large monitors.
const HERO_WIDTH = 1920;
// How long each carousel slide stays before the next one fades in.
const SLIDE_MS = 6000;

function HeroBackground({ images }) {
  const [index, setIndex] = useState(0);
  // Slides whose image may download. Starts with the first slide only; the
  // next slide is fetched shortly before it fades in, so visitors don't
  // download every slide up front.
  const [loaded, setLoaded] = useState(() => new Set([0]));

  useEffect(() => {
    if (images.length <= 1) return;

    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % images.length);
    }, SLIDE_MS);

    return () => clearInterval(timer);
  }, [images.length]);

  useEffect(() => {
    const next = (index + 1) % images.length;
    setLoaded((prev) => (prev.has(index) ? prev : new Set(prev).add(index)));
    if (images.length <= 1) return;
    const t = setTimeout(() => {
      setLoaded((prev) => (prev.has(next) ? prev : new Set(prev).add(next)));
    }, 2000);
    return () => clearTimeout(t);
  }, [index, images.length]);

  return (
    <>
      {images.map((src, i) => (
        <div
          key={src + i}
          className="absolute inset-0 overflow-hidden transition-opacity duration-[1500ms] ease-in-out"
          style={{ opacity: i === index ? 1 : 0 }}
          aria-hidden
        >
          <div
            className="hero-zoom absolute inset-0"
            style={{
              backgroundImage: loaded.has(i) ? `url(${src})` : undefined,
              backgroundPosition: "center center",
              backgroundSize: "cover",
            }}
          />
        </div>
      ))}

      {images.length > 1 && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
          {images.map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              aria-label={`Show slide ${i + 1}`}
              aria-current={i === index}
              className={`relative h-1.5 overflow-hidden rounded-full transition-all duration-300 ${
                i === index ? "w-10 bg-white/25" : "w-1.5 bg-white/40 hover:bg-white/70"
              }`}
            >
              {i === index && (
                <span
                  key={index}
                  className="hero-progress absolute inset-0 rounded-full bg-marigold-400"
                  style={{ animationDuration: `${SLIDE_MS}ms` }}
                />
              )}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

export default function Hero() {
  const { settings } = useSettings();

  const carouselImages = (settings.heroImages || []).map((p) =>
    resolveImageUrl(p, { width: HERO_WIDTH }),
  );

  const fallbackImage = settings.heroImageUrl
    ? resolveImageUrl(settings.heroImageUrl, { width: HERO_WIDTH })
    : img1;

  const images = carouselImages.length > 0 ? carouselImages : [fallbackImage];

  const dashainTheme = settings.dashainTheme || {};
  const dashainActive = isDashainActive(dashainTheme);

  return (
    <section className="relative overflow-hidden bg-navy-900 text-paper">
      <HeroBackground images={images} />

      {/* Darken the photo enough for the text to stay readable: stronger on
          the left behind the headline, lighter on the right so the photo
          shows through, and a soft fade at the bottom into the next section. */}
      <div
        className="absolute inset-0 bg-navy-900/70 lg:bg-transparent lg:bg-gradient-to-r lg:from-navy-900/95 lg:via-navy-900/70 lg:to-navy-900/25"
        aria-hidden
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-navy-900/80 via-transparent to-navy-900/30"
        aria-hidden
      />


{dashainActive && dashainTheme.showFlyingKites && (
  <>
    <FlyingKites />

    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      <div className="absolute left-[24%] top-[30%] hidden lg:block">
        <DriftingKite
          color="#168300"
          accent="#f5b82e"
          size={76}
        />
      </div>

      <div className="absolute right-[28%] bottom-[12%] hidden md:block">
        <DriftingKite
          color="#e30613"
          accent="#0ea5a4"
          size={58}
        />
      </div>
    </div>
  </>
)}

<div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-28 sm:py-36 grid lg:grid-cols-2 gap-12 items-center">
          <div>
          <h1
            className="hero-rise font-display text-4xl sm:text-5xl lg:text-[3.4rem] leading-[1.08] font-medium drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]"
            style={{ animationDelay: "100ms" }}
          >
            {settings.heroHeadline}
          </h1>

          <p
            className="hero-rise mt-6 text-white/90 text-base sm:text-lg max-w-xl"
            style={{ animationDelay: "300ms" }}
          >
            {settings.heroSubheadline}
          </p>

          <div
            className="hero-rise mt-8 flex flex-wrap items-center gap-4"
            style={{ animationDelay: "450ms" }}
          >
            <Link
              to="/contact"
              className="group inline-flex items-center gap-2 bg-marigold-500 hover:bg-marigold-400 text-navy-900 font-semibold px-6 py-3 rounded-full shadow-lg shadow-marigold-500/25 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-marigold-500/30"
            >
              Apply for Admission
              <ArrowUpRight
                size={18}
                className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>

            <Link
              to={settings.heroCtaLink || "/programs"}
              className="inline-flex items-center gap-2 border border-white/30 bg-white/10 backdrop-blur-md hover:bg-white/20 hover:border-white/50 text-paper px-6 py-3 rounded-full transition-all text-sm font-medium"
            >
              {settings.heroCtaText || "Explore Programs"}
            </Link>
          </div>
        </div>

        <Section page="home" section="heroStatusLog">
          <div
            className="hero-rise bg-navy-900/55 backdrop-blur-xl border border-white/10 rounded-2xl p-5 font-mono text-xs sm:text-sm shadow-2xl shadow-black/30"
            style={{ animationDelay: "600ms" }}
          >
            <div className="flex items-center gap-1.5 pb-3 mb-3 border-b border-white/10">
              <span className="w-2.5 h-2.5 rounded-full bg-marigold-300/70" />
              <span className="w-2.5 h-2.5 rounded-full bg-teal-400/70" />
              <span className="w-2.5 h-2.5 rounded-full bg-navy-300/70" />
              <span className="ml-3 text-navy-300">college_status.log</span>
            </div>

            <ul className="space-y-2.5 text-navy-100">
              {(settings.heroStatusLog?.length
                ? settings.heroStatusLog
                : []
              ).map((row, i) => (
                <li key={i} className="flex justify-between">
                  <span className="text-navy-400">{row.label}</span>

                  <span
                    className={
                      row.label === "admissions" ? "text-marigold-300" : ""
                    }
                  >
                    {row.value ||
                      (row.label === "college"
                        ? settings.collegeShortName
                        : row.label === "affiliation"
                          ? settings.affiliation
                          : row.label === "contact"
                            ? settings.phone
                            : "")}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Section>
      </div>
    </section>
  );
}
