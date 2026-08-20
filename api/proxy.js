export default async function handler(req, res) {
  // 1. Extract the target URL from the incoming request path
  // This expects calls like: https://your-vercel.app/api/proxy/fapi.binance.com/v1/klines
  const targetPath = req.url.split('/api/proxy/')[1];
  
  if (!targetPath) {
    return res.status(400).json({ error: "No target URL provided" });
  }

  // Prepend https:// if not already included
  const targetUrl = targetPath.startsWith('http') ? targetPath : `https://${targetPath}`;

  // 2. Clone and clean the headers
  const headers = { ...req.headers };
  // Crucial: You MUST delete the host header, or the target server will reject the request
  delete headers.host; 
  delete headers.connection;

  // 3. Prepare the fetch configuration
  const options = {
    method: req.method,
    headers: headers,
  };

  // 4. Pass the body along for methods that use one
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) && req.body) {
    options.body = typeof req.body === 'object' ? JSON.stringify(req.body) : req.body;
  }

  try {
    // 5. Execute the proxy request
    const response = await fetch(targetUrl, options);

    // 6. Forward the target's response headers back to n8n
    response.headers.forEach((value, key) => {
      res.setHeader(key, value);
    });

    // 7. Read the response as a raw ArrayBuffer (supports JSON, text, and binary data equally)
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 8. Return the exact status code and raw data
    res.status(response.status).send(buffer);
  } catch (error) {
    res.status(500).json({ error: "Universal Proxy Error", details: error.message });
  }
}
