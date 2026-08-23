const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist', 'fantacheck');
const zipFile = path.join(rootDir, 'FantaCheck.zip');

if (!fs.existsSync(distDir)) {
  console.error('[ERRORE] La cartella dist/fantacheck non esiste. Esegui prima npm run build.');
  process.exit(1);
}

if (fs.existsSync(zipFile)) {
  fs.unlinkSync(zipFile);
}

const psScript = `
$zipPath = '${zipFile.replace(/\\/g, '/')}';
$distDir = '${distDir.replace(/\\/g, '/')}';
Add-Type -AssemblyName System.IO.Compression.FileSystem;
$zip = [System.IO.Compression.ZipFile]::Open($zipPath, 'Create');
Get-ChildItem -Path $distDir -Recurse | Where-Object { -not $_.PSIsContainer } | ForEach-Object {
    $relPath = $_.FullName.Substring($distDir.Length + 1).Replace('\\', '/');
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $_.FullName, $relPath);
};
$zip.Dispose();
`;

try {
  execSync(`powershell -NoProfile -ExecutionPolicy Bypass -Command "${psScript.replace(/\n/g, ' ')}"`, { stdio: 'inherit' });
  console.log('[SUCCESS] FantaCheck.zip creato con successo con percorsi POSIX (compatibile Chrome)!');
} catch (err) {
  console.error('[ERRORE] Creazione dello ZIP fallita:', err);
  process.exit(1);
}
