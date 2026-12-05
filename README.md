# FORAY website

Static multi-page site for the FORAY launch. It is published to GitHub Pages and the connected Vercel project from the `main` branch of `RahulGowda26/foray-web`.

## Android release updates

The Android page reads `androidReleaseUrl`, version, and size from `site-config.js`. To publish a new Android build, attach the signed APK to a new GitHub Release using the asset name `foray.apk`, then update the version and size fields in `site-config.js`. Keep the release URL on `/releases/latest/download/foray.apk` so the page follows the newest release.

## iOS launch signups

The iOS page inserts email addresses into `public.ios_launch_signups` in the FORAY Supabase project. The table permits anonymous inserts and denies public reads. `site-config.js` contains only the Supabase URL and public anon key; never add a service-role key there. The table setup is recorded in `supabase/migrations/20261205000000_ios_launch_signups.sql`.
