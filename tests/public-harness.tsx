import React from "react";
import { createRoot } from "react-dom/client";
import { ContactForm, JobDetails } from "../src/public/components";
import "../src/styles.css";
const config = {
  websiteSlug: "website-2",
  apiBaseUrl: "/api",
  getCaptchaToken: async () => "test-captcha",
};
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <main className="mx-auto max-w-xl p-6">
      <ContactForm {...config} />
      <JobDetails {...config} jobId="aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa" />
    </main>
  </React.StrictMode>,
);
