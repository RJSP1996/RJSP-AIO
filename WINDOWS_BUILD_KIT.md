# RJSP AIO — Windows Installer & Portable Build Kit

**Made by: RJSP (Rodney Jan S. Parian)**

This Build Kit produces both standalone Windows distribution formats from **one shared React + Tailwind CSS codebase**:

1. **Windows Installer (`.exe`, NSIS)**: `release/RJSP-AIO-Setup-1.0.8-x64.exe` (and optional `arm64`)
   - Custom install directory selector
   - Start Menu shortcut and optional Desktop shortcut
   - Embedded multi-resolution icon (`build/icon.ico`, `16×16`–`256×256`, transparent corners)
   - Shell icon cache refresh on install and uninstall
   - Clean uninstaller that preserves user data on updates
2. **Self-Contained Portable Folder**: `release/RJSP-AIO-Portable-v1.0.8-x64/` (and `.zip`)
   - All tools, runtime files, dependencies, DLLs, and `RJSP AIO.exe` in the same self-contained folder
   - Single-file standalone executable `release/RJSP-AIO-Portable-1.0.8-x64.exe` also included
   - Zero installation required — run directly from any folder or USB drive
   - Automatically stores settings, window state, and staged offline cache inside `<folder>\RJSP-AIO-Data\` right beside the `.exe` launcher
3. **Unpacked Portable Folder Archive (`.zip`)**: `release/RJSP-AIO-Portable-Folder-v1.0.8-x64.zip`
   - Includes `portable.flag`, `tools\scan-system.ps1`, and all DLLs for instant portable launch with no self-extraction overhead

## Quick Build on Windows 10 / 11

### Prerequisites
- Internet connection on the build computer (Node.js 22 LTS, Electron, and `electron-builder` are downloaded automatically if missing)
- No manual Node.js installation or admin rights are required: `scripts\check-dependencies.ps1` auto-detects existing Node.js 20+ or downloads the official portable Node.js 22 LTS zip from `nodejs.org`, verifies its SHA-256 against `SHASUMS256.txt`, and extracts it to `.tools\node\`

### Option A: One-Click Batch Launchers
- **Both Installer + Portable + Checksums**: double-click `scripts\build-all.bat`
- **Windows Installer only (`.exe`)**: double-click `scripts\build-installer.bat`
- **Portable Version only (`.exe`)**: double-click `scripts\build-portable.bat`

### Option B: PowerShell Commands
```powershell
# Build both NSIS Installer and Portable .exe + Portable ZIP + SHA256SUMS.txt
.\scripts\build-windows.ps1

# Build Installer only
.\scripts\build-windows.ps1 -Target installer -Arch x64

# Build Portable single-file .exe only
.\scripts\build-windows.ps1 -Target portable -Arch x64

# Build both x64 and ARM64
.\scripts\build-windows.ps1 -Target all -Arch both

# Build unpacked portable folder ZIP only
.\scripts\build-windows.ps1 -Target dir -Arch x64
```

All built artifacts, `SHA256SUMS.txt`, and the full build transcript (`build-log.txt`) are written into `release\`. If a build ever fails, open `release\build-log.txt` for the complete untruncated error output.

## Kit Contents
- `src/` — Shared React + TypeScript + Tailwind UI, official runtime catalog, dependency engine, and unit tests
- `dist/` — Pre-built production frontend bundle
- `dist-electron/` — Pre-built Electron main & preload CommonJS bundles
- `electron/` — Native Windows Electron main process (`main.ts`, `preload.ts`, `tsconfig.electron.json`) with portable mode detection
- `build/` — Master icon assets (`icon.ico`, `icon.png`, `icons/icon-16..256.png`) and NSIS script (`installer.nsh`)
- `scripts/` — Automated build, verification, kit packaging, and standalone Windows scanner scripts
- `electron-builder.yml` — NSIS Installer + Portable executable configuration

## Portable Mode Behavior
When launched from `RJSP-AIO-Portable-*.exe` or from a folder containing `portable.flag`, RJSP AIO automatically redirects:
- `window-state.json` → `<exeDir>\RJSP-AIO-Data\window-state.json`
- Installer download cache → `<exeDir>\RJSP-AIO-Data\cache\`

Deleting or moving the folder leaves no leftover installation entries in Windows.

## Clean Windows Testing Checklist
1. Verify `SHA256SUMS.txt` matches every `.exe` and `.zip` in `release\`.
2. **Installer**: Run `RJSP-AIO-Setup-1.0.8-x64.exe` on a clean Windows 10/11 VM, verify Desktop/Start Menu/taskbar/title bar icons, launch with no browser required, confirm uninstall cleans program files.
3. **Portable**: Launch `RJSP AIO.exe` directly from the self-contained folder `release/RJSP-AIO-Portable-v1.0.8-x64/` (or run `RJSP-AIO-Portable-1.0.8-x64.exe`), verify `RJSP-AIO-Data\` is created right in that folder, click "Stage" to verify offline downloading works without admin rights, and confirm no Start Menu entry is added.
4. Confirm both versions look identical to the Web UI Preview and remember window bounds/accent color across restarts.
