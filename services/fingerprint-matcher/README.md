# Fingerprint matcher service

This small Java service uses SourceAFIS, the Apache-2.0 open-source fingerprint matcher, with the HID browser capture used by the web application. It verifies a fresh U.are.U 4500 capture against up to four encrypted enrollments for the Staff UID entered on the attendance page.

## Local run

Java 17 and Maven are required. Set a shared secret of at least 32 characters and run:

```powershell
$env:FINGERPRINT_MATCHER_API_KEY = "use-a-random-secret-of-at-least-32-characters"
mvn package
java -jar target/fingerprint-matcher.jar
```

The service listens on port 5244 by default. Set `PORT` to change it. Set `SOURCEAFIS_MATCH_THRESHOLD` to tune the similarity threshold. It defaults to 40 as an initial value, which must be validated against the organization’s actual scans before production.

Set `FINGERPRINT_MATCHER_URL=http://127.0.0.1:5244` and the same `FINGERPRINT_MATCHER_API_KEY` in local web app settings. `/health` reports service status. `/verify` requires the shared key and does not retain or log fingerprint samples.

## Deployment

Build and deploy the included container to a private Java-capable host. Set `FINGERPRINT_MATCHER_API_KEY` on the matcher and web app. Set `FINGERPRINT_MATCHER_URL` on the web app to the matcher’s HTTPS origin. Keep the matcher behind TLS and restrict access to the web backend. A matcher bound only to `127.0.0.1` on a staff PC cannot be reached by the Vercel-hosted web server.

The web API decrypts only the selected staff member’s enrolled images in memory and sends them with the fresh scan to the matcher. SourceAFIS matching is probabilistic. This service does not provide liveness or anti-spoof detection. Validate capture quality, match threshold, retry behavior, and false accept/reject rates with real U.are.U 4500 scans before enabling attendance for staff.
