# Script to fix Git authentication issues
Write-Host "Clearing Git credentials..." -ForegroundColor Yellow

# Clear Windows Credential Manager cache for GitHub
cmdkey /list | Select-String -Pattern "github" | ForEach-Object {
    if ($_ -match "target:(.+)") {
        $target = $matches[1]
        Write-Host "Removing credential: $target" -ForegroundColor Cyan
        cmdkey /delete:$target
    }
}

Write-Host "`nGit credentials cleared!" -ForegroundColor Green
Write-Host "`nNext steps:" -ForegroundColor Yellow
Write-Host "1. Make sure you have a Personal Access Token for GitHub" -ForegroundColor White
Write-Host "2. Run: git push -u origin main" -ForegroundColor White
Write-Host "3. When prompted:" -ForegroundColor White
Write-Host "   - Username: srujanmadala" -ForegroundColor Cyan
Write-Host "   - Password: [Your Personal Access Token]" -ForegroundColor Cyan

