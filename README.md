# FORAY website

The Android button opens a download page that fetches the latest `foray.apk` GitHub Release asset. The APK is intentionally excluded from Git because it exceeds GitHub's 100 MB file limit.

## Publish

Push `main` to `RahulGowda26/foray-website` and enable GitHub Pages with GitHub Actions as the build source. The included workflow publishes the site on every push.

## Publish or update the Android APK

Create a GitHub Release and attach the signed Android APK with the exact asset name `foray.apk`. For each app update, create a new release with the new APK attached using that same filename. The website download URL stays unchanged.

## Waitlist

`site-config.js` contains the Supabase project URL and public anon key. Apply the SQL migration in `../foray-site/supabase/migrations/20261204000000_ios_launch_signups.sql` to enable signup inserts. Public reads are disabled by the migration policy.
