import { expect, test, type Page } from "@playwright/test";

import {
  genericAiError,
  mockedAiAnswerBody,
  mockedAiResponse,
  publicLlmsHrefPattern,
} from "./site-fixtures";

const isKaspaAiEnabled = /^(1|true|yes|on)$/i.test(
  process.env.NEXT_PUBLIC_KASPA_AI_ENABLED ?? "",
);

async function sendLauncherQuestion(page: Page, question: string) {
  const launcherInput = page.getByPlaceholder("Ask anything...");
  const sendButton = page.getByRole("button", { name: /send message/i });

  await expect(launcherInput).toBeVisible();
  await expect(launcherInput.locator("xpath=ancestor::*[@inert]")).toHaveCount(
    0,
  );
  await launcherInput.fill(question);
  await expect(launcherInput).toHaveValue(question);
  await expect(sendButton).toBeEnabled();
  await sendButton.click();
}

test.describe("when Kaspa AI is disabled", () => {
  test.skip(isKaspaAiEnabled, "Kaspa AI is enabled for this run");

  test("hides launchers and blocks the ASK route", async ({
    page,
    request,
  }) => {
    for (const path of ["/", "/lore", "/hodl", "/build", "/not-found-test"]) {
      await page.goto(path);

      await expect(
        page.getByRole("button", { name: /^ask anything$/i }),
      ).toHaveCount(0);
    }

    await page.goto("/build");

    await expect(
      page.getByRole("button", { name: /^Ask Kaspa AI$/i }),
    ).toHaveCount(0);
    await expect(page.getByRole("button", { name: /^Open AI$/i })).toHaveCount(
      0,
    );
    await expect(
      page.getByText("How do I build and sign a transaction?"),
    ).toHaveCount(0);
    await expect(page.getByText(/Kaspa AI/)).toHaveCount(0);

    await page.goto("/hodl");

    await expect(page.getByRole("button", { name: /^Open AI$/i })).toHaveCount(
      0,
    );
    await expect(page.getByText("How do I back up my wallet?")).toHaveCount(0);
    await expect(page.getByText(/Kaspa AI/)).toHaveCount(0);

    const response = await request.post("/api/ask", {
      data: { question: "What is Kaspa?" },
    });

    expect(response.status()).toBe(503);
    expect(await response.json()).toEqual({
      error: "Kaspa AI is temporarily unavailable.",
    });
  });
});

test.describe("when Kaspa AI is enabled", () => {
  test.skip(!isKaspaAiEnabled, "Kaspa AI is disabled for this run");

  test("keeps the composer inside the visible viewport while typing", async ({
    page,
  }) => {
    await page.goto("/build");
    await page.getByRole("button", { name: /^ask anything$/i }).click();
    const input = page.getByPlaceholder("Ask anything...");
    await input.focus();
    await input.fill("Can I see this?");
    const resize = async (height: number, offsetTop: number) => {
      await page.evaluate(
        ({ height, offsetTop }) => {
          const viewport = window.visualViewport!;
          Object.defineProperties(viewport, {
            height: { configurable: true, value: height },
            offsetTop: { configurable: true, value: offsetTop },
          });
          viewport.dispatchEvent(new Event("resize"));
        },
        { height, offsetTop },
      );
      await expect
        .poll(async () => {
          const box = await input.boundingBox();
          return (
            box &&
            box.y >= offsetTop &&
            box.y + box.height <= height + offsetTop
          );
        })
        .toBe(true);
    };
    await resize(355, 0);
    await resize(310, 72);
    await expect(input).toHaveValue("Can I see this?");
    expect(
      await page.evaluate(
        () =>
          (
            navigator as Navigator & {
              virtualKeyboard?: { overlaysContent: boolean };
            }
          ).virtualKeyboard?.overlaysContent,
      ),
    ).not.toBe(true);
    await resize(page.viewportSize()!.height, 0);
    await expect
      .poll(async () => (await input.boundingBox())!.y)
      .toBeGreaterThan(page.viewportSize()!.height - 90);
  });

  test("plays a cited segment on demand and keeps ordinary sources external", async ({
    page,
  }) => {
    const url = "https://www.youtube.com/watch?v=v1FWc5r-Ub0&t=489s";
    await page.route("https://www.youtube-nocookie.com/**", (route) =>
      route.fulfill({ body: "mock player" }),
    );
    await page.route("**/api/ask", (route) =>
      route.fulfill({
        json: {
          answer: `Interview [\\[14\\]](${url}). [Other](https://youtube.com.example.org/watch?v=v1FWc5r-Ub0)\n\n### Sources\n- [14] [Interview](${url})\n- [15] [Research](https://kaspa.org/research)`,
        },
      }),
    );
    await page.goto("/build");
    await page.getByRole("button", { name: /^ask anything$/i }).click();
    await sendLauncherQuestion(page, "Latest Kaspa videos");
    const player = page.locator('iframe[title="YouTube"]');
    await expect(
      page.getByRole("link", { name: "Other", exact: true }),
    ).toBeVisible();
    await expect(player).toHaveCount(0);
    await page.getByRole("button", { name: /\[14\].*8:09/ }).click();
    await expect(player).toBeInViewport();
    await expect(player).toHaveAttribute(
      "src",
      /^https:\/\/www\.youtube-nocookie\.com\/embed\/v1FWc5r-Ub0\?start=489&/,
    );
    await expect(
      page.getByRole("link", { name: /^YouTube · 8:09/ }),
    ).toHaveAttribute("href", url);
    await page.getByRole("button", { name: /Close panel · YouTube/ }).click();
    await expect(player).toHaveCount(0);
    await page.getByText("Sources (2)").click();
    await expect(
      page.locator(".ai-sources").getByRole("link", { name: /Research/ }),
    ).toHaveAttribute("href", "https://kaspa.org/research");
    await page.getByRole("button", { name: /Interview/ }).click();
    await expect(player).toBeInViewport();
  });

  for (const [entry, previous, help] of [
    ["next", "build", "#build-help"],
    ["build", "hodl", "#help"],
  ]) {
    test(`loading ${previous} prompts keeps ${entry} in place`, async ({
      page,
    }) => {
      await page.goto(`/${entry}`);
      const current = page.locator(`#page-${entry}`);
      const top = () =>
        current.evaluate((node) => node.getBoundingClientRect().top);
      const before = await top();

      // Opening the menu mounts the previous page without scrolling.
      const language = page.locator("[data-language-selector]:visible");
      await language
        .getByRole("button", { name: "Language", exact: true })
        .click();
      const questions = page.locator(help).getByRole("button", { name: /\?$/ });
      await expect(questions).toHaveCount(4);
      const labels = await questions.allTextContents();
      await page.evaluate(
        () =>
          new Promise<void>((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          ),
      );
      expect(Math.abs((await top()) - before)).toBeLessThan(1);
      await expect(language.getByRole("menu")).toBeVisible();

      // Activating the page rerenders its section navigation.
      await page.keyboard.press("Escape");
      await page
        .locator(help)
        .evaluate((node) => node.scrollIntoView({ behavior: "instant" }));
      await expect(page).toHaveURL(new RegExp(`/${previous}$`));
      await expect(questions).toHaveText(labels);
    });
  }

  test("AI launcher stays collapsed until opened and returns a mock answer", async ({
    page,
  }) => {
    await page.route("**/api/ask", async (route) => {
      await page.waitForTimeout(300);
      await route.fulfill({
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
        },
        body: mockedAiResponse,
      });
    });

    await page.goto("/build");

    const openLauncherButton = page.getByRole("button", {
      name: /^ask anything$/i,
    });
    const launcherInput = page.getByPlaceholder("Ask anything...");

    await expect(launcherInput).toHaveCount(0);
    await expect(page.getByRole("link", { name: /^ChatGPT$/ })).toHaveCount(0);

    await openLauncherButton.click();

    await expect(
      page.getByRole("heading", { name: /ask anything about kaspa/i }),
    ).toBeVisible();
    await expect(launcherInput).toBeVisible();
    await expect(page.getByRole("link", { name: /^ChatGPT$/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /^ChatGPT$/ })).toHaveAttribute(
      "href",
      publicLlmsHrefPattern,
    );
    await expect(page.getByRole("link", { name: /^Grok$/ })).toHaveAttribute(
      "href",
      /grok\.com\/\?q=.*llms\.txt/i,
    );
    await expect(page.getByRole("link", { name: /^Perplexity$/ })).toHaveCount(
      0,
    );
    await expect(
      page.getByRole("button", { name: "How do covenants work on Kaspa?" }),
    ).toBeVisible();
    await expect(
      page.getByText(/do not share private keys or recovery phrases/i),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /^Kaspa Knowledge Lab$/i }),
    ).toHaveAttribute("href", "https://lab.kaspa.news/docs#privacy");

    await sendLauncherQuestion(page, "What is Kaspa?");

    await expect(page.getByText(mockedAiAnswerBody)).toBeVisible();
    await expect(page.getByText("Sources (2)")).toBeVisible();
    await expect(page.getByRole("link", { name: "Kaspa docs" })).toBeHidden();

    await page.getByText("Sources (2)").click();

    await expect(page.getByRole("link", { name: "Kaspa docs" })).toBeVisible();
    await expect(page.getByRole("button", { name: /^copy$/i })).toBeVisible();
    await expect(
      page.getByRole("link", { name: /lab\.kaspa\.news/i }),
    ).toHaveAttribute("href", "https://lab.kaspa.news");
    await page.getByRole("button", { name: /privacy notice/i }).click();
    await expect(
      page.getByRole("tooltip", {
        name: /do not share private keys or recovery phrases/i,
      }),
    ).toBeVisible();
  });

  test("AI launcher streams SSE answers, supports Simplify, follow-up history, and New chat", async ({
    page,
  }) => {
    const capturedBodies: Array<{
      messages?: Array<{ role: string; content: string }>;
      simple?: boolean;
      stream?: boolean;
    }> = [];

    await page.route("**/api/ask", async (route) => {
      capturedBodies.push(route.request().postDataJSON());
      const callIndex = capturedBodies.length;

      const sseBody =
        callIndex === 1
          ? [
              ": still working",
              "",
              "event: token",
              'data: "GHOSTDAG orders "',
              "",
              "event: token",
              'data: "parallel blocks."',
              "",
              "event: done",
              `data: ${JSON.stringify({
                answer:
                  "GHOSTDAG orders parallel blocks [\\[1\\]](https://github.com/kaspanet/research).\n\n### Sources\n- [1] [Research paper](https://github.com/kaspanet/research)",
                rawAnswer: "GHOSTDAG orders parallel blocks [1].",
                requestId: "req_test_1",
              })}`,
              "",
            ].join("\n")
          : callIndex === 2
            ? [
                "event: done",
                `data: ${JSON.stringify({
                  answer:
                    "Think of GHOSTDAG like a multi-lane highway instead of a single lane.",
                  rawAnswer:
                    "Think of GHOSTDAG like a multi-lane highway instead of a single lane.",
                  requestId: "req_test_2",
                })}`,
                "",
              ].join("\n")
            : [
                "event: done",
                `data: ${JSON.stringify({
                  answer: "DAGKnight removes the fixed k parameter.",
                  rawAnswer: "DAGKnight removes the fixed k parameter.",
                  requestId: "req_test_3",
                })}`,
                "",
              ].join("\n");

      await route.fulfill({
        status: 200,
        headers: {
          "Content-Type": "text/event-stream; charset=utf-8",
        },
        body: sseBody,
      });
    });

    await page.goto("/");
    const buyKaspaLink = page.getByRole("link", { name: /^Buy Kaspa$/i });
    const askBarButton = page.getByRole("button", { name: /^ask anything$/i });
    const [buyBox, askBarBox] = await Promise.all([
      buyKaspaLink.boundingBox(),
      askBarButton.boundingBox(),
    ]);
    expect(buyBox).not.toBeNull();
    expect(askBarBox).not.toBeNull();
    expect(askBarBox!.y - (buyBox!.y + buyBox!.height)).toBeGreaterThanOrEqual(
      16,
    );

    await askBarButton.click();
    await expect(
      page.getByRole("button", { name: "What is Kaspa's current hashrate?" }),
    ).toBeVisible();

    await sendLauncherQuestion(page, "What is GHOSTDAG?");
    await expect(
      page.getByText(/GHOSTDAG orders parallel blocks/i),
    ).toBeVisible();
    await expect(page.getByText("Sources (1)")).toBeVisible();

    await page.getByRole("button", { name: /^simplify$/i }).click();
    await expect(
      page.getByText(/multi-lane highway instead of a single lane/i),
    ).toBeVisible();
    await expect(page.getByText(/^simplified$/i)).toBeVisible();

    await sendLauncherQuestion(page, "How is DAGKnight different?");
    await expect(
      page.getByText("DAGKnight removes the fixed k parameter."),
    ).toBeVisible();

    expect(capturedBodies).toHaveLength(3);
    expect(capturedBodies[0]?.stream).toBe(true);
    expect(capturedBodies[1]?.simple).toBe(true);
    expect(capturedBodies[1]?.messages).toEqual([
      { role: "user", content: "What is GHOSTDAG?" },
    ]);
    expect(capturedBodies[2]?.messages).toEqual([
      { role: "user", content: "What is GHOSTDAG?" },
      {
        role: "assistant",
        content:
          "Think of GHOSTDAG like a multi-lane highway instead of a single lane.",
      },
      { role: "user", content: "How is DAGKnight different?" },
    ]);

    await page.getByRole("button", { name: /^new chat$/i }).click();
    await expect(
      page.getByRole("heading", { name: /ask anything about kaspa/i }),
    ).toBeVisible();
  });

  test("AI launcher shows a fallback when the ASK request fails", async ({
    page,
  }) => {
    await page.route("**/api/ask", async (route) => {
      await route.fulfill({
        status: 502,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
        },
        body: "ASK request failed",
      });
    });

    await page.goto("/build");

    await page.getByRole("button", { name: /^ask anything$/i }).click();

    await sendLauncherQuestion(page, "What is Kaspa?");

    await expect(page.getByText(genericAiError)).toBeVisible();
  });

  test("AI launcher renders translated UI on non-English locales", async ({
    page,
  }) => {
    await page.goto("/es");

    const openLauncherButton = page.getByRole("button", {
      name: /^pregunta lo que quieras$/i,
    });
    await expect(openLauncherButton).toBeVisible();
    await openLauncherButton.click();

    await expect(
      page.getByRole("heading", {
        name: /pregunta lo que quieras sobre kaspa/i,
      }),
    ).toBeVisible();
    await expect(
      page.getByPlaceholder("Pregunta lo que quieras..."),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "¿Qué problema resuelve Kaspa?" }),
    ).toBeVisible();
  });
});
