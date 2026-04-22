// src/pages/Services.jsx — Service catalog and assign services to bookings

import React, { useEffect, useState } from 'react'
import api from '../api'

const EMPTY_SVC = { S_Type: '', Cost: '', S_Name: '' }

export default function Services() {
  const [services, setServices]   = useState([])
  const [bookings, setBookings]   = useState([])
  const [form, setForm]           = useState(EMPTY_SVC)
  const [assignForm, setAssignForm] = useState({ B_id: '', S_No: '' })
  const [bkServices, setBkServices] = useState([])  // services for selected booking
  const [loading, setLoading]     = useState(true)
  const [msg, setMsg]             = useState(null)

  const load = () => {
    setLoading(true)
    Promise.all([api.get('/services'), api.get('/bookings')])
      .then(([s, b]) => { setServices(s.data); setBookings(b.data) })
      .catch(e => flash('danger', e.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const flash = (type, text) => { setMsg({ type, text }); setTimeout(() => setMsg(null), 3500) }
  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const handleAddService = async e => {
    e.preventDefault()
    try {
      await api.post('/services', form)
      flash('success', 'Service added!')
      setForm(EMPTY_SVC)
      load()
    } catch (err) {
      flash('danger', err.response?.data?.error || err.message)
    }
  }

  const handleDeleteService = async id => {
    if (!window.confirm('Delete service?')) return
    try { await api.delete(`/services/${id}`); flash('success', 'Service deleted.'); load() }
    catch (err) { flash('danger', err.message) }
  }

  const handleBookingChange = async (e) => {
    const b_id = e.target.value
    setAssignForm(prev => ({ ...prev, B_id: b_id }))
    if (b_id) {
      try {
        const res = await api.get(`/services/booking/${b_id}`)
        setBkServices(res.data)
      } catch { setBkServices([]) }
    } else {
      setBkServices([])
    }
  }

  const handleAssign = async e => {
    e.preventDefault()
    if (!assignForm.B_id || !assignForm.S_No) return flash('danger', 'Select booking and service.')
    try {
      await api.post('/services/booking', assignForm)
      flash('success', 'Service assigned to booking!')
      // Refresh assigned services
      const res = await api.get(`/services/booking/${assignForm.B_id}`)
      setBkServices(res.data)
      setAssignForm(prev => ({ ...prev, S_No: '' }))
    } catch (err) {
      flash('danger', err.response?.data?.error || err.message)
    }
  }

  return (
    <>
      <div className="page-header">
        <div><h2>🛎️ Services</h2><p>Manage service catalog and assign to bookings</p></div>
        <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{services.length} Services</span>
      </div>

      <div className="page-body">
        {msg && <div className={`alert alert-${msg.type}`}>{msg.type==='success'?'✅':'❌'} {msg.text}</div>}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

          {/* ── Add Service ── */}
          <div className="card">
            <div className="card-title">➕ Add New Service</div>
            <form onSubmit={handleAddService}>
              <div className="form-group">
                <label>Service Name *</label>
                <input className="form-control" name="S_Name" value={form.S_Name}
                  onChange={handleChange} required placeholder="e.g. Laundry" />
              </div>
              <div className="form-group">
                <label>Type *</label>
                <input className="form-control" name="S_Type" value={form.S_Type}
                  onChange={handleChange} required placeholder="e.g. Housekeeping" />
              </div>
              <div className="form-group">
                <label>Cost (₹) *</label>
                <input className="form-control" name="Cost" type="number" value={form.Cost}
                  onChange={handleChange} required placeholder="e.g. 200" />
              </div>
              <button className="btn btn-primary btn-full mt-16" type="submit">✅ Add Service</button>
            </form>

            <div className="divider" />
            <div className="card-title" style={{ marginBottom: 12 }}>Service Catalog</div>
            {loading ? <div className="loading">Loading…</div> : (
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>No</th><th>Name</th><th>Type</th><th>Cost</th><th>Del</th></tr></thead>
                  <tbody>
                    {services.length === 0 ? (
                      <tr><td colSpan={5} style={{textAlign:'center',color:'var(--text-muted)',padding:20}}>No services yet.</td></tr>
                    ) : services.map(s => (
                      <tr key={s.S_No}>
                        <td>#{s.S_No}</td>
                        <td><strong>{s.S_Name}</strong></td>
                        <td><span className="badge badge-info">{s.S_Type}</span></td>
                        <td>₹{Number(s.Cost).toLocaleString()}</td>
                        <td>
                          <button className="btn btn-danger btn-sm"
                            onClick={() => handleDeleteService(s.S_No)}>🗑️</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* ── Assign Services to Booking ── */}
          <div className="card">
            <div className="card-title">🔗 Assign Service to Booking</div>
            <form onSubmit={handleAssign}>
              <div className="form-group">
                <label>Select Booking *</label>
                <select className="form-control" value={assignForm.B_id} onChange={handleBookingChange}>
                  <option value="">Choose a booking</option>
                  {bookings.map(b => (
                    <option key={b.B_id} value={b.B_id}>
                      #B{b.B_id} — {b.Customer_Name} — Room {b.Room_no}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Select Service *</label>
                <select className="form-control" value={assignForm.S_No}
                  onChange={e => setAssignForm(prev => ({ ...prev, S_No: e.target.value }))}>
                  <option value="">Choose a service</option>
                  {services.map(s => (
                    <option key={s.S_No} value={s.S_No}>
                      {s.S_Name} — ₹{s.Cost}
                    </option>
                  ))}
                </select>
              </div>
              <button className="btn btn-success btn-full mt-16" type="submit">🔗 Assign</button>
            </form>

            {assignForm.B_id && (
              <>
                <div className="divider" />
                <div className="card-title" style={{ marginBottom: 12 }}>
                  Services for Booking #B{assignForm.B_id}
                </div>
                {bkServices.length === 0 ? (
                  <div className="empty-state" style={{ padding: '16px 0' }}>
                    <p>No services assigned to this booking yet.</p>
                  </div>
                ) : (
                  <div className="table-wrapper">
                    <table>
                      <thead><tr><th>Service</th><th>Type</th><th>Cost</th></tr></thead>
                      <tbody>
                        {bkServices.map(s => (
                          <tr key={s.S_No}>
                            <td><strong>{s.S_Name}</strong></td>
                            <td><span className="badge badge-info">{s.S_Type}</span></td>
                            <td>₹{Number(s.Cost).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div style={{ marginTop: 10, fontWeight: 700, color: 'var(--accent)', textAlign: 'right' }}>
                      Services Total: ₹{bkServices.reduce((s, svc) => s + parseFloat(svc.Cost), 0).toLocaleString()}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
