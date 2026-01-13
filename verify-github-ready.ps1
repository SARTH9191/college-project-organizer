# GitHub Upload Verification Script
# Run this before uploading to GitHub

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  COLLEGE PROJECT ORGANIZER" -ForegroundColor Cyan
Write-Host "  GitHub Upload Verification" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

$issues = @()
$warnings = @()
$success = $true

# Check 1: .env file
Write-Host "Checking for sensitive files..." -ForegroundColor Yellow
if (Test-Path ".env") {
    $issues += "❌ .env file found - This should NOT be committed!"
    $success = $false
} else {
    Write-Host "✅ No .env file (good)" -ForegroundColor Green
}

# Check 2: .env.example exists
if (Test-Path ".env.example") {
    Write-Host "✅ .env.example template exists" -ForegroundColor Green
} else {
    $warnings += "⚠️ .env.example template not found"
}

# Check 3: .gitignore exists
if (Test-Path ".gitignore") {
    Write-Host "✅ .gitignore exists" -ForegroundColor Green
    
    # Check if important entries are in .gitignore
    $gitignoreContent = Get-Content ".gitignore" -Raw
    
    if ($gitignoreContent -match "node_modules") {
        Write-Host "  ✅ node_modules/ is ignored" -ForegroundColor Green
    } else {
        $issues += "❌ node_modules/ not in .gitignore"
        $success = $false
    }
    
    if ($gitignoreContent -match "\.env") {
        Write-Host "  ✅ .env is ignored" -ForegroundColor Green
    } else {
        $issues += "❌ .env not in .gitignore"
        $success = $false
    }
    
    if ($gitignoreContent -match "uploads") {
        Write-Host "  ✅ uploads/ is ignored" -ForegroundColor Green
    } else {
        $warnings += "⚠️ uploads/ not in .gitignore"
    }
} else {
    $issues += "❌ .gitignore not found"
    $success = $false
}

# Check 4: Required documentation
Write-Host "`nChecking documentation..." -ForegroundColor Yellow
$requiredDocs = @("README.md", "LICENSE", "CONTRIBUTING.md", "package.json")

foreach ($doc in $requiredDocs) {
    if (Test-Path $doc) {
        Write-Host "✅ $doc exists" -ForegroundColor Green
    } else {
        $warnings += "⚠️ $doc not found"
    }
}

# Check 5: New documentation created
$newDocs = @("SECURITY.md", "CHANGELOG.md", "DEPLOYMENT.md", "GITHUB_SETUP.md", "CODE_OF_CONDUCT.md")
$foundNewDocs = 0

foreach ($doc in $newDocs) {
    if (Test-Path $doc) {
        $foundNewDocs++
    }
}

Write-Host "✅ Found $foundNewDocs/$($newDocs.Count) new documentation files" -ForegroundColor Green

# Check 6: GitHub templates
if (Test-Path ".github\workflows\ci.yml") {
    Write-Host "✅ CI/CD workflow configured" -ForegroundColor Green
} else {
    $warnings += "⚠️ CI/CD workflow not found"
}

if (Test-Path ".github\ISSUE_TEMPLATE") {
    Write-Host "✅ Issue templates configured" -ForegroundColor Green
} else {
    $warnings += "⚠️ Issue templates not found"
}

# Check 7: package.json validation
if (Test-Path "package.json") {
    try {
        $packageJson = Get-Content "package.json" -Raw | ConvertFrom-Json
        
        if ($packageJson.name) {
            Write-Host "✅ Package name: $($packageJson.name)" -ForegroundColor Green
        }
        
        if ($packageJson.version) {
            Write-Host "✅ Version: $($packageJson.version)" -ForegroundColor Green
        }
        
        if ($packageJson.license) {
            Write-Host "✅ License: $($packageJson.license)" -ForegroundColor Green
        }
        
        if ($packageJson.repository -and $packageJson.repository -match "YOUR_USERNAME") {
            $warnings += "⚠️ Update YOUR_USERNAME in package.json repository URL"
        }
    } catch {
        $issues += "❌ Invalid package.json format"
        $success = $false
    }
}

# Check 8: File size check
Write-Host "`nChecking for large files (>50MB)..." -ForegroundColor Yellow
$largeFiles = Get-ChildItem -Recurse -File | Where-Object { 
    $_.Length -gt 50MB -and $_.FullName -notmatch "node_modules"
}

if ($largeFiles.Count -gt 0) {
    foreach ($file in $largeFiles) {
        $sizeMB = [math]::Round($file.Length / 1MB, 2)
        $issues += "❌ Large file: $($file.Name) ($sizeMB MB) - GitHub has 100MB limit"
        $success = $false
    }
} else {
    Write-Host "✅ No large files found" -ForegroundColor Green
}

# Check 9: node_modules check
if (Test-Path "node_modules") {
    $warnings += "⚠️ node_modules/ folder exists - ensure it's in .gitignore before committing"
} else {
    Write-Host "✅ node_modules/ not present" -ForegroundColor Green
}

# Summary
Write-Host "`n============================================" -ForegroundColor Cyan
Write-Host "  VERIFICATION SUMMARY" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan

if ($issues.Count -eq 0 -and $warnings.Count -eq 0) {
    Write-Host "`n🎉 ALL CHECKS PASSED!" -ForegroundColor Green
    Write-Host "Your project is ready for GitHub upload!" -ForegroundColor Green
    Write-Host "`nNext steps:" -ForegroundColor Cyan
    Write-Host "1. Review GITHUB_SETUP.md for upload instructions" -ForegroundColor White
    Write-Host "2. Complete GITHUB_CHECKLIST.md" -ForegroundColor White
    Write-Host "3. Run: git init" -ForegroundColor White
    Write-Host "4. Run: git add ." -ForegroundColor White
    Write-Host "5. Run: git commit -m 'feat: initial commit'" -ForegroundColor White
} else {
    if ($issues.Count -gt 0) {
        Write-Host "`n❌ CRITICAL ISSUES FOUND:" -ForegroundColor Red
        foreach ($issue in $issues) {
            Write-Host "  $issue" -ForegroundColor Red
        }
    }
    
    if ($warnings.Count -gt 0) {
        Write-Host "`n⚠️ WARNINGS:" -ForegroundColor Yellow
        foreach ($warning in $warnings) {
            Write-Host "  $warning" -ForegroundColor Yellow
        }
    }
    
    if ($issues.Count -gt 0) {
        Write-Host "`n❌ Please fix critical issues before uploading!" -ForegroundColor Red
        $success = $false
    } else {
        Write-Host "`n✅ Ready to upload (but review warnings)" -ForegroundColor Green
    }
}

Write-Host "`n============================================" -ForegroundColor Cyan
Write-Host ""

# Return exit code
if ($success) {
    exit 0
} else {
    exit 1
}
