import { test, expect } from "@playwright/test";
import { mockRecordings, mockTranscription } from "./fixtures";

const API_BASE = "https://heidi-interview.free.beeceptor.com/api";

test.beforeEach(async ({ page }) => {
  await page.route(`${API_BASE}/recordings`, (route) =>
    route.fulfill({ json: mockRecordings })
  );

  await page.route(`${API_BASE}/recordings/*/transcription`, (route) =>
    route.fulfill({ json: mockTranscription })
  );
});

test.describe("Recordings list", () => {
  test("displays all recordings fetched from the API", async ({ page }) => {
    await page.goto("/");

    for (const rec of mockRecordings) {
      await expect(page.getByText(rec.title)).toBeVisible();
    }
  });

  test("shows recording metadata (date and duration)", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByText("Mar 15, 2025").first()).toBeVisible();
    await expect(page.getByText("14:07").first()).toBeVisible();
  });
});

test.describe("Recording detail and transcription", () => {
  test("shows detail panel with audio player when a recording is selected", async ({ page }) => {
    await page.goto("/");

    await page.getByText("Annual Check-up — Sarah Johnson").click();

    const detailPanel = page.locator("main");
    await expect(detailPanel.getByRole("heading", { name: "Annual Check-up — Sarah Johnson" })).toBeVisible();
    await expect(detailPanel.locator("audio")).toBeVisible();
    await expect(detailPanel.getByRole("heading", { name: "Transcription", exact: true })).toBeVisible();
  });

  test("loads and displays transcription segments grouped by speaker", async ({ page }) => {
    await page.goto("/");
    await page.getByText("Annual Check-up — Sarah Johnson").click();

    for (const seg of mockTranscription) {
      await expect(page.getByText(seg.text)).toBeVisible();
    }

    const doctorBadges = page.getByText("Doctor", { exact: true });
    await expect(doctorBadges.first()).toBeVisible();

    const patientBadges = page.getByText("Patient", { exact: true });
    await expect(patientBadges.first()).toBeVisible();
  });

  test("switches transcription when selecting a different recording", async ({ page }) => {
    await page.route(`${API_BASE}/recordings/rec-2/transcription`, (route) =>
      route.fulfill({
        json: [
          { id: "seg-10", speaker: "Nurse", text: "Mark, the doctor will be right with you.", startTime: 0.0, endTime: 2.5 },
        ],
      })
    );

    await page.goto("/");
    await page.getByText("Annual Check-up — Sarah Johnson").click();
    await expect(page.getByText("Good morning Sarah")).toBeVisible();

    await page.getByText("Follow-up Consultation — Mark Evans").click();
    await expect(page.getByText("Mark, the doctor will be right with you.")).toBeVisible();
    await expect(page.getByText("Good morning Sarah")).not.toBeVisible();
  });
});

test.describe("Transcription sync behaviour", () => {
  test("clicking a segment seeks the audio to that segment start time", async ({ page }) => {
    await page.goto("/");
    await page.getByText("Annual Check-up — Sarah Johnson").click();
    await expect(page.getByText("Good morning Sarah")).toBeVisible();

    await page.getByText("Let me check your blood pressure").click();

    const currentTime = await page.locator("audio").evaluate(
      (el: HTMLAudioElement) => el.currentTime
    );
    expect(currentTime).toBe(8.0);
  });

  test("clicking a different segment updates audio currentTime accordingly", async ({ page }) => {
    await page.goto("/");
    await page.getByText("Annual Check-up — Sarah Johnson").click();
    await expect(page.getByText("Sounds good, thank you.")).toBeVisible();

    await page.getByText("Sounds good, thank you.").click();
    const time1 = await page.locator("audio").evaluate((el: HTMLAudioElement) => el.currentTime);
    expect(time1).toBe(13.0);

    await page.getByText("Good morning Sarah").click();
    const time2 = await page.locator("audio").evaluate((el: HTMLAudioElement) => el.currentTime);
    expect(time2).toBe(0.0);
  });

  test("active segment highlights when audio time is within its range", async ({ page }) => {
    await page.goto("/");
    await page.getByText("Annual Check-up — Sarah Johnson").click();
    await expect(page.getByText("Overall pretty good")).toBeVisible();

    await page.locator("audio").evaluate((el: HTMLAudioElement) => {
      el.currentTime = 5.0;
      el.dispatchEvent(new Event("timeupdate"));
    });

    const seg2Row = page.getByText("Overall pretty good, but I've had some headaches").locator("..");
    await expect(seg2Row).toHaveClass(/bg-white\/10/);
  });

  test("highlight moves to a new segment as audio time changes", async ({ page }) => {
    await page.goto("/");
    await page.getByText("Annual Check-up — Sarah Johnson").click();
    await expect(page.getByText("Good morning Sarah, how have you been feeling")).toBeVisible();

    await page.locator("audio").evaluate((el: HTMLAudioElement) => {
      el.currentTime = 1.0;
      el.dispatchEvent(new Event("timeupdate"));
    });

    const seg1Row = page.getByText("Good morning Sarah, how have you been feeling").locator("..");
    await expect(seg1Row).toHaveClass(/bg-white\/10/);

    await page.locator("audio").evaluate((el: HTMLAudioElement) => {
      el.currentTime = 9.0;
      el.dispatchEvent(new Event("timeupdate"));
    });

    await expect(seg1Row).not.toHaveClass(/bg-white\/10/);

    const seg3Row = page.getByText("Let me check your blood pressure").locator("..");
    await expect(seg3Row).toHaveClass(/bg-white\/10/);
  });

  test("no segment is highlighted when audio time is between segments", async ({ page }) => {
    await page.goto("/");
    await page.getByText("Annual Check-up — Sarah Johnson").click();
    await expect(page.getByText("Good morning Sarah")).toBeVisible();

    await page.locator("audio").evaluate((el: HTMLAudioElement) => {
      el.currentTime = 3.3;
      el.dispatchEvent(new Event("timeupdate"));
    });

    const segmentRows = page.locator("[role='button']").filter({ has: page.locator("p") });
    const count = await segmentRows.count();
    for (let i = 0; i < count; i++) {
      await expect(segmentRows.nth(i)).not.toHaveClass(/bg-white\/10/);
    }
  });

  test("clicking a speaker group seeks to the first segment of that group", async ({ page }) => {
    await page.goto("/");
    await page.getByText("Annual Check-up — Sarah Johnson").click();
    await expect(page.getByText("Overall pretty good")).toBeVisible();

    const patientBadge = page.getByText("Patient", { exact: true }).first();
    await patientBadge.click();

    const currentTime = await page.locator("audio").evaluate(
      (el: HTMLAudioElement) => el.currentTime
    );
    expect(currentTime).toBe(3.5);
  });
});
