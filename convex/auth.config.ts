import type { AuthConfig } from 'convex/server'

const clientId = process.env.GOOGLE_WEB_CLIENT_ID
const config: AuthConfig = {
  providers: [{
    type: 'customJwt',
    issuer: 'https://shoo.dev',
    jwks: 'https://shoo.dev/.well-known/jwks.json',
    algorithm: 'ES256',
    applicationID: 'origin:https://fitness-tracker-v8.vercel.app',
  }],
}

// Never accept tokens for arbitrary Google clients if the setting is missing.
if (clientId) config.providers.push({
  type: 'customJwt',
  issuer: 'https://accounts.google.com',
  jwks: 'https://www.googleapis.com/oauth2/v3/certs',
  algorithm: 'RS256',
  applicationID: clientId,
})

export default config
