const { test, expect, describe, beforeEach } = require("@playwright/test");
//const { describe, beforeEach } = require("node:test");
const { loginWith, createNote } = require("./helper");

describe("Note app", () => {
  beforeEach("Pre steps", async ({ page, request }) => {
    await request.post("/api/testing/reset");
    await request.post("/api/users", {
      data: {
        name: "Test User",
        username: "username",
        password: "password",
      },
    });

    await page.goto("/");
  });

  test("Front page can be opened", async ({ page }) => {
    const locator = page.getByText("Notes");
    await expect(locator).toBeVisible();
    await expect(page.getByText("Note app")).toBeVisible();
  });

  test("User can login", async ({ page }) => {
    await page.getByRole("button", { name: "login" }).click();

    //get by label
    //await page.getByLabel('username').fill('mluukkai')
    //await page.getByLabel('password').fill('salainen')

    //option 1
    //const textboxes = await page.getByRole('textbox').all()
    //await textboxes[0].fill('username')
    //await textboxes[1].fill('password')

    //option 2
    //await page.getByRole("textbox").first().fill("username");
    //await page.getByRole("textbox").last().fill("password");
    //await page.getByRole("button", { name: "login" }).click();

    //option 3
    await loginWith(page, "username", "password");

    await expect(page.getByText("User logged in")).toBeVisible();
  });

  test("login faile with wrong credenitals", async ({ page }) => {
    await loginWith(page, "username", "password");

    const errorDiv = page.locator(".error");
    await expect(errorDiv).toContainText("wrong credentials");

    await expect(errorDiv).toHaveCSS("border-style", "solid");
    await expect(errorDiv).toHaveCSS("color", "rgb(255, 0, 0)");

    await expect(page.getByText("User logged in")).not.toBeVisible();
  });

  describe("When logged in", () => {
    beforeEach("pre steps", async ({ page }) => {
      await loginWith(page, "username", "password");
    });

    test("a new note can be created", async ({ page }) => {
      await createNote(page, "a note created by playwright");
      await expect(
        page.getByText("a note created by playwright"),
      ).toBeVisible();
    });

    describe("and a note exists", () => {
      beforeEach(async ({ page }) => {
        await createNote(page, "another note created by playwright");
      });

      test("importance can be changed", async ({ page }) => {
        await page.getByRole("button", { name: "make not important" }).click();
        await expect(page.getByText("make important")).toBeVisible();
      });

      test("one of those can be made nonimportant", async ({ page }) => {
        const otherNoteText = page.getByText(
          "another note created by playwright",
        );
        const otherNoteElement = otherNoteText.locator("..");

        await otherNoteElement
          .getByRole("button", { name: "make not important" })
          .click();
        await expect(
          otherNoteElement.getByText("make important"),
        ).toBeVisible();
      });
    });

    describe("and several notes exists", () => {
      beforeEach(async ({ page }) => {
        await createNote(page, "first note");
        //await page.pause()
        await createNote(page, "second note");
        await createNote(page, "third note");
      });

      test("one of those can be made nonimportant", async ({ page }) => {
        const otherNoteText = page.getByText("second note");
        const otherNoteElement = otherNoteText.locator("..");

        await otherNoteElement
          .getByRole("button", { name: "make not important" })
          .click();
        await expect(
          otherNoteElement.getByText("make important"),
        ).toBeVisible();
      });
    });
  });
});
