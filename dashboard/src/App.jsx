import { useState, useEffect } from 'react';

function App() {
  const [patients, setPatients] = useState([]);
  const [activeTab, setActiveTab] = useState('patients');
  const [selectedPatient, setSelectedPatient] = useState(null);

  // Poll the backend every 3 seconds for new patients
  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const response = await fetch('http://localhost:3001/api/patients');
        const data = await response.json();
        setPatients(data);
        
        // If the selected patient was updated, refresh their view
        setSelectedPatient(current => 
          current ? data.find(p => p.id === current.id) || current : null
        );
      } catch (error) {
        console.error("Error fetching patients:", error);
      }
    };

    fetchPatients();
    const interval = setInterval(fetchPatients, 3000);
    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'routine': return 'bg-green-100 text-green-800 border-green-200';
      case 'same-day': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'urgent': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusBadge = (status) => {
    const color = getStatusColor(status);
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${color}`}>
        {status === 'same-day' ? 'Same Day' : status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Antigravity Clinical Dashboard</h1>
          <div className="flex space-x-4">
            <button
              onClick={() => { setActiveTab('patients'); setSelectedPatient(null); }}
              className={`px-4 py-2 rounded-md ${activeTab === 'patients' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
            >
              Today's Patients
            </button>
            <button
              onClick={() => { setActiveTab('review'); setSelectedPatient(null); }}
              className={`px-4 py-2 rounded-md ${activeTab === 'review' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
            >
              Needs Review
              <span className="ml-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                {patients.filter(p => p.needsReview).length}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 flex gap-6">
        {/* Sidebar List */}
        <div className="w-1/3 bg-white rounded-lg shadow p-4 border border-gray-200 overflow-y-auto">
          <h2 className="text-lg font-semibold mb-4 border-b pb-2">
            {activeTab === 'patients' ? "Cleared for Doctor" : "Requires Nurse Review"}
          </h2>
          <ul className="space-y-3">
            {patients
              .filter(p => activeTab === 'patients' ? !p.needsReview : p.needsReview)
              .map(patient => (
                <li
                  key={patient.id}
                  onClick={() => setSelectedPatient(patient)}
                  className={`p-3 rounded-lg cursor-pointer border transition-colors ${
                    selectedPatient?.id === patient.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-gray-900">{patient.name}</span>
                    {getStatusBadge(patient.status)}
                  </div>
                </li>
              ))}
          </ul>
        </div>

        {/* Main Content Area */}
        <div className="w-2/3 bg-white rounded-lg shadow p-6 border border-gray-200">
          {selectedPatient ? (
            <div>
              <div className="flex justify-between items-start mb-6 pb-4 border-b">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{selectedPatient.name}</h2>
                  <div className="mt-2">{getStatusBadge(selectedPatient.status)}</div>
                </div>
                {activeTab === 'patients' && (
                  <button className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-2 rounded text-sm font-medium transition-colors">
                    Export PDF
                  </button>
                )}
              </div>

              {activeTab === 'patients' ? (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-blue-900">Doctor Brief</h3>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 p-3 rounded border">
                      <p className="text-sm text-gray-500 font-medium">Chief Complaint</p>
                      <p className="text-gray-900">{selectedPatient.brief.complaint}</p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded border">
                      <p className="text-sm text-gray-500 font-medium">Duration</p>
                      <p className="text-gray-900">{selectedPatient.brief.duration}</p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded border">
                      <p className="text-sm text-gray-500 font-medium">Severity</p>
                      <p className="text-gray-900">{selectedPatient.brief.severity}</p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded border">
                      <p className="text-sm text-gray-500 font-medium">Likely Specialty</p>
                      <p className="text-gray-900">{selectedPatient.brief.specialty}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-blue-50 p-3 rounded border border-blue-100">
                      <p className="text-sm text-blue-800 font-medium">Medication</p>
                      <p className="text-gray-900">{selectedPatient.brief.medication}</p>
                    </div>
                    <div className="bg-red-50 p-3 rounded border border-red-100">
                      <p className="text-sm text-red-800 font-medium">Allergies</p>
                      <p className="text-gray-900">{selectedPatient.brief.allergies}</p>
                    </div>
                  </div>

                  <div className="bg-gray-800 text-white p-4 rounded-lg shadow-inner mt-6">
                    <p className="text-sm text-gray-400 font-medium mb-1">AI Clinical Summary</p>
                    <p className="text-lg leading-relaxed">{selectedPatient.brief.summary}</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-red-700 flex items-center">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                    Issues Flagged for Review
                  </h3>
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <ul className="list-disc list-inside space-y-2 text-red-900">
                      {(selectedPatient.reviewNotes || []).map((note, idx) => (
                        <li key={idx}>{note}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-8 pt-4 border-t border-gray-200 flex space-x-3">
                    <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium transition-colors">
                      Contact Patient for Clarification
                    </button>
                    <button className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 px-4 py-2 rounded-md font-medium transition-colors">
                      Override and Generate Brief
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-gray-400 flex-col">
              <svg className="w-16 h-16 mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
              <p className="text-lg">Select a patient to view details</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
