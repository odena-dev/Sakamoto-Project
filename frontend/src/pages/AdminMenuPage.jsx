import DishImage from '../components/DishImage';
import { nairaToKobo } from '../api/price';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate, useParams } from 'react-router-dom';
import RequireAccount from '../components/RequireAccount';
import { useAuth } from '../hooks/useAuth';
import { authRequest } from '../api/auth';
import { formatPrice } from '../data/foodData';

export function AdminLayout() {
  return (
    <RequireAccount>
      <AdminAccess />
    </RequireAccount>
  );
}
function AdminAccess() {
  const { user } = useAuth();
  if (user?.role !== 'admin')
    return (
      <section className="container customer-page" role="alert">
        <h1>Access restricted</h1>
        <p>Administrator access is required.</p>
      </section>
    );
  return (
    <section className="container admin-menu">
      <header>
        <p className="ui-kicker">Sakamoto</p>
        <h1>Administration</h1>
        <nav aria-label="Administration">
          <NavLink end to="/admin">
            Menu list
          </NavLink>
          <NavLink to="/admin/orders">Orders</NavLink>
          <NavLink to="/admin/new">Add dish</NavLink>
          <Link to="/menu">Public menu</Link>
        </nav>
      </header>
      <Outlet />
    </section>
  );
}
export function AdminMenuList() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const load = () => {
    setError('');
    authRequest('/admin/menu')
      .then((data) => setItems(data.items))
      .catch((e) => setError(e.message));
  };
  useEffect(() => {
    let active = true;
    authRequest('/admin/menu')
      .then((data) => {
        if (active) setItems(data.items);
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, []);
  async function remove(item) {
    if (!window.confirm(`Remove ${item.name} from the public menu? Its history will be retained.`)) return;
    setBusy(true);
    try {
      await authRequest(`/admin/menu/${item.id}`, { method: 'DELETE' });
      load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <h2>Dishes</h2>
      {error && (
        <p className="ui-message" role="alert">
          {error}{' '}
          <button className="btn btn-secondary btn-sm" onClick={load}>
            Retry
          </button>
        </p>
      )}
      {!items && !error && <p role="status">Loading dishes…</p>}
      {items?.length === 0 && <p>No dishes yet. Add your first dish.</p>}
      <div className="admin-dishes">
        {items?.map((item) => (
          <article className="ui-card" key={item.id}>
            <DishImage dishId={item.id} src={item.imageUrl} alt="" />
            <div>
              <h3>{item.name}</h3>
              <p>
                {item.category} · {formatPrice(item.priceKobo / 100)}
              </p>
              <p className="admin-state">
                {item.removedAt ? 'Removed' : item.available ? 'Available' : 'Unavailable'}
                {item.featured ? ' · Featured' : ''}
              </p>
              {!item.removedAt && (
                <div className="admin-actions">
                  <Link className="btn btn-secondary btn-sm" to={`/admin/${item.id}/edit`}>
                    Edit
                  </Link>{' '}
                  <button className="btn btn-secondary btn-sm" disabled={busy} onClick={() => remove(item)}>
                    Remove
                  </button>
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
const empty = {
  id: '',
  name: '',
  category: '',
  description: '',
  price: '',
  imageUrl: '',
  available: true,
  featured: false,
};
export function AdminDishForm() {
  const { id } = useParams();
  return <DishForm key={id ?? 'new'} id={id} />;
}
function DishForm({ id }) {
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    if (id)
      authRequest('/admin/menu')
        .then((data) => {
          const item = data.items.find((item) => item.id === id && !item.removedAt);
          if (!item) throw new Error('Dish not found.');
          if (active)
            setForm({
              ...item,
              price: `${Math.floor(item.priceKobo / 100)}.${String(item.priceKobo % 100).padStart(2, '0')}`,
            });
        })
        .catch((e) => {
          if (active) setError(e.message);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    return () => {
      active = false;
    };
  }, [id]);
  const change = (e) =>
    setForm({ ...form, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  async function upload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      if (file.size > 3 * 1024 * 1024) throw new Error('Choose an image up to 3 MiB.');
      const { csrfToken } = await authRequest('/auth/csrf');
      const response = await fetch('/api/admin/uploads', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/octet-stream', 'X-CSRF-Token': csrfToken },
        body: file,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error?.message || 'Upload failed.');
      setForm((current) => ({ ...current, imageUrl: data.url }));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  }
  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const body = Object.fromEntries(
        ['name', 'category', 'description', 'imageUrl', 'available', 'featured'].map((key) => [
          key,
          form[key],
        ])
      );
      body.priceKobo = nairaToKobo(form.price);
      if (!id) body.id = form.id;
      await authRequest(id ? `/admin/menu/${id}` : '/admin/menu', { method: id ? 'PATCH' : 'POST', body });
      navigate('/admin');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  if (loading) return <p role="status">Loading dish…</p>;
  if (id && !form.name)
    return (
      <p className="ui-message" role="alert">
        {error || 'Dish not found.'} <Link to="/admin">Back to menu</Link>
      </p>
    );
  return (
    <>
      <h2>{id ? 'Edit dish' : 'Add dish'}</h2>
      <form onSubmit={save} className="admin-form ui-card">
        <fieldset disabled={busy}>
          {!id && (
            <label>
              Stable dish ID
              <input name="id" required pattern="[a-z0-9]+(-[a-z0-9]+)*" value={form.id} onChange={change} />
            </label>
          )}
          {['name', 'category'].map((key) => (
            <label key={key}>
              {key === 'name' ? 'Food name' : 'Category'}
              <input name={key} required value={form[key]} onChange={change} />
            </label>
          ))}
          <label>
            Description
            <textarea name="description" required value={form.description} onChange={change} />
          </label>
          <label>
            Price (NGN)
            <input name="price" inputMode="decimal" required value={form.price} onChange={change} />
          </label>
          <label>
            Image URL (HTTPS)
            <input name="imageUrl" type="url" required value={form.imageUrl} onChange={change} />
          </label>
          <label>
            Upload food image
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} />
          </label>
          <p>
            JPEG, PNG or WebP; maximum 3 MiB. Uploads are public. Save the dish after upload to attach its
            URL.
          </p>
          {form.imageUrl && (
            <DishImage dishId={form.id} className="admin-preview" src={form.imageUrl} alt="Dish preview" />
          )}
          {['available', 'featured'].map((key) => (
            <label key={key}>
              <input name={key} type="checkbox" checked={form[key]} onChange={change} />
              {key === 'available' ? 'Available' : 'Featured'}
            </label>
          ))}
          <button className="btn btn-primary" type="submit">
            {busy ? 'Working…' : 'Save dish'}
          </button>{' '}
          <Link className="ui-link" to="/admin">
            Cancel
          </Link>
        </fieldset>
      </form>
      {error && (
        <p className="ui-message" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
