# VPS Ubuntu Platform - Architecture & Data Flow

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     VPS Ubuntu Platform                          │
│                     (Frontend Only)                              │
└─────────────────────────────────────────────────────────────────┘

┌──────────────────┐   ┌──────────────────┐   ┌──────────────────┐
│  Customer Portal │   │  Admin Dashboard │   │  Website         │
│                  │   │                  │   │                  │
│ • Login/Register │   │ • Verify Payment │   │ • Package List   │
│ • View Orders    │   │ • Create VPS     │   │ • Pricing        │
│ • Dashboard      │   │ • Track Orders   │   │ • Features       │
│ • Subscriptions  │   │ • Manage Packages│   │ • CTA Buttons    │
└────────┬─────────┘   └────────┬─────────┘   └────────┬─────────┘
         │                      │                      │
         │    ┌─────────────────┴──────────────────┐   │
         │    │                                    │   │
         └────┼──────────────────┬─────────────────┴───┘
              │                  │
              ▼                  ▼
        ┌─────────────────────────────────────┐
        │       Shared Data (localStorage)    │
        │                                     │
        │ • vps_users                         │
        │ • user_orders                       │
        │ • payment_proofs                    │
        │ • vps_records        ⭐ NEW         │
        │ • user_subscriptions                │
        │ • vps_notifications                 │
        └────────────┬────────────────────────┘
                     │
         ┌───────────┼───────────┐
         │           │           │
         ▼           ▼           ▼
    ┌─────────┐ ┌─────────┐ ┌──────────┐
    │HTML/CSS │ │JavaScript│ │localStorage
    │  Files  │ │Functions │ │  API
    └─────────┘ └─────────┘ └──────────┘

         │           │
         └───────────┼───────────┐
                     │           │
                     ▼           ▼
            ┌───────────────────────────────┐
            │   External APIs               │
            │                               │
            │ 1. Digital Ocean API v2       │
            │    └─ Create/manage droplets  │
            │                               │
            │ 2. WhatsApp Web (wa.me)       │
            │    └─ Send notifications      │
            │                               │
            │ 3. Font Awesome               │
            │    └─ Icons library           │
            └───────────────────────────────┘
```

---

## 🔄 Complete Data Flow

### 1. Customer Registration Flow

```
User opens business.html
    │
    ├─ Not logged in?
    │   │
    │   ├─ Click "Pesan Sekarang"
    │   │
    │   └─ Redirect to login.html
    │       │
    │       ├─ New user?
    │       │   │
    │       │   ├─ Fill registration form
    │       │   │   ├─ Name, Email, Password
    │       │   │   └─ Validate email format
    │       │   │
    │       │   └─ Click "Register"
    │       │       │
    │       │       ├─ Create user object
    │       │       │   └─ Store in vps_users
    │       │       │
    │       │       └─ Auto-login
    │       │           └─ localStorage.setItem('user_logged_in', email)
    │       │
    │       └─ Existing user?
    │           │
    │           ├─ Enter email & password
    │           │
    │           └─ Click "LOGIN"
    │               │
    │               ├─ Validate credentials
    │               │   └─ Compare with vps_users
    │               │
    │               └─ Set session
    │                   └─ localStorage.setItem('user_logged_in', email)
    │
    └─ Redirect back to business.html
        └─ Ready to order!
```

### 2. Order & Payment Flow

```
User clicks "Pesan Sekarang" on package
    │
    ├─ Check login status
    │   └─ If not logged in, redirect to login.html
    │
    ├─ Create order object
    │   └─ Store in user_orders with status: "pending_payment"
    │
    └─ Redirect to payment.html
        │
        ├─ Display GoPay number
        │   └─ 082165101545
        │
        ├─ Show amount to transfer
        │   └─ Calculate from order.amount
        │
        ├─ Customer transfers via GoPay
        │   └─ (Manual process)
        │
        └─ Customer uploads payment proof
            │
            ├─ Select image file
            │   └─ Preview image in modal
            │
            ├─ Convert image to Base64
            │   └─ FileReader API
            │
            ├─ Create payment_proof object
            │   ├─ id, userId, orderId
            │   ├─ amount, imageBase64
            │   ├─ status: "pending"
            │   └─ uploadedAt: timestamp
            │
            ├─ Store in localStorage
            │   └─ payment_proofs array
            │
            └─ Order status → "pending_verification"
```

### 3. Admin Payment Verification

```
Admin logs in to business-admin.html
    │
    ├─ Username: admin
    ├─ Password: admin123
    │
    └─ Click "Verifikasi Pembayaran" tab
        │
        ├─ Load all payment_proofs from localStorage
        │
        ├─ Display pending payments in table
        │   └─ Filter by status: "pending"
        │
        └─ Admin reviews payment proof
            │
            ├─ Click "Lihat Detail"
            │
            ├─ Modal shows:
            │   ├─ Payment proof image (Base64 preview)
            │   ├─ Amount transferred
            │   ├─ Timestamp of upload
            │   └─ Customer info
            │
            └─ Admin clicks "Setujui"
                │
                ├─ Update payment_proof status → "approved"
                │
                ├─ Update order status → "creating_vps"
                │
                ├─ Generate credentials:
                │   ├─ Random 16-char password
                │   └─ Droplet name from user info
                │
                ├─ Create vps_record
                │   ├─ id: timestamp
                │   ├─ userId, orderId
                │   ├─ dropletName, password
                │   ├─ status: "creating"
                │   └─ created_at: timestamp
                │
                ├─ Create subscription
                │   ├─ userId, vpsId reference
                │   ├─ packageName, price
                │   ├─ status: "creating"
                │   ├─ startDate, endDate
                │   └─ storage, bandwidth specs
                │
                └─ Show DO API setup modal
```

### 4. Digital Ocean VPS Creation ⭐ NEW

```
Admin sees DO API setup modal
    │
    ├─ Modal displays:
    │   ├─ VPS Name: vps-johndoe-123456 (read-only)
    │   ├─ Root Password: aB!cDeFgHiJkLmNoPq + Copy button
    │   ├─ Input: Digital Ocean API Token
    │   ├─ Input: Region (default: sgp1)
    │   └─ Input: Size (default: s-1vcpu-512mb-10gb)
    │
    └─ Admin inputs DO API token
        │
        └─ Clicks "Create Droplet"
            │
            ├─ Validate inputs
            │   ├─ Token not empty?
            │   ├─ Region valid?
            │   └─ Size valid?
            │
            ├─ Call Digital Ocean API v2
            │   │
            │   ├─ Endpoint: POST /v2/droplets
            │   │
            │   ├─ Request headers:
            │   │   ├─ Authorization: Bearer {token}
            │   │   └─ Content-Type: application/json
            │   │
            │   └─ Request body:
            │       ├─ name: "vps-johndoe-123456"
            │       ├─ region: "sgp1"
            │       ├─ size: "s-1vcpu-512mb-10gb"
            │       ├─ image: "ubuntu-22-04-x64"
            │       ├─ ssh_keys: []
            │       ├─ backups: true
            │       ├─ ipv6: true
            │       └─ user_data: "#!/bin/bash\necho 'root:PASSWORD' | chpasswd"
            │
            ├─ Wait for DO API response (5-10 seconds)
            │
            ├─ Parse response
            │   ├─ dropletId: 999888777
            │   ├─ ipAddress: 104.248.123.45
            │   ├─ region: sgp1
            │   └─ status: "new" → "active"
            │
            ├─ Update vps_record in localStorage
            │   ├─ ipAddress: extracted from DO response
            │   ├─ doDropletId: droplet ID
            │   ├─ doRegion, doSize: from request
            │   ├─ doApiToken: encrypted (should be)
            │   ├─ status: "creating" → "active"
            │   └─ activatedAt: timestamp
            │
            ├─ Update subscription in localStorage
            │   ├─ ipAddress: from DO response
            │   └─ status: "creating" → "active"
            │
            ├─ Update order in localStorage
            │   └─ status: "creating_vps" → "active"
            │
            ├─ Show success modal
            │   ├─ ✓ Droplet created!
            │   ├─ IP: 104.248.123.45
            │   └─ Button: "Kirim Notifikasi ke Customer"
            │
            └─ Admin clicks "Kirim Notifikasi ke Customer"
                │
                ├─ Prepare message with:
                │   ├─ Droplet name
                │   ├─ IP address
                │   ├─ Username (root)
                │   └─ Password
                │
                ├─ Store in vps_notifications array
                │
                ├─ Open WhatsApp Web
                │   └─ wa.me/?text={message}
                │
                └─ Admin sends message manually
                    │
                    └─ Customer receives notification
```

### 5. Customer Dashboard

```
Customer logs in to dashboard.html
    │
    ├─ Load user data from localStorage
    │   └─ Find by email: user_logged_in
    │
    ├─ Load subscriptions from user_subscriptions
    │   └─ Filter by userId
    │
    ├─ For each subscription:
    │   │
    │   ├─ Find vps_record by vpsId
    │   │
    │   └─ Display:
    │       ├─ Package name
    │       ├─ Price
    │       ├─ Status (Creating/Active)
    │       ├─ IP Address ← From vps_record ✓
    │       ├─ Storage (GB)
    │       ├─ Bandwidth (MB)
    │       ├─ Start date
    │       └─ End date
    │
    └─ Customer can:
        ├─ Copy IP address
        ├─ View password (from notification)
        └─ SSH into VPS
            └─ ssh root@104.248.123.45
```

---

## 📊 Data Flow Diagram (Text)

```
┌─────────────────────────────────────────────────────────────────┐
│                   Page 1: business.html                         │
│                      (Main Website)                             │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Header: VPS Ubuntu Logo + Navbar (with Login button)    │  │
│  │ Hero: "Cloud Linux Hosting" banner                       │  │
│  │ Packages: 3 cards (Starter, Pro, Enterprise)            │  │
│  │ Each card: Price, Specs, "Pesan Sekarang" button        │  │
│  │ Footer: Company info, links                             │  │
│  └──────────────────────────────────────────────────────────┘  │
│                          │                                      │
│                          │ Click "Pesan Sekarang"               │
│                          │                                      │
│                          ▼                                      │
│                  Check login status                             │
│                      (localStorage)                             │
│                          │                                      │
│              ┌───────────┴────────────┐                         │
│              │                        │                        │
│        Not logged in?            Logged in?                   │
│              │                        │                        │
│              ▼                        ▼                        │
│         Redirect to          Create order &                   │
│        login.html           Redirect to                       │
│                             payment.html                      │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                 Page 2: login.html                              │
│                   (Authentication)                             │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Form: Email + Password + Submit button                   │  │
│  │ Toggle: "Belum punya akun? Daftar di sini"             │  │
│  └──────────────────────────────────────────────────────────┘  │
│                          │                                      │
│              ┌───────────┴───────────┐                          │
│              │                       │                         │
│        Login form                Register form                │
│              │                       │                         │
│              ▼                       ▼                         │
│       Find in vps_users      Create new user                 │
│       Validate password      Store in vps_users              │
│       Set session            Auto-login                      │
│              │                       │                         │
│              └───────────┬───────────┘                         │
│                          │                                      │
│                          ▼                                      │
│                  Redirect to                                   │
│                 business.html                                  │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                 Page 3: payment.html                            │
│              (Payment & Proof Upload)                          │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ GoPay Number: 082165101545 (display)                     │  │
│  │ Amount to transfer: [auto-fill from order]               │  │
│  │ File upload: Select image proof                          │  │
│  │ Preview: Show selected image                             │  │
│  │ Submit button: "Submit"                                  │  │
│  └──────────────────────────────────────────────────────────┘  │
│                          │                                      │
│                  Customer transfers                             │
│                   money via GoPay                               │
│                          │                                      │
│               Upload proof screenshot                           │
│                          │                                      │
│                Convert to Base64                                │
│                Create proof object                              │
│                Store in localStorage                            │
│                          │                                      │
│                          ▼                                      │
│            Redirect to dashboard.html                          │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                Page 4: dashboard.html                           │
│         (Customer Subscription Management)                     │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Customer name (from vps_users)                           │  │
│  │ Subscription table:                                      │  │
│  │  - Package name                                          │  │
│  │  - Status                                                │  │
│  │  - IP Address ← From vps_records (once active)          │  │
│  │  - Storage, Bandwidth                                    │  │
│  │  - Start/End date                                        │  │
│  └──────────────────────────────────────────────────────────┘  │
│                          │                                      │
│                    Show to customer                             │
│                  after admin approval                           │
│                          │                                      │
│                          ▼                                      │
│               Customer can SSH to VPS:                          │
│          ssh root@[IP_ADDRESS] -p 22                           │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│              Page 5: business-admin.html                        │
│           (Admin Dashboard & VPS Management)                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Sidebar tabs:                                            │  │
│  │ 1. Manage Packages - Create/edit VPS packages           │  │
│  │ 2. Manage Orders - Track all customer orders            │  │
│  │ 3. Verifikasi Pembayaran ⭐ NEW                         │  │
│  │    - Table of pending payment proofs                    │  │
│  │    - "Lihat Detail" button for each payment             │  │
│  │    - Modal: Show image + "Setujui" / "Tolak" buttons   │  │
│  │                                                          │  │
│  │ When admin clicks "Setujui":                            │  │
│  │ 1. System creates VPS record                            │  │
│  │ 2. Generate random password                             │  │
│  │ 3. Show DO API setup modal                              │  │
│  │ 4. Admin inputs: API token, region, size               │  │
│  │ 5. Click "Create Droplet"                               │  │
│  │ 6. API call to Digital Ocean                            │  │
│  │ 7. Extract IP from response                             │  │
│  │ 8. Update VPS record with IP                            │  │
│  │ 9. Update subscription with IP                          │  │
│  │ 10. Show success with IP address                        │  │
│  │ 11. Button: "Kirim Notifikasi ke Customer"             │  │
│  │ 12. Open WhatsApp to send credentials                   │  │
│  └──────────────────────────────────────────────────────────┘  │
│                          │                                      │
│                    Admin manages                                │
│                  customers & VPS                                │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│            Digital Ocean Integration ⭐ NEW                     │
│                                                                 │
│  Admin → Input API token & settings                            │
│      │                                                         │
│      ├─ Validate inputs                                        │
│      │                                                         │
│      └─ Call Digital Ocean API v2                              │
│         POST https://api.digitalocean.com/v2/droplets         │
│              │                                                 │
│              ├─ Request:                                       │
│              │  ├─ name: "vps-johndoe-123456"                 │
│              │  ├─ region: "sgp1"                             │
│              │  ├─ size: "s-1vcpu-512mb-10gb"                 │
│              │  ├─ image: "ubuntu-22-04-x64"                  │
│              │  └─ user_data: "#!/bin/bash..."                │
│              │                                                 │
│              ├─ Digital Ocean creates droplet                  │
│              │                                                 │
│              └─ Response:                                      │
│                 ├─ droplet.id: 999888777                       │
│                 ├─ networks.v4[0].ip_address: 104.248.123.45  │
│                 └─ status: "new" (→ "active" after 30-60s)    │
│                                                                 │
│      ◄─── Extract IP address                                  │
│      │                                                         │
│      └─ Update localStorage                                    │
│         ├─ vps_records: Store IP & do_droplet_id              │
│         ├─ user_subscriptions: Add IP address                 │
│         └─ user_orders: status = "active"                     │
│                                                                 │
│      ◄─── Show success modal with IP                          │
│      │                                                         │
│      └─ Send WhatsApp notification                             │
│         → Customer receives IP, username, password             │
│                                                                 │
│      Customer can now login:                                   │
│      ssh root@104.248.123.45                                   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔐 localStorage Structure

```
vps_users
  └─ Array of user objects
     ├─ id: timestamp
     ├─ name, email, password
     ├─ createdAt
     └─ verified

user_orders
  └─ Array of order objects
     ├─ id: timestamp
     ├─ userId
     ├─ packageName, amount
     ├─ status: pending_payment → pending_verification → creating_vps → active
     ├─ createdAt, verifiedAt
     └─ vpsId

payment_proofs
  └─ Array of proof objects
     ├─ id: timestamp
     ├─ userId, orderId
     ├─ amount
     ├─ imageBase64: data:image/png;base64,...
     ├─ status: pending → approved / rejected
     └─ uploadedAt, approvedAt

vps_records ⭐ NEW
  └─ Array of VPS objects
     ├─ id: timestamp (vpsId reference)
     ├─ orderId, userId
     ├─ dropletName
     ├─ password: encrypted random 16-char
     ├─ ipAddress: extracted from DO API ✓
     ├─ doDropletId: Digital Ocean droplet ID
     ├─ doRegion: "sgp1"
     ├─ doSize: "s-1vcpu-512mb-10gb"
     ├─ doApiToken: stored DO API token
     ├─ status: creating → active
     ├─ createdAt
     └─ activatedAt

user_subscriptions
  └─ Array of subscription objects
     ├─ id: timestamp
     ├─ userId, vpsId
     ├─ packageName, price
     ├─ status: creating → active
     ├─ startDate, endDate
     ├─ storage, bandwidth
     └─ ipAddress: synced from vps_records ✓

vps_notifications
  └─ Array of notification objects
     ├─ id: timestamp
     ├─ vpsId, email
     ├─ dropletName, ipAddress
     ├─ password, message
     └─ sentAt
```

---

## 🌐 External API Calls

### 1. Digital Ocean API v2

```
Authentication: Bearer {API_TOKEN}

Create Droplet:
  POST /v2/droplets
  
Get Droplet:
  GET /v2/droplets/{DROPLET_ID}
  
List Droplets:
  GET /v2/droplets
  
Delete Droplet:
  DELETE /v2/droplets/{DROPLET_ID}
  
Reboot Droplet:
  POST /v2/droplets/{DROPLET_ID}/actions
  Body: { "type": "reboot" }
```

### 2. WhatsApp Web Integration

```
Send Message:
  URL: https://wa.me/?text={MESSAGE}
  Opens WhatsApp Web with pre-filled message
  User manually clicks Send
```

### 3. Font Awesome Icons

```
CDN: https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/
Usage: <i class="fas fa-server"></i>
Common icons: fa-server, fa-check, fa-times, fa-spinner
```

---

## 🔄 Status Transitions

### Order Status Flow
```
pending_payment ──(Customer uploads proof)──> pending_verification
                                                    │
                                       ┌────────────┴────────────┐
                                       │                         │
                         (Admin approves)            (Admin rejects)
                                       │                         │
                                       ▼                         ▼
                                 creating_vps              rejected
                                       │
                         (VPS created via API)
                                       │
                                       ▼
                                     active
```

### VPS Status Flow
```
creating ──(Digital Ocean creates droplet)──> active
    │                                             │
    │                                    (IP extracted)
    │
    └─ (Error) ──> failed
                     │
         (Admin retry) ──> creating
```

### Subscription Status Flow
```
creating ──(VPS becomes active)──> active
    │                                  │
    │                          (User can SSH)
    │
    └─ (Error) ──> pending_setup
```

---

## 📈 Performance Considerations

```
Data Size:
  - User: ~200 bytes
  - Order: ~300 bytes
  - Payment proof: 50KB-500KB (base64 image)
  - VPS record: ~500 bytes
  - Subscription: ~400 bytes
  
Storage per 1000 customers:
  - Users: 200KB
  - Orders: 300KB
  - Payment proofs: 50-500MB (images)
  - VPS records: 500KB
  - Subscriptions: 400KB
  
Total: ~51-501MB per 1000 customers

⚠️ localStorage limit: 5-10MB per browser
Solution: Use backend database for production
```

---

## 🚀 Deployment Architecture (Production)

```
┌────────────────────────────────────────────────────────────┐
│                    Production Setup                        │
├────────────────────────────────────────────────────────────┤
│                                                            │
│  Frontend (Static)          Backend API           Database│
│  ┌──────────────────┐      ┌──────────────┐    ┌────────┐
│  │ Nginx            │◄────▶│ Node.js      │◄───▶│ PostgreSQL
│  │ (SSL/HTTPS)      │      │ Express      │    │ (Secure)
│  │                  │      │              │    │
│  │ • business.html  │      │ POST /api/*  │    │ • users
│  │ • CSS/JS files   │      │ GET /api/*   │    │ • orders
│  │ • static assets  │      │ DELETE /api/*│   │ • payments
│  └──────────────────┘      └──────┬───────┘    │ • vps_records
│                                   │            │ • subscriptions
│  CDN: CloudFront                 │            └────────┘
│  (Static files caching)           │
│                                   ├─► Digital Ocean API v2
│                                   │
│                                   ├─► SendGrid (Email)
│                                   │
│                                   └─► Payment Gateway
│
│  Monitoring: DataDog, Sentry
│  Backup: Automated daily
│  SSL: Let's Encrypt (auto-renew)
│  DNS: Route53 / CloudFlare
│
└────────────────────────────────────────────────────────────┘
```

---

**Architecture Version:** 1.0
**Last Updated:** January 2024
**Status:** Complete for Phase 1
