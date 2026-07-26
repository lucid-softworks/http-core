import { describe, expect, it, vi } from "vitest";

import {
  createHttpContext,
  isSafeHttpMethod,
  mergeHttpHeaders,
  normalizeHttpMethod,
  withHttpHeaders,
} from "../src/index.js";

describe("http core", () => {
  it("creates default and customized request contexts", () => {
    const generated = createHttpContext();
    expect(generated.requestId).toBeTruthy();
    expect(generated.params).toEqual({});
    expect(generated.state).toBeInstanceOf(Map);
    generated.waitUntil(Promise.resolve());

    const waitUntil = vi.fn<(promise: PromiseLike<unknown>) => void>();
    const state = new Map<string, unknown>();
    const context = createHttpContext({
      params: { id: "1" },
      requestId: "request-1",
      state,
      waitUntil,
    });
    context.waitUntil(Promise.resolve());
    expect(context).toMatchObject({
      params: { id: "1" },
      requestId: "request-1",
      state,
    });
    expect(waitUntil).toHaveBeenCalledOnce();
  });

  it("normalizes and classifies methods", () => {
    expect(normalizeHttpMethod(" post ")).toBe("POST");
    expect(isSafeHttpMethod("get")).toBe(true);
    expect(isSafeHttpMethod("HEAD")).toBe(true);
    expect(isSafeHttpMethod(" options ")).toBe(true);
    expect(isSafeHttpMethod("PATCH")).toBe(false);
  });

  it("merges headers and clones responses", async () => {
    const headers = mergeHttpHeaders(
      { accept: "text/plain", x: "old" },
      undefined,
      {
        x: "new",
      },
    );
    expect(Object.fromEntries(headers)).toEqual({
      accept: "text/plain",
      x: "new",
    });

    const response = withHttpHeaders(
      new Response("hello", {
        headers: { x: "first" },
        status: 201,
        statusText: "Created here",
      }),
      { x: "second" },
    );
    expect(await response.text()).toBe("hello");
    expect(response.status).toBe(201);
    expect(response.statusText).toBe("Created here");
    expect(response.headers.get("x")).toBe("second");
  });
});
