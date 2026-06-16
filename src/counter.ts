/**
 * GlobalCounter — a Durable Object that maintains an atomic click counter.
 * Each POST to /click calls `increment()`, which reads the current value
 * from storage, bumps it by one, writes it back, and returns the new count.
 * This is safe for concurrent requests because DOs are single-threaded per
 * instance.
 */
export class GlobalCounter {
  private state: DurableObjectState;

  constructor(state: DurableObjectState, _env: unknown) {
    this.state = state;
  }

  /** Return the current count (default 0 if never incremented). */
  async getCount(): Promise<number> {
    return (await this.state.storage.get<number>("count")) ?? 0;
  }

  /** Atomically increment the counter and return the new value. */
  async increment(): Promise<number> {
    const current = await this.getCount();
    const next = current + 1;
    await this.state.storage.put("count", next);
    return next;
  }

  /**
   * The Durable Object's fetch handler.  Wrangler routes every request
   * bound to this DO through here.  We expose two actions via a simple
   * path convention:
   *
   *   GET  /count  → { count }
   *   POST /click  → { count }  (increments first)
   */
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "POST" && url.pathname === "/click") {
      const count = await this.increment();
      return Response.json({ count });
    }

    // Default: return current count.
    const count = await this.getCount();
    return Response.json({ count });
  }
}
