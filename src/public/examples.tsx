import { CareersPage, ContactForm, type PublicConfig } from "./components";
// Replace these slugs with the four identities seeded in your backend.
export const websiteConfigs = [
  "website-1",
  "website-2",
  "website-3",
  "website-4",
].map((websiteSlug) => ({
  websiteSlug,
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api",
}));
export function WebsiteIntegration({ config }: { config: PublicConfig }) {
  return (
    <main className="mx-auto grid max-w-4xl gap-12 p-6">
      <CareersPage {...config} />
      <section>
        <h2 className="mb-5 text-2xl font-semibold">Contact us</h2>
        <ContactForm {...config} />
      </section>
    </main>
  );
}
export function Website1() {
  return <WebsiteIntegration config={websiteConfigs[0]} />;
}
export function Website2() {
  return <WebsiteIntegration config={websiteConfigs[1]} />;
}
export function Website3() {
  return <WebsiteIntegration config={websiteConfigs[2]} />;
}
export function Website4() {
  return <WebsiteIntegration config={websiteConfigs[3]} />;
}
