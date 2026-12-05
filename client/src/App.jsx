import { useEffect, useState } from 'react';
import { api } from './api.js';

export default function App() {
  const [items, setItems] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const run = async (fn) => {
    setError('');
    try {
      await fn();
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    run(async () => setItems(await api.get('/items'))).finally(() => setLoading(false));
  }, []);

  const addItem = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    run(async () => {
      const item = await api.post('/items', { title, description });
      setItems((prev) => [item, ...prev]);
      setTitle('');
      setDescription('');
    });
  };

  const toggle = (item) =>
    run(async () => {
      const updated = await api.patch(`/items/${item._id}`, { done: !item.done });
      setItems((prev) => prev.map((i) => (i._id === item._id ? updated : i)));
    });

  const remove = (id) =>
    run(async () => {
      await api.del(`/items/${id}`);
      setItems((prev) => prev.filter((i) => i._id !== id));
    });

  return (
    <main className="container">
      <h1>Hackathon App</h1>
      <p className="muted">React + Express + MongoDB starter. Replace “items” with your idea.</p>

      <form onSubmit={addItem} className="card form">
        <input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <input placeholder="Description (optional)" value={description} onChange={(e) => setDescription(e.target.value)} />
        <button type="submit">Add</button>
      </form>

      {error && <p className="error">{error}</p>}
      {loading ? (
        <p className="muted">Loading…</p>
      ) : items.length === 0 ? (
        <p className="muted">Nothing here yet. Add your first item.</p>
      ) : (
        <ul className="list">
          {items.map((item) => (
            <li key={item._id} className="card item">
              <label>
                <input type="checkbox" checked={item.done} onChange={() => toggle(item)} />
                <span className={item.done ? 'done' : ''}>
                  <strong>{item.title}</strong>
                  {item.description && <small>{item.description}</small>}
                </span>
              </label>
              <button className="ghost" onClick={() => remove(item._id)} aria-label={`Delete ${item.title}`}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
