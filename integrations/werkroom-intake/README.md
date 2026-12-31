# Connect the Werkroom quiz to Google Drive

Each finished quiz becomes a Markdown file and a Google Doc in **Client Discovery Responses**, plus a row in **AI Brand OS — Submission Tracker**. Set it up once, signed in as the Google account that owns those files:

1. Go to https://script.new and name the project "Werkroom Intake".
2. Delete what's in the editor, paste in all of `Code.gs`, and save.
3. Choose `testIntake` next to Run, click **Run**, and allow access. A "Test Client" file pair and a tracker row should appear in Drive.
4. Click **Deploy > New deployment > Web app**. Set "Execute as" to **Me** and "Who has access" to **Anyone**, then deploy.
5. Copy the web app URL (it ends in `/exec`) into `DELIVERY_URL` at the top of `public/werkroom/content.js`.

After changing `Code.gs`, use **Deploy > Manage deployments > Edit > New version** so the URL stays the same.
