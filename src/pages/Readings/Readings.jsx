import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import { readingService } from '../../services/readingService';
import '../../styles/pages.css';
import './Readings.css';

const PAGE_SIZE = 20;

const slotLabels = {
  morning: 'Morning (Fasting)',
  after_breakfast: 'After Breakfast',
  after_lunch: 'After Lunch',
  after_dinner: 'After Dinner',
};

export default function Readings() {
  const [readings, setReadings] = useState([]);
  const [query, setQuery] = useState('');
  const [date, setDate] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReadings = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const params = { page, limit: PAGE_SIZE };
      if (date) params.date = date;

      const response = await readingService.getAll(params);
      setReadings(response.readings || []);
      setPagination(response.pagination || { total: 0, totalPages: 0 });
    } catch (err) {
      setError(err.message || 'Unable to load readings.');
    } finally {
      setLoading(false);
    }
  }, [page, date]);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) void loadReadings();
    });
    return () => { active = false; };
  }, [loadReadings]);

  const handleDateChange = (value) => {
    setDate(value);
    setPage(1);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this reading?')) return;

    try {
      await readingService.remove(id);

      if (readings.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await loadReadings();
      }
    } catch (err) {
      window.alert(err.message || 'Unable to delete reading.');
    }
  };

  const filtered = readings.filter((reading) =>
    `${slotLabels[reading.slot] || reading.slot} ${reading.value} ${reading.date}`
      .toLowerCase()
      .includes(query.toLowerCase())
  );

  return (
    <div>
      <div className="page-top">
        <div>
          <h1 className="page-title">Glucose readings</h1>
          <p className="page-description">
            Review and manage your recorded measurements.
          </p>
        </div>
        <Link to="/readings/add" className="primary-btn">
          <Plus size={17} /> Add reading
        </Link>
      </div>

      <section className="panel">
        <div className="reading-filters">
          <div className="reading-search">
            <Search size={17} />
            <input
              placeholder="Search this page..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <input
            type="date"
            value={date}
            onChange={(event) => handleDateChange(event.target.value)}
          />
        </div>

        {error && <div className="empty-state">{error}</div>}

        {!error && (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>DATE</th>
                  <th>TIME SLOT</th>
                  <th>VALUE</th>
                  <th>ACTION</th>
                </tr>
              </thead>
              <tbody>
                {!loading && filtered.map((reading) => (
                  <tr key={reading.id}>
                    <td>{reading.date}</td>
                    <td>{slotLabels[reading.slot] || reading.slot}</td>
                    <td><strong>{reading.value} mg/dL</strong></td>
                    <td>
                      <div className="reading-actions">
                        <Link
                          to={`/readings/edit/${reading.id}`}
                          aria-label="Edit reading"
                        >
                          <Pencil size={15} />
                        </Link>
                        <button
                          aria-label="Delete reading"
                          onClick={() => handleDelete(reading.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {loading && <div className="empty-state">Loading readings...</div>}
            {!loading && !filtered.length && (
              <div className="empty-state">No matching readings found.</div>
            )}
          </div>
        )}

        <div className="reading-pagination">
          <span>
            Showing {pagination.total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}
            {'–'}
            {Math.min(page * PAGE_SIZE, pagination.total)}
            {' of '}{pagination.total} readings
          </span>

          <div>
            <button
              type="button"
              disabled={loading || page <= 1}
              onClick={() => setPage((current) => current - 1)}
            >
              Previous
            </button>
            <span>Page {page} of {Math.max(1, pagination.totalPages)}</span>
            <button
              type="button"
              disabled={loading || page >= pagination.totalPages}
              onClick={() => setPage((current) => current + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
