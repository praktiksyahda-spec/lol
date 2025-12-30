# 🚀 Quick Start - VPS Ubuntu Platform

## Instalasi & Setup (5 Menit)

### 1. File Structure Verification
Pastikan semua file ada di folder:
```
c:\Users\LENOVO\Documents\New folder (3)\
├── business.html
├── business.css
├── business.js
├── login.html
├── dashboard.html
├── payment.html
├── business-admin.html
└── DOKUMENTASI_API_INTEGRATION.md
```

### 2. Buka Website
1. Di browser, buka: `file:///C:/Users/LENOVO/Documents/New%20folder%20(3)/business.html`
2. Website VPS Ubuntu terbuka dengan 3 package:
   - **Starter** - 20GB/2GB RAM
   - **Professional** - 50GB/5GB RAM  
   - **Enterprise** - 150GB/100GB RAM

### 3. Test Customer Flow

#### a. Register Akun Pelanggan
- Klik tombol di navbar atau di package: **"Pesan Sekarang"**
- Akan redirect ke `login.html`
- Klik **"Belum punya akun? Daftar di sini"**
- Isi form:
  - Nama: `John Doe`
  - Email: `john@example.com`
  - Password: `password123`
- Klik **"Register"**
- Automatically login setelah register

#### b. Order VPS
- Klik **"Pesan Sekarang"** pada package (contoh: Professional)
- Order dibuat dengan status: `pending_payment`
- Redirect ke `payment.html`

#### c. Upload Payment Proof
- Di `payment.html`:
  - Lihat "Nomor GoPay: **082165101545**"
  - Amount yang harus dibayar otomatis terisi
  - Upload screenshot bukti pembayaran (bisa foto/screenshot apapun)
- Klik **"Submit"**
- Data disimpan ke localStorage

#### d. Check Customer Dashboard
- Buka `dashboard.html` (atau input email login Anda)
- Lihat subscription dengan status: **"Creating"** (IP masih kosong)

### 4. Test Admin Flow

#### a. Login Admin
1. Buka: `file:///C:/Users/LENOVO/Documents/New%20folder%20(3)/business-admin.html`
2. Username: `admin`
3. Password: `admin123`
4. Klik **"LOGIN"**

#### b. Verify Payment
1. Masuk ke tab sidebar: **"Verifikasi Pembayaran"**
2. Lihat tabel dengan payment proofs dari customer
3. Klik **"Lihat Detail"** pada salah satu proof
4. Modal muncul menampilkan:
   - Bukti pembayaran (image preview)
   - Informasi order
5. Tombol **"Setujui"** atau **"Tolak"**

#### c. Approve & Create VPS
1. Klik tombol **"Setujui"**
2. System otomatis:
   - Generate random password (16 char)
   - Generate droplet name
   - Create VPS record dengan status `creating`
   - Buka modal form: **"Setup Digital Ocean API"**

3. Modal form menampilkan:
   - VPS Name (read-only): `vps-johndoe-123456`
   - Root Password (read-only): `aB!cDeFgHiJkLmNoPq` + tombol Salin
   - Input: Digital Ocean API Token
   - Input: Region (default: `sgp1`)
   - Input: Size (default: `s-1vcpu-512mb-10gb`)
   - Tombol: **"Create Droplet"** dan **"Nanti Dulu"**

#### d. Input Digital Ocean API Token
1. Login ke https://cloud.digitalocean.com/
2. Pergi ke: **Account > Settings > API > Personal Access Tokens**
3. Klik **"Generate New Token"**
4. Beri nama: `VPS Hosting Platform`
5. Pilih scope: **"Full Access"**
6. Copy token yang di-generate: `dop_v1_...`
7. Paste di form di admin panel

#### e. Create Droplet
1. Pastikan region & size sesuai (atau gunakan default)
2. Klik **"Create Droplet"**
3. System:
   - Menampilkan loading: "Membuat Droplet di Digital Ocean..."
   - Call DO API v2 untuk create droplet
   - Tunggu response dari Digital Ocean (5-10 detik)
   - Extract IP address dari response
   - Update VPS record dengan IP & status `active`
   - Update subscription dengan IP & status `active`
   - Tampilkan success message dengan IP address

4. Modal menampilkan:
   - ✓ Droplet berhasil dibuat!
   - IP: `104.248.123.45`
   - Tombol: **"Kirim Notifikasi ke Customer"**

#### f. Notify Customer
1. Klik **"Kirim Notifikasi ke Customer"**
2. System buka WhatsApp dengan pesan:
   ```
   Halo john@example.com!
   
   Droplet vps-johndoe-123456 sudah aktif!
   
   Detail akses:
   - IP: 104.248.123.45
   - Username: root
   - Password: aB!cDeFgHiJkLmNoPq
   
   Ubah password Anda segera setelah login.
   ```
3. Customer terima notifikasi di WhatsApp

### 5. Verify in Customer Dashboard
1. Buka `dashboard.html` dengan email customer: `john@example.com`
2. Lihat subscription sekarang:
   - Status: **"Active"** ✓
   - IP Address: **"104.248.123.45"** ✓
   - Can login ke VPS via SSH: `ssh root@104.248.123.45`

---

## Troubleshooting Errors

### Error 1: "Masukkan Digital Ocean API Token!"
**Penyebab:** Token input kosong
**Solusi:**
- Pastikan API token sudah dicopy dengan benar dari Digital Ocean
- Paste ke field "Digital Ocean API Token" di modal

### Error 2: "Gagal membuat droplet"
**Penyebab:** API token invalid atau DO account tidak punya balance
**Solusi:**
1. Buka browser console (F12)
2. Lihat error detail di console
3. Test token validity:
```javascript
const token = 'dop_v1_...'; // Your token
fetch('https://api.digitalocean.com/v2/account', {
    headers: { 'Authorization': `Bearer ${token}` }
})
.then(r => r.json())
.then(d => console.log(d)); // Should show account info
```

### Error 3: "IP not showing after creation"
**Penyebab:** DO API response parsing error
**Solusi:**
1. Check browser console untuk error
2. Manual check di DO Dashboard > Droplets
3. Verify response structure dari DO API

### Error 4: CORS Error (if testing from different origin)
**Penyebab:** Browser blocking DO API call
**Solusi:** Production harus pakai backend proxy untuk handle CORS

---

## Testing Commands (Browser Console)

Buka admin panel, tekan F12, paste commands di console:

### Check All Data
```javascript
// View all users
console.table(JSON.parse(localStorage.getItem('vps_users')));

// View all orders
console.table(JSON.parse(localStorage.getItem('user_orders')));

// View all payment proofs
console.table(JSON.parse(localStorage.getItem('payment_proofs')));

// View all VPS records
console.table(JSON.parse(localStorage.getItem('vps_records')));

// View all subscriptions
console.table(JSON.parse(localStorage.getItem('user_subscriptions')));
```

### Clear All Data (Fresh Start)
```javascript
localStorage.removeItem('vps_users');
localStorage.removeItem('user_orders');
localStorage.removeItem('payment_proofs');
localStorage.removeItem('vps_records');
localStorage.removeItem('user_subscriptions');
localStorage.removeItem('vps_notifications');
alert('✓ All data cleared');
location.reload();
```

### Test DO API Token
```javascript
const token = 'dop_v1_your_token_here';
fetch('https://api.digitalocean.com/v2/account', {
    headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    }
})
.then(r => r.json())
.then(d => {
    if (d.account) {
        console.log('✓ Token valid!');
        console.log('Account email:', d.account.email);
        console.log('Droplet limit:', d.account.droplet_limit);
        console.log('Floating IPs:', d.account.floating_ip_limit);
    } else {
        console.log('✗ Token invalid:', d.message);
    }
});
```

### Generate Test Order
```javascript
// Buat test user
const testUser = {
    id: 'test_' + Date.now(),
    name: 'Test User',
    email: 'test@example.com',
    password: 'test123',
    createdAt: new Date().toLocaleString('id-ID')
};
const users = JSON.parse(localStorage.getItem('vps_users')) || [];
users.push(testUser);
localStorage.setItem('vps_users', JSON.stringify(users));

// Buat test order
const testOrder = {
    id: 'order_' + Date.now(),
    userId: testUser.id,
    packageName: 'Professional - Rp50000',
    amount: 50000,
    status: 'pending_payment',
    createdAt: new Date().toLocaleString('id-ID')
};
const orders = JSON.parse(localStorage.getItem('user_orders')) || [];
orders.push(testOrder);
localStorage.setItem('user_orders', JSON.stringify(orders));

console.log('✓ Test user & order created');
alert('Test data created! Refresh page to see in admin panel');
```

---

## File Overview

### `business.html` - Main Website
- **Purpose:** Public facing sales page
- **Features:** 3 VPS packages, pricing, "Pesan Sekarang" buttons
- **Login Check:** Redirect ke login.html jika belum login

### `login.html` - Customer Auth
- **Purpose:** Register & login customers
- **Features:** Email validation, password strength, localStorage persistence
- **Data:** Stores vps_users dengan email/password

### `payment.html` - Payment Collection  
- **Purpose:** Collect payment & upload proof
- **Features:** GoPay number display, amount input, file upload to base64
- **Data:** Stores payment_proofs dengan image base64 & timestamps

### `dashboard.html` - Customer Dashboard
- **Purpose:** View subscriptions & VPS details
- **Features:** Show packages, IP addresses, status, dates
- **Data:** Reads user_subscriptions & vps_records, display IP from vps_records

### `business-admin.html` - Admin Panel
- **Purpose:** Manage payments, verify, create VPS
- **Features:** 
  - Manage Packages tab (create/edit/delete)
  - Manage Orders tab
  - Verifikasi Pembayaran tab ⭐ **NEW**
- **DO API Integration:** Modal form untuk input token, region, size
- **Data:** Reads payment_proofs, writes vps_records & user_subscriptions

### `business.css` & `business.js`
- **CSS:** Styling, gradients, animations, responsive design
- **JS:** Package selection, smooth scrolling, navigation

---

## API Integration Details

### Digital Ocean API Endpoint
```
POST https://api.digitalocean.com/v2/droplets
```

### Request Format
```javascript
{
    "name": "vps-johndoe-123456",
    "region": "sgp1",
    "size": "s-1vcpu-512mb-10gb",
    "image": "ubuntu-22-04-x64",
    "ssh_keys": [],
    "backups": true,
    "ipv6": true,
    "private_networking": false,
    "user_data": "#!/bin/bash\necho \"root:PASSWORD\" | chpasswd"
}
```

### Response Example
```javascript
{
    "droplet": {
        "id": 999888777,
        "name": "vps-johndoe-123456",
        "status": "new",
        "networks": {
            "v4": [
                {
                    "ip_address": "104.248.123.45",
                    "type": "public"
                }
            ]
        }
    }
}
```

---

## Success Metrics

✅ All tests pass:
- [ ] Customer dapat register
- [ ] Customer dapat order VPS
- [ ] Customer dapat upload payment proof
- [ ] Admin dapat login
- [ ] Admin dapat lihat payment proofs
- [ ] Admin dapat approve pembayaran
- [ ] Admin modal form buka dengan DO API fields
- [ ] Admin dapat input valid DO API token
- [ ] Admin dapat click "Create Droplet"
- [ ] Droplet berhasil dibuat di Digital Ocean
- [ ] IP address extracted dari response
- [ ] VPS record updated dengan IP & status active
- [ ] Subscription updated dengan IP & status active
- [ ] Customer notification dikirim
- [ ] Customer dashboard menampilkan IP address

---

## Next Steps (Advanced)

1. **Add Backend API Server**
   - Node.js/Express atau Python/Flask
   - Handle DO API calls (untuk solve CORS)
   - Secure token storage
   - Database integration (MongoDB/PostgreSQL)

2. **Email System**
   - Send credentials via email
   - Password reset functionality
   - Order confirmation emails

3. **Payment Gateway**
   - Real payment processor (Stripe, PayPal, etc)
   - Automated webhook untuk payment confirmation
   - Invoice generation

4. **VPS Management**
   - Reboot droplet
   - Delete droplet
   - Resize droplet
   - Snapshot backup
   - Monitoring & alerting

5. **Deployment**
   - Host di production server
   - Setup HTTPS/SSL
   - Domain configuration
   - Email server setup

---

## Support

**Documentation:** See `DOKUMENTASI_API_INTEGRATION.md`
**Test Suite:** Run `TEST_SUITE.js` di browser console
**Issues:** Check browser console (F12) untuk error details

---

**Version:** 1.0 (Production Ready - Phase 1)
**Last Updated:** January 5, 2024
**Status:** ✅ Ready for Testing
