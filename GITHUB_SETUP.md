# راهنمای ارسال پروژه به GitHub

## مرحله 1: تنظیم Git (اگر قبلا انجام نداده‌اید)

```powershell
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

یا فقط برای این پروژه:
```powershell
git config user.name "Your Name"
git config user.email "your.email@example.com"
```

## مرحله 2: کامیت تغییرات فعلی

```powershell
git commit -m "Update .gitignore and add new assets"
```

## مرحله 3: ایجاد ریپازیتوری در GitHub

1. به [GitHub.com](https://github.com) بروید و وارد حساب خود شوید
2. روی دکمه **"New"** یا **"+"** کلیک کنید
3. یک نام برای ریپازیتوری انتخاب کنید (مثلاً `BlockArcade`)
4. گزینه **Public** یا **Private** را انتخاب کنید
5. **توجه:** گزینه‌های "Initialize with README" را تیک نزنید
6. روی **"Create repository"** کلیک کنید

## مرحله 4: ایجاد Personal Access Token (ضروری!)

⚠️ **مهم:** GitHub دیگر از رمز عبور حساب برای HTTPS استفاده نمی‌کند!

1. به [GitHub.com](https://github.com) بروید و وارد حساب خود شوید
2. روی آیکون پروفایل (بالا سمت راست) → **Settings** کلیک کنید
3. در منوی سمت چپ، به پایین بروید و روی **Developer settings** کلیک کنید
4. روی **Personal access tokens** → **Tokens (classic)** کلیک کنید
5. روی **Generate new token** → **Generate new token (classic)** کلیک کنید
6. یک نام برای token انتخاب کنید (مثلاً "BlockArcade Project")
7. مدت زمان انقضا را انتخاب کنید
8. دسترسی‌های لازم را انتخاب کنید:
   - ✅ **repo** (دسترسی کامل به ریپازیتوری‌ها)
9. روی **Generate token** کلیک کنید
10. **Token را فوراً کپی کنید** (دیگر نمایش داده نمی‌شود!)
11. Token را در جای امنی ذخیره کنید

## مرحله 5: اضافه کردن Remote و Push

پس از ایجاد ریپازیتوری در GitHub:

### روش 1: استفاده از اسکریپت (پیشنهادی)
```powershell
.\push-to-github.ps1
```

### روش 2: دستورات دستی
```powershell
# حذف remote قبلی (اختیاری)
git remote remove gitsafe-backup

# اضافه کردن GitHub remote
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git

# Push به GitHub (از Personal Access Token به عنوان رمز عبور استفاده کنید)
git push -u origin main
```

**هنگام push:**
- Username: نام کاربری GitHub شما
- Password: Personal Access Token که ایجاد کردید

### روش 3: استفاده از SSH (اختیاری)
```powershell
git remote add origin git@github.com:YOUR_USERNAME/REPO_NAME.git
git push -u origin main
```

## نکات مهم:

- ✅ تنظیمات Git انجام شده (نام: Arsenal Club، ایمیل: arsenalclub1886@gmail.com)
- ✅ کامیت تغییرات انجام شده
- ✅ فایل `.env` و فایل‌های حساس در `.gitignore` هستند
- ⚠️ هرگز Personal Access Token را در کد commit نکنید!

## استفاده از GitHub CLI (اختیاری):

```powershell
# نصب GitHub CLI (اگر نصب نشده)
# سپس:
gh auth login
gh repo create BlockArcade --public --source=. --remote=origin --push
```

