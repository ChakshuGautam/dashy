# SSL Certificate Monitor

## Overview
Monitor SSL/TLS certificate expiry dates for your domains directly from your Dashy dashboard. The widget displays certificate validity, expiration dates, and provides visual warnings when certificates are about to expire.

## Features
- 📅 Shows certificate expiration date and time remaining
- 🎨 Color-coded warnings based on days until expiry:
  - **Red**: < 7 days
  - **Orange**: < 30 days
  - **Yellow**: < 60 days
  - **Green**: ≥ 60 days
- 📋 Expandable details showing:
  - Certificate issuer
  - Valid from/to dates
  - Days remaining
  - Subject Alternative Names (SANs)
- 🔄 Configurable update intervals
- 🖥️ Server-side certificate checking (no client-side CORS issues)

## Configuration

### Options

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `domain` | `string` | **Required** | The domain to check (e.g., `example.com`) |
| `showFullInfo` | `boolean` | Optional | If set to `true`, certificate details panel will be open by default |

### Example

```yaml
- type: ssl-cert-monitor
  updateInterval: 86400  # Check daily (24 hours in seconds)
  options:
    domain: example.com
    showFullInfo: true
```

### Multiple Domains

```yaml
- name: SSL Certificates
  icon: fas fa-shield-alt
  widgets:
  - type: ssl-cert-monitor
    updateInterval: 86400
    options:
      domain: example.com
  - type: ssl-cert-monitor
    updateInterval: 86400
    options:
      domain: api.example.com
  - type: ssl-cert-monitor
    updateInterval: 86400
    options:
      domain: admin.example.com
```

## Info

- **CORS**: ✅ No CORS issues (server-side checking)
- **Auth**: 🟢 None required
- **Price**: 🟢 Free (built-in)
- **Privacy**: 🔒 Checks performed server-side, no data sent externally

## Implementation Details

The widget uses Node.js's built-in `https` module to retrieve certificate information server-side, avoiding CORS restrictions and allowing checking of any publicly accessible HTTPS endpoint.

### Backend Endpoint

The widget communicates with a server endpoint at `/ssl-cert-check?domain=<domain>` which:
1. Establishes an HTTPS connection to the domain
2. Retrieves the peer certificate
3. Extracts relevant certificate information
4. Returns structured data to the widget

### Security Notes

- The backend service uses `rejectUnauthorized: false` to allow checking even invalid/expired certificates
- This is safe as we're only reading certificate metadata, not establishing a trusted connection
- Connection timeout is set to 5 seconds to prevent hanging requests

## Use Cases

- Monitor Let's Encrypt certificates for auto-renewal issues
- Track certificate expiry for multiple domains/subdomains
- Get advance warning before certificates expire
- Ensure continuous HTTPS availability for your services

## Screenshots

*[To be added after deployment]*

## Notes

- Recommended `updateInterval`: 86400 (daily checks)
- Works with any publicly accessible HTTPS endpoint
- Invalid certificates are detected and displayed
- Does not work with self-signed certificates behind private networks (must be publicly accessible)
