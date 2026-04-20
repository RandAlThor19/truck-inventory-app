$Url = "https://docs.google.com/spreadsheets/d/1NJOoeKiR5TiTNWBNaeu1Hn_6-Ib2XAXNV3WHDs2mVbU/export?format=csv&sheet=Parts"
$TempPath = Join-Path $PSScriptRoot "temp.csv"

Write-Host "Downloading latest parts from Google Sheets..."
Invoke-WebRequest -Uri $Url -OutFile $TempPath

Write-Host "Parsing data..."
$CsvData = Import-Csv -Path $TempPath

Write-Host "Converting to JSON format..."
$JsonData = $CsvData | ConvertTo-Json -Depth 10 -Compress

$JsContent = "const masterPartsCatalog = $JsonData;"

$OutputPath = Join-Path $PSScriptRoot "parts-catalog.js"
Write-Host "Saving to $OutputPath..."
[System.IO.File]::WriteAllText($OutputPath, $JsContent)

Remove-Item $TempPath -ErrorAction SilentlyContinue

Write-Host "Update Complete! parts-catalog.js has been successfully updated."
