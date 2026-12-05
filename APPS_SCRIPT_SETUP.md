# TabKlar – Google Apps Script Setup Guide (Usage Counter & Feedback)

This guide connects TabKlar’s **anonymized export counter** and **Feedback dialog** directly to a private Google Sheet using **Google Apps Script**, with **zero `.env` configuration** (the public Web App endpoint lives directly in your build configuration at `src/config/telemetry.ts`).

---

## Step 1: Create the Google Sheet
1. Open [sheets.new](https://sheets.new) while signed in with `gratis.webseite26@gmail.com` (or your operator Google account).
2. Rename the spreadsheet to **`TabKlar Usage & Feedback`**.

---

## Step 2: Paste the Apps Script Code
1. In the top menu of your Google Sheet, click **Extensions → Apps Script**.
2. Delete any default `myFunction()` code inside `Code.gs`.
3. Copy the entire contents of [`scripts/google-apps-script/Code.gs`](./scripts/google-apps-script/Code.gs) and paste it into `Code.gs`.
4. Press **Ctrl + S** (or **Cmd + S**) to save the project and name it **`TabKlar Telemetry Web App`**.

---

## Step 3: Initialize the Sheet Tabs & Populate Test Data
1. At the top of the Apps Script editor, select **`initializeSheets`** from the function dropdown (next to *Debug*).
2. Click **Run**.
3. Google asks for permissions the first time: click **Review Permissions** → select your Google account → click **Advanced → Go to TabKlar Telemetry Web App (unsafe)** → **Allow**.
4. *(Optional)* Select **`sendTestSampleData`** in the toolbar dropdown and click **Run** to immediately insert 1 sample row in `Usage_Events` (`Is_Sample = TRUE`) and 1 sample row in `Feedback` so you can see live rows and formulas working right away.
5. Switch back to your Google Sheet tab (the empty default `Sheet1` is removed automatically) to see your 3 formatted tabs:
   - **`Dashboard`** — automatic KPI totals excluding sample test runs.
   - **`Usage_Events`** — timestamped anonymized export counts (`Tool`, `Action`, `Locale`, `Is_Sample`, `Scale_Bucket`, `Origin`).
   - **`Feedback`** — user ratings (`1–5`), tool context, category, message, optional reply email, and status.

---

## Step 4: (Optional) Lock Allowed Origins & Custom Email
Inside the Apps Script editor, click the **gear icon (Project Settings)** → scroll to **Script Properties** → click **Add script property**:
- **`NOTIFY_EMAIL`**: `gratis.webseite26@gmail.com` *(default if omitted)*
- **`ALLOWED_ORIGINS`**: `https://tabklar.com,https://www.tabklar.com` *(optional — leave blank while testing local/preview URLs; add your live domain once deployed)*

---

## Step 5: Deploy as a Web App
1. In the Apps Script editor top-right, click **Deploy → New deployment**.
2. Click the gear icon next to *Select type* and choose **Web app**.
3. Set:
   - **Description**: `TabKlar v1 Telemetry & Feedback`
   - **Execute as**: **Me** *(important so visitors can write to your private Sheet without Google login)*
   - **Who has access**: **Anyone**
4. Click **Deploy** and copy the **Web app URL** (looks like `https://script.google.com/macros/s/AKfycb.../exec`).

---

## Step 6: Store the Endpoint in Your App Build (No `.env`)
1. Open `src/config/telemetry.ts` in this repository.
2. Paste your Web App URL into `APPS_SCRIPT_EXEC_URL`:
   ```ts
   export const APPS_SCRIPT_EXEC_URL = 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec';
   ```
3. Run `npm run build` and deploy `dist/` to Netlify.

> **Note:** Whenever you edit `Code.gs` later in Apps Script, always deploy via **Deploy → Manage deployments → Edit (pencil) → New version → Deploy** so the `/exec` URL picks up your updated script.
