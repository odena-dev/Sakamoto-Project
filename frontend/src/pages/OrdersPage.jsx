import { useEffect, useState, useRef } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleCheck,
  CircleX,
  Clock,
  CreditCard,
  MapPin,
  RefreshCw,
  ReceiptText,
  ShoppingBag,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { authRequest } from '../api/auth';
import { formatPrice } from '../data/foodData';

const money = (value) => formatPrice(value / 100);
const states = ['Confirmed', 'Preparing', 'Out for delivery', 'Delivered'];
const paymentLabels = {
  paid: { text: 'Paid', icon: CircleCheck, tone: 'is-positive' },
  pending: { text: 'Payment pending', icon: Clock, tone: 'is-waiting' },
  failed: { text: 'Payment failed', icon: CircleX, tone: 'is-negative' },
};
const dateFormat = new Intl.DateTimeFormat('en-NG', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});
function OrderHeading({ order }) {
  // Abbreviate only the display label. The API and receipts use the original reference.
  const short = order.reference.replace(
    /^SKM-([a-f0-9]{8})-[a-f0-9-]{27}$/i,
    (_, part) => 'SKM-' + part.toUpperCase()
  );
  return (
    <div className="order-heading">
      <strong>{short}</strong>
      {order.createdAt && (
        <time dateTime={order.createdAt}>{dateFormat.format(new Date(order.createdAt))}</time>
      )}
    </div>
  );
}

function Status({ order }) {
  const { text, icon: Icon, tone } = paymentLabels[order.paymentStatus];
  return (
    <div className="order-badges">
      <span className={`ui-badge ${tone}`}>
        <Icon size={15} />
        {text}
      </span>
      <span className="ui-badge">{order.fulfilmentStatus ?? 'Not started'}</span>
    </div>
  );
}

export function OrdersPage({ admin = false }) {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const path = admin ? '/admin/orders' : '/orders';
  useEffect(() => {
    let active = true;
    authRequest(path)
      .then((d) => {
        if (active) setOrders(d.orders);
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
  }, [path, attempt]);
  function refresh() {
    setLoading(true);
    setError('');
    setAttempt((n) => n + 1);
  }
  const Heading = admin ? 'h2' : 'h1';
  return (
    <section className={admin ? 'orders-page' : 'container customer-page orders-page'}>
      <div className="orders-toolbar">
        <div>
          {!admin && <p className="ui-kicker">My account</p>}
          <Heading>{admin ? 'Manage orders' : 'Your orders'}</Heading>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={refresh} disabled={loading}>
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>
      {error && (
        <p className="ui-message" role="alert">
          {error}
        </p>
      )}
      {loading && (
        <p className="ui-card" role="status">
          Loading orders…
        </p>
      )}
      {!loading && !error && orders?.length === 0 && (
        <div className="ui-card order-empty">
          <ShoppingBag size={38} />
          <h2>No orders yet</h2>
          {admin ? (
            <p>New orders will appear here.</p>
          ) : (
            <>
              <p>Your orders and receipts will appear here.</p>
              <Link className="btn btn-primary" to="/menu">
                Explore menu
              </Link>
            </>
          )}
        </div>
      )}
      {orders?.map((o) => (
        <article key={o.id} className="ui-card order-row">
          <div className="order-pair">
            <OrderHeading order={o} />
            <Status order={o} />
          </div>
          <div className="order-summary">
            <div>
              {admin && <strong>{o.delivery.fullName}</strong>}
              <p>
                {o.items
                  .slice(0, 2)
                  .map((i) => `${i.quantity} × ${i.name}`)
                  .join(' · ')}
                {o.items.length > 2 && ` + ${o.items.length - 2} more`}
              </p>
            </div>
            <strong>{money(o.totalKobo)}</strong>
            <Link className="ui-link" to={`${path}/${o.id}`}>
              View details <ArrowRight size={16} />
            </Link>
          </div>
        </article>
      ))}
    </section>
  );
}

function Progress({ status }) {
  const current = states.indexOf(status);
  return (
    <ol className="order-progress" aria-label="Fulfilment progress">
      {states.map((label, index) => (
        <li
          key={label}
          className={index <= current ? 'reached' : ''}
          aria-current={index === current ? 'step' : undefined}
        >
          <span aria-hidden="true">{index <= current ? <Check size={16} /> : index + 1}</span>
          {label}
        </li>
      ))}
    </ol>
  );
}

function OrderReceipt({ order: o }) {
  const { delivery } = o;
  return (
    <div className="receipt-grid">
      <section className="ui-card order-items">
        <h2 className="ui-title">
          <ReceiptText size={20} />
          Order summary
        </h2>
        {o.items.map((i) => (
          <div key={i.menuItem} className="order-pair">
            <div>
              <strong>{i.name}</strong>
              <small>
                {i.quantity} × {money(i.unitPriceKobo)}
              </small>
            </div>
            <strong>{money(i.unitPriceKobo * i.quantity)}</strong>
          </div>
        ))}
        <div className="receipt-charges">
          <p className="order-pair">
            Subtotal<span>{money(o.subtotalKobo)}</span>
          </p>
          <p className="order-pair">
            Delivery fee<span>{money(o.deliveryFeeKobo)}</span>
          </p>
          <p className="order-pair receipt-total">
            {o.paymentStatus === 'paid' ? 'Total paid' : 'Order total'}
            <strong>{money(o.totalKobo)}</strong>
          </p>
        </div>
      </section>
      <div className="receipt-side">
        <section className="ui-card">
          <h2 className="ui-title">
            <MapPin size={20} />
            Delivery details
          </h2>
          <strong>{delivery.fullName}</strong>
          <p>{[delivery.address, delivery.city, delivery.state].filter(Boolean).join(', ')}</p>
          <p>{delivery.phone}</p>
          <p>{delivery.email}</p>
          {delivery.notes && (
            <p className="delivery-notes">
              <strong>Instructions</strong> {delivery.notes}
            </p>
          )}
        </section>
        <section className="ui-card">
          <h2 className="ui-title">
            <CreditCard size={20} />
            Payment details
          </h2>
          <p>Paystack · Test mode</p>
          <small>Order reference</small>
          <p>{o.reference}</p>
          {o.paymentReference && o.paymentReference !== o.reference && (
            <>
              <small>Payment reference</small>
              <p>{o.paymentReference}</p>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

export function OrderDetail({ admin = false, callback = false }) {
  const { user } = useAuth();
  const { id } = useParams();
  const [params] = useSearchParams();
  const reference = params.get('reference') ?? params.get('trxref');
  return <OrderView key={callback ? reference : id} {...{ admin, callback, user, id, reference }} />;
}

function OrderView({ admin, callback, user, id, reference }) {
  const [data, setData] = useState(null),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  const path = `${admin ? '/admin/orders' : '/orders'}/${id}`;
  const callbackRequest = useRef(null);
  useEffect(() => {
    let active = true;
    let request;
    if (callback) {
      const key = `${user.id}:${reference}`;
      if (callbackRequest.current?.key !== key)
        callbackRequest.current = {
          key,
          promise: reference
            ? authRequest('/payments/verify', { method: 'POST', body: { reference } })
            : Promise.reject(new Error('Missing payment reference. Open Orders to check your payment.')),
        };
      request = callbackRequest.current.promise;
    } else request = authRequest(path);
    request
      .then((d) => {
        if (active) setData(d);
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [path, callback, reference, user.id]);
  async function verify() {
    setBusy(true);
    try {
      setData(
        await authRequest('/payments/verify', {
          method: 'POST',
          body: { reference: data.order.paymentReference ?? data.order.reference },
        })
      );
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function retry() {
    setBusy(true);
    try {
      setError('');
      const result = await authRequest(`/orders/${data.order.id}/retry`, { method: 'POST' });
      if (result.payment?.authorizationUrl) window.location.assign(result.payment.authorizationUrl);
      else setData(result);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function advance() {
    setBusy(true);
    try {
      setData(
        await authRequest(`/admin/orders/${data.order.id}/status`, {
          method: 'PATCH',
          body: {
            expectedStatus: data.order.fulfilmentStatus,
            nextStatus: states[states.indexOf(data.order.fulfilmentStatus) + 1],
          },
        })
      );
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  const o = data?.order;
  useEffect(() => {
    if (o?.paymentStatus === 'paid') sessionStorage.removeItem(`sakamoto_checkout_${user.id}`);
  }, [o?.paymentStatus, user.id]);
  const paid = o?.paymentStatus === 'paid';
  const failed = o?.paymentStatus === 'failed';
  const ordersPath = admin ? '/admin/orders' : '/orders';
  const Heading = admin ? 'h2' : 'h1';
  const next = states[states.indexOf(o?.fulfilmentStatus) + 1];
  return (
    <section className={admin ? 'order-detail' : 'container customer-page order-detail'}>
      {!callback && (
        <Link className="ui-link" to={ordersPath}>
          <ArrowLeft size={16} />
          Back to orders
        </Link>
      )}
      {error && (
        <p role="alert" className="ui-message">
          {error}
        </p>
      )}
      {!o && !error && (
        <p role="status" className="ui-card">
          {callback ? 'Verifying your payment…' : 'Checking order…'}
        </p>
      )}
      {o && (
        <>
          {callback ? (
            <div className={`confirmation-title ${paid ? 'success' : ''}`} role="status">
              {paid ? <CircleCheck size={48} /> : failed ? <CircleX size={48} /> : <Clock size={48} />}
              <Heading>{paid ? 'Order confirmed' : failed ? 'Payment failed' : 'Payment pending'}</Heading>
              <p>
                {paid
                  ? 'Thank you for ordering from Sakamoto. Your payment is verified.'
                  : failed
                    ? 'Your payment did not go through. Your cart is saved.'
                    : 'We’re waiting for payment verification. Your cart is saved.'}
              </p>
            </div>
          ) : (
            <Heading>Order details</Heading>
          )}
          {o.reconciliationIssue && (
            <p role="alert" className="ui-message">
              An additional payment needs manual review. Please contact the restaurant with your order
              reference.
            </p>
          )}
          <div className="ui-card order-overview">
            <div className="order-pair">
              <OrderHeading order={o} />
              <Status order={o} />
            </div>
            {paid && o.fulfilmentStatus && <Progress status={o.fulfilmentStatus} />}
            {admin && paid && next && (
              <div className="ui-actions">
                <button className="btn btn-primary" disabled={busy} onClick={advance}>
                  {busy ? 'Updating…' : `Advance to ${next}`}
                </button>
              </div>
            )}
            {!paid && !admin && (
              <div className="payment-options">
                <p>
                  Check this payment before starting another checkout. Your cart stays saved until payment is
                  verified.
                </p>
                <div className="ui-actions">
                  {data.payment?.authorizationUrl && !busy && (
                    <a className="btn btn-primary" href={data.payment.authorizationUrl}>
                      Continue Paystack test checkout
                    </a>
                  )}
                  <button className="btn btn-secondary" disabled={busy} onClick={verify}>
                    Verify payment
                  </button>
                  <button className="btn btn-secondary" disabled={busy} onClick={retry}>
                    Recheck and resume payment
                  </button>
                  {failed && (
                    <Link
                      className="ui-link"
                      to="/checkout"
                      onClick={() => sessionStorage.removeItem(`sakamoto_checkout_${user.id}`)}
                    >
                      Review cart and start a fresh checkout
                    </Link>
                  )}
                </div>
                {busy && <p role="status">Checking payment…</p>}
              </div>
            )}
          </div>
          <OrderReceipt order={o} />
        </>
      )}
      {callback && (
        <div className="ui-actions">
          <Link className="btn btn-primary" to="/orders">
            View orders
          </Link>
          <Link className="btn btn-secondary" to="/menu">
            Continue shopping
          </Link>
        </div>
      )}
    </section>
  );
}
