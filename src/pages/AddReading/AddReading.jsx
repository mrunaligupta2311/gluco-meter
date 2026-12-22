import { getTodayIndia } from '../../utils/dateUtils';
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Save } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import '../../styles/pages.css'
import './AddReading.css'

const slots=[
  { value:'morning', label:'Morning (Fasting)' },
  { value:'after_breakfast', label:'After breakfast' },
  { value:'after_lunch', label:'After lunch' },
  { value:'after_dinner', label:'After dinner' }
]

export default function AddReading() {
  const { readings, addReading } = useApp()
  const navigate = useNavigate()
  const [form,setForm] = useState({date:getTodayIndia(),slot:'morning',value:''})
  const [error,setError] = useState('')
  const [submitting,setSubmitting] = useState(false)

  const submit=async e=>{
    e.preventDefault()
    setError('')
    const value=Number(form.value)
    if(!Number.isInteger(value)||value<40||value>600)return setError('Enter a whole number between 40 and 600 mg/dL.')
    if(form.date>getTodayIndia())return setError('Future dates are not allowed.')
    if(readings.some(r=>r.date===form.date&&r.slot===form.slot))return setError('A reading already exists for this time slot and date.')
    if(readings.filter(r=>r.date===form.date).length>=4)return setError('Maximum 4 readings allowed per day.')
    setSubmitting(true)
    try {
      await addReading({ date:form.date, slot:form.slot, value })
      navigate('/readings')
    } catch (err) {
      setError(err.message || 'Unable to save this reading.')
    } finally {
      setSubmitting(false)
    }
  }

  return <div><div className="page-top"><div><Link to="/readings" className="back-link"><ArrowLeft size={15}/> Back to readings</Link><h1 className="page-title">Add glucose reading</h1><p className="page-description">Record a new blood glucose measurement.</p></div></div>
    <section className="panel reading-form-panel"><form onSubmit={submit}><div className="form-grid">
      <div className="form-group"><label htmlFor="reading-date">Reading date</label><input id="reading-date" type="date" max={getTodayIndia()} required value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></div>
      <div className="form-group"><label htmlFor="reading-slot">Time slot</label><select id="reading-slot" value={form.slot} onChange={e=>setForm({...form,slot:e.target.value})}>{slots.map(s=><option key={s.value} value={s.value}>{s.label}</option>)}</select></div>
      <div className="form-group"><label htmlFor="reading-value">Glucose value (mg/dL)</label><input id="reading-value" type="number" min="40" max="600" step="1" required placeholder="e.g. 110" value={form.value} onChange={e=>setForm({...form,value:e.target.value})}/><span className="form-hint">Whole number between 40 and 600 mg/dL.</span></div>
    </div>{error&&<div className="form-error reading-form-error">{error}</div>}<div className="reading-form-actions"><Link to="/readings" className="secondary-btn">Cancel</Link><button className="primary-btn" disabled={submitting}><Save size={16}/> {submitting?'Saving...':'Save reading'}</button></div></form></section>
  </div>
}
