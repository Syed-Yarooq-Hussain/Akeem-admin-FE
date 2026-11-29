import { test, expect } from "@playwright/test";
test("public contact and CV forms scope by slug, omit admin auth and sanitize HTML", async ({
  page,
}) => {
  await page.route("**/api/public/websites/website-2/**", async (route) => {
    expect(route.request().headers().authorization).toBeUndefined();
    const body =
      route.request().method() === "GET"
        ? {
            title: "Engineer",
            location: "Berlin",
            employmentType: "FullTime",
            description:
              '<p>Safe content</p><img src=x onerror="window.xssExecuted=true"><script>window.xssExecuted=true</script>',
            requirements: "React",
          }
        : { message: "Received" };
    await route.fulfill({ json: body });
  });
  await page.goto("/tests/public.html");
  await expect(
    page.getByRole("heading", { name: "Engineer", exact: true }),
  ).toBeVisible();
  expect(await page.evaluate(() => "xssExecuted" in window)).toBe(false);
  await page.getByLabel("Name", { exact: true }).fill("Alex");
  await page
    .getByLabel("Email", { exact: true })
    .first()
    .fill("alex@example.com");
  await page.getByLabel("Subject", { exact: true }).fill("Hello");
  await page.getByLabel("Message", { exact: true }).fill("Please contact me");
  const contactRequest = page.waitForRequest((r) =>
    r.url().endsWith("/website-2/contact"),
  );
  await page.getByRole("button", { name: "Send message" }).click();
  expect((await contactRequest).postDataJSON()).toMatchObject({
    name: "Alex",
    captchaToken: "test-captcha",
  });
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: "Your message has been received" }),
  ).toBeVisible();
  await page.getByLabel("Full name").fill("Sam");
  await page
    .getByLabel("Email", { exact: true })
    .last()
    .fill("sam@example.com");
  await page
    .locator("input[type=file]")
    .setInputFiles({
      name: "resume.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-1.4\n%%EOF"),
    });
  const applicationRequest = page.waitForRequest((r) =>
    r.url().endsWith("/apply"),
  );
  await page.getByRole("button", { name: "Submit application" }).click();
  const request = await applicationRequest;
  expect(request.headers()["content-type"]).toContain(
    "multipart/form-data; boundary=",
  );
  expect(request.postData()).toContain('name="applicantName"');
  expect(request.postData()).toContain('filename="resume.pdf"');
  await expect(
    page.getByText("Your application has been received.", { exact: false }),
  ).toBeVisible();
});
