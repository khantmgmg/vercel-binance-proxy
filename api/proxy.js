export default async function handler(req, res) {
  // Reconstruct the URL for Binance Futures
  const binanceUrl = `https://fapi.binance.com${req.url.replace('/api/proxy', '')}`;

  // 1. Capture the essential headers from n8n
  const headers = {};
  if (req.headers['x-mbx-apikey']) headers['X-MBX-APIKEY'] = req.headers['x-mbx-apikey'];
  if (req.headers['content-type']) headers['Content-Type'] = req.headers['content-type'];

  // 2. Configure the fetch options
  const options = {
    method: req.method,
    headers: headers,
  };

  // 3. Attach the body if it is a POST/PUT request
  if (req.method !== 'GET' && req.method !== 'HEAD' && req.body) {
    // Vercel parses JSON bodies automatically; we stringify it back for the outgoing request
    options.body = typeof req.body === 'object' ? JSON.stringify(req.body) : req.body;
  }

  try {
    const response = await fetch(binanceUrl, options);
    const data = await response.json();
    
    // 4. Return the exact HTTP status code Binance provided (e.g., 200, 400, 401)
    res.status(response.status).json(data);
  } catch (error) {
    res.status(500).json({ error: "Proxy Error", details: error.message });
  }
}
