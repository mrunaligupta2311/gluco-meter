import { notify, requestConfirmation } from '../../utils/notifications';
import { useEffect, useState } from 'react';
import { getTodayIndia } from '../../utils/dateUtils';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { readingService } from '../../services/readingService';
import '../../styles/pages.css';
import './EditReading.css';

const slots = [
  {value:'morning',label:'Morning (Fasting)'},
  {value:'after_breakfast',label:'After breakfast'},
  {value:'after_lunch',label:'After lunch'},
  {value:'after_dinner',label:'After dinner'}
];

export default function EditReading() {
  const {id} = useParams();
  const navigate = useNavigate();
  const {readings,updateReading,deleteReading} = useApp();
  const [form,setForm] = useState({date:'',slot:'morning',value:''});
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  const [submitting,setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    readingService.getById(id).then(response => {
      if (!active) return;
      const item = response.reading;
      if (!item) throw new Error('Reading not found.');
      setForm({date:String(item.date).slice(0,10),slot:item.slot,value:String(item.value)});
    }).catch(err => {
      if (active) setError(err.message || 'Unable to load this reading.');
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {active = false;};
  },[id]);

  const submit = async event => {
    event.preventDefault();
    setError('');
    const value = Number(form.value);
    if (!Number.isInteger(value) || value < 40 || value > 600) return setError('Value must be a whole number from 40 to 600.');
    if (form.date > getTodayIndia()) return setError('Future dates are not allowed.');
    if (readings.some(r => String(r.id) !== String(id) && String(r.date).slice(0,10) === form.date && r.slot === form.slot)) return setError('This time slot already has a reading.');
    setSubmitting(true);
    try {
      await updateReading(id,{date:form.date,slot:form.slot,value});
      navigate('/readings');
    } catch (err) {
      setError(err.message || 'Unable to update this reading.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <section className="panel"><div className="empty-state">Loading reading details...</div></section>;
  if (error && !form.date) return <section className="panel"><div className="empty-state">{error} <Link to="/readings">Return to readings</Link></div></section>;

  return <div>
    <div className="page-top"><div><Link to="/readings" className="edit-back"><ArrowLeft size={15}/> Back to readings</Link><h1 className="page-title">Edit reading</h1><p className="page-description">Update your measurement details.</p></div></div>
    <section className="panel edit-reading-panel">
      <form onSubmit={submit}>
        <div className="form-grid">
          <div className="form-group"><label>Date</label><input type="date" max={getTodayIndia()} required value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></div>
          <div className="form-group"><label>Time slot</label><select value={form.slot} onChange={e=>setForm({...form,slot:e.target.value})}>{slots.map(s=><option key={s.value} value={s.value}>{s.label}</option>)}</select></div>
          <div className="form-group"><label>Glucose value (mg/dL)</label><input type="number" min="40" max="600" step="1" required value={form.value} onChange={e=>setForm({...form,value:e.target.value})}/></div>
        </div>
        {error && <p className="form-error">{error}</p>}
        <div className="edit-actions">
          <button type="button" className="delete-reading" onClick={async () => {
            const confirmed = await requestConfirmation({
              title: 'Delete reading?',
              message: 'This glucose reading will be permanently deleted.',
              confirmText: 'Delete reading',
              cancelText: 'Cancel',
              danger: true
            });
            if (!confirmed) return;
            try {
              await deleteReading(id);
              notify('Reading deleted successfully.', 'success');
              navigate('/readings');
            } catch (err) {
              notify(err.message || 'Unable to delete reading.', 'error');
            }
          }}>Delete reading</button>
          <div><Link to="/readings" className="secondary-btn">Cancel</Link> <button className="primary-btn" disabled={submitting}><Save size={15}/> {submitting?'Saving...':'Save changes'}</button></div>
        </div>
      </form>
    </section>
  </div>;
}
