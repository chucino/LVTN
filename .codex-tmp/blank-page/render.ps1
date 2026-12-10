$ErrorActionPreference = 'Stop'
$w = New-Object -ComObject Word.Application
$w.Visible = $false
$w.DisplayAlerts = 0
try {
 $src = 'C:\Users\congchuc\OneDrive - zzz\đề tài luận văn\nộp bài\file\'
 foreach ($name in @('LUANVAN','LUANVAN_da_xoa_trang_trang')) {
  $d = $w.Documents.Open($src + $name + '.docx', $false, $true)
  $d.Repaginate()
  Write-Output ($name + ': ' + $d.ComputeStatistics(2))
  $d.ExportAsFixedFormat('C:\Users\congchuc\OneDrive - zzz\LVTN\.codex-tmp\blank-page\' + $name + '.pdf', 17)
  $d.Close(0)
 }
} finally { $w.Quit() }
