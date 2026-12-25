// Better Auth server configuration (MongoDB adapter).
// This file runs only on the server — never import it from a Client Component.
import { betterAuth } from "better-auth";
import { createAuthMiddleware } from "better-auth/api";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";

// One shared MongoDB client for the whole process. Cached on globalThis so
// Next.js server chunks and dev HMR reloads reuse the same client instead
// of leaking a new MongoClient per module instance.
const globalForMongo = globalThis as unknown as {
  __fixmateMongoClient?: MongoClient;
};
const client = (globalForMongo.__fixmateMongoClient ??= new MongoClient(
  process.env.MONGODB_URI as string
));
const db = client.db("fixmate");

/** True when the shared client's topology is in the connected state. */
function isMongoConnected(): boolean {
  const topology = (
    client as unknown as {
      topology?: { isConnected?: () => boolean };
    }
  ).topology;
  return topology?.isConnected?.() ?? false;
}

let connectPromise: Promise<MongoClient> | null = null;

/**
 * Make sure the shared MongoClient is connected, reviving it when needed.
 *
 * Why this exists: when a connect attempt fails (server-selection timeout,
 * transient network/DNS failure, a frozen serverless instance thawing with
 * stale sockets), the driver closes the topology and every later operation
 * throws MongoTopologyClosedError until someone calls connect() again —
 * "Topology is closed" for the rest of the instance's life, which used to
 * crash every dashboard/profile render into the root error page. Calling
 * connect() creates a fresh topology whenever the client is not connected,
 * so this revives a closed client. Concurrent callers share one attempt
 * (the driver also dedupes via its own connection lock).
 */
export async function ensureMongoConnected(): Promise<void> {
  if (isMongoConnected()) return;
  connectPromise ??= client.connect().finally(() => {
    connectPromise = null;
  });
  await connectPromise;
}

/**
 * True for errors meaning "the Mongo client is not connected / its topology
 * is closed", including when Better Auth wraps the driver error as `cause`.
 */
export function isMongoConnectionError(error: unknown): boolean {
  let current: unknown = error;
  for (let depth = 0; depth < 5 && current != null; depth++) {
    const entry = current as {
      name?: unknown;
      message?: unknown;
      cause?: unknown;
    };
    const name = typeof entry.name === "string" ? entry.name : "";
    const message = typeof entry.message === "string" ? entry.message : "";
    if (
      name === "MongoTopologyClosedError" ||
      name === "MongoNotConnectedError" ||
      name === "MongoServerSelectionError"
    ) {
      return true;
    }
    if (
      /topology is closed|client is closed|not connected/i.test(message)
    ) {
      return true;
    }
    current = entry.cause;
  }
  return false;
}

export const auth = betterAuth({
  emailAndPassword: {
    enabled: true,
    // Spec password policy starts at 6 characters (Better Auth default is 8).
    // The sign-up page also checks uppercase/lowercase before submitting.
    minPasswordLength: 6,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  // Extra fields stored on every user document (in the adapter-managed
  // "user" collection — this IS the application's users collection).
  user: {
    additionalFields: {
      // Allowed values: "customer" | "technician" | "admin".
      // Public sign-up may only ever produce customer/technician:
      // databaseHooks.user.create.before below enforces that on the server,
      // so a client-submitted "admin" (or any invalid value) becomes "customer".
      role: {
        type: "string",
        required: true,
        input: true,
        defaultValue: "customer",
      },
      // Optional profile fields, filled in later from the profile page.
      phone: { type: "string", required: false, defaultValue: "" },
      area: { type: "string", required: false, defaultValue: "" },
      bio: { type: "string", required: false, defaultValue: "" },
      // Public technician profile fields (shown on /technicians/[id]).
      // Optional: customers/admins simply leave them empty.
      specialty: { type: "string", required: false, defaultValue: "" },
      skills: { type: "string[]", required: false, defaultValue: [] },
      experience: { type: "number", required: false, defaultValue: 0 },
      serviceAreas: { type: "string[]", required: false, defaultValue: [] },
      // Customer "favorites": ids of services the customer saved via
      // POST /api/users/favorites/:serviceId. Stored on the existing
      // user document (no separate collection). Existing users may not
      // have the field yet; the API defaults it to [].
      favoriteServiceIds: { type: "string[]", required: false, defaultValue: [] },
      // `input: false` = users can never set this themselves through
      // authClient.updateUser; only a trusted process (admin/seed) may.
      isVerified: { type: "boolean", required: false, defaultValue: false, input: false },
    },
  },
  databaseHooks: {
    user: {
      // Runs on EVERY user creation (email sign-up AND Google OAuth),
      // before the document is saved. This is the server-side role guard:
      // never trust the role sent by the client.
      create: {
        before: async (user) => {
          const requestedRole =
            typeof user.role === "string" ? user.role : "customer";
          const role = requestedRole === "technician" ? "technician" : "customer";
          return { data: { ...user, role } };
        },
      },
    },
  },
  // Runs before every endpoint. On profile updates (/update-user) we
  // delete any `role` from the request body before the endpoint sees it,
  // so users can never change their own role through authClient.updateUser.
  // (This must happen here, not in databaseHooks.user.update.before:
  // Better Auth merges hook results over the original data, so deleting a
  // key there would not actually remove it.) Promoting someone to admin
  // must happen separately through a trusted admin-only process.
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (
        ctx.path === "/update-user" &&
        ctx.body &&
        typeof ctx.body === "object"
      ) {
        delete (ctx.body as Record<string, unknown>).role;
      }
    }),
  },
  plugins: [jwt()],
  database: mongodbAdapter(db, {
    client,
  }),
});
