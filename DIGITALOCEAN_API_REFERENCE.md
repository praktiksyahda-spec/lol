# Digital Ocean API v2 - Complete Reference

## Base URL
```
https://api.digitalocean.com/v2
```

## Authentication
All requests require Bearer Token authentication:
```
Authorization: Bearer dop_v1_your_token_here
```

---

## 1. CREATE DROPLET

### Endpoint
```
POST /v2/droplets
```

### Request Headers
```
Content-Type: application/json
Authorization: Bearer dop_v1_your_token_here
```

### Request Body
```json
{
  "name": "vps-johndoe-123456",
  "region": "sgp1",
  "size": "s-1vcpu-512mb-10gb",
  "image": "ubuntu-22-04-x64",
  "ssh_keys": [],
  "backups": true,
  "ipv6": true,
  "private_networking": false,
  "user_data": "#!/bin/bash\necho 'root:PASSWORD' | chpasswd"
}
```

### Parameter Explanations

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| name | string | Yes | Droplet hostname | "vps-johndoe-123456" |
| region | string | Yes | Region slug | "sgp1", "nyc1", "lon1" |
| size | string | Yes | Droplet size slug | "s-1vcpu-512mb-10gb" |
| image | string | Yes | OS image slug | "ubuntu-22-04-x64" |
| ssh_keys | array | No | SSH key IDs | [] (empty for password) |
| backups | boolean | No | Enable backups | true |
| ipv6 | boolean | No | Enable IPv6 | true |
| private_networking | boolean | No | Enable private network | false |
| user_data | string | No | Cloud-init script | "#!/bin/bash\n..." |
| monitoring | boolean | No | Enable monitoring | false |
| tags | array | No | Tags for organization | ["production", "web"] |
| vpc_uuid | string | No | VPC UUID | "vpc-123456" |

### Response (201 Created)
```json
{
  "droplet": {
    "id": 999888777,
    "name": "vps-johndoe-123456",
    "memory": 512,
    "vcpus": 1,
    "disk": 10,
    "locked": false,
    "status": "new",
    "kernel": null,
    "created_at": "2024-01-05T10:35:00Z",
    "features": ["backups", "ipv6"],
    "backup_ids": [],
    "snapshot_ids": [],
    "image": {
      "id": 63000000,
      "name": "20.04 (LTS) x64",
      "distribution": "Ubuntu",
      "slug": "ubuntu-22-04-x64",
      "public": true,
      "regions": ["sgp1", "nyc1", "lon1"],
      "created_at": "2023-01-15T00:00:00Z",
      "type": "base",
      "min_disk_size": 15,
      "size_gigabytes": 2.5,
      "description": "Ubuntu 22.04 LTS x64",
      "tags": [],
      "status": "available"
    },
    "volume_ids": [],
    "size": {
      "slug": "s-1vcpu-512mb-10gb",
      "memory": 512,
      "vcpus": 1,
      "disk": 10,
      "transfer": 1.0,
      "price_monthly": 5.0,
      "price_hourly": 0.0074,
      "regions": ["sgp1", "nyc1", "lon1"],
      "available": true,
      "description": "Basic"
    },
    "size_slug": "s-1vcpu-512mb-10gb",
    "networks": {
      "v4": [
        {
          "ip_address": "104.248.123.45",
          "netmask": "255.255.240.0",
          "gateway": "104.248.112.1",
          "type": "public"
        }
      ],
      "v6": [
        {
          "ip_address": "2604:e1c1:0:ab:ac4e:1234:5678:9abc",
          "netmask": 64,
          "gateway": "2604:e1c1:0:ab::1",
          "type": "public"
        }
      ]
    },
    "region": {
      "name": "Singapore 1",
      "slug": "sgp1",
      "available": true,
      "features": ["metadata", "install_agent", "storage", "load_balancers", "vpc"],
      "sizes": ["s-1vcpu-512mb-10gb", "s-1vcpu-1gb-25gb", "s-2vcpu-2gb-50gb"]
    },
    "tags": [],
    "vpc_uuid": null
  },
  "links": {
    "actions": [
      {
        "id": 123456789,
        "rel": "create",
        "href": "https://api.digitalocean.com/v2/actions/123456789"
      }
    ]
  }
}
```

### JavaScript Implementation
```javascript
async function createDropletViaAPI(token, dropletName, region, size, password) {
    try {
        const response = await fetch('https://api.digitalocean.com/v2/droplets', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                name: dropletName,
                region: region,
                size: size,
                image: 'ubuntu-22-04-x64',
                ssh_keys: [],
                backups: true,
                ipv6: true,
                private_networking: false,
                user_data: `#!/bin/bash\necho "root:${password}" | chpasswd`
            })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(`DO API Error: ${error.message}`);
        }

        const data = await response.json();
        
        return {
            dropletId: data.droplet.id,
            ipAddress: data.droplet.networks.v4[0].ip_address,
            ipv6Address: data.droplet.networks.v6[0].ip_address,
            region: data.droplet.region.slug,
            status: data.droplet.status
        };
    } catch (error) {
        console.error('Droplet creation failed:', error);
        throw error;
    }
}

// Usage
const result = await createDropletViaAPI(
    'dop_v1_...', 
    'vps-johndoe-123456',
    'sgp1',
    's-1vcpu-512mb-10gb',
    'SecurePassword123!'
);

console.log('✓ Droplet created!');
console.log('IP:', result.ipAddress);
console.log('Droplet ID:', result.dropletId);
```

---

## 2. GET DROPLET

### Endpoint
```
GET /v2/droplets/{droplet_id}
```

### Response
```json
{
  "droplet": {
    "id": 999888777,
    "name": "vps-johndoe-123456",
    "memory": 512,
    "vcpus": 1,
    "disk": 10,
    "locked": false,
    "status": "active",
    "created_at": "2024-01-05T10:35:00Z",
    "networks": {
      "v4": [
        {
          "ip_address": "104.248.123.45",
          "type": "public"
        }
      ],
      "v6": [
        {
          "ip_address": "2604:e1c1:0:ab:ac4e:1234:5678:9abc",
          "type": "public"
        }
      ]
    }
  }
}
```

### JavaScript
```javascript
async function getDropletStatus(token, dropletId) {
    const response = await fetch(`https://api.digitalocean.com/v2/droplets/${dropletId}`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });
    
    const data = await response.json();
    return data.droplet.status; // "new", "active", "off", "archive"
}
```

---

## 3. LIST DROPLETS

### Endpoint
```
GET /v2/droplets?per_page=50&page=1
```

### Response
```json
{
  "droplets": [
    {
      "id": 999888777,
      "name": "vps-johndoe-123456",
      "status": "active",
      "networks": {
        "v4": [
          {
            "ip_address": "104.248.123.45",
            "type": "public"
          }
        ]
      }
    }
  ],
  "meta": {
    "total": 1
  }
}
```

### JavaScript
```javascript
async function listAllDroplets(token) {
    const response = await fetch('https://api.digitalocean.com/v2/droplets?per_page=50', {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });
    
    const data = await response.json();
    return data.droplets;
}
```

---

## 4. DELETE DROPLET

### Endpoint
```
DELETE /v2/droplets/{droplet_id}
```

### Response
```
204 No Content
```

### JavaScript
```javascript
async function deleteDroplet(token, dropletId) {
    const response = await fetch(`https://api.digitalocean.com/v2/droplets/${dropletId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });
    
    return response.status === 204;
}
```

---

## 5. REBOOT DROPLET

### Endpoint
```
POST /v2/droplets/{droplet_id}/actions
```

### Request Body
```json
{
  "type": "reboot"
}
```

### Response
```json
{
  "action": {
    "id": 123456789,
    "status": "in-progress",
    "type": "reboot",
    "started_at": "2024-01-05T10:40:00Z",
    "completed_at": null,
    "resource_id": 999888777,
    "resource_type": "droplet",
    "region": {
      "name": "Singapore 1",
      "slug": "sgp1"
    }
  }
}
```

### JavaScript
```javascript
async function rebootDroplet(token, dropletId) {
    const response = await fetch(
        `https://api.digitalocean.com/v2/droplets/${dropletId}/actions`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ type: 'reboot' })
        }
    );
    
    const data = await response.json();
    return data.action;
}
```

---

## 6. POWER OFF DROPLET

### Endpoint
```
POST /v2/droplets/{droplet_id}/actions
```

### Request Body
```json
{
  "type": "power_off"
}
```

---

## 7. POWER ON DROPLET

### Endpoint
```
POST /v2/droplets/{droplet_id}/actions
```

### Request Body
```json
{
  "type": "power_on"
}
```

---

## 8. RESIZE DROPLET

### Endpoint
```
POST /v2/droplets/{droplet_id}/actions
```

### Request Body
```json
{
  "type": "resize",
  "size": "s-2vcpu-2gb-50gb",
  "disk": true
}
```

---

## 9. SNAPSHOT DROPLET

### Endpoint
```
POST /v2/droplets/{droplet_id}/actions
```

### Request Body
```json
{
  "type": "snapshot",
  "name": "backup-2024-01-05"
}
```

---

## 10. LIST REGIONS

### Endpoint
```
GET /v2/regions?per_page=100
```

### Response
```json
{
  "regions": [
    {
      "name": "Singapore 1",
      "slug": "sgp1",
      "available": true,
      "features": ["metadata", "install_agent", "storage", "load_balancers"],
      "sizes": ["s-1vcpu-512mb-10gb", "s-2vcpu-2gb-50gb", "s-4vcpu-8gb-160gb"]
    },
    {
      "name": "New York 1",
      "slug": "nyc1",
      "available": true,
      "features": ["metadata", "install_agent"],
      "sizes": ["s-1vcpu-512mb-10gb", "s-2vcpu-2gb-50gb"]
    }
  ],
  "meta": { "total": 12 }
}
```

### JavaScript
```javascript
async function listRegions(token) {
    const response = await fetch('https://api.digitalocean.com/v2/regions?per_page=100', {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    
    const data = await response.json();
    return data.regions.filter(r => r.available);
}

// Usage
const regions = await listRegions(token);
console.log(regions.map(r => `${r.name} (${r.slug})`));
// Output:
// Singapore 1 (sgp1)
// New York 1 (nyc1)
// London 1 (lon1)
```

---

## 11. LIST SIZES

### Endpoint
```
GET /v2/sizes?per_page=100
```

### Response
```json
{
  "sizes": [
    {
      "slug": "s-1vcpu-512mb-10gb",
      "memory": 512,
      "vcpus": 1,
      "disk": 10,
      "transfer": 1.0,
      "price_monthly": 5.0,
      "price_hourly": 0.0074,
      "regions": ["sgp1", "nyc1", "lon1"],
      "available": true,
      "description": "Basic"
    },
    {
      "slug": "s-2vcpu-2gb-50gb",
      "memory": 2048,
      "vcpus": 2,
      "disk": 50,
      "transfer": 3.0,
      "price_monthly": 12.0,
      "price_hourly": 0.018,
      "regions": ["sgp1", "nyc1"],
      "available": true,
      "description": "Professional"
    }
  ],
  "meta": { "total": 15 }
}
```

### JavaScript
```javascript
async function listSizes(token) {
    const response = await fetch('https://api.digitalocean.com/v2/sizes?per_page=100', {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    
    const data = await response.json();
    return data.sizes.filter(s => s.available && s.regions.includes('sgp1'));
}

// Usage
const sizes = await listSizes(token);
console.log(sizes.map(s => `${s.description}: ${s.slug} ($${s.price_monthly}/mo)`));
```

---

## 12. LIST IMAGES

### Endpoint
```
GET /v2/images?per_page=50&type=distribution
```

### Popular Images (Slugs)
```
ubuntu-22-04-x64          # Ubuntu 22.04 LTS
ubuntu-20-04-x64          # Ubuntu 20.04 LTS
ubuntu-18-04-x64          # Ubuntu 18.04 LTS
debian-11-x64             # Debian 11
debian-10-x64             # Debian 10
centos-8-x64              # CentOS 8
almalinux-9-x64           # AlmaLinux 9
fedora-37-x64             # Fedora 37
rockylinux-9-x64          # Rocky Linux 9
```

---

## 13. GET ACCOUNT INFO

### Endpoint
```
GET /v2/account
```

### Response
```json
{
  "account": {
    "droplet_limit": 25,
    "floating_ip_limit": 3,
    "email": "user@example.com",
    "uuid": "12345678-1234-1234-1234-123456789012",
    "email_verified": true,
    "status": "active",
    "status_message": ""
  }
}
```

### JavaScript
```javascript
async function validateToken(token) {
    try {
        const response = await fetch('https://api.digitalocean.com/v2/account', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.status === 401) {
            throw new Error('Invalid token');
        }
        
        const data = await response.json();
        return {
            valid: true,
            email: data.account.email,
            dropletLimit: data.account.droplet_limit,
            floatingIPLimit: data.account.floating_ip_limit
        };
    } catch (error) {
        return {
            valid: false,
            error: error.message
        };
    }
}
```

---

## Error Handling

### Common Error Codes

| Code | Message | Solution |
|------|---------|----------|
| 400 | Bad Request | Check JSON syntax & required fields |
| 401 | Unauthorized | API token is invalid or expired |
| 403 | Forbidden | No permission for this action |
| 404 | Not Found | Droplet/Resource does not exist |
| 422 | Unprocessable Entity | Region/Size/Image not available |
| 429 | Too Many Requests | Rate limit exceeded (wait 60s) |
| 500 | Server Error | DO API error, retry later |

### Error Response Format
```json
{
  "id": "bad_request",
  "message": "The request body could not be parsed as valid JSON."
}
```

### JavaScript Error Handling
```javascript
async function apiCall(token, endpoint, method = 'GET', body = null) {
    try {
        const response = await fetch(`https://api.digitalocean.com/v2${endpoint}`, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: body ? JSON.stringify(body) : null
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(`[${response.status}] ${data.message}`);
        }
        
        return data;
    } catch (error) {
        console.error('API Error:', error.message);
        
        // Specific error handling
        if (error.message.includes('401')) {
            alert('Invalid API token. Please check your token.');
        } else if (error.message.includes('429')) {
            alert('API rate limit exceeded. Please wait a moment.');
        } else {
            alert(`Error: ${error.message}`);
        }
        
        throw error;
    }
}
```

---

## Rate Limiting

### Headers
```
RateLimit-Limit: 5000
RateLimit-Remaining: 4999
RateLimit-Reset: 1704067500
```

### Limits
- **5000 requests per hour** (per token)
- **Rate limit window: 1 hour**
- **Burst limit: Not specified**

### Backoff Strategy
```javascript
async function apiCallWithRetry(token, endpoint, maxRetries = 3) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            return await apiCall(token, endpoint);
        } catch (error) {
            if (error.message.includes('429') && attempt < maxRetries) {
                const delay = Math.pow(2, attempt) * 1000; // Exponential backoff
                console.log(`Rate limited. Retrying in ${delay}ms...`);
                await new Promise(resolve => setTimeout(resolve, delay));
            } else {
                throw error;
            }
        }
    }
}
```

---

## Testing DO API Integration

### 1. Validate Token
```javascript
const token = prompt('Enter your DO API token:');
const validation = await validateToken(token);
if (validation.valid) {
    console.log('✓ Token valid!');
    console.log('Email:', validation.email);
    console.log('Droplet limit:', validation.dropletLimit);
} else {
    console.log('✗ Token invalid:', validation.error);
}
```

### 2. List Available Regions
```javascript
const regions = await listRegions(token);
regions.forEach(r => {
    console.log(`- ${r.name} (${r.slug}): ${r.sizes.length} sizes available`);
});
```

### 3. List Available Sizes
```javascript
const sizes = await listSizes(token);
sizes.forEach(s => {
    console.log(`${s.slug}: ${s.memory}MB RAM, ${s.vcpus} CPU, $${s.price_monthly}/mo`);
});
```

### 4. Create Test Droplet
```javascript
const result = await createDropletViaAPI(
    token,
    'test-vps-' + Date.now(),
    'sgp1',
    's-1vcpu-512mb-10gb',
    'TestPassword123!'
);
console.log('✓ Droplet created:', result);
console.log('IP Address:', result.ipAddress);
```

### 5. Monitor Droplet Creation
```javascript
async function monitorDroplet(token, dropletId, maxWait = 60000) {
    const startTime = Date.now();
    
    while (Date.now() - startTime < maxWait) {
        const droplet = await getDroplet(token, dropletId);
        
        if (droplet.status === 'active') {
            console.log('✓ Droplet is now active!');
            return droplet;
        }
        
        console.log(`Status: ${droplet.status}...`);
        await new Promise(resolve => setTimeout(resolve, 5000)); // Wait 5 seconds
    }
    
    throw new Error('Droplet creation timeout');
}
```

---

**Version:** 2.0 (API v2)
**Last Updated:** January 2024
**Documentation:** https://docs.digitalocean.com/reference/api/
