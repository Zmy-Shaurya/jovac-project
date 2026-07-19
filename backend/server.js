const express = require('express');
const cors = require('cors');

const app = express();
const port = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// In-memory database (pre-filled with some mock data for the hackathon)
let patients = [
  {
    id: 1,
    name: 'John Smith',
    status: 'urgent',
    needsReview: false,
    brief: {
      complaint: 'Chest Pain',
      duration: '3 weeks',
      severity: 'High',
      medication: 'Aspirin',
      allergies: 'Penicillin',
      specialty: 'Cardiology',
      summary: '54-year-old patient with exertional chest pain lasting three weeks. Recommend prompt cardiovascular evaluation.'
    }
  },
  {
    id: 2,
    name: 'Sarah Connor',
    status: 'routine',
    needsReview: false,
    brief: {
      complaint: 'Routine Checkup',
      duration: 'N/A',
      severity: 'Low',
      medication: 'None',
      allergies: 'None',
      specialty: 'General Practice',
      summary: 'Annual physical examination.'
    }
  },
  {
    id: 3,
    name: 'Mary Jane',
    status: 'same-day',
    needsReview: true,
    reviewNotes: [
      'Conflicting duration (3 weeks vs yesterday)',
      'Missing medication history'
    ]
  }
];

// GET endpoint for React dashboard to fetch patients
app.get('/api/patients', (req, res) => {
  res.json(patients);
});

// POST endpoint for n8n to send new patient data
app.post('/api/patients', (req, res) => {
  const newPatientData = req.body;
  
  // Format the incoming n8n data into our expected structure
  const newPatient = {
    id: Date.now(), // Unique ID
    name: newPatientData.patientName || 'Unknown Patient',
    status: newPatientData.urgency ? newPatientData.urgency.toLowerCase().replace(' ', '-') : 'routine',
    needsReview: newPatientData.needsReview === true || newPatientData.needsReview === 'true',
    
    // Only add brief if it doesn't need review
    ...( (newPatientData.needsReview === false || newPatientData.needsReview === 'false') && {
      brief: {
        complaint: newPatientData.chiefComplaint,
        duration: newPatientData.duration,
        severity: newPatientData.severity,
        medication: newPatientData.medication,
        allergies: newPatientData.allergies,
        specialty: newPatientData.likelySpecialty,
        summary: newPatientData.summary
      }
    }),

    // Only add review notes if it needs review
    ...((newPatientData.needsReview === true || newPatientData.needsReview === 'true') && {
      reviewNotes: [
        ...(newPatientData.missing || []),
        ...(newPatientData.contradictions || [])
      ]
    })
  };

  // Add the new patient to the beginning of the list
  patients.unshift(newPatient);

  console.log(`New patient added: ${newPatient.name}`);
  res.status(201).json({ message: 'Patient saved successfully', patient: newPatient });
});

app.listen(port, () => {
  console.log(`Antigravity Backend running at http://localhost:${port}`);
});
