# اسکریپت ارسال پروژه به GitHub
# این فایل را پس از ایجاد ریپازیتوری در GitHub اجرا کنید

Write-Host "=== ارسال پروژه به GitHub ===" -ForegroundColor Green
Write-Host ""

# بررسی remote فعلی
Write-Host "Remote های فعلی:" -ForegroundColor Yellow
git remote -v
Write-Host ""

# دریافت اطلاعات از کاربر
Write-Host "لطفا اطلاعات زیر را وارد کنید:" -ForegroundColor Cyan
$githubUsername = Read-Host "نام کاربری GitHub شما"
$repoName = Read-Host "نام ریپازیتوری GitHub (مثلاً BlockArcade)"

if (-not $githubUsername -or -not $repoName) {
    Write-Host "❌ خطا: نام کاربری و نام ریپازیتوری الزامی است" -ForegroundColor Red
    exit 1
}

$repoUrl = "https://github.com/$githubUsername/$repoName.git"

Write-Host ""
Write-Host "آیا می‌خواهید remote قبلی (gitsafe-backup) را حذف کنید؟ (y/n)" -ForegroundColor Yellow
$removeOld = Read-Host

if ($removeOld -eq "y" -or $removeOld -eq "Y") {
    git remote remove gitsafe-backup
    Write-Host "✅ Remote قبلی حذف شد" -ForegroundColor Green
}

# اضافه کردن GitHub remote
Write-Host ""
Write-Host "اضافه کردن GitHub remote..." -ForegroundColor Yellow
git remote add origin $repoUrl

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Remote اضافه شد: $repoUrl" -ForegroundColor Green
} else {
    # اگر remote از قبل وجود داشت، آپدیت می‌کنیم
    git remote set-url origin $repoUrl
    Write-Host "✅ Remote آپدیت شد: $repoUrl" -ForegroundColor Green
}

# نمایش دستورات نهایی
Write-Host ""
Write-Host "=== دستورات نهایی ===" -ForegroundColor Green
Write-Host ""
Write-Host "برای ارسال به GitHub، دستور زیر را اجرا کنید:" -ForegroundColor Yellow
Write-Host "  git push -u origin main" -ForegroundColor Cyan
Write-Host ""
Write-Host "⚠️  توجه: GitHub از رمز عبور حساب استفاده نمی‌کند!" -ForegroundColor Red
Write-Host "برای احراز هویت، باید از Personal Access Token استفاده کنید:" -ForegroundColor Yellow
Write-Host "1. به GitHub.com → Settings → Developer settings → Personal access tokens → Tokens (classic)" -ForegroundColor Cyan
Write-Host "2. Generate new token (classic)" -ForegroundColor Cyan
Write-Host "3. دسترسی 'repo' را انتخاب کنید" -ForegroundColor Cyan
Write-Host "4. Token را کپی کرده و هنگام push استفاده کنید" -ForegroundColor Cyan
Write-Host ""

