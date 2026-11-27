/** An error returned or inferred from the AtmoRouter HTTP API. */
export class AtmoRouterError extends Error {
  readonly status: number | undefined;
  readonly code: string | undefined;
  readonly body: unknown;

  constructor(message: string, options: { status?: number; code?: string; body?: unknown } = {}) {
    super(message);
    this.name = "AtmoRouterError";
    this.status = options.status;
    this.code = options.code;
    this.body = options.body;
  }
}

export class AtmoRouterAuthError extends AtmoRouterError {
  constructor(message: string, options: { status?: number; code?: string; body?: unknown } = {}) {
    super(message, options);
    this.name = "AtmoRouterAuthError";
  }
}
