export default function PatientList({
  patients,
  loading,
  pagination,
  onPageChange,
  onEdit,
  onDelete,
  onSelect,
  selectedId,
}) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200/60 overflow-hidden">
      {loading ? (
        <div className="p-12 text-center">
          <div className="w-8 h-8 border-2 border-clinic-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-slate-500">Fetching patients...</p>
        </div>
      ) : patients.length === 0 ? (
        <div className="p-12 text-center">
          <p className="text-slate-600 font-medium">No patients yet</p>
          <p className="text-sm text-slate-500 mt-1">
            Add your first patient to start managing records and conversations.
          </p>
        </div>
      ) : (
        <>
          <ul className="divide-y divide-slate-100">
            {patients.map((p) => (
              <li
                key={p.id}
                className={`flex items-center justify-between p-4 hover:bg-slate-50/80 cursor-pointer transition-colors ${
                  selectedId === p.id ? 'bg-clinic-50/50' : ''
                }`}
                onClick={() => onSelect(p)}
              >
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-slate-800 truncate">{p.name}</p>
                  <p className="text-sm text-slate-500 truncate">{p.email}</p>
                  {p.phone && (
                    <p className="text-xs text-slate-400 mt-0.5 truncate">{p.phone}</p>
                  )}
                </div>
                <div className="flex gap-1 ml-3 flex-shrink-0">
                  <button
                    onClick={(e) => { e.stopPropagation(); onEdit(p); }}
                    className="px-2 py-1 text-sm text-clinic-600 hover:bg-clinic-50 rounded transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); onDelete(p.id); }}
                    className="px-2 py-1 text-sm text-red-600 hover:bg-red-50 rounded transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {pagination.totalPages > 1 && (
            <div className="px-4 py-3 border-t border-slate-100 flex justify-between items-center text-sm">
              <span className="text-slate-500">
                Page {pagination.page} of {pagination.totalPages} · {pagination.total} total
              </span>
              <div className="flex gap-1">
                <button
                  onClick={() => onPageChange(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                  className="px-3 py-1.5 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>
                <button
                  onClick={() => onPageChange(pagination.page + 1)}
                  disabled={pagination.page >= pagination.totalPages}
                  className="px-3 py-1.5 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
