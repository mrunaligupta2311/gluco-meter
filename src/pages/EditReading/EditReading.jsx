import { getTodayIndia } from '../../utils/dateUtils';
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import '../../styles/pages.css'
import './EditReading.css'

const slots=[
  { value:'morning', label:'Morning (Fasting)' },
  { value:'after_breakfast', label:'After breakfast' },
  { value:'after_lunch', label:'After lunch' },
  { value:'after_dinner', label:'After dinner' }
]

export default function EditReading() {
  const { id }=useParams()
  const { readings,updateReading,deleteReading }=useApp()
  const reading=readings.find(r=>String(r.id)===String(id))
  const navigate=useNavigate()
  const [form,setForm]=useState(reading||{date:'',slot:slots[0].value,value:''})
  const [error,setError]=useState('')
  const [submitting,setSubmitting]=useState(false)

  if(!reading)return <section className="panel"><div className="empty-state">Reading not found. <Link to="/readings">Return to readings</Link></div></section>

  const submit=async e=>{
    e.preventDefault()
    setError('')
    const value=Number(form.value)
    if(!Number.isInteger(value)||value<40||value>600)return setError('Value must be a whole number from 40 to 600.')
    if(form.date>getTodayIndia())return setError('Future dates are not allowed.')
    if(readings.some(r=>r.id!==reading.id&&r.date===form.date&&r.slot===form.slot))return setError('This time slot already has a reading.')
    if (readings.filter(r => r.id !== reading.id && r.date === form.date).length >= 4) {
      return setError('Maximum 4 readings allowed per day.')
    }
    setSubmitting(true)
    try {
      await updateReading(id,{ date:form.date, slot:form.slot, value })
      navigate('/readings')
    } catch (err) {
      setError(err.message || 'Unable to update this reading.')
    } finally {
      setSubmitting(false)
    }
  }

  return <div><div className="page-top"><div><Link to="/readings" className="edit-back"><ArrowLeft size={15}/> Back to readings</Link><h1 className="page-title">Edit reading</h1><p className="page-description">Update your measurement details.</p></div></div>
    <section className="panel edit-reading-panel"><form onSubmit={submit}><div className="form-grid">
      <div className="form-group"><label>Date</label><input type="date" max={getTodayIndia()} required value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></div>
      <div className="form-group"><label>Time slot</label><select value={form.slot} onChange={e=>setForm({...form,slot:e.target.value})}>{slots.map(s=><option key={s.value} value={s.value}>{s.label}</option>)}</select></div>
      <div className="form-group"><label>Glucose value (mg/dL)</label><input type="number" min="40" max="600" step="1" required value={form.value} onChange={e=>setForm({...form,value:e.target.value})}/></div>
    </div>{error&&<p className="form-error">{error}</p>}<div className="edit-actions"><button type="button" className="delete-reading" onClick={()=>{if(window.confirm('Delete this reading?')){deleteReading(id).then(()=>navigate('/readings')).catch(err=>setError(err.message || 'Unable to delete reading.'))}}}>Delete reading</button><div><Link to="/readings" className="secondary-btn">Cancel</Link> <button className="primary-btn" disabled={submitting}><Save size={15}/> {submitting?'Saving...':'Save changes'}</button></div></div></form></section>
  </div>
}
