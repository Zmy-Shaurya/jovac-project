# AI Clinical Triage System

This project is an AI-powered clinical triage system built for a hackathon. It uses Google Forms for patient intake, n8n (with Google Gemini) for intelligent data extraction and validation, and a React dashboard for doctors and nurses to review patient summaries.

## Architecture
1. **Patient Intake:** Google Form submission triggers a Google Apps Script.
2. **n8n Workflow:** Captures the webhook, uses Gemini to extract structured JSON data, and validates it for contradictions/missing info.
3. **Routing:** 
   - **Clean data (Doctor):** Sent straight to the doctor's queue with a generated clinical brief.
   - **Flagged data (Nurse):** Sent to the nurse's queue for manual review with the AI's flagged issues.
4. **Backend:** A lightweight Node.js/Express server acts as an in-memory database.
5. **Dashboard:** A React/Vite dashboard fetches data from the backend every 3 seconds to display a live queue.

---

## How to Run the Project Locally

### 1. Start the Backend Server
The backend stores the live patient data and serves it to the dashboard.
```bash
cd backend
npm install
node server.js
```
*(The server will run on `http://localhost:3001`)*

### 2. Start the React Dashboard
The frontend displays the live triage queues.
```bash
cd dashboard
npm install
npm run dev
```
*(The dashboard will run on `http://localhost:5173`)*

### 3. Expose the Backend to the Internet
Since n8n runs in the cloud, it cannot send data to your local `localhost:3001`. You need to create a secure tunnel so n8n can reach it.

Open a new terminal window and run:
```bash
npx localtunnel --port 3001
```
*(Or if you prefer Pinggy: `ssh -p 443 -R0:localhost:3001 a.pinggy.io`)*

Keep this terminal open! Copy the public URL it generates (e.g., `https://random-words.loca.lt`).

### 4. Setup n8n
1. Open your n8n instance and create a new workflow.
2. Click **Import from File** and select `n8n workflow.json` from the root of this repository.
3. **Important:** Open both of the final **HTTP Request** nodes in the workflow and update the URL to match your new tunnel URL from Step 3 (e.g., `https://random-words.loca.lt/api/patients`).
4. Copy the Webhook URL from the first node in the workflow (make sure you use the Production URL, and set the workflow to Active).

### 5. Setup Google Forms
1. Create a Google Form for patient intake.
2. Open the **Script Editor** (three dots menu -> Script Editor).
3. Copy and paste the code from `frontend/google_apps_script.js` into the editor.
4. Update the `N8N_WEBHOOK_URL` on line 5 with the Webhook URL you copied from n8n.
5. Set up a **Trigger** in Apps Script (Clock icon on the left) to run `onFormSubmit` on "From form -> On form submit".

---

## Testing the Flow
1. Submit a response to your Google Form.
2. Watch the n8n execution history to see the AI process the data.
3. Watch the React dashboard (at `localhost:5173`)—within 3 seconds, the new patient will automatically pop up in the correct queue!
