import { response, route } from '@stacksjs/router'

/**
 * This file is the entry point for your application's API routes.
 * The routes defined here are automatically registered. Last but
 * not least, you may also create any other `routes/*.ts` files.
 *
 * Framework routes (auth, dashboard, commerce, CMS, etc.) are loaded
 * automatically from storage/framework/defaults/routes/dashboard.ts.
 * You do NOT need to define them here, only add your own custom routes.
 *
 * @see https://docs.stacksjs.com/routing
 */

// Your custom routes go here:
route.get('/', () => response.text('hello world'))

// Reader comments on blog posts, served at /api/blog/{slug}/comments. The
// form on the post page posts here without JavaScript, so it carries no CSRF
// token, and there is nothing for a forged request to borrow: commenting is
// anonymous, no session is involved. The action rate-limits and honeypots.
route.post('/blog/{slug}/comments', 'Actions/Blog/CommentStoreAction').skipCsrf()

// The HQ.training charts and activity cards, code and media, cached.
// The pages set each element's `api` to /api/hq, so these mirror HQ.training's
// paths: /assets/scripts, /assets/elements (plus chunks), /api/embed, and /api/a.
route.get('/hq/assets/elements/chunks/{file}', 'Actions/Hq/HqEmbedAction')
route.get('/hq/assets/{folder}/{file}', 'Actions/Hq/HqEmbedAction')
route.get('/hq/api/embed/{kind}/{file}', 'Actions/Hq/HqEmbedAction')
route.get('/hq/api/a/{id}/{file}', 'Actions/Hq/HqEmbedAction')

// `/coming-soon` is served as an STX view from
// `storage/framework/defaults/resources/views/coming-soon.stx`. The
// view auto-resolves through stx-serve, so no route registration is
// needed here. To activate the holding page across the whole app:
//
//   ./buddy coming-soon [--secret=my-magic-token]
//
// Launch the site with `./buddy launch`. Maintenance mode (503 page,
// distinct cookie + state file) is the separate `./buddy down` /
// `./buddy up` pair.
