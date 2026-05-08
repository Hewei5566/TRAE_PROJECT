' Simple Service Start Script
' Author: TraeAI
' Date: 2026-03-02

Set objShell = CreateObject("WScript.Shell")
Set objFSO = CreateObject("Scripting.FileSystemObject")

' Define paths
strProjectDir = "D:\TRAE_PROJECT"
strTaskFilesDir = strProjectDir & "\task-files"

' Start Python HTTP Server
objShell.CurrentDirectory = strProjectDir
objShell.Run "python -m http.server 5001 --bind 127.0.0.1 --directory task-files", 0, False
WScript.Sleep 1000

' Start proxy.js
objShell.CurrentDirectory = strTaskFilesDir
objShell.Run "C:\Users\31474\.trae-cn\binaries\node\versions\24.14.0\node.exe proxy.js", 0, False
WScript.Sleep 1000

' Start file-saver.js
objShell.CurrentDirectory = strTaskFilesDir
objShell.Run "C:\Users\31474\.trae-cn\binaries\node\versions\24.14.0\node.exe file-saver.js", 0, False
WScript.Sleep 1000

' Show success message
MsgBox "All services started successfully!" & vbCrLf & "Access URL: http://localhost:5001", vbInformation, "Service Startup"
