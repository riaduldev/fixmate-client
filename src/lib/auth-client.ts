import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";

// Type-only import: gives the client the server's user schema (role, phone,
// area, bio) for typing, without running any server code in the browser.
import type { auth } from "@/lib/auth";

/**
 * The one and only Better Auth client instance. Use it everywhere:
 *   authClient.useSession()                       -> { data: session, isPending }
 *   authClient.signUp.email({ name, email, password, role })
 *   authClient.signIn.email({ email, password })
 *   authClient.signIn.social({ provider: "google" })
 *   authClient.updateUser({ name, phone, area, bio })
 *   authClient.signOut()
 *
 * No baseURL is set on purpose: this Next.js app also serves the auth API
 * routes (/api/auth/...), so the client defaults to the current origin in
 * both development and production. (The server still reads BETTER_AUTH_URL
 * from its own environment.)
 */
export const authClient = createAuthClient({
  plugins: [
    jwtClient(),
    // Makes the additionalFields from src/lib/auth.ts (role, phone, area,
    // bio) available and correctly typed on sign-up calls and the session user.
    inferAdditionalFields<typeof auth>(),
  ],
});
