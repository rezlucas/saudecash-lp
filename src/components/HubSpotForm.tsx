"use client";

import Script from "next/script";

export default function HubSpotForm({
  formId = "21f24cce-6676-49cd-a04c-e65bbc29c4f5",
}: {
  formId?: string;
}) {
  return (
    <>
      <Script
        src="https://js.hsforms.net/forms/embed/50999563.js"
        strategy="afterInteractive"
      />
      <div
        className="hs-form-frame"
        data-region="na1"
        data-form-id={formId}
        data-portal-id="50999563"
      />
    </>
  );
}
