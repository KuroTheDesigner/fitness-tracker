// Shoo signs people in with Google. It names an app by the address it returns to.
const shoo = (origin?: string) => ({
  type: 'customJwt',
  issuer: 'https://shoo.dev',
  jwks: 'https://shoo.dev/.well-known/jwks.json',
  algorithm: 'ES256',
  applicationID: `origin:${origin}`,
})

export default {
  providers: [
    shoo(process.env.CONVEX_SITE_URL), // The app
    shoo('https://fitness-tracker-v8.vercel.app'), // The website
  ],
}
