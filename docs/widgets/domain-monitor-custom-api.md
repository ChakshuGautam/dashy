# Domain Monitor - Custom API Endpoint Support

## Overview
The Domain Monitor widget now supports custom WHOIS API endpoints, allowing you to use alternative providers beyond the default WhoAPI service.

## Why Use Custom Endpoints?

- **Cost**: Some WHOIS API providers offer more generous free tiers
- **Self-hosted**: Use your own WHOIS API instance (e.g., Who-Dat)
- **Privacy**: Keep domain queries within your own infrastructure
- **Flexibility**: Choose the provider that best fits your needs

## Configuration

### Default (WhoAPI)

The widget works with WhoAPI by default:

```yaml
- type: domain-monitor
  options:
    domain: example.com
    apiKey: your-whoapi-key-here
```

### Custom API Endpoint

To use a custom API endpoint:

```yaml
- type: domain-monitor
  options:
    domain: example.com
    apiEndpoint: https://your-whois-api.com
    apiFormat: whodat  # or 'whoapi'
```

## API Formats

The widget supports two API response formats:

### 1. WhoAPI Format (default)

**Endpoint pattern**: `https://api.endpoint/?domain=X&r=whois&apikey=Y`

**Response structure**:
```json
{
  "status": "0",
  "domain_name": "example.com",
  "registered": true,
  "date_expires": "2025-01-01",
  "date_created": "2020-01-01",
  "date_updated": "2024-01-01",
  "nameservers": ["ns1.example.com", "ns2.example.com"],
  "registry_domain_id": "DOMAIN123",
  "contacts": [...]
}
```

### 2. Who-Dat Format

**Endpoint pattern**: `https://api.endpoint/domain`

**Response structure**:
```json
{
  "domain": {
    "domain": "example.com",
    "expiration_date": "2025-01-01T00:00:00Z",
    "created_date": "2020-01-01T00:00:00Z",
    "updated_date": "2024-01-01T00:00:00Z",
    "name_servers": ["ns1.example.com", "ns2.example.com"],
    "id": "DOMAIN123"
  },
  "registrar": {
    "name": "Example Registrar"
  },
  "registrant": {
    "name": "Domain Owner"
  }
}
```

## Configuration Options

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `domain` | `string` | **Required** | The domain to check |
| `apiKey` | `string` | Optional* | API key for authentication (*required for WhoAPI) |
| `apiEndpoint` | `string` | Optional | Custom API endpoint URL (defaults to WhoAPI) |
| `apiFormat` | `string` | Optional | API response format: `whoapi` (default) or `whodat` |
| `showFullInfo` | `boolean` | Optional | Show detailed info by default |

## Examples

### Using Who-Dat (Self-hosted)

```yaml
- type: domain-monitor
  updateInterval: 604800  # Weekly checks
  options:
    domain: example.com
    apiEndpoint: https://who-dat.yourdomain.com
    apiFormat: whodat
    showFullInfo: true
```

### Using Alternative WhoAPI-compatible Service

```yaml
- type: domain-monitor
  options:
    domain: example.com
    apiEndpoint: https://alternative-whois-api.com
    apiKey: your-api-key
    apiFormat: whoapi
```

### Multiple Domains with Custom API

```yaml
- name: Domain Monitoring
  widgets:
  - type: domain-monitor
    options:
      domain: example.com
      apiEndpoint: https://who-dat.yourdomain.com
      apiFormat: whodat
  - type: domain-monitor
    options:
      domain: another-domain.com
      apiEndpoint: https://who-dat.yourdomain.com
      apiFormat: whodat
```

## Supported Custom APIs

### Who-Dat
- **GitHub**: https://github.com/Lissy93/who-dat
- **Format**: `whodat`
- **API Key**: Not required
- **Free**: Yes (self-hosted)
- **Privacy**: Full (self-hosted)

### Other Compatible APIs

Any WHOIS API that returns data in either format can be used. Ensure:
1. The API is CORS-enabled or use Dashy's CORS proxy
2. The response structure matches one of the supported formats
3. You have appropriate API keys if required

## Backward Compatibility

Existing configurations continue to work without changes. The widget defaults to WhoAPI if no custom endpoint is specified.

## Notes

- Update intervals can be adjusted based on your API rate limits
- For self-hosted solutions, no rate limits apply
- The widget automatically detects and parses both API response formats
- CORS proxy support is available through Dashy's built-in proxy

## Troubleshooting

**Issue**: "API Error" or "Limit Reached"
- **Solution**: Check your API key and rate limits, or switch to a custom endpoint

**Issue**: Widget shows "Not Registered" for valid domains
- **Solution**: Verify `apiFormat` matches your API's response structure

**Issue**: CORS errors
- **Solution**: Use `apiEndpoint` with your domain's CORS proxy or ensure API supports CORS
