import { httpRouter } from 'convex/server'
import { httpAction } from './_generated/server'

const http = httpRouter()

// Shoo sends you back to one of these pages after a Google sign-in. Android opens the app for them
// instead, because assetlinks.json names the two apps that own this address. Chrome skips that when you
// did not tap anything on the way, so the page then sends you on to the app's own scheme.
for (const [path, app] of [
  ['/shoo/callback', 'com.oshiogwe.fitnesstracker'],
  ['/auth/callback', 'com.oshiogwe.fitnesstracker.dev'],
])
  http.route({
    path,
    method: 'GET',
    handler: httpAction(
      async (_ctx, request) =>
        new Response(null, {
          status: 302,
          headers: { Location: `${app}://callback${new URL(request.url).search}`, 'Cache-Control': 'no-store' },
        }),
    ),
  })

const app = (package_name: string, fingerprint: string) => ({
  relation: ['delegate_permission/common.handle_all_urls'],
  target: { namespace: 'android_app', package_name, sha256_cert_fingerprints: [fingerprint] },
})

http.route({
  path: '/.well-known/assetlinks.json',
  method: 'GET',
  handler: httpAction(async () =>
    Response.json([
      app('com.oshiogwe.fitnesstracker', 'B4:6E:79:D9:A4:28:65:42:97:30:A4:92:EE:96:97:E1:FB:D5:8C:82:51:3B:CE:2F:F5:76:A7:DE:48:B7:80:1E'),
      app('com.oshiogwe.fitnesstracker.dev', '4D:28:35:E4:E1:25:69:E8:8C:E5:33:0B:58:08:F3:BE:5F:DB:2C:59:15:BD:92:82:42:FB:B8:DA:AC:75:3B:B1'),
    ]),
  ),
})

export default http
