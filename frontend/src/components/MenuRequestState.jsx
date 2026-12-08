export default function MenuRequestState({ loading, error, retry }) {
  if (!loading && !error) return null;
  return (
    <div className="container" style={{ padding: '2rem 1.5rem' }} role={error ? 'alert' : 'status'}>
      <p>{loading ? 'Loading menu…' : error.message}</p>
      {error && <button className="btn btn-secondary btn-sm" onClick={retry}>Try again</button>}
    </div>
  );
}
