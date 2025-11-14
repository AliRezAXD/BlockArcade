# 🚀 راهنمای سریع - ارسال به GitHub

## 3 مرحله ساده:

### 1️⃣ ایجاد ریپازیتوری در GitHub
- به [github.com](https://github.com) بروید
- روی **"+"** → **"New repository"** کلیک کنید
- نام ریپازیتوری را وارد کنید (مثلاً: `BlockArcade`)
- **"Create repository"** را کلیک کنید

### 2️⃣ ایجاد Token
- GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
- **"Generate new token (classic)"**
- دسترسی **"repo"** را انتخاب کنید
- Token را کپی کنید (فقط یکبار نمایش داده می‌شود!)

### 3️⃣ Push کردن
در PowerShell در پوشه پروژه:

```powershell
# اضافه کردن remote (نام کاربری و نام ریپازیتوری را جایگزین کنید)
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git

# Push کردن
git push -u origin main
```

**هنگام push:**
- Username: نام کاربری GitHub
- Password: Token که ایجاد کردید

---

📖 برای راهنمای کامل، فایل `README_FA.md` را بخوانید.

