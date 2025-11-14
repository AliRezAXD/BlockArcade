# اسکریپت راهنمای ارسال به GitHub
# این فایل را با PowerShell اجرا کنید

Write-Host "=== راهنمای ارسال پروژه به GitHub ===" -ForegroundColor Green
Write-Host ""

# بررسی تنظیمات Git
Write-Host "بررسی تنظیمات Git..." -ForegroundColor Yellow
$gitName = git config user.name
$gitEmail = git config user.email

if (-not $gitName -or -not $gitEmail) {
    Write-Host "⚠️  تنظیمات Git یافت نشد!" -ForegroundColor Red
    Write-Host ""
    Write-Host "لطفا اطلاعات زیر را وارد کنید:" -ForegroundColor Cyan
    $name = Read-Host "نام شما"
    $email = Read-Host "ایمیل GitHub شما"
    
    git config user.name $name
    git config user.email $email
    Write-Host "✅ تنظیمات Git ذخیره شد" -ForegroundColor Green
} else {
    Write-Host "✅ تنظیمات Git:" -ForegroundColor Green
    Write-Host "   نام: $gitName"
    Write-Host "   ایمیل: $gitEmail"
}

Write-Host ""
Write-Host "مرحله بعدی:" -ForegroundColor Yellow
Write-Host "1. به GitHub.com بروید و یک ریپازیتوری جدید ایجاد کنید"
Write-Host "2. سپس دستورات زیر را اجرا کنید:"
Write-Host ""
Write-Host "   git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git" -ForegroundColor Cyan
Write-Host "   git push -u origin main" -ForegroundColor Cyan
Write-Host ""
Write-Host "یا اگر می‌خواهید remote فعلی (gitsafe-backup) را حذف کنید:" -ForegroundColor Yellow
Write-Host "   git remote remove gitsafe-backup" -ForegroundColor Cyan
Write-Host ""

