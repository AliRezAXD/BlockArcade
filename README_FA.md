# راهنمای ارسال پروژه به GitHub - گام به گام

## ✅ کارهای انجام شده
- تنظیمات Git انجام شده (نام: Arsenal Club، ایمیل: arsenalclub1886@gmail.com)
- تمام فایل‌ها commit شده‌اند
- فایل‌های حساس در `.gitignore` قرار دارند

---

## 📋 مراحل ارسال به GitHub

### مرحله 1: ایجاد ریپازیتوری در GitHub

1. به سایت [GitHub.com](https://github.com) بروید
2. با حساب خود وارد شوید (arsenalclub1886@gmail.com)
3. روی علامت **"+"** در بالای صفحه کلیک کنید
4. گزینه **"New repository"** را انتخاب کنید
5. یک نام برای ریپازیتوری وارد کنید (مثلاً: `BlockArcade`)
6. توضیحات اختیاری است (می‌توانید خالی بگذارید)
7. **Public** یا **Private** را انتخاب کنید
8. ⚠️ **مهم:** گزینه‌های زیر را **تیک نزنید:**
   - ❌ Add a README file
   - ❌ Add .gitignore
   - ❌ Choose a license
9. روی دکمه **"Create repository"** کلیک کنید

---

### مرحله 2: ایجاد Personal Access Token

⚠️ **مهم:** GitHub دیگر از رمز عبور حساب استفاده نمی‌کند! باید Token ایجاد کنید.

1. در GitHub، روی آیکون **پروفایل خود** (بالا سمت راست) کلیک کنید
2. گزینه **"Settings"** را انتخاب کنید
3. در منوی سمت چپ، به پایین بروید
4. روی **"Developer settings"** کلیک کنید
5. روی **"Personal access tokens"** کلیک کنید
6. روی **"Tokens (classic)"** کلیک کنید
7. روی دکمه **"Generate new token"** کلیک کنید
8. گزینه **"Generate new token (classic)"** را انتخاب کنید
9. در قسمت **"Note"** یک نام وارد کنید (مثلاً: `BlockArcade Project`)
10. مدت زمان انقضا را انتخاب کنید (مثلاً: 90 days یا No expiration)
11. در قسمت **"Select scopes"**، دسترسی **"repo"** را انتخاب کنید:
    - ✅ **repo** (دسترسی کامل به ریپازیتوری‌ها)
      - ✅ repo:status
      - ✅ repo_deployment
      - ✅ public_repo
      - ✅ repo:invite
      - ✅ security_events
12. به پایین بروید و روی **"Generate token"** کلیک کنید
13. ⚠️ **Token را فوراً کپی کنید!** (دیگر نمایش داده نمی‌شود)
14. Token را در جای امنی ذخیره کنید (مثلاً در Notepad)

---

### مرحله 3: اتصال پروژه به GitHub و ارسال

پس از ایجاد ریپازیتوری در GitHub، دستورات زیر را در PowerShell اجرا کنید:

#### گام 1: باز کردن PowerShell در پوشه پروژه

1. در File Explorer به پوشه پروژه بروید:
   ```
   C:\Users\lordmori\Desktop\carv\New folder\BlockArcade
   ```
2. در نوار آدرس، `powershell` را تایپ کنید و Enter بزنید
   یا
   Shift + Right Click → "Open PowerShell window here"

#### گام 2: حذف remote قبلی (اختیاری)

اگر می‌خواهید remote قبلی را حذف کنید:
```powershell
git remote remove gitsafe-backup
```

#### گام 3: اضافه کردن GitHub remote

دستور زیر را اجرا کنید (نام کاربری و نام ریپازیتوری را جایگزین کنید):
```powershell
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git
```

**مثال:**
```powershell
git remote add origin https://github.com/arsenalclub1886/BlockArcade.git
```

#### گام 4: بررسی remote

برای بررسی اینکه remote درست اضافه شده:
```powershell
git remote -v
```

باید خروجی شبیه این را ببینید:
```
origin  https://github.com/YOUR_USERNAME/REPO_NAME.git (fetch)
origin  https://github.com/YOUR_USERNAME/REPO_NAME.git (push)
```

#### گام 5: Push کردن به GitHub

دستور زیر را اجرا کنید:
```powershell
git push -u origin main
```

هنگامی که از شما نام کاربری و رمز عبور خواسته شد:
- **Username:** نام کاربری GitHub شما (نه ایمیل!)
- **Password:** Personal Access Token که در مرحله 2 ایجاد کردید

**نکته:** هنگام وارد کردن Password، ممکن است چیزی نمایش داده نشود - این طبیعی است، فقط تایپ کنید و Enter بزنید.

---

## ✅ بررسی موفقیت

پس از push موفق، باید پیام زیر را ببینید:
```
Enumerating objects: X, done.
Counting objects: 100% (X/X), done.
Delta compression using up to X threads
Compressing objects: 100% (X/X), done.
Writing objects: 100% (X/X), done.
To https://github.com/YOUR_USERNAME/REPO_NAME.git
 * [new branch]      main -> main
Branch 'main' set up to track remote branch 'main' from 'origin'.
```

حالا به صفحه ریپازیتوری در GitHub بروید و تمام فایل‌های پروژه را خواهید دید!

---

## 🔧 عیب‌یابی

### خطا: "remote origin already exists"
```powershell
git remote set-url origin https://github.com/YOUR_USERNAME/REPO_NAME.git
```

### خطا: "Authentication failed"
- مطمئن شوید که از Personal Access Token استفاده می‌کنید (نه رمز عبور حساب)
- مطمئن شوید که Token دارای دسترسی `repo` است
- Token جدید ایجاد کنید و دوباره امتحان کنید

### خطا: "Repository not found"
- مطمئن شوید که نام کاربری و نام ریپازیتوری را درست وارد کرده‌اید
- مطمئن شوید که ریپازیتوری در GitHub ایجاد شده است

---

## 📝 دستورات خلاصه

```powershell
# حذف remote قبلی (اختیاری)
git remote remove gitsafe-backup

# اضافه کردن GitHub remote
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git

# بررسی remote
git remote -v

# Push به GitHub
git push -u origin main
```

---

## 🎉 موفق باشید!

پس از انجام این مراحل، پروژه شما در GitHub خواهد بود و می‌توانید:
- از هرجا به آن دسترسی داشته باشید
- با دیگران به اشتراک بگذارید
- تغییرات را track کنید
- و خیلی کارهای دیگر!

اگر مشکلی پیش آمد، فایل `GITHUB_SETUP.md` را هم بررسی کنید.

