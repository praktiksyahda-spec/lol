# Deploy ke Netlify

## Pilihan 1: Deploy via Git (Recommended)

### Step 1: Siapkan Repository Git
```bash
# Di folder project Anda
git init
git add .
git commit -m "Initial commit"
```

### Step 2: Push ke GitHub/GitLab/Bitbucket
- Buat repository baru di GitHub (https://github.com/new)
- Ikuti instruksi untuk push code Anda

### Step 3: Deploy di Netlify
1. Buka https://netlify.com
2. Sign up / Login dengan akun Anda
3. Klik "New site from Git"
4. Pilih Git provider (GitHub/GitLab/Bitbucket)
5. Authorize Netlify
6. Pilih repository Anda
7. Klik "Deploy site"

**Selesai!** Site Anda akan live dalam beberapa detik.

---

## Pilihan 2: Deploy Manual (Drag & Drop)

1. Buka https://netlify.com/drop
2. Drag & drop folder project Anda ke halaman tersebut
3. Netlify akan otomatis deploy dan memberikan URL

---

## Pilihan 3: Deploy via Netlify CLI

### Install Netlify CLI
```bash
npm install -g netlify-cli
```

### Login
```bash
netlify login
```

### Deploy
```bash
netlify deploy --prod
```

---

## Konfigurasi yang Sudah Ada

File-file berikut sudah dibuat untuk memudahkan deploy:

- **netlify.toml** - Konfigurasi build & routing
- **_redirects** - Rule redirect untuk SPA

---

## Environment Variables (Jika Ada)

Jika perlu environment variables:

1. Di Netlify dashboard, buka **Site settings**
2. Pilih **Build & deploy** → **Environment**
3. Tambahkan variables yang diperlukan

---

## Tips

✅ **Pastikan:**
- Semua file HTML, CSS, JS sudah di folder root
- Tidak ada folder `node_modules` yang tidak perlu
- File `index.html` yang jadi entry point

❌ **Hindari:**
- File `.env` dengan secrets (gunakan environment variables Netlify)
- Folder yang sangat besar (> 100MB)

---

## Domain Custom

Setelah deploy berhasil:

1. Di Netlify dashboard, pilih **Domain management**
2. Klik **Add domain**
3. Ikuti instruksi untuk connect domain Anda
4. Update DNS settings di registrar domain

---

## Support

Dokumentasi Netlify: https://docs.netlify.com
