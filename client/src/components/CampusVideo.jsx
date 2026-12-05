import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, Pause, Play } from "lucide-react";
import { useSettings } from "../context/SettingsContext";
import { resolveImageUrl } from "../api/client";
import fallbackPoster from "../../assets/aboutus1.webp";

// Homepage section with a silent looping campus video across the section
// width. Phones show the text above it; laptops show it over the video.
//
// To keep it light:
//  - a still image (poster) shows first; the video file is only requested
//    when the section comes near the screen;
//  - phones get a smaller copy of the built-in video (540p, ~6 MB instead
//    of 720p, ~10 MB), which looks the same on a small screen;
//  - data-saver mode and "reduce motion" get the still image only;
//  - the video pauses while it's scrolled out of view.

const BUILT_IN_VIDEO = "/videos/campus.mp4";
const BUILT_IN_VIDEO_PHONE = "/videos/campus-mobile.mp4";

function shouldShowVideo() {
  if (typeof window === "undefined") return false;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = navigator.connection?.saveData === true;
  return !reducedMotion && !saveData;
}

function isPhone() {
  return typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches;
}

function resolveVideoUrl(url) {
  if (!url) return "";
  // Files shipped with the website (e.g. /videos/campus.mp4) load from this
  // site; anything else is used as given.
  return url.startsWith("/") ? url : resolveImageUrl(url);
}

export default function CampusVideo() {
  const { settings } = useSettings();
  const cv = settings.campusVideo || {};

  const cardRef = useRef(null);
  const videoRef = useRef(null);
  const [nearScreen, setNearScreen] = useState(false);
  const [canPlay, setCanPlay] = useState(false);
  // The visitor's pause button wins over the automatic play-on-scroll.
  const [userPaused, setUserPaused] = useState(false);
  const [allowVideo] = useState(shouldShowVideo);

  // The file shipped with the website is used unless another link is set;
  // phones get its smaller copy. Chosen once, so resizing the window
  // doesn't swap files mid-play.
  const [phone] = useState(isPhone);
  const videoUrl = resolveVideoUrl(
    cv.videoUrl || (phone ? BUILT_IN_VIDEO_PHONE : BUILT_IN_VIDEO),
  );
  const poster = cv.posterUrl
    ? resolveImageUrl(cv.posterUrl, { width: 1600 })
    : fallbackPoster;
  const useVideo = allowVideo && Boolean(videoUrl);

  // Start loading the video shortly before the card scrolls into view,
  // then play only while it's actually visible.
  useEffect(() => {
    const node = cardRef.current;
    if (!node || !useVideo || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setNearScreen(true);
        const video = videoRef.current;
        if (!video) return;
        if (entry.isIntersecting && !userPaused) video.play().catch(() => {});
        else video.pause();
      },
      { rootMargin: "200px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [useVideo, nearScreen, userPaused]);

  function togglePlay() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      setUserPaused(false);
      video.play().catch(() => {});
    } else {
      setUserPaused(true);
      video.pause();
    }
  }

  if (!cv.heading && !cv.text) return null;

  // The heading, text and button. Phones show them above the video on the
  // page background; laptops show them over the left side of the video.
  function renderCopy(onVideo = false) {
    return (
      <>
        <span className="mb-4 block h-1 w-10 rounded-full bg-marigold-400" aria-hidden />
        {cv.heading && (
          <h2
            className={`font-display text-2xl font-bold leading-tight sm:text-3xl ${
              onVideo ? "text-white" : "text-slate-900 dark:text-white"
            }`}
          >
            {cv.heading}
          </h2>
        )}
        {cv.text && (
          <p
            className={`mt-4 text-sm sm:text-base ${
              onVideo ? "text-white/80" : "text-slate-600 dark:text-navy-100/80"
            }`}
          >
            {cv.text}
          </p>
        )}
        {cv.ctaText && cv.ctaLink && (
          <Link
            to={cv.ctaLink}
            className={`group mt-6 inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors ${
              onVideo
                ? "border-white/30 bg-white/10 text-white hover:border-white/60 hover:bg-white/20"
                : "border-slate-300 text-slate-800 hover:border-[#D9383A] hover:text-[#D9383A] dark:border-navy-600 dark:text-navy-100 dark:hover:border-[#3B82F6] dark:hover:text-[#3B82F6]"
            }`}
          >
            {cv.ctaText}
            <ArrowRight
              size={16}
              className="transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        )}
      </>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* Phones and tablets: text above the video. */}
      <div className="mb-6 lg:hidden">
        {renderCopy()}
      </div>

      {/* The video across the section width, in the standard 16:9 shape. */}
      <div
        ref={cardRef}
        className="relative isolate aspect-video overflow-hidden rounded-2xl bg-navy-900 shadow-xl shadow-navy-900/10 ring-1 ring-slate-200/80 lg:rounded-3xl dark:shadow-navy-950/50 dark:ring-navy-700"
      >
        {/* Still image: always underneath; the video fades in over it once it can play. */}
        <img
          src={poster}
          alt=""
          aria-hidden
          loading="lazy"
          decoding="async"
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />

        {useVideo && nearScreen && (
          <video
            ref={videoRef}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
              canPlay ? "opacity-100" : "opacity-0"
            }`}
            src={videoUrl}
            poster={poster}
            muted
            loop
            playsInline
            autoPlay
            preload="metadata"
            aria-hidden
            tabIndex={-1}
            onCanPlay={() => setCanPlay(true)}
          />
        )}

        {/* Laptops: the text sits over the left of the video. Daylight
            footage is bright, so there is a soft shade only around the text in
            the bottom-left, fading smoothly to nothing; the rest of the video
            stays untouched. */}
        <div
          className="absolute inset-0 hidden bg-[radial-gradient(ellipse_80%_100%_at_0%_100%,rgba(7,13,24,0.9)_0%,rgba(7,13,24,0.8)_30%,rgba(7,13,24,0.6)_50%,rgba(7,13,24,0.38)_65%,rgba(7,13,24,0.15)_80%,rgba(7,13,24,0)_100%)] lg:block"
          aria-hidden
        />
        <div className="absolute inset-y-0 left-0 hidden w-full max-w-lg flex-col items-start justify-end p-12 [text-shadow:0_1px_3px_rgba(0,0,0,0.55),0_2px_14px_rgba(0,0,0,0.4)] lg:flex">
          {renderCopy(true)}
        </div>

        {useVideo && canPlay && (
          <button
            type="button"
            onClick={togglePlay}
            aria-label={userPaused ? "Play video" : "Pause video"}
            className="absolute bottom-3 right-3 rounded-full border border-white/25 bg-navy-950/40 p-2.5 text-white/90 backdrop-blur-md transition-colors hover:bg-navy-950/60 lg:bottom-5 lg:right-5"
          >
            {userPaused ? <Play size={14} /> : <Pause size={14} />}
          </button>
        )}
      </div>
    </section>
  );
}
