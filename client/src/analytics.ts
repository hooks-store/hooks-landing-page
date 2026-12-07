const ANALYTICS_SCRIPT_ID = "umami-analytics-script";
const GTM_SCRIPT_ID = "google-tag-manager-script";
const GTM_ID = "GTM-5XWW96PG";
const GA_MEASUREMENT_ID = "G-RYS7LXPPL5";
const CONSENT_COOKIE = "hooks_analytics_consent";
const ANALYTICS_START_DELAY_MS = 7000;

const analyticsEndpoint = import.meta.env.VITE_ANALYTICS_ENDPOINT;
const analyticsWebsiteId = import.meta.env.VITE_ANALYTICS_WEBSITE_ID;
const posthogProjectToken = import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN;
const posthogHost = import.meta.env.VITE_PUBLIC_POSTHOG_HOST;

type WindowWithDataLayer = Window & {
  dataLayer?: unknown[];
};

function runAfterPageLoad(callback: () => void) {
  const run = () => {
    window.setTimeout(callback, ANALYTICS_START_DELAY_MS);
  };

  if (document.readyState === "complete") {
    run();
    return;
  }

  window.addEventListener("load", run, { once: true });
}

function initPosthog() {
  if (!posthogProjectToken || !posthogHost) {
    return;
  }

  void import("posthog-js")
    .then(({ default: posthog }) => {
      posthog.init(posthogProjectToken, {
        api_host: posthogHost,
        defaults: "2026-01-30",
      });
    })
    .catch(() => undefined);
}

function initUmami() {
  if (
    !analyticsEndpoint ||
    !analyticsWebsiteId ||
    document.getElementById(ANALYTICS_SCRIPT_ID)
  ) {
    return;
  }

  const script = document.createElement("script");

  script.id = ANALYTICS_SCRIPT_ID;
  script.defer = true;
  script.src = `${analyticsEndpoint.replace(/\/+$/, "")}/umami`;
  script.dataset.websiteId = analyticsWebsiteId;

  document.body.appendChild(script);
}

function initGoogleTagManager() {
  if (document.getElementById(GTM_SCRIPT_ID)) {
    return;
  }

  const win = window as WindowWithDataLayer;
  win.dataLayer = win.dataLayer || [];
  win.dataLayer.push(
    { "gtm.start": new Date().getTime(), event: "gtm.js" },
    { event: "hooks_analytics_ready" },
  );

  const script = document.createElement("script");
  script.id = GTM_SCRIPT_ID;
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;

  document.head.appendChild(script);
}

export function getAnalyticsConsent() {
  return document.cookie.split("; ").find(cookie => cookie.startsWith(`${CONSENT_COOKIE}=`))
    ?.slice(CONSENT_COOKIE.length + 1);
}

export function setAnalyticsConsent(consent: "granted" | "denied") {
  const wasGranted = getAnalyticsConsent() === "granted";
  document.cookie = `${CONSENT_COOKIE}=${consent}; Domain=hooks.store; Path=/; Max-Age=15552000; SameSite=Lax; Secure`;

  if (consent === "granted" && getAnalyticsConsent() === "granted") {
    initGoogleTagManager();
  } else if (wasGranted && consent === "denied") {
    Reflect.set(window, `ga-disable-${GA_MEASUREMENT_ID}`, true);
    window.location.reload();
  }
}

export const analyticsConsentAvailable = window.location.hostname === "hooks.store";

if (analyticsConsentAvailable && getAnalyticsConsent() === "granted") {
  initGoogleTagManager();
}

runAfterPageLoad(() => {
  initPosthog();
  initUmami();
});
