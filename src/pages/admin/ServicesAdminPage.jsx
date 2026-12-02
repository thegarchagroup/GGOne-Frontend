import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AppWindow, ExternalLink, Eye, EyeOff, Lock, Pencil, Plus, ShieldCheck, Trash2 } from 'lucide-react'
import { deleteService, listAllDepartments, listServices } from '../../api/adminApi'
import { useToast } from '../../context/ToastContext'
import { useFetch } from '../../hooks/useFetch'
import { assetUrl, errorMessage, hostOf, initials } from '../../utils/helpers'
import ServiceFormModal from '../../components/admin/ServiceFormModal'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import { EmptyState, ErrorState, Spinner } from '../../components/common/Feedback'

export default function ServicesAdminPage() {
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const deptFilter = params.get('department') || ''
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)

  const { data, loading, error, reload } = useFetch(
    () => Promise.all([listServices(deptFilter ? { department_id: deptFilter } : {}), listAllDepartments()]),
    [deptFilter],
  )
  const [services, departments] = data || [[], []]

  // "Add service" button on a department page links here with ?new=1
  useEffect(() => {
    if (params.get('new') === '1') {
      setEditing({})
      params.delete('new')
      setParams(params, { replace: true })
    }
  }, [params, setParams])

  const setDept = (id) => {
    const next = new URLSearchParams(params)
    id ? next.set('department', id) : next.delete('department')
    setParams(next, { replace: true })
  }

  const remove = async () => {
    try {
      await deleteService(deleting.id)
      toast.success(`${deleting.name} deleted`)
      reload()
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  return (
    <section>
      <div className="toolbar">
        <select value={deptFilter} onChange={(e) => setDept(e.target.value)} aria-label="Filter by department">
          <option value="">All departments</option>
          {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        <span className="toolbar__spacer" />
        <button className="btn btn--primary" onClick={() => setEditing({})}>
          <Plus size={16} /> Add service
        </button>
      </div>

      {loading && !data && <Spinner />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && services.length === 0 && (
        <EmptyState icon={AppWindow} title="No services yet"
          action={<button className="btn btn--primary" onClick={() => setEditing({})}><Plus size={16} /> Add service</button>}>
          Paste a web app's link and pick a card picture to show it under a department.
        </EmptyState>
      )}

      {data && services.length > 0 && (
        <div className="admin-list">
          {services.map((s) => {
            const img = assetUrl(s.image_url)
            return (
              <article key={s.id} className="admin-item">
                <div className="admin-item__thumb admin-item__thumb--wide">
                  {img ? <img src={img} alt="" /> : <span>{initials(s.name)}</span>}
                </div>
                <div className="admin-item__main">
                  <div className="admin-item__title">
                    <strong>{s.name}</strong>
                    <span className="tag">{s.department_name}</span>
                    {!s.is_active ? <span className="pill pill--muted"><EyeOff size={12} />&nbsp;Hidden</span>
                      : s.admin_only ? <span className="pill pill--gold"><ShieldCheck size={12} />&nbsp;Admin only</span>
                      : <span className="pill pill--ok"><Eye size={12} />&nbsp;Public</span>}
                    {s.open_mode === 'same_tab' && <span className="pill">Full page</span>}
                  </div>
                  <div className="admin-item__links">
                    {s.links.map((l) => (
                      <a key={l.id} className="link-chip" href={l.url} title={l.url}>
                        {l.kind === 'backend' ? <Lock size={11} /> : <ExternalLink size={11} />}
                        {l.kind === 'backend' ? l.label || 'Back end' : l.code || l.label || hostOf(l.url)}
                        {l.admin_only && <ShieldCheck size={11} className="link-chip__admin" />}
                      </a>
                    ))}
                  </div>
                </div>
                <div className="row-actions">
                  <button className="icon-btn" onClick={() => setEditing(s)} aria-label={`Edit ${s.name}`} title="Edit"><Pencil size={15} /></button>
                  <button className="icon-btn icon-btn--danger" onClick={() => setDeleting(s)} aria-label={`Delete ${s.name}`} title="Delete"><Trash2 size={15} /></button>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <ServiceFormModal open={editing !== null} service={editing?.id ? editing : null} departments={departments}
        defaultDepartmentId={deptFilter} onClose={() => setEditing(null)} onSaved={reload} />
      <ConfirmDialog open={!!deleting} title="Delete service"
        message={deleting && `Remove ${deleting.name} from ${deleting.department_name}? The app itself is not affected.`}
        onConfirm={remove} onClose={() => setDeleting(null)} />
    </section>
  )
}