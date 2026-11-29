import { test, expect, type Page } from "@playwright/test";
const site1 = "11111111-1111-4111-8111-111111111111";
const site2 = "22222222-2222-4222-8222-222222222222";
const jobId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const sites = [site1, site2].map((id, i) => ({
  id,
  name: `Website ${i + 1}`,
  slug: `website-${i + 1}`,
  domain: `website${i + 1}.com`,
  status: "active",
}));
const contact = {
  id: "contact-1",
  name: "Alex Example",
  email: "alex@example.com",
  phone: "+4912345",
  subject: "A project inquiry",
  message: "Please contact me about this project.",
  websiteId: site1,
  status: "New",
  createdAt: "2026-11-15T12:00:00Z",
};
const job = {
  id: jobId,
  websiteId: site2,
  title: "Frontend Engineer",
  slug: "frontend-engineer",
  department: "Engineering",
  location: "Berlin",
  employmentType: "FullTime",
  description: "<p>Build useful products.</p>",
  requirements: "React experience",
  status: "Draft",
  createdAt: "2026-11-15T12:00:00Z",
};
async function setup(page: Page) {
  await page.route("**/api/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname;
    let body: unknown = {};
    if (path.endsWith("/auth/login") || path.endsWith("/auth/refresh"))
      body = {
        accessToken: "access-test",
        refreshToken: "refresh-test",
        expiresIn: 900,
      };
    else if (path.endsWith("/websites")) body = sites;
    else if (path.endsWith("/dashboard"))
      body = {
        totalContacts: 11,
        totalPublishedJobs: 2,
        totalApplications: 7,
        recentSubmissions: [contact],
        recentApplicants: [],
        applicationStatusBreakdown: [{ status: "New", count: "7" }],
      };
    else if (path.endsWith("/contacts/contact-1/status")) {
      contact.status = request.postDataJSON().status;
      body = contact;
    } else if (path.endsWith("/contacts/contact-1")) body = contact;
    else if (path.endsWith("/contacts"))
      body = {
        data: [contact],
        total: 21,
        page: Number(url.searchParams.get("page") || 1),
        limit: 10,
      };
    else if (path.endsWith("/jobs") && request.method() === "POST")
      body = { ...job, ...request.postDataJSON(), status: "Draft" };
    else if (path.endsWith(`/jobs/${jobId}/status`))
      body = { ...job, status: request.postDataJSON().status };
    else if (path.endsWith("/jobs"))
      body = { data: [job], total: 1, page: 1, limit: 10 };
    else if (path.endsWith("/applications"))
      body = { data: [], total: 0, page: 1, limit: 10 };
    else if (path.endsWith(`/jobs/${jobId}`)) body = job;
    await route.fulfill({ json: body });
  });
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/login/);
  await page.getByLabel("Email address").fill("admin@example.com");
  await page.getByLabel("Password", { exact: true }).fill("example-password");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Workspace overview" }),
  ).toBeVisible();
}
test("protected routes, real pagination metadata, details, status and logout", async ({
  page,
}) => {
  await setup(page);
  await page.getByRole("link", { name: "Contacts", exact: true }).click();
  await expect(page.getByText("1–10 of 21")).toBeVisible();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByText("11–20 of 21")).toBeVisible();
  await page.getByRole("button", { name: "View details" }).click();
  await expect(page.getByText(contact.message)).toBeVisible();
  await page.getByRole("dialog").getByRole("combobox").selectOption("Resolved");
  await expect(page.getByText("Contact status updated")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("link", { name: "Settings", exact: true }).click();
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(page).toHaveURL(/login/);
});
test("website selection scopes requests and draft is created before publish", async ({
  page,
}) => {
  await setup(page);
  await page.getByLabel("Filter by website").selectOption(site2);
  await page.getByRole("link", { name: "Jobs", exact: true }).click();
  await page.getByRole("button", { name: "Create job", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(
    dialog.getByRole("combobox", { name: "Website", exact: true }),
  ).toHaveValue(site2);
  await dialog
    .getByLabel("Job title", { exact: true })
    .fill("Frontend Engineer");
  await dialog.getByLabel("Job slug").fill("frontend-engineer");
  await dialog.getByLabel("Location", { exact: true }).fill("Berlin");
  await dialog.getByLabel("Job description").fill("Build useful products.");
  await dialog.getByLabel("Requirements").fill("React experience");
  const createRequest = page.waitForRequest(
    (r) => r.method() === "POST" && r.url().includes(`/websites/${site2}/jobs`),
  );
  const publishRequest = page.waitForRequest(
    (r) => r.method() === "PATCH" && r.url().includes(`/jobs/${jobId}/status`),
  );
  await dialog.getByRole("button", { name: "Publish job" }).click();
  const created = await createRequest;
  expect(created.postDataJSON()).not.toHaveProperty("websiteId");
  expect(created.postDataJSON()).not.toHaveProperty("status");
  expect((await publishRequest).postDataJSON()).toEqual({
    status: "Published",
  });
  await expect(
    page.getByText("Job published to the selected website"),
  ).toBeVisible();
});
test("concurrent unauthorized requests share one refresh and secrets are not persisted", async ({
  page,
}) => {
  await setup(page);
  let refreshes = 0;
  await page.route("**/api/admin/auth/refresh", async (route) => {
    refreshes++;
    await new Promise((resolve) => setTimeout(resolve, 100));
    await route.fulfill({
      json: { accessToken: "rotated-access", refreshToken: "rotated-refresh" },
    });
  });
  await page.route("**/api/admin/dashboard**", async (route) => {
    if (route.request().headers().authorization === "Bearer access-test")
      return route.fulfill({ status: 401, json: { message: "Expired" } });
    return route.fulfill({
      json: {
        totalContacts: 0,
        totalPublishedJobs: 0,
        totalApplications: 0,
        recentSubmissions: [],
        recentApplicants: [],
        applicationStatusBreakdown: [],
      },
    });
  });
  await page.getByLabel("Filter by website").selectOption(site1);
  await expect(page.getByText("Your pipeline starts here")).toBeVisible();
  expect(refreshes).toBe(1);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(
    "access-test",
  );
  await page.reload();
  await expect(page).toHaveURL(/login/);
});
test("mobile navigation and dark mode fit the viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await setup(page);
  await expect(page.getByLabel("Website", { exact: true })).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
  await page.getByLabel("Toggle theme").click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.getByLabel("Open menu").click();
  await page
    .getByRole("link", { name: "Websites", exact: true })
    .last()
    .click();
  await expect(
    page.getByRole("heading", { name: "Your websites" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Manage website" }).last().click();
  await expect(page.getByRole("heading", { name: "Website 2", exact: true })).toBeVisible();
  await page.screenshot({ path: "test-results/mobile-website.png", fullPage: true });
});
test("private CV downloads carry authorization and preserve the filename", async ({
  page,
}) => {
  await setup(page);
  const applicant = {
    id: "applicant-1",
    websiteId: site2,
    jobId,
    applicantName: "Sam Applicant",
    email: "sam@example.com",
    status: "New",
    createdAt: "2026-11-15T12:00:00Z",
    cvOriginalName: "Sam CV.pdf",
    cvMime: "application/pdf",
  };
  await page.route("**/api/admin/applications*", (route) =>
    route.fulfill({
      json: { data: [applicant], total: 1, page: 1, limit: 10 },
    }),
  );
  await page.route(
    "**/api/admin/applications/applicant-1/cv",
    async (route) => {
      expect(route.request().headers().authorization).toBe(
        "Bearer access-test",
      );
      await route.fulfill({
        contentType: "application/pdf",
        body: "%PDF-1.4\n%%EOF",
      });
    },
  );
  await page
    .getByRole("link", { name: "Job Applications", exact: true })
    .click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download CV" }).click();
  expect((await download).suggestedFilename()).toBe("Sam CV.pdf");
});
test("failed refresh returns to login instead of exposing cached records", async ({
  page,
}) => {
  await setup(page);
  await page.route("**/api/admin/auth/refresh", (route) =>
    route.fulfill({ status: 401, json: { message: "Session revoked" } }),
  );
  await page.route("**/api/admin/contacts*", (route) =>
    route.fulfill({ status: 401, json: { message: "Unauthorized" } }),
  );
  await page.getByRole("link", { name: "Contacts", exact: true }).click();
  await expect(page).toHaveURL(/login/);
  await expect(
    page.getByRole("heading", { name: "Welcome back" }),
  ).toBeVisible();
});
