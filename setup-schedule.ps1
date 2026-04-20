# Must be run as Administrator for some Task Scheduler setups, but current user should be fine for a user-level task.
$TaskName = "MilkTruckInventoryCatalogUpdate"
$ScriptPath = Join-Path $PSScriptRoot "update-catalog.ps1"

# The action to execute the update script
$Action = New-ScheduledTaskAction -Execute "powershell.exe" -Argument "-WindowStyle Hidden -ExecutionPolicy Bypass -NoProfile -File `"$ScriptPath`""

# The trigger: Every Sunday at 1:00 PM
$Trigger = New-ScheduledTaskTrigger -Weekly -DaysOfWeek Sunday -At 1:00PM

# Settings to make sure it runs smoothly
$Settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable -RunOnlyIfNetworkAvailable

Write-Host "Registering scheduled task '$TaskName' to run every Sunday at 1:00 PM..."
Register-ScheduledTask -Action $Action -Trigger $Trigger -Settings $Settings -TaskName $TaskName -Description "Weekly update of the Milk Truck Inventory Parts Catalog from Google Sheets" -Force

Write-Host "Success! The scheduled task has been registered."
Write-Host "You can verify this by opening the 'Task Scheduler' application in Windows."
Read-Host -Prompt "Press Enter to exit"
