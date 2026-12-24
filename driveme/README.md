# DriveMe connected website

This is the production-intended replacement for the old offline showcase. There is no sample-booking form, fictitious fare, or demo APK download in this branch. The actual website is generated from the **same pinned DriveMe source** used to build Android, which avoids duplicated authentication, booking, pricing, chat, tracking and payment code.

Source: https://github.com/Derrick121K/DriveMe/commit/b905f5718474f4cdafb08bde5bfc5d1fb890a54c

## Local build (user verification)

Install Node 24 and Git. From this folder run `npm run build:check` to generate a disconnected development build in `dist` without accessing any Supabase project. It will show online booking as unavailable. The exported output must be served from the web origin root, not opened as a local file.

To generate a connected production-intended build later, configure the same **dedicated** EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY used by Android. Apply migrations 001–028 to the appropriate isolated database (setup SQL first on a new database). Run `npm run build`. Supply EXPO_PUBLIC_CONNECTED_APK_URL only after approval of an actual signed connected build. Never supply a service-role key or Paystack secret to this website build.

## Hosting

This branch contains the updated website source pin; do not publish this revision until user verification and explicit approval. A Vercel project may use this branch with Root Directory `driveme`, build command `npm run build` and output directory `dist`. The public site must remain closed until the backend operator approves launch. Do not change the Portfolio main branch or the previous published showcase.

The source commit is pinned in source.json; update it deliberately after reviewing the corresponding DriveMe release changes. Client state is synchronized through the shared backend, not a second database. The signed Android release must use the same project and production release channel.
