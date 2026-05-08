' Service Stop Script - For stopping all running services
' Author: TraeAI
' Date: 2026-03-02

' Create objects
Set objShell = CreateObject("WScript.Shell")
Set objFSO = CreateObject("Scripting.FileSystemObject")

' Function to kill processes by name
Function KillProcessByName(strProcessName)
    On Error Resume Next
    strCmd = "taskkill /F /IM " & strProcessName & ".exe"
    objShell.Run strCmd, 0, True
    If Err.Number <> 0 Then
        WScript.Echo "Error killing " & strProcessName & ": " & Err.Description
        Err.Clear
    Else
        WScript.Echo "Killed all " & strProcessName & ".exe processes"
    End If
    On Error GoTo 0
End Function

' Stop all relevant processes
WScript.Echo "Stopping services..."

' Kill Node.js processes (proxy.js and file-saver.js)
KillProcessByName "node"

' Kill Python processes (HTTP server)
KillProcessByName "python"

' Log the stop time
strLogPath = "D:\TRAE_PROJECT\service_start_log.txt"
Set objLogFile = objFSO.OpenTextFile(strLogPath, 8, True)
objLogFile.WriteLine "Services stopped at: " & Now
objLogFile.Close

WScript.Echo "All services stopped successfully!"
WScript.Sleep 1000
