[CmdletBinding()]
param([ValidateSet('menu','demo','local','deploy','check')][string]$Mode='menu')
$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
$Root=(Resolve-Path ..\..).Path
$env:WRANGLER_SEND_METRICS='false'
$env:NO_COLOR='1'
function Confirm-AskCommand {
    if ($LASTEXITCODE -ne 0) { throw "Command failed with exit code $LASTEXITCODE. Setup stopped." }
}
function Ensure-AskModules {
    if (-not (Test-Path 'node_modules\jose\package.json')) {
        npm.cmd ci --omit=dev --no-audit --no-fund
        Confirm-AskCommand
    }
}
function Read-AskKey {
    $secret = Read-Host 'Paste your DeepSeek API key (hidden, this session only)' -AsSecureString
    $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)
    try {
        $value = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr).Trim()
        if ($value -notmatch '^sk-[A-Za-z0-9_-]{12,}$') { throw 'Expected a DeepSeek API key starting with sk-.' }
        return $value
    } finally {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
        $secret.Dispose()
    }
}
function Start-AskPreview {
    Ensure-AskModules
    if (-not (Test-Path "$Root\.tutor-preview\index.html")) {
        Push-Location -LiteralPath $Root
        try {
            if (-not (Test-Path 'node_modules\.bin\astro.cmd')) { npm.cmd ci; Confirm-AskCommand }
            $env:GITHUB_PAGES='true'
            $env:PUBLIC_TUTOR_API='https://worker.invalid'
            npm.cmd run build -- --outDir .tutor-preview
            Confirm-AskCommand
        } finally { Pop-Location }
    }
    if ($Mode -eq 'local') {
        Write-Host 'A real question will use your DeepSeek balance. Local mode has no billing or cloud sign-in.'
        try {
            if (-not $env:DEEPSEEK_API_KEY) { $env:DEEPSEEK_API_KEY = Read-AskKey }
            node.exe --experimental-strip-types preview.mjs --deepseek --open
            Confirm-AskCommand
        } finally { Remove-Item -LiteralPath Env:DEEPSEEK_API_KEY -ErrorAction SilentlyContinue }
    } else {
        node.exe --experimental-strip-types preview.mjs --open
        Confirm-AskCommand
    }
}
function Publish-AskWorker {
    Write-Host 'This deploys parabol-in2064-tutor to your Cloudflare account, creates a D1 database if needed, and sets a DeepSeek secret.'
    Write-Host 'Public endpoint. Verified Google accounts only. 100 calls per Berlin day by default. Free calls stop at 60. Polar sales are off by default.'
    if ((Read-Host 'Type DEPLOY to proceed') -cne 'DEPLOY') { return }
    if (-not (Test-Path 'node_modules\.bin\wrangler.cmd')) {
        npm.cmd ci --include=dev --no-audit --no-fund
        Confirm-AskCommand
    }
    $wrangler = Join-Path $PSScriptRoot 'node_modules\.bin\wrangler.cmd'
    npm.cmd test
    Confirm-AskCommand
    & $wrangler whoami --json *> $null
    if ($LASTEXITCODE -ne 0) { & $wrangler login; Confirm-AskCommand }
    $databases = & $wrangler d1 list --json
    Confirm-AskCommand
    $database = ($databases | Out-String | ConvertFrom-Json) | Where-Object { $_.name -eq 'parabol-tutor' }
    if (-not $database) {
        & $wrangler d1 create parabol-tutor --update-config=false
        Confirm-AskCommand
        $databases = & $wrangler d1 list --json
        Confirm-AskCommand
        $database = ($databases | Out-String | ConvertFrom-Json) | Where-Object { $_.name -eq 'parabol-tutor' }
    }
    $id = [string]$database.uuid
    if ($id -notmatch '^[0-9a-f-]{36}$') { throw 'Unable to identify the D1 database.' }
    $cfg = Join-Path $PSScriptRoot '.local-deploy.toml'
    $template = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'wrangler.toml'))
    [IO.File]::WriteAllText($cfg,$template.Replace('REPLACE_WITH_D1_ID',$id),[Text.UTF8Encoding]::new($false))
    & $wrangler d1 execute parabol-tutor --config $cfg --remote --file schema.sql --yes
    Confirm-AskCommand
    & $wrangler deploy --config $cfg --keep-vars
    Confirm-AskCommand
    Write-Host 'Set the secret in the hidden Wrangler prompt. Do not enter the key into GitHub or chat.'
    & $wrangler secret put DEEPSEEK_API_KEY --config $cfg
    Confirm-AskCommand
    if ($template -match '(?m)^POLAR_ENV\s*=') {
        Write-Host 'Enter the Polar organization token for the configured environment in the hidden prompt.'
        & $wrangler secret put POLAR_TOKEN --config $cfg
        Confirm-AskCommand
    }
    Write-Host 'The Worker is deployed. Set PUBLIC_TUTOR_API in GitHub Actions variables to the printed HTTPS Worker origin, then rebuild Pages with the updated frontend.'
    Write-Host 'https://github.com/parabol-tum/in2064/settings/variables/actions'
}
if (-not (Get-Command node.exe -ErrorAction SilentlyContinue)) { throw 'Install Node.js 24 LTS first.' }
$major=[int](node.exe -p "process.versions.node.split('.')[0]")
if ($major -lt 24) { throw 'Please use Node.js 24 or newer.' }
if ($Mode -eq 'menu') {
    Write-Host 'Parabol Ask AI'
    Write-Host '1   Try the tutor and simulate checkout, no API key or payment'
    Write-Host '2   Try your DeepSeek key on this computer, one answer per local session'
    Write-Host '3   Deploy the Worker to Cloudflare with Google sign-in'
    $choice=Read-Host 'Enter choice (default 1)'
    $Mode = switch ($choice) { '2' {'local'} '3' {'deploy'} default {'demo'} }
}
switch ($Mode) {
    'deploy' { Publish-AskWorker }
    'check' { Ensure-AskModules; npm.cmd test; Confirm-AskCommand }
    default { Start-AskPreview }
}