// Shoo signs people in with Google. It names an app by the address it returns to.
export default {
  providers: [
    {
      type: 'customJwt',
      issuer: 'https://shoo.dev',
      jwks: 'https://shoo.dev/.well-known/jwks.json',
      algorithm: 'ES256',
      applicationID: `origin:${process.env.CONVEX_SITE_URL}`,
    },
  ],
}
