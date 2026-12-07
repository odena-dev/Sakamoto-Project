export function getHealth(req, res) {
  // Liveness only: this does not check a database or external provider.
  res.status(200).json({ status: 'ok' });
}
