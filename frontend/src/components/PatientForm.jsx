import { useState, useEffect } from 'react';

export default function PatientForm({ patient, onClose, onSave, getAuthHeader, API_URL }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [dob, setDob] = useState('');
  const [medicalNotes, setMedicalNotes] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const isEditing = !!patient;

  useEffect(() => {
    if (patient) {
      setName(patient.name || '');
      setEmail(patient.email || '');
      setPhone(patient.phone || '');
      setDob(patient.dob ? patient.dob.split('T')[0] : '');
      setMedicalNotes(patient.medical_notes || '');
    } else {
      setName('');
      setEmail('');
      setPhone('');
      setDob('');
      setMedicalNotes('');
    }
  }, [patient]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Please enter the patient\'s name.');
      return;
    }
    if (!email.trim()) {
      setError('Please enter an email address.');
      return;
    }
    setLoading(true);
    try {
      const url = isEditing
        ? `${API_URL}/api/patients/${patient.id}`
        : `${API_URL}/api/patients`;
      const method = isEditing ? 'PUT' : 'POST';
      const body = {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || null,
        dob: dob || null,
        medical_notes: medicalNotes.trim() || null,
      };
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || data.errors?.[0]?.msg || 'Something went wrong.');
      onSave();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 border border-slate-200/60">
        <h2 className="text-lg font-semibold text-slate-800 mb-1">
          {isEditing ? 'Edit patient' : 'Add new patient'}
        </h2>
        <p className="text-sm text-slate-500 mb-5">
          {isEditing ? 'Update the details below.' : 'Enter the patient\'s information to add them to your list.'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 bg-amber-50 text-amber-800 rounded-lg text-sm border border-amber-200/60">
              {error}
            </div>
          )}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1.5">
              Full name <span className="text-red-500">*</span>
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:border-clinic-500 focus:ring-2 focus:ring-clinic-500/20 transition-colors"
              placeholder="e.g. Jane Smith"
            />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1.5">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:border-clinic-500 focus:ring-2 focus:ring-clinic-500/20 transition-colors"
              placeholder="jane@example.com"
            />
          </div>
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-slate-700 mb-1.5">
              Phone number
            </label>
            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:border-clinic-500 focus:ring-2 focus:ring-clinic-500/20 transition-colors"
              placeholder="Optional"
            />
          </div>
          <div>
            <label htmlFor="dob" className="block text-sm font-medium text-slate-700 mb-1.5">
              Date of birth
            </label>
            <input
              id="dob"
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:border-clinic-500 focus:ring-2 focus:ring-clinic-500/20 transition-colors"
            />
          </div>
          <div>
            <label htmlFor="notes" className="block text-sm font-medium text-slate-700 mb-1.5">
              Medical notes
            </label>
            <textarea
              id="notes"
              value={medicalNotes}
              onChange={(e) => setMedicalNotes(e.target.value)}
              rows={3}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:border-clinic-500 focus:ring-2 focus:ring-clinic-500/20 transition-colors resize-none"
              placeholder="Any relevant notes for the AI assistant..."
            />
          </div>
          <div className="flex gap-2 justify-end pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2.5 bg-clinic-600 text-white font-medium rounded-lg hover:bg-clinic-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Saving...' : isEditing ? 'Save changes' : 'Add patient'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
