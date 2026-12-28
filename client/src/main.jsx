import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { api } from './api.js';
import './style.css';

const values = (e) => Object.fromEntries(new FormData(e.target));

function Login({ onLogin, onError }) {
  const [isNew, setNew] = useState(false);
  const [role, setRole] = useState('customer');
  const submit = async (e) => {
    e.preventDefault();
    try { onLogin(await api(isNew ? '/register' : '/login', { method: 'POST', body: values(e) })); }
    catch (err) { onError(err.message); }
  };
  return (
    <form onSubmit={submit}>
      <h2>{isNew ? 'Create account' : 'Log in'}</h2>
      {isNew && <>
        <input name="name" placeholder="Name" required />
        <select name="role" value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="customer">I need a service</option>
          <option value="provider">I offer a service</option>
        </select>
        {role === 'provider' && <input name="service" placeholder="Service, e.g. Plumbing" required />}
      </>}
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password" minLength="8" required />
      <button>{isNew ? 'Create account' : 'Log in'}</button>
      <button type="button" className="link" onClick={() => setNew(!isNew)}>{isNew ? 'I have an account' : 'Create an account'}</button>
    </form>
  );
}

function Dashboard({ token, user, onError }) {
  const [bookings, setBookings] = useState([]);
  const [providers, setProviders] = useState([]);
  const isCustomer = user.role === 'customer';
  const load = async () => {
    try {
      setBookings(await api('/bookings', { token }));
      if (isCustomer) setProviders(await api('/providers'));
    } catch (err) { onError(err.message); }
  };
  useEffect(() => { load(); }, []);
  const send = async (path, method, body) => {
    try { await api(path, { method, body, token }); onError(''); await load(); return true; }
    catch (err) { onError(err.message); return false; }
  };
  const book = async (e) => {
    e.preventDefault();
    const form = e.target;
    if (await send('/bookings', 'POST', values(e))) form.reset();
  };
  return (<>
    {isCustomer && (
      <form onSubmit={book}>
        <h2>Book a service</h2>
        <select name="provider" required>
          <option value="">Choose a provider</option>
          {providers.map((p) => <option key={p._id} value={p._id}>{p.name}, {p.service}{p.rating ? ` (${p.rating.toFixed(1)}★)` : ''}</option>)}
        </select>
        <input name="date" type="date" required />
        <textarea name="details" placeholder="What needs fixing?" maxLength="500" required />
        <button>Request booking</button>
      </form>
    )}
    <h2>{isCustomer ? 'Your bookings' : 'Job requests'}</h2>
    {!bookings.length && <p>No bookings yet.</p>}
    {bookings.map((b) => (
      <article key={b._id}>
        <strong>{isCustomer ? b.provider?.name : b.customer?.name}</strong> <span className={b.status}>{b.status}</span>
        <p>{new Date(b.date).toLocaleDateString()}: {b.details}</p>
        {!isCustomer && b.status === 'requested' && <>
          <button onClick={() => send(`/bookings/${b._id}`, 'PATCH', { status: 'accepted' })}>Accept</button>
          <button onClick={() => send(`/bookings/${b._id}`, 'PATCH', { status: 'rejected' })}>Reject</button>
        </>}
        {!isCustomer && b.status === 'accepted' && <button onClick={() => send(`/bookings/${b._id}`, 'PATCH', { status: 'completed' })}>Mark completed</button>}
        {isCustomer && b.status === 'completed' && (b.rating
          ? <p>You rated this {b.rating}★</p>
          : <div>Rate: {[1, 2, 3, 4, 5].map((n) => <button key={n} onClick={() => send(`/bookings/${b._id}`, 'PATCH', { rating: n })}>{n}★</button>)}</div>)}
      </article>
    ))}
  </>);
}

function App() {
  const [session, setSession] = useState(null);
  const [error, setError] = useState('');
  return (
    <main>
      <header>
        <h1>LocalFix</h1>
        {session && <button className="link" onClick={() => { setSession(null); setError(''); }}>Log out {session.user.name}</button>}
      </header>
      {error && <p role="alert">{error}</p>}
      {session
        ? <Dashboard {...session} onError={setError} />
        : <Login onLogin={(s) => { setSession(s); setError(''); }} onError={setError} />}
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
