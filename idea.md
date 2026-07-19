I actually think this is a smart choice. Looking at the problem statement, **90% of the work is orchestration**, not machine learning. If your team can demonstrate a smooth workflow, you'll likely score well.

---

# Overall Architecture

```text
                        PATIENT
                           │
                           ▼
                 Google Form (App Script)
                           │
                  Form Submitted Trigger
                           │
                           ▼
                    n8n Workflow Starts
                           │
                           ▼
          ┌─────────────────────────────────┐
          │ Gemini AI Extraction + Triage   │
          └─────────────────────────────────┘
                           │
             returns structured JSON
                           │
                           ▼
                IF Needs Review?
                  /            \
                YES            NO
                 │              │
                 ▼              ▼
      Antigravity Needs     Generate Doctor
        Review Queue            Brief
                 │              │
                 ▼              ▼
          Notify Nurse      Google Docs
                                │
                                ▼
                    Email Confirmation
                                │
                                ▼
                    Antigravity Dashboard
```

---

# Tool Responsibilities

## 1. Google Forms + Apps Script

This is **only for collecting information.**

Patient fills

```
Name

Age / DOB

Gender

Phone

Email

Reason for Visit

Current Symptoms

How long?

Pain Level

Medication List

Known Allergies
```

Example

```
Name
John

Reason
Chest pain

Symptoms
Chest hurts while climbing stairs.

Duration
3 weeks

Medication
Aspirin

Allergies
Penicillin
```

When submitted,

Apps Script simply

```
Trigger n8n webhook

OR

Write to Google Sheets
```

No AI here.

---

# 2. n8n (Main Brain)

Think of n8n as the project manager.

It doesn't think.

It simply coordinates.

Workflow

```
Google Form Trigger

↓

Get response

↓

Send prompt to Gemini

↓

Receive JSON

↓

IF statement

↓

Generate Doc

↓

Send Email

↓

Store Results

↓

Dashboard
```

---

# 3. Gemini Prompting

This is where all intelligence happens.

Instead of asking

```
Summarize this.
```

We'll ask something much richer.

Example

```
You are a clinical triage assistant.

Extract

Patient Name

Chief Complaint

Duration

Severity

Medication

Allergies

Likely Specialty

Urgency

Summary

Missing Information

Contradictions

Confidence

Return JSON only.
```

---

Input

```
Symptoms

Chest pain for three weeks.

Started yesterday.

Pain 9/10

Medication:
None

Allergy:
Penicillin
```

Output

```json
{
  "chiefComplaint":"Chest Pain",

  "duration":"Unknown",

  "severity":"High",

  "urgency":"Needs Review",

  "specialty":"Cardiology",

  "contradictions":[
      "Duration states 3 weeks and yesterday"
  ],

  "missing":[],
  "needsReview":true
}
```

Notice

Gemini NEVER guesses.

---

# 4. n8n Decision

Now n8n checks

```
needsReview == true ?
```

If yes

```
Stop

↓

Send to Nurse Queue
```

Otherwise

```
Continue
```

---

# 5. Doctor Brief Generation

Gemini now creates

```
Patient:
John

Chief Complaint
Chest Pain

Duration
3 weeks

Severity
High

Medication
Aspirin

Allergies
Penicillin

Likely Specialty
Cardiology

Urgency
Urgent

Summary

54-year-old patient with exertional chest pain lasting three weeks.
Recommend prompt cardiovascular evaluation.
```

This becomes

Google Doc

or

PDF.

---

# 6. Email Automation

n8n sends

```
Hi John,

Thank you for submitting your pre-visit information.

Appointment:
Tomorrow
10:30 AM

Please arrive 15 minutes early.

Bring your previous prescriptions.
```

Done automatically.

---

# 7. Antigravity Dashboard

Doctors shouldn't open Google Sheets.

Instead

Dashboard shows

```
Today's Patients

🟢 Routine

🟡 Same Day

🔴 Urgent
```

Clicking

```
John Smith
```

opens

```
Doctor Brief
```

---

Separate tab

```
Needs Review
```

contains

```
Mary

Reason

Conflicting duration

Missing medication history
```

---

# Complete Workflow

```text
Patient

↓

Google Form

↓

Google Sheet

↓

n8n Trigger

↓

Gemini Extraction

↓

JSON Returned

↓

Store JSON

↓

IF needsReview?

───────────────
YES

↓

Dashboard

↓

Needs Review Queue

↓

Email Patient

───────────────
NO

↓

Generate Doctor Summary

↓

Google Doc

↓

Dashboard

↓

Email Patient
```

---

# Folder Structure

```
project

frontend/
    Google Form

backend/
    n8n

prompts/
    extraction.txt
    summary.txt

docs/

emails/

dashboard/
```

---

# Prompts You'll Need

Instead of one giant prompt, create **three specialized prompts**.

### Prompt 1 — Extraction

```
Extract every medical field.

Return JSON.

Never hallucinate.
```

---

### Prompt 2 — Validation

```
Check for

Contradictions

Missing fields

Impossible information

Return

needsReview=true if found.
```

---

### Prompt 3 — Summary

```
Create a doctor-facing summary using only extracted JSON.

No assumptions.
```

This separation makes debugging much easier.

---

# Team Split (4 Members)

**Member 1 – Frontend**

* Google Form
* Apps Script
* Basic validation

**Member 2 – n8n**

* Workflow orchestration
* Branching logic
* Email automation

**Member 3 – AI/Prompting**

* Gemini prompts
* JSON extraction
* Validation prompt
* Summary prompt

**Member 4 – Dashboard**

* Antigravity dashboard
* Patient cards
* Needs Review queue
* Doctor brief viewer

---

# Extra Features to Impress Judges (if time permits)

* 🎤 Voice symptom input with speech-to-text.
* 📄 One-click PDF export of the doctor brief.
* 📊 Dashboard analytics (Today's Patients, Urgent Cases, Needs Review count).
* 🟢🟡🔴 Color-coded urgency badges.
* 📈 Confidence score displayed for each AI extraction.
* 🕒 Estimated consultation time based on case complexity.
* 🌐 Support for multiple languages (translate to English before processing).

## A couple of implementation tips

* Make Gemini return **strict JSON only** so n8n can parse it reliably. Use a schema and reject malformed output.
* Use **structured branching** in n8n: `Extraction → Validation → IF needsReview → (Review Queue | Summary Generation)`.
* Save both the **raw form submission** and the **AI-processed JSON**. If something goes wrong, you can always inspect the original response.
* Keep the AI responsible only for understanding text. Let **n8n** handle business logic (routing, emails, document creation, dashboard updates).

This architecture is modular, easy to demo, and can be built incrementally—meaning you'll have a working MVP early and can add polish if time remains.
