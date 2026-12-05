# FORAY website

Responsive static landing page using the supplied wing emblem. The Android buttons open `download.html`, which redirects to the latest `foray.apk` GitHub Release asset and includes a manual download link.

## Publish

The GitHub Pages workflow publishes this folder when pushed to the `main` branch of `RahulGowda26/foray-web`.

## Android release updates

Create a new GitHub Release and attach the signed Android APK with the exact asset name `foray.apk`. The website always links to the latest release, so no website edit is needed for future APK updates.

## iOS update signups

The iOS modal inserts addresses into `public.ios_launch_signups` in the FORAY Supabase project. Apply `supabase/migrations/20261205000000_ios_launch_signups.sql` in the Supabase SQL Editor before expecting signups to save. The table allows anonymous inserts only; it does not allow public reads or updates. Supabase URL and public anon key are in `site-config.js`; never use a service-role key in the browser.
