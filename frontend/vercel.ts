// Evaluated by Vercel when it builds the routing configuration.
declare const process: {
  env: Record<string, string | undefined>;
};

const backend = process.env.BACKEND_URL?.trim();
if (!backend) throw new Error('Set BACKEND_URL to the HTTPS origin of the backend project.');

const url = URL.parse(backend);
if (url?.protocol !== 'https:' || (backend !== url.origin && backend !== url.origin + '/')) {
  throw new Error('BACKEND_URL must be an HTTPS origin without a path, query or credentials.');
}

export const config = {
  rewrites: [
    { source: '/api/:path*', destination: `${url.origin}/api/:path*` },
    { source: '/(.*)', destination: '/index.html' },
  ],
};
