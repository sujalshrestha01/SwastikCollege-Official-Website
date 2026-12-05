import { lazy, Suspense } from "react";
import { useSettings } from "../context/SettingsContext";

// The Dashain kite decorations use the GSAP animation library, which is large.
// These wrappers download the kites (and GSAP) only when the Dashain theme is
// switched on in Site Settings. Each kite component still does its own checks
// (dates, per-section toggles), so the behaviour is unchanged.

const FlyingKitesImpl = lazy(() => import("./FlyingKites"));
const DriftingKiteImpl = lazy(() => import("./DriftingKite"));
const SectionKitesImpl = lazy(() => import("./SectionKites"));
const HomepageKitesImpl = lazy(() => import("./HomepageKites"));

function gated(Impl) {
  return function KitesWhenEnabled(props) {
    const { settings } = useSettings();
    if (!settings?.dashainTheme?.enabled) return null;
    return (
      <Suspense fallback={null}>
        <Impl {...props} />
      </Suspense>
    );
  };
}

export const FlyingKites = gated(FlyingKitesImpl);
export const DriftingKite = gated(DriftingKiteImpl);
export const SectionKites = gated(SectionKitesImpl);
export const HomepageKites = gated(HomepageKitesImpl);
