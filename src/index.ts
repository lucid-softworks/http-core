export type MaybePromise<T> = T | PromiseLike<T>;

export type HttpContext = Readonly<{
  params: Readonly<Record<string, string>>;
  requestId: string;
  state: Map<string, unknown>;
  waitUntil: (promise: PromiseLike<unknown>) => void;
}>;

export type HttpHandler = (
  request: Request,
  context: HttpContext,
) => MaybePromise<Response>;

export type HttpContextOptions = Readonly<{
  params?: Readonly<Record<string, string>>;
  requestId?: string;
  state?: Map<string, unknown>;
  waitUntil?: (promise: PromiseLike<unknown>) => void;
}>;

/** Creates an isolated context for one HTTP request. */
export function createHttpContext(
  options: HttpContextOptions = {},
): HttpContext {
  return {
    params: options.params ?? {},
    requestId: options.requestId ?? crypto.randomUUID(),
    state: options.state ?? new Map(),
    waitUntil: options.waitUntil ?? (() => undefined),
  };
}

/** Returns an uppercase HTTP method. */
export function normalizeHttpMethod(method: string): string {
  return method.trim().toUpperCase();
}

/** Whether a method is conventionally safe and read-only. */
export function isSafeHttpMethod(method: string): boolean {
  const normalized = normalizeHttpMethod(method);
  return (
    normalized === "GET" || normalized === "HEAD" || normalized === "OPTIONS"
  );
}

/** Merges header sources from left to right. */
export function mergeHttpHeaders(
  ...sources: readonly (HeadersInit | undefined)[]
): Headers {
  const headers = new Headers();
  for (const source of sources) {
    if (source !== undefined) {
      new Headers(source).forEach((value, key) => headers.set(key, value));
    }
  }
  return headers;
}

/** Clones a response while applying additional headers. */
export function withHttpHeaders(
  response: Response,
  headers: HeadersInit,
): Response {
  return new Response(response.body, {
    headers: mergeHttpHeaders(response.headers, headers),
    status: response.status,
    statusText: response.statusText,
  });
}
