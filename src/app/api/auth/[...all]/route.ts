import {
  auth,
  ensureMongoConnected,
  isMongoConnectionError,
} from "@/lib/auth"; // path to your auth file
import { toNextJsHandler } from "better-auth/next-js";

const { POST: authPOST, GET: authGET } = toNextJsHandler(auth);

/**
 * Run a Better Auth handler against a live Mongo connection. A transient
 * connect failure closes the shared client's topology permanently
 * (MongoTopologyClosedError on every later operation), so revive the
 * connection first and retry once if the handler still hits a closed
 * topology — otherwise one bad moment breaks sign-in, session reads and
 * token issuance until the serverless instance is recycled.
 */
function withMongoRetry<T extends (...args: never[]) => Promise<Response>>(
  handler: T
): T {
  const wrapped = async (...args: Parameters<T>): Promise<Response> => {
    await ensureMongoConnected().catch(() => undefined);
    try {
      return await handler(...args);
    } catch (error) {
      if (!isMongoConnectionError(error)) throw error;
      await ensureMongoConnected();
      return handler(...args);
    }
  };
  return wrapped as T;
}

export const POST = withMongoRetry(authPOST);
export const GET = withMongoRetry(authGET);