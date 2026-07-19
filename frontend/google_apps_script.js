// This script is meant to be attached to a Google Form as a trigger on "Form Submit"
// It captures the form response and sends it to the n8n webhook URL.

// Replace this with your actual n8n webhook URL
const N8N_WEBHOOK_URL = "https://your-n8n-instance.com/webhook/triage-trigger";

function onFormSubmit(e) {
  try {
    // e.namedValues exists if script is in Google Sheets.
    // e.response exists if script is directly in Google Forms.
    let formData = {};
    
    if (e.namedValues) {
      formData = e.namedValues;
    } else if (e.response) {
      const itemResponses = e.response.getItemResponses();
      for (let i = 0; i < itemResponses.length; i++) {
        formData[itemResponses[i].getItem().getTitle()] = itemResponses[i].getResponse();
      }
    } else {
      formData = { error: "No form data found. Did you click 'Run' manually instead of submitting a form?" };
    }
    
    // Create the payload for the webhook
    const payload = {
      timestamp: new Date().toISOString(),
      patientData: formData
    };

    // Configure the POST request
    const options = {
      method: "post",
      contentType: "application/json",
      payload: JSON.stringify(payload)
    };

    // Send the data to n8n
    UrlFetchApp.fetch(N8N_WEBHOOK_URL, options);
    
    Logger.log("Successfully forwarded data to n8n: " + JSON.stringify(payload));
  } catch (error) {
    Logger.log("Error forwarding data to n8n: " + error.toString());
  }
}
