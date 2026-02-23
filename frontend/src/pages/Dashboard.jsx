import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import PatientList from '../components/PatientList';
import PatientForm from '../components/PatientForm';
import ChatPanel from '../components/ChatPanel';

export default function Dashboard() {
  const { user, logout, getAuthHeader, API_URL } = useAuth();
  const [patients, setPatients] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [selectedPatient, setSelectedPatient] = useState(null);

  const fetchPatients = async (page = 1) => {
    setLoading(true);
    try {
      const res = await fetch(
        `${API_URL}/api/patients?page=${page}&limit=10`,
        { headers: getAuthHeader() }
      );
      const data = await res.json();
      if (res.ok) {
        setPatients(data.patients);
        setPagination(data.pagination);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients(pagination.page);
  }, [pagination.page]);

  const handleCreate = () => {
    setEditingPatient(null);
    setShowForm(true);
  };

  const handleEdit = (patient) => {
    setEditingPatient(patient);
    setShowForm(true);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingPatient(null);
    fetchPatients(pagination.page);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to remove this patient? This cannot be undone.')) return;
    try {
      const res = await fetch(`${API_URL}/api/patients/${id}`, {
        method: 'DELETE',
        headers: getAuthHeader(),
      });
      if (res.ok) {
        if (selectedPatient?.id === id) setSelectedPatient(null);
        fetchPatients(pagination.page);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
          <div>
            <h1 className="text-lg font-semibold text-slate-800 tracking-tight">
              Patient Assistant
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">Manage patients and conversations</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-600 hidden sm:inline">{user?.email}</span>
            <button
              onClick={logout}
              className="text-sm text-slate-500 hover:text-slate-700 transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 flex flex-col lg:flex-row gap-6">
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-base font-medium text-slate-800">Your patients</h2>
            <button
              onClick={handleCreate}
              className="px-4 py-2 bg-clinic-600 text-white text-sm font-medium rounded-lg hover:bg-clinic-700 transition-colors"
            >
              Add patient
            </button>
          </div>
          <PatientList
            patients={patients}
            loading={loading}
            pagination={pagination}
            onPageChange={(p) => setPagination((prev) => ({ ...prev, page: p }))}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onSelect={setSelectedPatient}
            selectedId={selectedPatient?.id}
          />
        </div>
        <div className="w-full lg:w-96 flex-shrink-0">
          <ChatPanel
            patient={selectedPatient}
            getAuthHeader={getAuthHeader}
            API_URL={API_URL}
          />
        </div>
      </main>

      {showForm && (
        <PatientForm
          patient={editingPatient}
          onClose={handleFormClose}
          onSave={handleFormClose}
          getAuthHeader={getAuthHeader}
          API_URL={API_URL}
        />
      )}
    </div>
  );
}
