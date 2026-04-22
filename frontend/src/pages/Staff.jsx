// src/pages/Staff.jsx — Staff Management CRUD

import React, { useEffect, useState } from 'react'
import api from '../api'

const EMPTY = { Name: '', Role: '', Salary: '', Phone: '', Join_date: '', H_id: '' }
const ROLES = ['Manager', 'Receptionist', 'Housekeeping', 'Chef', 'Security', 'Maintenance', 'Other']

export default function Staff() {
  const [staff, setStaff]     = useState([])
  const [form, setForm]       = useState(EMPTY)
  const [editId, setEditId]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [msg, setMsg]         = useState(null)
  const [search, setSearch]   = useState('')

  const load = () => {
    setLoading(true)
    api.get('/staff')
      .then(r => setStaff(r.data))
      .catch(e => flash('danger', e.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const flash = (type, text) => { setMsg({ type, text }); setTimeout(() => setMsg(null), 3500) }
  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async e => {
    e.preventDefault()
    try {
      if (editId) {
        await api.put(`/staff/${editId}`, form)
        flash('success', 'Staff record updated!')
      } else {
        await api.post('/staff', form)
        flash('success', 'Staff member added!')
      }
      setForm(EMPTY); setEditId(null); load()
    } catch (err) {
      flash('danger', err.response?.data?.error || err.message)
    }
  }

  const handleEdit = s => {
    setEditId(s.Staff_id)
    setForm({
      Name: s.Name, Role: s.Role, Salary: s.Salary,
      Phone: s.Phone || '', Join_date: s.Join_date?.slice(0,10), H_id: s.H_id
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async id => {
    if (!window.confirm('Remove this staff member?')) return
    try { await api.delete(`/staff/${id}`); flash('success', 'Staff deleted.'); load() }
    catch (err) { flash('danger', err.response?.data?.error || err.message) }
  }

  const filtered = staff.filter(s =>
    s.Name.toLowerCase().includes(search.toLowerCase()) ||
    s.Role.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <>
      <div className="page-header">
        <div><h2>👨‍💼 Staff</h2><p>Manage hotel staff and roles</p></div>
        <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{staff.length} Members</span>
      </div>

      <div className="page-body">
        {msg && <div className={`alert alert-${msg.type}`}>{msg.type==='success'?'✅':'❌'} {msg.text}</div>}

        <div className="two-col">
          <div className="card">
            <div className="card-title">{editId ? '✏️ Edit Staff' : '➕ Add Staff'}</div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Full Name *</label>
                <input className="form-control" name="Name" value={form.Name}
                  onChange={handleChange} required placeholder="Staff name" />
              </div>
              <div className="form-group">
                <label>Role *</label>
                <select className="form-control" name="Role" value={form.Role} onChange={handleChange} required>
                  <option value="">Select Role</option>
                  {ROLES.map(r => <option key={r}>{r}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Salary (₹) *</label>
                <input className="form-control" name="Salary" type="number" value={form.Salary}
                  onChange={handleChange} required placeholder="e.g. 25000" />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input className="form-control" name="Phone" value={form.Phone}
                  onChange={handleChange} placeholder="10-digit" maxLength={15} />
              </div>
              <div className="form-group">
                <label>Join Date *</label>
                <input className="form-control" name="Join_date" type="date" value={form.Join_date}
                  onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Hotel ID *</label>
                <input className="form-control" name="H_id" type="number" value={form.H_id}
                  onChange={handleChange} required placeholder="e.g. 1" />
              </div>
              <div className="flex-row mt-16">
                <button className="btn btn-primary btn-full" type="submit">
                  {editId ? '💾 Update' : '✅ Add Staff'}
                </button>
                {editId && (
                  <button className="btn btn-secondary" type="button"
                    onClick={() => { setEditId(null); setForm(EMPTY) }}>Cancel</button>
                )}
              </div>
            </form>
          </div>

          <div className="card">
            <div className="flex-row mb-16" style={{ justifyContent:'space-between' }}>
              <div className="card-title" style={{ margin: 0 }}>Staff List</div>
              <input className="form-control" style={{ width: 200 }} placeholder="🔍 Search…"
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            {loading ? <div className="loading">Loading…</div> : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr><th>ID</th><th>Name</th><th>Role</th><th>Salary</th><th>Phone</th><th>Hotel</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {filtered.length === 0 ? (
                      <tr><td colSpan={7} style={{textAlign:'center',color:'var(--text-muted)',padding:24}}>No staff found.</td></tr>
                    ) : filtered.map(s => (
                      <tr key={s.Staff_id}>
                        <td><strong>#{s.Staff_id}</strong></td>
                        <td>{s.Name}</td>
                        <td><span className="badge badge-info">{s.Role}</span></td>
                        <td>₹{Number(s.Salary).toLocaleString()}</td>
                        <td>{s.Phone || '—'}</td>
                        <td>{s.Hotel_Name}</td>
                        <td>
                          <div className="flex-row">
                            <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(s)}>✏️</button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s.Staff_id)}>🗑️</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
