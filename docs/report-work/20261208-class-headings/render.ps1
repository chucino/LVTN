param([string]$Name='LUANVAN_rut_gon_tai_lieu_va_phu_luc',[string]$Destination='qa')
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
  for ($round=0; $round -lt 3; $round++) {
    foreach ($field in $doc.Fields) {
      if ($field.Code.Text -match 'PAGEREF\s+(_nc_caption_\S+)') {
        if ($doc.Bookmarks.Exists($Matches[1])) { $field.Update() | Out-Null }
      }
    }
    $doc.Repaginate()
  }
  $doc.Bookmarks.ShowHidden=$true
  $pageMap=@{}
  foreach ($bm in $doc.Bookmarks) {$pageMap[$bm.Name]=$bm.Range.Information(3)}
  $pageMap | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $outDir 'page-map.json') -Encoding UTF8
  $doc.ExportAsFixedFormat((Join-Path $outDir ($Name+'.pdf')),17)
  Write-Output ('Exported pages: '+$doc.ComputeStatistics(2))
} finally {
  if ($null -ne $doc) {try {$doc.Close(0)} catch {};[void][Runtime.InteropServices.Marshal]::ReleaseComObject($doc)}
  try {$word.Quit(0)} catch {}
  [void][Runtime.InteropServices.Marshal]::ReleaseComObject($word)
}
