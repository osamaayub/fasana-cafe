import "server-only";
import { unstable_rethrow } from "next/navigation";

/**
 * Runs a form action and turns an unexpected failure (database down, timeout, a bug) into a
 * friendly message the form can show, instead of throwing to the error page and wiping what
 * the guest typed. redirect() and notFound() are passed through untouched. The real error is
 * logged on the server only.
 */
export async function guard<T>(name: string, run: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await run();
  } catch (err) {
    unstable_rethrow(err);
    console.error(`action ${name} failed`, err);
    return fallback;
  }
}
