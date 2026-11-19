import { useMemo, useState } from 'react'
import { Pencil, Plus, Search, Trash2, UserX } from 'lucide-react'
import { deleteUser, listUsers } from '../../api/adminApi'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { useFetch } from '../../hooks/useFetch'
import { errorMessage, initials } from '../../utils/helpers'
import AdminFormModal from '../../components/admin/AdminFormModal'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import { EmptyState, ErrorState, Spinner } from '../../components/common/Feedback'

/** People who can sign in to manage the portal. Everyone else browses without an account. */
export default function AdminsPage() {
  const { user: me } = useAuth()
  const toast = useToast()
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null) // null = closed, {} = new, admin = edit
  const [deleting, setDeleting] = useState(null)
  const { data, loading, error, reload } = useFetch(() => listUsers())

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!data || !q) return data || []
    return data.filter((u) => [u.username, u.full_name, u.email].some((v) => v?.toLowerCase().includes(q)))
  }, [data, search])

  const remove = async () => {
    try {
      await deleteUser(deleting.id)
      toast.success(`${deleting.username} removed`)
      reload()
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  return (
    <section>
      <div className="toolbar">
        <div className="search">
          <Search size={16} />
          <input placeholder="Search name, username or email" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <button className="btn btn--primary" onClick={() => setEditing({})}>
          <Plus size={16} /> Add admin
        </button>
      </div>
      <p className="muted toolbar__note admins-note">
        The portal is open to everyone without a login. Only the people listed here can sign in to manage departments and services.
      </p>

      {loading && !data && <Spinner />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {data && filtered.length === 0 && <EmptyState icon={UserX} title="No admins found">Try a different search.</EmptyState>}

      {data && filtered.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Admin</th><th>Last sign-in</th><th>Status</th><th aria-label="Actions" /></tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div className="user-cell">
                      <span className="avatar avatar--sm">{initials(u.full_name || u.username)}</span>
                      <div>
                        <strong>{u.full_name || u.username}{u.id === me.id ? ' (you)' : ''}</strong>
                        <span className="muted">@{u.username}{u.email ? ` · ${u.email}` : ''}</span>
                      </div>
                    </div>
                  </td>
                  <td className="muted">{u.last_login ? new Date(u.last_login + 'Z').toLocaleString() : 'Never'}</td>
                  <td>{u.is_active ? <span className="pill pill--ok">Active</span> : <span className="pill">Disabled</span>}</td>
                  <td className="row-actions">
                    <button className="icon-btn" onClick={() => setEditing(u)} aria-label={`Edit ${u.username}`} title="Edit">
                      <Pencil size={15} />
                    </button>
                    <button className="icon-btn icon-btn--danger" onClick={() => setDeleting(u)} disabled={u.id === me.id}
                      aria-label={`Remove ${u.username}`} title={u.id === me.id ? "You can't remove yourself" : 'Remove'}>
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <AdminFormModal open={editing !== null} admin={editing?.id ? editing : null} isSelf={editing?.id === me.id}
        onClose={() => setEditing(null)} onSaved={reload} />
      <ConfirmDialog open={!!deleting} title="Remove admin" confirmLabel="Remove"
        message={deleting && `Remove ${deleting.full_name || deleting.username}? They will no longer be able to manage the portal.`}
        onConfirm={remove} onClose={() => setDeleting(null)} />
    </section>
  )
}
