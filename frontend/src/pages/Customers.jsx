// src/pages/Customers.jsx — Customer Registration, View, Update, Delete

import React, { useEffect, useState } from 'react'
import api from '../api'

const EMPTY = { Name: '', Email: '', Mobile: '', ID_proof: '' }

export default function Customers() {
  const [customers, setCustomers] = useState([])
  const [form, setForm]           = useState(EMPTY)
  const [editId, setEditId]       = useState(null)
  const [loading, setLoading]     = useState(true)
  const [msg, setMsg]             = useState(null)   // { type, text }
  const [search, setSearch]       = useState('')

  const load = () => {
    setLoading(true)
    api.get('/customers')
      .then(r => setCustomers(r.data))
      .catch(e => flash('danger', e.response?.data?.error || e.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const flash = (type, text) => {
    setMsg({ type, text })
    setTimeout(() => setMsg(null), 3500)
  }

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async e => {
    e.preventDefault()
    try {
      if (editId) {
        await api.put(`/customers/${editId}`, form)
        flash('success', 'Customer updated successfully!')
      } else {
        await api.post('/customers', form)
        flash('success', 'Customer registered successfully!')
      }
      setForm(EMPTY)
      setEditId(null)
      load()
    } catch (err) {
      flash('danger', err.response?.data?.error || err.message)
    }
  }

  const handleEdit = c => {
    setEditId(c.C_id)
    setForm({ Name: c.Name, Email: c.Email || '', Mobile: c.Mobile, ID_proof: c.ID_proof || '' })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async id => {
    if (!window.confirm('Delete this customer?')) return
    try {
      await api.delete(`/customers/${id}`)
      flash('success', 'Customer deleted.')
      load()
    } catch (err) {
      flash('danger', err.response?.data?.error || err.message)
    }
  }

  const filtered = customers.filter(c =>
    c.Name.toLowerCase().includes(search.toLowerCase()) ||
    (c.Email || '').toLowerCase().includes(search.toLowerCase()) ||
    c.Mobile.includes(search)
  )

  return (
    <>
      <div className="page-header">
        <div>
          <h2>👥 Customers</h2>
          <p>Register and manage hotel customers</p>
        </div>
        <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{customers.length} Total</span>
      </div>

      <div className="page-body">
        {msg && <div className={`alert alert-${msg.type}`}>{msg.type === 'success' ? '✅' : '❌'} {msg.text}</div>}

        <div className="two-col">
          {/* ── Form ── */}
          <div className="card">
            <div className="card-title">{editId ? '✏️ Edit Customer' : '➕ Register Customer'}</div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Full Name *</label>
                <input className="form-control" name="Name" value={form.Name}
                  onChange={handleChange} required placeholder="e.g. Aarav Sharma" />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input className="form-control" name="Email" type="email" value={form.Email}
                  onChange={handleChange} placeholder="customer@email.com" />
              </div>
              <div className="form-group">
                <label>Mobile *</label>
                <input className="form-control" name="Mobile" value={form.Mobile}
                  onChange={handleChange} required placeholder="10-digit number" maxLength={15} />
              </div>
              <div className="form-group">
                <label>ID Proof</label>
                <input className="form-control" name="ID_proof" value={form.ID_proof}
                  onChange={handleChange} placeholder="Aadhar / Passport / DL" />
              </div>
              <div className="flex-row mt-16">
                <button className="btn btn-primary btn-full" type="submit">
                  {editId ? '💾 Update' : '✅ Register'}
                </button>
                {editId && (
                  <button className="btn btn-secondary" type="button"
                    onClick={() => { setEditId(null); setForm(EMPTY) }}>
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* ── Table ── */}
          <div className="card">
            <div className="flex-row mb-16" style={{ justifyContent: 'space-between' }}>
              <div className="card-title" style={{ margin: 0 }}>All Customers</div>
              <input className="form-control" style={{ width: 200 }} placeholder="🔍 Search…"
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            {loading ? <div className="loading">Loading…</div> : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th><th>Name</th><th>Email</th><th>Mobile</th><th>ID Proof</th><th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.length === 0 ? (
                      <tr><td colSpan={6} style={{ textAlign:'center', color:'var(--text-muted)', padding:24 }}>No records found.</td></tr>
                    ) : filtered.map(c => (
                      <tr key={c.C_id}>
                        <td><strong>#{c.C_id}</strong></td>
                        <td>{c.Name}</td>
                        <td>{c.Email || '—'}</td>
                        <td>{c.Mobile}</td>
                        <td>{c.ID_proof || '—'}</td>
                        <td>
                          <div className="flex-row">
                            <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(c)}>✏️</button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c.C_id)}>🗑️</button>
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
