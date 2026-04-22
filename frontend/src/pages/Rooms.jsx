// src/pages/Rooms.jsx — Room Management (Add, View, Update, Delete)

import React, { useEffect, useState } from 'react'
import api from '../api'

const EMPTY = { Room_no: '', Type: 'Single', Rate: '', Status: 'Available', Floor_no: '', H_id: '' }
const TYPES  = ['Single', 'Double', 'Suite', 'Deluxe']
const STATUSES = ['Available', 'Booked', 'Under Maintenance']

function statusBadge(s) {
  if (s === 'Available')         return <span className="badge badge-success">{s}</span>
  if (s === 'Booked')            return <span className="badge badge-warning">{s}</span>
  return                                <span className="badge badge-danger">{s}</span>
}

export default function Rooms() {
  const [rooms, setRooms]     = useState([])
  const [hotels, setHotels]   = useState([])
  const [form, setForm]       = useState(EMPTY)
  const [editId, setEditId]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [msg, setMsg]         = useState(null)
  const [filter, setFilter]   = useState('All')

  const load = () => {
    setLoading(true)
    Promise.all([api.get('/rooms'), api.get('/customers')]).then(([r]) => {
      setRooms(r.data)
    }).catch(e => flash('danger', e.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
    // Load hotels for the H_id dropdown
    api.get('/rooms').then(r => {
      const ids = [...new Set(r.data.map(rm => ({ H_id: rm.H_id, Hotel_Name: rm.Hotel_Name })))]
      const seen = new Set()
      setHotels(ids.filter(h => { if (seen.has(h.H_id)) return false; seen.add(h.H_id); return true }))
    })
  }, [])

  const flash = (type, text) => { setMsg({ type, text }); setTimeout(() => setMsg(null), 3500) }

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async e => {
    e.preventDefault()
    try {
      if (editId) {
        await api.put(`/rooms/${editId}`, form)
        flash('success', 'Room updated!')
      } else {
        await api.post('/rooms', form)
        flash('success', 'Room added!')
      }
      setForm(EMPTY); setEditId(null); load()
    } catch (err) {
      flash('danger', err.response?.data?.error || err.message)
    }
  }

  const handleEdit = r => {
    setEditId(r.Room_no)
    setForm({ Room_no: r.Room_no, Type: r.Type, Rate: r.Rate, Status: r.Status, Floor_no: r.Floor_no, H_id: r.H_id })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async room_no => {
    if (!window.confirm('Delete room ' + room_no + '?')) return
    try { await api.delete(`/rooms/${room_no}`); flash('success', 'Room deleted.'); load() }
    catch (err) { flash('danger', err.response?.data?.error || err.message) }
  }

  const displayed = filter === 'All' ? rooms : rooms.filter(r => r.Status === filter)

  return (
    <>
      <div className="page-header">
        <div><h2>🛏️ Rooms</h2><p>Manage hotel rooms and availability</p></div>
        <div className="flex-row">
          {['All', ...STATUSES].map(f => (
            <button key={f}
              className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilter(f)}>{f}</button>
          ))}
        </div>
      </div>

      <div className="page-body">
        {msg && <div className={`alert alert-${msg.type}`}>{msg.type==='success'?'✅':'❌'} {msg.text}</div>}

        <div className="two-col">
          <div className="card">
            <div className="card-title">{editId ? '✏️ Edit Room' : '➕ Add Room'}</div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Room No *</label>
                <input className="form-control" name="Room_no" type="number" value={form.Room_no}
                  onChange={handleChange} required disabled={!!editId} placeholder="e.g. 101" />
              </div>
              <div className="form-group">
                <label>Type *</label>
                <select className="form-control" name="Type" value={form.Type} onChange={handleChange}>
                  {TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Rate (₹/night) *</label>
                <input className="form-control" name="Rate" type="number" value={form.Rate}
                  onChange={handleChange} required placeholder="e.g. 2500" />
              </div>
              <div className="form-group">
                <label>Status</label>
                <select className="form-control" name="Status" value={form.Status} onChange={handleChange}>
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Floor No *</label>
                <input className="form-control" name="Floor_no" type="number" value={form.Floor_no}
                  onChange={handleChange} required placeholder="e.g. 1" />
              </div>
              <div className="form-group">
                <label>Hotel ID *</label>
                {hotels.length > 0 ? (
                  <select className="form-control" name="H_id" value={form.H_id} onChange={handleChange} required>
                    <option value="">Select Hotel</option>
                    {hotels.map(h => <option key={h.H_id} value={h.H_id}>{h.Hotel_Name} (#{h.H_id})</option>)}
                  </select>
                ) : (
                  <input className="form-control" name="H_id" type="number" value={form.H_id}
                    onChange={handleChange} required placeholder="Hotel ID (e.g. 1)" />
                )}
              </div>
              <div className="flex-row mt-16">
                <button className="btn btn-primary btn-full" type="submit">
                  {editId ? '💾 Update Room' : '✅ Add Room'}
                </button>
                {editId && (
                  <button className="btn btn-secondary" type="button"
                    onClick={() => { setEditId(null); setForm(EMPTY) }}>Cancel</button>
                )}
              </div>
            </form>
          </div>

          <div className="card">
            <div className="card-title">All Rooms ({displayed.length})</div>
            {loading ? <div className="loading">Loading…</div> : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr><th>Room No</th><th>Type</th><th>Rate</th><th>Floor</th><th>Hotel</th><th>Status</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {displayed.length === 0 ? (
                      <tr><td colSpan={7} style={{textAlign:'center',color:'var(--text-muted)',padding:24}}>No rooms found.</td></tr>
                    ) : displayed.map(r => (
                      <tr key={r.Room_no}>
                        <td><strong>{r.Room_no}</strong></td>
                        <td>{r.Type}</td>
                        <td>₹{Number(r.Rate).toLocaleString()}</td>
                        <td>{r.Floor_no}</td>
                        <td>{r.Hotel_Name}</td>
                        <td>{statusBadge(r.Status)}</td>
                        <td>
                          <div className="flex-row">
                            <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(r)}>✏️</button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete(r.Room_no)}>🗑️</button>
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
