import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AppWindow, Pencil, Plus, Trash2 } from 'lucide-react'
import { deleteDepartment, listAllDepartments } from '../../api/adminApi'
import { useToast } from '../../context/ToastContext'
import { useFetch } from '../../hooks/useFetch'
import { themeFor } from '../../constants/departmentThemes'
import { assetUrl, errorMessage } from '../../utils/helpers'
import DepartmentFormModal from '../../components/admin/DepartmentFormModal'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import { ErrorState, Spinner } from '../../components/common/Feedback'

export default function DepartmentsAdminPage() {
  const toast = useToast()
  const { data, loading, error, reload } = useFetch(listAllDepartments)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)

  const remove = async () => {
    try {
      await deleteDepartment(deleting.id)
      toast.success(`${deleting.name} deleted`)
      reload()
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  const nextOrder = data ? Math.max(0, ...data.map((d) => d.sort_order)) + 1 : 0

  return (
    <section>
      <div className="toolbar">
        <p className="muted toolbar__note">Upload a picture to replace a department's default artwork.</p>
        <button className="btn btn--primary" onClick={() => setEditing({})}>
          <Plus size={16} /> Add department
        </button>
      </div>

      {loading && !data && <Spinner />}
      {error && <ErrorState message={error} onRetry={reload} />}

      {data && (
        <div className="admin-list">
          {data.map((d) => {
            const theme = themeFor(d.slug)
            const Icon = theme.icon
            const img = assetUrl(d.image_url)
            return (
              <article key={d.id} className="admin-item">
                <div className="admin-item__thumb" style={{ '--from': theme.from, '--to': theme.to, '--accent': theme.accent }}>
                  {img ? <img src={img} alt="" /> : <Icon size={22} />}
                </div>
                <div className="admin-item__main">
                  <div className="admin-item__title">
                    <strong>{d.name}</strong>
                    {!d.is_active && <span className="pill pill--muted">Hidden</span>}
                  </div>
                  <span className="muted admin-item__desc">{d.description || 'No description'}</span>
                  <div className="admin-item__meta">
                    <Link to={`/admin/services?department=${d.id}`}><AppWindow size={13} /> {d.service_count} services</Link>
                  </div>
                </div>
                <div className="row-actions">
                  <button className="icon-btn" onClick={() => setEditing(d)} aria-label={`Edit ${d.name}`} title="Edit"><Pencil size={15} /></button>
                  <button className="icon-btn icon-btn--danger" onClick={() => setDeleting(d)} aria-label={`Delete ${d.name}`} title="Delete"><Trash2 size={15} /></button>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <DepartmentFormModal open={editing !== null} department={editing?.id ? editing : null} nextOrder={nextOrder}
        onClose={() => setEditing(null)} onSaved={reload} />
      <ConfirmDialog
        open={!!deleting}
        title="Delete department"
        message={deleting && `Delete ${deleting.name}? Its ${deleting.service_count} service link(s) will be removed too.`}
        onConfirm={remove}
        onClose={() => setDeleting(null)}
      />
    </section>
  )
}
