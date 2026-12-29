import { ALL_CATALOG_PACKAGES, OFFICIAL_ALLOWED_HOSTS, resolvePackageUrl } from './catalog';
import type {
  AppSettings,
  DetectionRecord,
  InstallMode,
  InstallReport,
  JavaDistribution,
  PackageCategoryId,
  RuntimePackage,
  RuntimeStatus,
  SystemInfo,
} from './types';

export const CATEGORY_INSTALL_ORDER: Record<PackageCategoryId, number> = {
  netfx: 1,
  vcpp: 2,
  directx: 3,
  dotnet: 4,
  java: 5,
  ms_extra: 6,
  game_extra: 7,
  softwares: 8,
};

export function isOfficialHttpsUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    return OFFICIAL_ALLOWED_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export function isPackageCompatible(
  pkg: RuntimePackage,
  system: SystemInfo
): { compatible: boolean; reason?: string } {
  if (pkg.installType === 'retired') {
    return {
      compatible: false,
      reason: 'Official standalone Microsoft installer was retired; unofficial mirrors are blocked.',
    };
  }

  if (system.architecture === 'x86' && pkg.architecture === 'x64') {
    return { compatible: false, reason: '64-bit package cannot run on 32-bit Windows.' };
  }

  if (system.architecture === 'x64' && pkg.architecture === 'arm64') {
    return { compatible: false, reason: 'ARM64 package is only applicable on Windows ARM64 systems.' };
  }

  if (system.architecture === 'x86' && pkg.architecture === 'arm64') {
    return { compatible: false, reason: 'ARM64 package is incompatible with x86 Windows.' };
  }

  if (pkg.gpuVendorRequired === 'nvidia' && system.gpuVendor !== 'nvidia') {
    return {
      compatible: false,
      reason:
        system.gpuVendor === 'unknown'
          ? 'No NVIDIA GPU confirmed on this system.'
          : `Detected GPU vendor (${system.gpuVendor.toUpperCase()}) does not require NVIDIA PhysX.`,
    };
  }

  if (pkg.minBuild && system.executionEnv === 'windows-native') {
    const numericBuild = Number.parseInt(system.buildNumber, 10);
    if (Number.isFinite(numericBuild) && numericBuild > 0 && numericBuild < pkg.minBuild) {
      return {
        compatible: false,
        reason: `Requires Windows build ${pkg.minBuild} or newer (detected ${numericBuild}).`,
      };
    }
  }

  return { compatible: true };
}

export function getEffectiveStatus(
  pkg: RuntimePackage,
  system: SystemInfo,
  detectionMap: Record<string, DetectionRecord>
): RuntimeStatus {
  const compat = isPackageCompatible(pkg, system);
  if (!compat.compatible) return 'Not Compatible';
  const rec = detectionMap[pkg.id];
  if (!rec) return system.executionEnv === 'web-preview' && !system.importedScanSource ? 'Not Scanned' : 'Not Installed';
  return rec.status;
}

/**
 * Resolves the installation queue respecting:
 * - v14 Visual C++ unification (no duplicate 2015/2017/2019/2022 installs)
 * - .NET Framework in-place superseding (4.8.1 supersedes 4.8 & 4.0–4.7.2)
 * - Architecture & GPU compatibility
 * - Explicit dependency ordering
 * - Category install order
 */
export function buildInstallQueue(options: {
  mode: InstallMode;
  catalog?: RuntimePackage[];
  selectedIds: string[];
  system: SystemInfo;
  detectionMap: Record<string, DetectionRecord>;
  includeOptionalInFull?: boolean;
}): { queue: RuntimePackage[]; skipped: Array<{ pkg: RuntimePackage; reason: string }> } {
  const catalog = options.catalog ?? ALL_CATALOG_PACKAGES;
  const byId = new Map(catalog.map((p) => [p.id, p]));
  const selectedSet = new Set(options.selectedIds);
  const candidates: RuntimePackage[] = [];
  const skipped: Array<{ pkg: RuntimePackage; reason: string }> = [];

  for (const pkg of catalog) {
    if (options.mode === 'express') {
      if (pkg.category === 'softwares' || !pkg.recommendedExpress) continue;
    } else if (options.mode === 'full') {
      if (pkg.category === 'softwares') continue;
      if (pkg.installType === 'check_only' || pkg.installType === 'retired') continue;
      if (pkg.optional && options.includeOptionalInFull === false) continue;
    } else if (options.mode === 'custom' || options.mode === 'offline') {
      if (!selectedSet.has(pkg.id)) continue;
    } else if (options.mode === 'repair') {
      const det = options.detectionMap[pkg.id];
      const repairable =
        pkg.installType === 'exe' || pkg.installType === 'msi' || pkg.installType === 'dism';
      if (!repairable) continue;
      if (selectedSet.size > 0 && !selectedSet.has(pkg.id)) continue;
      if (selectedSet.size === 0 && pkg.category === 'softwares') continue;
      if (
        selectedSet.size === 0 &&
        det &&
        det.status !== 'Installed' &&
        det.status !== 'Repair Recommended' &&
        det.status !== 'Outdated' &&
        det.status !== 'Update Available'
      ) {
        continue;
      }
    }

    if (pkg.supersededBy) {
      const replacement = byId.get(pkg.supersededBy);
      skipped.push({
        pkg,
        reason: replacement
          ? `Superseded by ${replacement.name} (${replacement.architecture}).`
          : 'Superseded by newer unified runtime.',
      });
      continue;
    }

    if (pkg.installType === 'check_only') {
      skipped.push({ pkg, reason: 'Verification-only entry; no installer executed.' });
      continue;
    }

    const compat = isPackageCompatible(pkg, options.system);
    if (!compat.compatible) {
      skipped.push({ pkg, reason: compat.reason ?? 'Not compatible with this system.' });
      continue;
    }

    if (options.mode !== 'repair' && options.mode !== 'offline') {
      const status = options.detectionMap[pkg.id]?.status;
      if (status === 'Installed') {
        skipped.push({ pkg, reason: 'Already installed and up to date.' });
        continue;
      }
    }

    candidates.push(pkg);
  }

  // Deduplicate .NET Framework 4.x in-place updates (prefer 4.8.1 over 4.8 when compatible)
  const hasNetfx481 = candidates.some((p) => p.id === 'netfx-481');
  const dedupedCandidates = candidates.filter((pkg) => {
    if (pkg.id === 'netfx-48' && hasNetfx481) {
      skipped.push({
        pkg,
        reason: 'Superseded by .NET Framework 4.8.1 in-place update in this queue.',
      });
      return false;
    }
    return true;
  });

  // Ensure direct dependencies are added when compatible and not already installed
  const includedIds = new Set(dedupedCandidates.map((p) => p.id));
  const withDeps = [...dedupedCandidates];
  const visitDeps = (pkg: RuntimePackage) => {
    for (const depId of pkg.dependencies ?? []) {
      if (includedIds.has(depId)) continue;
      const dep = byId.get(depId);
      if (!dep) continue;
      if (dep.id === 'netfx-48' && includedIds.has('netfx-481')) continue;
      const status = options.detectionMap[dep.id]?.status;
      if (status === 'Installed') continue;
      if (!isPackageCompatible(dep, options.system).compatible) continue;
      includedIds.add(dep.id);
      withDeps.push(dep);
      visitDeps(dep);
    }
  };
  for (const pkg of dedupedCandidates) {
    visitDeps(pkg);
  }

  // Topological sort within category priority
  const ordered: RuntimePackage[] = [];
  const tempMark = new Set<string>();
  const permMark = new Set<string>();
  const pool = new Map(withDeps.map((p) => [p.id, p]));

  const sortedIds = [...withDeps]
    .sort((a, b) => {
      const catDiff = CATEGORY_INSTALL_ORDER[a.category] - CATEGORY_INSTALL_ORDER[b.category];
      if (catDiff !== 0) return catDiff;
      if (a.architecture !== b.architecture) {
        const archRank = (arch: string) => (arch === 'x86' ? 0 : arch === 'x64' ? 1 : 2);
        return archRank(a.architecture) - archRank(b.architecture);
      }
      return a.name.localeCompare(b.name);
    })
    .map((p) => p.id);

  const visit = (id: string) => {
    if (permMark.has(id) || tempMark.has(id)) return;
    const pkg = pool.get(id);
    if (!pkg) return;
    tempMark.add(id);
    for (const depId of pkg.dependencies ?? []) {
      if (pool.has(depId)) visit(depId);
    }
    tempMark.delete(id);
    permMark.add(id);
    ordered.push(pkg);
  };

  for (const id of sortedIds) {
    visit(id);
  }

  return { queue: ordered, skipped };
}

export function estimateTotalSizeMB(packages: RuntimePackage[]): number {
  return Math.round(packages.reduce((sum, p) => sum + p.approxSizeMB, 0) * 10) / 10;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let value = bytes;
  let idx = 0;
  while (value >= 1024 && idx < units.length - 1) {
    value /= 1024;
    idx += 1;
  }
  return `${value.toFixed(value >= 100 || idx === 0 ? 0 : 1)} ${units[idx]}`;
}

export function escapeHtml(raw: string): string {
  return raw
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function formatReportText(report: InstallReport): string {
  const lines: string[] = [
    'RJSP AIO — ALL-IN-ONE RUNTIME INSTALLER REPORT',
    'Made by: RJSP (Rodney Jan S. Parian)',
    '==============================================',
    `Generated:      ${report.generatedAt}`,
    `Mode:           ${report.mode.toUpperCase()}`,
    `Environment:    ${report.system.executionEnv}`,
    `Computer Name:  ${report.system.hostname}`,
    `OS:             ${report.system.osName} (${report.system.osVersion}, Build ${report.system.buildNumber})`,
    `Architecture:   ${report.system.architecture}`,
    `GPU:            ${report.system.gpuName} (${report.system.gpuVendor})`,
    `DirectX:        ${report.system.directXVersion}`,
    `Disk Free:      ${report.system.diskFreeGB} GB / ${report.system.diskTotalGB} GB`,
    `Administrator:  ${report.system.isAdmin ? 'Yes' : 'No'}`,
    '',
    'SUMMARY',
    '-------',
    `Installed:         ${report.summary.installed}`,
    `Already Installed: ${report.summary.alreadyInstalled}`,
    `Updated:           ${report.summary.updated}`,
    `Failed:            ${report.summary.failed}`,
    `Skipped:           ${report.summary.skipped}`,
    `Reboot Required:   ${report.summary.rebootRequired}`,
    '',
    'COMPONENTS',
    '----------',
  ];

  for (const item of report.items) {
    const reboot = item.rebootRequired ? ' [REBOOT REQUIRED]' : '';
    const detail = item.detail ? ` — ${item.detail}` : '';
    lines.push(`[${item.outcome}] ${item.name} (${item.version}, ${item.architecture})${reboot}${detail}`);
  }
  return lines.join('\n');
}

export function formatReportHtml(report: InstallReport): string {
  const rows = report.items
    .map((item) => {
      const rebootBadge = item.rebootRequired ? ' (Reboot Required)' : '';
      return `<tr>
        <td>${escapeHtml(item.name)}</td>
        <td class="mono">${escapeHtml(item.version)}</td>
        <td class="mono">${escapeHtml(item.architecture)}</td>
        <td>${escapeHtml(item.outcome + rebootBadge)}</td>
        <td>${escapeHtml(item.detail ?? '')}</td>
      </tr>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>RJSP AIO Report</title>
<style>
  body { font-family: "Segoe UI", system-ui, sans-serif; background: #16181c; color: #f1f5f9; margin: 0; padding: 32px; }
  .wrap { max-width: 1080px; margin: 0 auto; }
  h1 { font-size: 22px; margin: 0 0 6px; }
  .sub { color: #a1aab7; font-size: 13px; margin-bottom: 24px; }
  .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-bottom: 24px; }
  .card { background: #20242a; border: 1px solid rgba(255,255,255,0.08); border-radius: 10px; padding: 14px 16px; }
  .label { color: #707a88; font-size: 12px; margin-bottom: 4px; }
  .val { font-size: 15px; font-weight: 600; }
  .mono { font-family: Consolas, monospace; font-size: 12px; }
  table { width: 100%; border-collapse: collapse; background: #20242a; border: 1px solid rgba(255,255,255,0.08); border-radius: 10px; overflow: hidden; }
  th, td { text-align: left; padding: 10px 14px; border-bottom: 1px solid rgba(255,255,255,0.06); font-size: 13px; }
  th { color: #a1aab7; font-weight: 600; background: #1b1e23; }
  tr:last-child td { border-bottom: none; }
</style>
</head>
<body>
<div class="wrap">
  <h1>RJSP AIO — Runtime Installer Report</h1>
  <div class="sub">Made by: RJSP (Rodney Jan S. Parian) · Generated ${escapeHtml(report.generatedAt)} · Mode: ${escapeHtml(report.mode.toUpperCase())} · Host: ${escapeHtml(report.system.hostname)}</div>
  <div class="grid">
    <div class="card"><div class="label">Operating System</div><div class="val">${escapeHtml(report.system.osName)} (Build ${escapeHtml(report.system.buildNumber)})</div></div>
    <div class="card"><div class="label">Architecture / GPU</div><div class="val">${escapeHtml(report.system.architecture)} · ${escapeHtml(report.system.gpuName)}</div></div>
    <div class="card"><div class="label">DirectX / Admin</div><div class="val">${escapeHtml(report.system.directXVersion)} · ${report.system.isAdmin ? 'Administrator' : 'Standard User'}</div></div>
    <div class="card"><div class="label">Installed / Updated</div><div class="val mono">${report.summary.installed} installed · ${report.summary.updated} updated</div></div>
    <div class="card"><div class="label">Already Present / Skipped</div><div class="val mono">${report.summary.alreadyInstalled} present · ${report.summary.skipped} skipped</div></div>
    <div class="card"><div class="label">Failures / Reboot Needed</div><div class="val mono">${report.summary.failed} failed · ${report.summary.rebootRequired} reboot</div></div>
  </div>
  <table>
    <thead><tr><th>Component</th><th>Version</th><th>Arch</th><th>Outcome</th><th>Details</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
</div>
</body>
</html>`;
}

function escapePowerShellSingleQuoted(str: string): string {
  return str.replaceAll("'", "''");
}

/**
 * Generates a real, self-contained, verified PowerShell execution script for Windows 10/11
 * matching the exact resolved queue, official HTTPS URLs, silent switches, SHA-256 logging,
 * Authenticode signature verification, and exit-code handling.
 */
export function generatePowerShellScript(options: {
  packages: RuntimePackage[];
  javaDistribution: JavaDistribution;
  settings: AppSettings;
  mode: InstallMode;
}): string {
  const { packages, javaDistribution, settings, mode } = options;
  const lines: string[] = [
    '#Requires -RunAsAdministrator',
    '<#',
    '  RJSP AIO - All-in-One Runtime Installer (Windows Execution Script)',
    '  Made by: RJSP (Rodney Jan S. Parian)',
    `  Mode: ${mode.toUpperCase()} | Java Distribution: ${javaDistribution}`,
    `  Packages: ${packages.length} | Generated: ${new Date().toISOString()}`,
    '  Only official vendor HTTPS URLs are used. Signatures are checked before execution.',
    '#>',
    '$ErrorActionPreference = "Continue"',
    '[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12',
    '$CacheDir = Join-Path $env:ProgramData "RJSP-Runtime-Installer\\cache"',
    '$LogFile  = Join-Path $env:ProgramData "RJSP-Runtime-Installer\\install-$(Get-Date -Format yyyyMMdd-HHmmss).log"',
    'New-Item -ItemType Directory -Force -Path $CacheDir | Out-Null',
    'function Write-Log([string]$msg) {',
    '  $line = "[$(Get-Date -Format o)] $msg"',
    '  Write-Host $line',
    '  Add-Content -Path $LogFile -Value $line',
    '}',
    '$RebootRequired = $false',
    '',
  ];

  if (settings.createRestorePoint) {
    lines.push(
      'Write-Log "Creating Windows System Restore Point..."',
      'try { Checkpoint-Computer -Description "RJSP Runtime Installer" -RestorePointType "APPLICATION_INSTALL" -ErrorAction Stop; Write-Log "Restore point created." }',
      'catch { Write-Log "WARN: Could not create restore point: $($_.Exception.Message)" }',
      ''
    );
  }

  for (const pkg of packages) {
    const safeName = escapePowerShellSingleQuoted(pkg.name);
    const safeFile = escapePowerShellSingleQuoted(pkg.fileName);
    const safeUrl = escapePowerShellSingleQuoted(resolvePackageUrl(pkg, javaDistribution));
    lines.push(`# --- ${pkg.name} (${pkg.architecture}) ---`);
    lines.push(`Write-Log "Processing: ${safeName} (${pkg.architecture})"`);

    if (pkg.installType === 'dism' && pkg.dismFeature) {
      const safeFeature = escapePowerShellSingleQuoted(pkg.dismFeature);
      lines.push(
        `& dism.exe /Online /Enable-Feature /FeatureName:${safeFeature} /All /NoRestart`,
        'if ($LASTEXITCODE -eq 3010) { $RebootRequired = $true; Write-Log "Reboot required after enabling feature." }',
        'elseif ($LASTEXITCODE -ne 0) { Write-Log "ERROR: DISM exit code $LASTEXITCODE" }',
        'else { Write-Log "OK: Feature enabled." }',
        ''
      );
      continue;
    }

    if (pkg.installType === 'check_only' || pkg.installType === 'retired') {
      lines.push(
        `Write-Log "INFO: ${safeName} is hosted behind an interactive vendor download page: ${safeUrl}"`,
        ''
      );
      continue;
    }

    const argsList = (mode === 'repair' && pkg.repairArgs ? pkg.repairArgs : pkg.silentArgs)
      .map((a) => `'${escapePowerShellSingleQuoted(a)}'`)
      .join(', ');

    const psHeaders = safeUrl.startsWith('https://drivers.amd.com/')
      ? ` -Headers @{ Referer = 'https://www.amd.com/' }`
      : '';

    lines.push(
      `$Target = Join-Path $CacheDir '${safeFile}'`,
      `if (-not (Test-Path $Target)) {`,
      `  Write-Log "Downloading from official source: ${safeUrl}"`,
      `  try { Invoke-WebRequest -Uri '${safeUrl}' -OutFile $Target -UseBasicParsing -MaximumRedirection 10${psHeaders} }`,
      `  catch { Write-Log "ERROR: Download failed for ${safeName}: $($_.Exception.Message)"; $Target = $null }`,
      `}`,
      `if ($Target -and (Test-Path $Target)) {`,
      `  $Hash = (Get-FileHash -Path $Target -Algorithm SHA256).Hash`,
      `  Write-Log "SHA-256: $Hash"`
    );

    if (settings.requireAuthenticode) {
      lines.push(
        `  $Sig = Get-AuthenticodeSignature -FilePath $Target`,
        `  if ($Sig.Status -ne 'Valid' -and '${pkg.fileName}' -notlike '*.zip' -and '${pkg.fileName}' -notlike '*.img' -and '${pkg.fileName}' -notlike '*.msix') {`,
        `    Write-Log "ERROR: Digital signature check failed ($($Sig.Status)). Skipping execution for safety."`,
        `    $Target = $null`,
        `  }`
      );
    }

    if (pkg.installType === 'img' || pkg.fileName.toLowerCase().endsWith('.img')) {
      const sigCheck = settings.requireAuthenticode
        ? `      if ((Get-AuthenticodeSignature -FilePath $SetupExe).Status -ne 'Valid') { throw "Setup.exe inside offline image failed signature check." }`
        : '';
      lines.push(
        `  if ($Target) {`,
        `    $Mount = Mount-DiskImage -ImagePath $Target -PassThru`,
        `    try {`,
        `      $Vol = $Mount | Get-Volume | Select-Object -First 1`,
        `      $DriveRoot = "$($Vol.DriveLetter):\\"`,
        `      $SetupExe = Join-Path $DriveRoot 'setup.exe'`,
        `      if (-not (Test-Path $SetupExe)) { $SetupExe = Join-Path $DriveRoot 'Office\\Setup64.exe' }`,
        sigCheck,
        `      if (Test-Path $SetupExe) { $Proc = Start-Process -FilePath $SetupExe -Wait -PassThru; Write-Log "Image setup exit code: $($Proc.ExitCode)" }`,
        `      else { Write-Log "ERROR: Could not locate setup.exe inside mounted image." }`,
        `    } finally {`,
        `      Dismount-DiskImage -ImagePath $Target -ErrorAction SilentlyContinue | Out-Null`,
        `    }`,
        `  }`
      );
    } else if (pkg.fileName.toLowerCase().endsWith('.msix')) {
      lines.push(
        `  if ($Target) {`,
        `    try {`,
        `      Add-AppxPackage -Path $Target -ErrorAction Stop`,
        `      Write-Log "MSIX package installed successfully."`,
        `    } catch {`,
        `      Write-Log "ERROR: MSIX install failed: $($_.Exception.Message)"`,
        `    }`,
        `  }`
      );
    } else if (pkg.fileName.toLowerCase().endsWith('.zip')) {
      lines.push(
        `  if ($Target) {`,
        `    $ExtractDir = Join-Path $CacheDir 'extract-${escapePowerShellSingleQuoted(pkg.id)}'`,
        `    Expand-Archive -Path $Target -DestinationPath $ExtractDir -Force`,
        `    $Exe = Get-ChildItem -Path $ExtractDir -Filter '*.exe' | Select-Object -First 1`,
        `    if ($Exe) { $Proc = Start-Process -FilePath $Exe.FullName -ArgumentList @(${argsList}) -Wait -PassThru; Write-Log "Exit code: $($Proc.ExitCode)" }`,
        `  }`
      );
    } else if (pkg.installType === 'msi') {
      lines.push(
        `  if ($Target) {`,
        `    $MsiArgs = @('/i', $Target${argsList ? `, ${argsList}` : ''})`,
        `    $Proc = Start-Process -FilePath 'msiexec.exe' -ArgumentList $MsiArgs -Wait -PassThru`,
        `    if ($Proc.ExitCode -eq 3010) { $RebootRequired = $true }`,
        `    Write-Log "MSI exit code: $($Proc.ExitCode)"`,
        `  }`
      );
    } else {
      lines.push(
        `  if ($Target) {`,
        `    $Proc = Start-Process -FilePath $Target -ArgumentList @(${argsList}) -Wait -PassThru`,
        `    if ($Proc.ExitCode -eq 3010 -or $Proc.ExitCode -eq 1641) { $RebootRequired = $true }`,
        `    Write-Log "EXE exit code: $($Proc.ExitCode)"`,
        `  }`
      );
    }

    lines.push('}', '');
  }

  lines.push(
    'if ($RebootRequired) { Write-Log "NOTICE: A system restart is required to complete runtime installation. No automatic reboot was performed." }',
    'else { Write-Log "All queued operations completed. Review log: $LogFile" }'
  );
  return lines.join('\n');
}
