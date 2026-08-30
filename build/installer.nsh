; build/installer.nsh - auto-install bundled Node.js 18+ (and npm) during setup
!macro customInstall
  DetailPrint "正在静默安装 Node.js 18+ 与 npm ..."
  ; 运行内嵌的 Node MSI，静默安装（/qr = 只显示进度条，/qn = 完全静默）
  ExecWait '"$SYSDIR\msiexec.exe" /i "$INSTDIR\resources\node.msi" /qn /norestart'
  ; 刷新 PATH，使 node/npm 立即可用
  Push "OK"
!macroend
