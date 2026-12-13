"use client";

import { GoogleAnalytics } from "@next/third-parties/google";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";

declare global {
  interface Window {
    [key: `ga-disable-${string}`]: boolean | undefined;
  }
}

type AnalyticsChoice = "accepted" | "rejected" | null;
type ConsentSnapshot = AnalyticsChoice | "none" | "unavailable" | "loading";

const storageKey = "arch-design-studio:analytics-consent";
const privacyChoicesEvent = "arch-design-studio:open-privacy-choices";
const consentUpdatedEvent = "arch-design-studio:analytics-consent-updated";
const configuredMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
const measurementId =
  process.env.NODE_ENV === "production" &&
  configuredMeasurementId &&
  /^G-[A-Z0-9]+$/.test(configuredMeasurementId)
    ? configuredMeasurementId
    : undefined;

function updateAnalyticsConsent(granted: boolean) {
  if (!measurementId) return;

  window[`ga-disable-${measurementId}`] = !granted;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push([
    "consent",
    "update",
    {
      analytics_storage: granted ? "granted" : "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    },
  ]);
}

function subscribeToConsent(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(consentUpdatedEvent, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(consentUpdatedEvent, onStoreChange);
  };
}

function getConsentSnapshot(): ConsentSnapshot {
  try {
    const savedValue = window.localStorage.getItem(storageKey);
    return savedValue === "accepted" || savedValue === "rejected" ? savedValue : "none";
  } catch {
    return "unavailable";
  }
}

function getServerConsentSnapshot(): ConsentSnapshot {
  return "loading";
}

export function AnalyticsConsent() {
  const pathname = usePathname();
  const consentSnapshot = useSyncExternalStore(subscribeToConsent, getConsentSnapshot, getServerConsentSnapshot);
  const [temporaryChoice, setTemporaryChoice] = useState<AnalyticsChoice>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [storageWriteFailed, setStorageWriteFailed] = useState(false);

  const isAdminPage = pathname === "/archdesignstudio" || pathname.startsWith("/archdesignstudio/");
  const storedChoice =
    consentSnapshot === "accepted" || consentSnapshot === "rejected" ? consentSnapshot : null;
  const choice = temporaryChoice ?? storedChoice;
  const isReady = consentSnapshot !== "loading";
  const storageUnavailable = consentSnapshot === "unavailable" || storageWriteFailed;
  const isNoticeOpen = isReady && (choice === null || isSettingsOpen);

  useEffect(() => {
    updateAnalyticsConsent(choice === "accepted" && !isAdminPage);
  }, [choice, isAdminPage]);

  useEffect(() => {
    const openSettings = () => setIsSettingsOpen(true);
    window.addEventListener(privacyChoicesEvent, openSettings);
    return () => window.removeEventListener(privacyChoicesEvent, openSettings);
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV === "production" && configuredMeasurementId && !measurementId) {
      console.error("Google Analytics is disabled because NEXT_PUBLIC_GA_MEASUREMENT_ID is invalid.");
    }
  }, []);

  function chooseAnalytics(nextChoice: Exclude<AnalyticsChoice, null>) {
    updateAnalyticsConsent(nextChoice === "accepted" && !isAdminPage);
    setTemporaryChoice(nextChoice);

    try {
      window.localStorage.setItem(storageKey, nextChoice);
      setTemporaryChoice(null);
      setStorageWriteFailed(false);
      setIsSettingsOpen(false);
      window.dispatchEvent(new Event(consentUpdatedEvent));
    } catch {
      setStorageWriteFailed(true);
      setIsSettingsOpen(true);
    }
  }

  if (isAdminPage) return null;

  return (
    <>
      {isReady && choice === "accepted" && measurementId ? <GoogleAnalytics gaId={measurementId} /> : null}
      {isReady && isNoticeOpen ? (
        <aside className="analytics-consent" aria-labelledby="analytics-consent-title">
          <h2 id="analytics-consent-title">Your privacy choices</h2>
          <p>
            We use Google Analytics to understand site visits. It loads only if you accept. We do not send names,
            email addresses, phone numbers, or contact messages to Analytics. You can change your choice using
            “Privacy choices” in the footer.
          </p>
          {storageUnavailable ? (
            <p className="analytics-consent-status" role="status">
              Your browser could not save this choice. It will apply for this visit only.
            </p>
          ) : null}
          <div className="analytics-consent-actions">
            <button type="button" onClick={() => chooseAnalytics("accepted")}>Accept analytics</button>
            <button type="button" onClick={() => chooseAnalytics("rejected")}>Reject analytics</button>
            {storageUnavailable && choice !== null ? (
              <button type="button" onClick={() => setIsSettingsOpen(false)}>Continue</button>
            ) : null}
          </div>
        </aside>
      ) : null}
    </>
  );
}
