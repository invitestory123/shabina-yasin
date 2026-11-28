# Shabina Faiz & Md. Yasin Khan — Wedding Invitation

Static digital wedding invitation with zero third-party trackers, analytics, or external scripts.

## Google Sheets RSVP Setup

To automatically record guest RSVPs into a Google Sheet:

1. Create a new Google Sheet.
2. Open **Extensions → Apps Script**, paste the contents of `google-apps-script.js`, and save.
3. Click **Deploy → New deployment → Web app**, set **Execute as** to `Me` and **Who has access** to `Anyone`, and deploy.
4. Copy the generated Web App URL and paste it into `GOOGLE_SHEETS_WEBHOOK_URL` at the top of `app.js`.
