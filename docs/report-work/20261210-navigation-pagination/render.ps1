param([string]$Name='LUANVAN_dong_bo_muc_luc_va_so_trang',[string]$Destination='qa')
$ErrorActionPreference='Stop'
$inputPath=Join-Path $PSScriptRoot ($Name+'.docx')
$outDir=Join-Path $PSScriptRoot $Destination
New-Item -ItemType Directory -Path $outDir -Force | Out-Null
$word=New-Object -ComObject Word.Application
$word.Visible=$false
$word.DisplayAlerts=0
$word.AutomationSecurity=3
$word.Options.UpdateFieldsAtPrint=$false
$word.Options.UpdateLinksAtPrint=$false
$doc=$null
try {
  $doc=$word.Documents.Open($inputPath,$false,$true,$false)
  $doc.Repaginate()
  $doc.Bookmarks.ShowHidden=$true
  $pageMap=@{}
  foreach ($bm in $doc.Bookmarks) {
    if ($bm.Name.StartsWith('nc_fmt_')) {
      $pageMap[$bm.Name]=@{physical=$bm.Range.Information(3);number=$bm.Range.Information(1)}
    }
  }
  $pageMap | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath (Join-Path $outDir 'page-map.json') -Encoding UTF8
  $doc.ExportAsFixedFormat((Join-Path $outDir ($Name+'.pdf')),17)
  Write-Output ('Exported pages: '+$doc.ComputeStatistics(2))
} finally {
  if ($null -ne $doc) {try {$doc.Close(0)} catch {};[void][Runtime.InteropServices.Marshal]::ReleaseComObject($doc)}
  try {$word.Quit(0)} catch {}
  [void][Runtime.InteropServices.Marshal]::ReleaseComObject($word)
}
