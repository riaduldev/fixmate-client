// TODO: implement auth client configuration
import { jwtClient } from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"
export const authClient = createAuthClient({
    plugins: [
    jwtClient() 
  ],
    /** The base URL of the server (optional if you're using the same domain) */
    baseURL: process.env.BETTER_AUTH_URL as string,
})

export const { signIn, signUp, useSession } = createAuthClient()