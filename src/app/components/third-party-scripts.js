"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { isMedicalRecordsPage } from "../lib/medical-records-forms.mjs";

const EMITRR_WEBCHAT_ID = "5c737ff6-8cdb-4c21-89b7-e38adce4f442";
const GOOGLE_ANALYTICS_ID = "G-2FEBLJP9NJ";

function initializeEmitrrWidget() {
  if (
    window.__fmaEmitrrWidgetInitialized ||
    typeof window.EmitrrWidget?.initV2 !== "function"
  ) {
    return;
  }

  window.EmitrrWidget.initV2({
    webchatId: EMITRR_WEBCHAT_ID,
  });
  window.__fmaEmitrrWidgetInitialized = true;
}

export default function ThirdPartyScripts() {
  const pathname = usePathname() || "";
  if (
    pathname === "/admin" || pathname.startsWith("/admin/") ||
    pathname === "/aco-notice" || pathname.startsWith("/aco-notice/") ||
    isMedicalRecordsPage(pathname)
  ) return null;
  return (
    <>
      <Script
        id="reachlocal-loader"
        src="https://cdn.rlets.com/capture_static/mms/mms.js"
        strategy="afterInteractive"
      />
      <Script
        id="google-analytics-loader"
        src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ANALYTICS_ID}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics-config" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          gtag('config', '${GOOGLE_ANALYTICS_ID}');
        `}
      </Script>
      <Script
        id="emitrr-widget-loader"
        src="https://widget.emitrr.com/v1.0.0/emitrr-widget.js"
        strategy="afterInteractive"
        onReady={initializeEmitrrWidget}
      />
    </>
  );
}
