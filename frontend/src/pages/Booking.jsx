// src/pages/Booking.jsx — Check room availability and create bookings

import React, { useEffect, useState } from 'react'
import api from '../api'

const EMPTY = { C_id: '', Room_no: '', B_date: '', CI_date: '', CO_date: '', Count: 1 }

export default function Booking() {
  const [bookings, setBookings]       = useState([])
  const [customers, setCustomers]     = useState([])
  const [availRooms, setAvailRooms]   = useState([])
  const [form, setForm]               = useState(EMPTY)
  const [loading, setLoading]         = useState(true)
  const [msg, setMsg]                 = useState(null)

  const load = () => {
    setLoading(true)
    Promise.all([
      api.get('/bookings'),
      api.get('/customers'),
      api.get('/rooms?status=Available'),
    ]).then(([b, c, r]) => {
      setBookings(b.data)
      setCustomers(c.data)
      setAvailRooms(r.data)
    }).catch(e => flash('danger', e.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const flash = (type, text) => { setMsg({ type, text }); setTimeout(() => setMsg(null), 4000) }
  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async e => {
    e.preventDefault()
    try {
      const res = await api.post('/bookings', form)
      flash('success', `Booking #${res.data.B_id} created successfully!`)
      setForm(EMPTY)
      load()
    } catch (err) {
      flash('danger', err.response?.data?.error || err.message)
    }
  }

  const handleCancel = async id => {
    if (!window.confirm(`Cancel booking #${id}?`)) return
    try { await api.delete(`/bookings/${id}`); flash('success', 'Booking cancelled.'); load() }
    catch (err) { flash('danger', err.response?.data?.error || err.message) }
  }

  // Auto-compute nights * rate when room changes
  const selectedRoom = availRooms.find(r => r.Room_no == form.Room_no)

  // Calculate nights if dates set
  let nights = 0
  if (form.CI_date && form.CO_date) {
    const ci = new Date(form.CI_date), co = new Date(form.CO_date)
    nights = Math.max(0, Math.round((co - ci) / 86400000))
  }

  return (
    <>
      <div className="page-header">
        <div><h2>📅 Booking</h2><p>Check availability and create new bookings</p></div>
        <span style={{ color: 'var(--success)', fontWeight: 600 }}>{availRooms.length} Rooms Available</span>
      </div>

      <div className="page-body">
        {msg && <div className={`alert alert-${msg.type}`}>{msg.type==='success'?'✅':'❌'} {msg.text}</div>}

        <div className="two-col">
          {/* ── Booking Form ── */}
          <div className="card">
            <div className="card-title">📝 New Booking</div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Customer *</label>
                <select className="form-control" name="C_id" value={form.C_id} onChange={handleChange} required>
                  <option value="">Select Customer</option>
                  {customers.map(c => (
                    <option key={c.C_id} value={c.C_id}>{c.Name} — {c.Mobile}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Available Room *</label>
                <select className="form-control" name="Room_no" value={form.Room_no} onChange={handleChange} required>
                  <option value="">Select Room</option>
                  {availRooms.map(r => (
                    <option key={r.Room_no} value={r.Room_no}>
                      Room {r.Room_no} — {r.Type} — ₹{Number(r.Rate).toLocaleString()}/night
                    </option>
                  ))}
                </select>
              </div>

              {selectedRoom && (
                <div style={{ background:'rgba(240,165,0,0.08)', border:'1px solid rgba(240,165,0,0.25)',
                  borderRadius: 8, padding: '10px 14px', marginBottom: 14, fontSize: 13 }}>
                  🛏️ <strong>Room {selectedRoom.Room_no}</strong> — {selectedRoom.Type} — Floor {selectedRoom.Floor_no}
                  <br/>💰 Rate: <strong>₹{Number(selectedRoom.Rate).toLocaleString()}/night</strong>
                  {nights > 0 && <><br/>🌙 Nights: <strong>{nights}</strong> → Total: <strong>₹{(nights * selectedRoom.Rate * form.Count).toLocaleString()}</strong></>}
                </div>
              )}

              <div className="form-group">
                <label>Booking Date</label>
                <input className="form-control" name="B_date" type="date" value={form.B_date}
                  onChange={handleChange} defaultValue={new Date().toISOString().slice(0,10)} />
              </div>
              <div className="form-group">
                <label>Check-In Date *</label>
                <input className="form-control" name="CI_date" type="date" value={form.CI_date}
                  onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Check-Out Date *</label>
                <input className="form-control" name="CO_date" type="date" value={form.CO_date}
                  onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>No. of Guests</label>
                <input className="form-control" name="Count" type="number" min="1" value={form.Count}
                  onChange={handleChange} />
              </div>
              <button className="btn btn-primary btn-full mt-16" type="submit">
                ✅ Confirm Booking
              </button>
            </form>
          </div>

          {/* ── Bookings Table ── */}
          <div className="card">
            <div className="card-title">All Bookings ({bookings.length})</div>
            {loading ? <div className="loading">Loading…</div> : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr><th>B_ID</th><th>Customer</th><th>Room</th><th>Check-In</th><th>Check-Out</th><th>Guests</th><th>Action</th></tr>
                  </thead>
                  <tbody>
                    {bookings.length === 0 ? (
                      <tr><td colSpan={7} style={{textAlign:'center',color:'var(--text-muted)',padding:24}}>No bookings yet.</td></tr>
                    ) : bookings.map(b => (
                      <tr key={b.B_id}>
                        <td><strong>#B{b.B_id}</strong></td>
                        <td>{b.Customer_Name}</td>
                        <td>
                          <div>Room {b.Room_no}</div>
                          <div style={{fontSize:11,color:'var(--text-muted)'}}>{b.Room_Type}</div>
                        </td>
                        <td>{b.CI_date?.slice(0,10)}</td>
                        <td>{b.CO_date?.slice(0,10)}</td>
                        <td>{b.Count}</td>
                        <td>
                          <button className="btn btn-danger btn-sm"
                            onClick={() => handleCancel(b.B_id)}>❌ Cancel</button>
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
