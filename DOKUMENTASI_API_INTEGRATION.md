# Dokumentasi VPS Ubuntu Hosting Platform
## Digital Ocean API Integration

### 📋 Daftar Isi
1. [Alur Kerja Sistem](#alur-kerja-sistem)
2. [Struktur Data](#struktur-data)
3. [Setup Digital Ocean API](#setup-digital-ocean-api)
4. [Testing & Troubleshooting](#testing--troubleshooting)
5. [API Reference](#api-reference)

---

## Alur Kerja Sistem

### 1. **Pelanggan Membeli VPS** 
- Pelanggan login ke `business.html`
- Klik "Pesan Sekarang" pada package yang diinginkan
- Dialihkan ke `login.html` jika belum login
- Setelah login, masuk ke `payment.html`

### 2. **Pembayaran**
- Pelanggan transfer ke GoPay: **082165101545**
- Upload screenshot/bukti pembayaran
- Sistem menyimpan data ke `payment_proofs` di localStorage
- Status order: `pending_payment` → `pending_verification`

### 3. **Admin Verifikasi Pembayaran**
- Login ke `business-admin.html` (Username: admin, Password: admin123)
- Masuk tab "Verifikasi Pembayaran"
- Review bukti transfer dari pelanggan
- Klik tombol "Setujui" untuk approve pembayaran

### 4. **VPS Creation Workflow** ⭐ **BARU**
Ketika admin klik "Setujui":

**Step 1: Auto-Generate Credentials**
- Generate random password untuk root (16 karakter)
- Buat droplet name: `vps-username-timestamp`
- Simpan di `vps_records` dengan status: `creating`

**Step 2: Setup Digital Ocean API**
- Modal form muncul otomatis
- Admin input:
  - **Digital Ocean API Token** (dari https://cloud.digitalocean.com/account/api/tokens)
  - **Region** (default: `sgp1` - Singapore)
  - **Size** (default: `s-1vcpu-512mb-10gb` - Starter package)

**Step 3: Create Droplet**
- Klik tombol "Create Droplet"
- Sistem call Digital Ocean API v2:
  ```
  POST https://api.digitalocean.com/v2/droplets
  ```
- API akan create VPS dengan:
  - Ubuntu 22.04 LTS
  - Root password dari system
  - Backups & IPv6 enabled
  - User data script untuk auto-set password

**Step 4: Extract & Store IP**
- Digital Ocean API response berisi droplet ID dan IP address
- Sistem update `vps_records`:
  - `ipAddress`: IP dari droplet
  - `doDropletId`: ID droplet di DO
  - `status`: `creating` → `active`
  - `activatedAt`: timestamp activation

**Step 5: Update Subscription**
- Subscription status: `creating` → `active`
- Subscription sekarang punya IP address
- Order status: `creating_vps` → `active`

**Step 6: Notify Customer**
- Modal tombol "Kirim Notifikasi ke Customer"
- Sistem buka WhatsApp dengan pesan:
  ```
  Halo [customer]!
  
  Droplet [dropletName] sudah aktif!
  
  Detail akses:
  - IP: [IP_ADDRESS]
  - Username: root
  - Password: [PASSWORD]
  
  Ubah password Anda segera setelah login.
  ```
- Customer menerima notifikasi via WhatsApp

### 5. **Customer Dashboard**
- Customer lihat subscription di `dashboard.html`
- Bisa melihat:
  - Package name
  - IP Address (setelah VPS aktif)
  - Subscription status
  - Start/End date

---

## Struktur Data

### `vps_users` (localStorage)
```javascript
{
  id: "user_1704067200000",
  name: "John Doe",
  email: "john@example.com",
  password: "hashed_password", // Dalam real app harus di-hash
  createdAt: "05/01/2024 10:20:00",
  verified: true
}
```

### `user_orders` (localStorage)
```javascript
{
  id: "order_1704067200001",
  userId: "user_1704067200000",
  packageName: "Professional - Rp50000",
  amount: 50000,
  status: "active", // pending_payment | pending_verification | creating_vps | active | rejected
  createdAt: "05/01/2024 10:20:00",
  verifiedAt: "05/01/2024 10:30:00",
  vpsId: "1704067300000"
}
```

### `payment_proofs` (localStorage)
```javascript
{
  id: "proof_1704067300000",
  userId: "user_1704067200000",
  orderId: "order_1704067200001",
  amount: 50000,
  imageBase64: "data:image/png;base64,iVBORw0KGgo...",
  status: "approved", // pending | approved | rejected
  uploadedAt: "05/01/2024 10:25:00",
  approvedAt: "05/01/2024 10:30:00",
  rejectedAt: null,
  rejectionReason: null
}
```

### `vps_records` (localStorage) ⭐ **BARU**
```javascript
{
  id: 1704067400000, // VPS ID = timestamp
  orderId: "order_1704067200001",
  userId: "user_1704067200000",
  dropletName: "vps-johndoe-123456",
  password: "aB!cDeFgHiJkLmNoPq", // 16 char random
  ipAddress: "104.248.123.45", // Diisi setelah VPS created
  doDropletId: 999888777, // Digital Ocean Droplet ID
  doRegion: "sgp1",
  doSize: "s-1vcpu-512mb-10gb",
  doApiToken: "dop_v1_...", // API token (encrypted di production)
  status: "active", // creating | active | stopped | destroyed
  createdAt: "05/01/2024 10:20:00",
  activatedAt: "05/01/2024 10:35:00" // Setelah VPS ready
}
```

### `user_subscriptions` (localStorage)
```javascript
{
  id: "sub_1704067500000",
  userId: "user_1704067200000",
  orderId: "order_1704067200001",
  vpsId: 1704067400000, // Reference ke vps_records.id
  packageName: "Professional",
  price: 50000,
  status: "active", // creating | active | expired | cancelled
  startDate: "05/01/2024 10:20:00",
  endDate: "05/02/2024 10:20:00", // 30 hari kemudian
  storage: 50, // GB
  bandwidth: 5120, // MB
  ipAddress: "104.248.123.45" // Di-sync dari vps_records
}
```

### `vps_notifications` (localStorage)
```javascript
{
  id: 1704067600000,
  vpsId: 1704067400000,
  email: "john@example.com",
  dropletName: "vps-johndoe-123456",
  ipAddress: "104.248.123.45",
  password: "aB!cDeFgHiJkLmNoPq",
  message: "Droplet berhasil dibuat!...",
  sentAt: "05/01/2024 10:35:00"
}
```

---

## Setup Digital Ocean API

### Langkah 1: Buat Digital Ocean Account
1. Buka https://www.digitalocean.com/
2. Sign up dengan email
3. Selesaikan verifikasi

### Langkah 2: Generate API Token
1. Login ke Digital Ocean Console
2. Pergi ke: **Account** → **Settings** → **API Tokens** → **Personal Access Tokens**
3. Klik "Generate New Token"
4. Nama token: `VPS Hosting Platform`
5. Pilih scope: **Full Access** (untuk create/delete droplets)
6. Copy token: `dop_v1_...` (disimpan dengan aman!)

### Langkah 3: Test Token di Browser Console
```javascript
// Copy-paste di browser console (F12) admin page
const token = 'dop_v1_xxxxxxxxxxxxx'; // Ganti dengan token Anda

fetch('https://api.digitalocean.com/v2/account', {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
})
.then(r => r.json())
.then(data => console.log('✓ Token valid!', data))
.catch(e => console.error('✗ Error:', e));
```

### Langkah 4: Get Available Regions & Sizes
```javascript
// List semua region tersedia
fetch('https://api.digitalocean.com/v2/regions', {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
})
.then(r => r.json())
.then(data => console.log(data.regions)); // Lihat tersedia region apa

// List semua size droplet
fetch('https://api.digitalocean.com/v2/sizes', {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
})
.then(r => r.json())
.then(data => console.log(data.sizes)); // Lihat tersedia size apa
```

### Region Codes (Contoh)
- `nyc1`, `nyc2`, `nyc3` - New York
- `sfo1`, `sfo2`, `sfo3` - San Francisco
- `lon1` - London
- `sgp1` - Singapore ⭐ **Rekomendasi untuk Indonesia**
- `blr1` - Bangalore
- `fra1` - Frankfurt
- `tor1` - Toronto

### Size Slugs (Contoh)
Starter packages:
- `s-1vcpu-512mb-10gb` - 1 CPU, 512MB RAM, 10GB SSD ($5/bulan)
- `s-1vcpu-1gb-25gb` - 1 CPU, 1GB RAM, 25GB SSD ($6/bulan)

Professional packages:
- `s-2vcpu-2gb-50gb` - 2 CPU, 2GB RAM, 50GB SSD ($12/bulan)
- `s-2vcpu-4gb-80gb` - 2 CPU, 4GB RAM, 80GB SSD ($24/bulan)

Enterprise packages:
- `s-4vcpu-8gb-160gb` - 4 CPU, 8GB RAM, 160GB SSD ($48/bulan)
- `s-6vcpu-16gb-320gb` - 6 CPU, 16GB RAM, 320GB SSD ($96/bulan)

---

## Testing & Troubleshooting

### Test Alur Pembayaran (Manual)
1. Buka `business.html` → klik "Pesan Sekarang"
2. Login/register di `login.html`
3. Upload payment proof di `payment.html`
4. Cek localStorage: `localStorage.getItem('payment_proofs')`
5. Admin approve di `business-admin.html` → "Verifikasi Pembayaran"

### Test Droplet Creation
1. Admin klik "Setujui" pada payment proof
2. Modal form muncul dengan:
   - Droplet name (auto-generate)
   - Password (auto-generate)
   - Fields: API Token, Region, Size
3. Input DO API Token
4. Klik "Create Droplet"
5. Tunggu response dari DO API (biasanya 5-10 detik)

### Troubleshooting

#### Error: "Masukkan Digital Ocean API Token!"
- ✓ Pastikan API Token field tidak kosong
- ✓ Token harus valid dari Digital Ocean Account

#### Error: "Gagal membuat droplet"
- ✓ Check API Token validity
- ✓ Check balance DO account (minimal untuk create droplet)
- ✓ Check region code valid (sgp1, nyc1, dll)
- ✓ Check size slug valid
- ✓ Buka browser console (F12) untuk lihat error detail

#### Droplet created tapi IP tidak muncul
- ✓ DO API mungkin masih processing
- ✓ Cek di Digital Ocean Dashboard > Droplets
- ✓ Manual copy IP ke vps_records atau tunggu polling

#### Pelanggan tidak dapat login ke VPS
- ✓ Pastikan IP address correct di subscription
- ✓ Username: `root`
- ✓ Password: dari password yang di-generate admin
- ✓ Port: 22 (SSH default)
- ✓ Coba: `ssh root@[IP_ADDRESS]`

---

## API Reference

### Digital Ocean API v2

#### Create Droplet
```javascript
POST https://api.digitalocean.com/v2/droplets

Headers:
  Authorization: Bearer {token}
  Content-Type: application/json

Body:
{
  "name": "vps-johndoe-123456",
  "region": "sgp1",
  "size": "s-1vcpu-512mb-10gb",
  "image": "ubuntu-22-04-x64",
  "ssh_keys": [],
  "backups": true,
  "ipv6": true,
  "private_networking": false,
  "user_data": "#!/bin/bash\necho \"root:aB!cDeFgHiJkLmNoPq\" | chpasswd"
}

Response:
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
    "image": { ... },
    "volume_ids": [],
    "size": { ... },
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
          "ip_address": "2604:e1c1:0:ab:ac4e:...",
          "netmask": 64,
          "gateway": "2604:e1c1:0:ab::1",
          "type": "public"
        }
      ]
    },
    "region": { "name": "Singapore", "slug": "sgp1", ... },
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

#### Get Droplet Details
```javascript
GET https://api.digitalocean.com/v2/droplets/{droplet_id}

Headers:
  Authorization: Bearer {token}
  Content-Type: application/json

Response: [Same as Create Droplet Response]
```

#### Delete Droplet
```javascript
DELETE https://api.digitalocean.com/v2/droplets/{droplet_id}

Headers:
  Authorization: Bearer {token}
  Content-Type: application/json

Response:
204 No Content
```

---

## File Structure

```
c:\Users\LENOVO\Documents\New folder (3)\
├── business.html           # Main website (customer page)
├── business.css            # Styling
├── business.js             # Website logic
├── login.html              # Customer login/register
├── dashboard.html          # Customer subscription dashboard
├── payment.html            # Payment & proof upload
├── business-admin.html     # Admin panel (UPDATED)
└── DOKUMENTASI_API_INTEGRATION.md  # This file
```

---

## Checklist Implementasi

- [x] Customer dapat membeli VPS
- [x] Payment proof upload & verification
- [x] Admin panel dengan payment review
- [x] Auto generate password & droplet name
- [x] Digital Ocean API integration
- [x] Create droplet via API
- [x] Extract & store IP address
- [x] Update subscription with IP
- [x] Notify customer via WhatsApp
- [ ] Email notification (future enhancement)
- [ ] VPS status monitoring (polling)
- [ ] Refund mechanism for failed creation
- [ ] Auto-renewal subscription
- [ ] Multiple payment methods
- [ ] Admin dashboard analytics

---

## Security Notes ⚠️

**Current Status: Development/Testing only**

Before production deployment:

1. **API Token Storage**
   - Jangan simpan token di localStorage (vulnerable!)
   - Simpan di secure backend/database
   - Encrypt token sebelum store

2. **Password Handling**
   - Jangan kirim password plaintext via API
   - Hash semua password di database
   - Use HTTPS only

3. **Authentication**
   - Current admin: hardcoded (username: admin, password: admin123)
   - Implement proper authentication system
   - Use JWT tokens
   - Add 2FA for admin accounts

4. **Input Validation**
   - Validate droplet name format
   - Validate email addresses
   - Sanitize all user inputs

5. **CORS Issues**
   - Direct browser requests ke DO API akan blocked
   - Solution: Use backend proxy/API gateway
   - Backend should handle all DO API calls

6. **Rate Limiting**
   - Implement rate limiting for API calls
   - Prevent abuse/spam orders

---

## Next Steps

1. ✅ Setup Digital Ocean API integration (DONE)
2. ⏳ Backend API proxy untuk handle CORS issues
3. ⏳ Proper authentication & authorization
4. ⏳ Email notification system
5. ⏳ VPS status monitoring & health check
6. ⏳ Admin dashboard dengan analytics
7. ⏳ Refund mechanism
8. ⏳ Support ticket system

---

**Last Updated:** January 5, 2024
**Version:** 1.0 (Alpha)
**Status:** Under Development
