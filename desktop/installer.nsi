; The Windows installer for Animal Almanac, built with NSIS from the program electron-builder makes
; in dist/win-unpacked (see build.sh). It installs for the current user only (no admin password),
; adds Start menu and desktop shortcuts and an uninstaller, and lists the app in Windows' Installed
; apps. Uninstalling asks whether to delete the user's save too (in %APPDATA%\Animal Almanac);
; kept, reinstalling picks it up again.

Unicode true
!include "MUI2.nsh"

!ifndef VERSION
  !define VERSION "1.0.0"
!endif
!define APPNAME "Animal Almanac"
!define EXE "Animal Almanac.exe"
!define UNINSTKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\AnimalAlmanac"

Name "${APPNAME}"
OutFile "dist\Animal Almanac Setup ${VERSION}.exe"
InstallDir "$LOCALAPPDATA\Programs\${APPNAME}"
InstallDirRegKey HKCU "Software\AnimalAlmanac" "InstallDir"
RequestExecutionLevel user
SetCompressor /SOLID lzma
BrandingText "${APPNAME} ${VERSION}"

!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_ABORTWARNING
!define MUI_FINISHPAGE_RUN "$INSTDIR\${EXE}"
!define MUI_FINISHPAGE_RUN_TEXT "Open ${APPNAME} now"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

VIProductVersion "${VERSION}.0"
VIAddVersionKey "ProductName" "${APPNAME}"
VIAddVersionKey "FileDescription" "${APPNAME} installer"
VIAddVersionKey "FileVersion" "${VERSION}"
VIAddVersionKey "ProductVersion" "${VERSION}"
VIAddVersionKey "LegalCopyright" "${APPNAME}"

Section "Install"
  ; A copy that's open can't be replaced: ask the user to close it.
  retry:
  IfFileExists "$INSTDIR\${EXE}" 0 closed
  ClearErrors
  FileOpen $0 "$INSTDIR\${EXE}" a
  IfErrors 0 opened
  MessageBox MB_RETRYCANCEL "Please close ${APPNAME}, then choose Retry." IDRETRY retry IDCANCEL quit
  opened:
  FileClose $0
  closed:

  ; Replace any older version's files.
  RMDir /r "$INSTDIR"
  SetOutPath "$INSTDIR"
  File /r "dist\win-unpacked\*.*"
  File "icon.ico"
  WriteUninstaller "$INSTDIR\Uninstall ${APPNAME}.exe"

  CreateShortCut "$SMPROGRAMS\${APPNAME}.lnk" "$INSTDIR\${EXE}" "" "$INSTDIR\icon.ico"
  CreateShortCut "$DESKTOP\${APPNAME}.lnk" "$INSTDIR\${EXE}" "" "$INSTDIR\icon.ico"

  WriteRegStr HKCU "Software\AnimalAlmanac" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "${UNINSTKEY}" "DisplayName" "${APPNAME}"
  WriteRegStr HKCU "${UNINSTKEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UNINSTKEY}" "Publisher" "${APPNAME}"
  WriteRegStr HKCU "${UNINSTKEY}" "DisplayIcon" "$INSTDIR\icon.ico"
  WriteRegStr HKCU "${UNINSTKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNINSTKEY}" "UninstallString" '"$INSTDIR\Uninstall ${APPNAME}.exe"'
  WriteRegDWORD HKCU "${UNINSTKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINSTKEY}" "NoRepair" 1
  Goto done
  quit:
  Abort
  done:
SectionEnd

Section "Uninstall"
  Delete "$SMPROGRAMS\${APPNAME}.lnk"
  Delete "$DESKTOP\${APPNAME}.lnk"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "${UNINSTKEY}"
  DeleteRegKey HKCU "Software\AnimalAlmanac"
  ; The save (progress, cards, photos and settings) is in the app's data folder. Kept unless the
  ; user chooses to delete it; a silent uninstall keeps it.
  IfFileExists "$APPDATA\${APPNAME}\*.*" 0 kept
  MessageBox MB_YESNO|MB_ICONQUESTION|MB_DEFBUTTON2 "Also delete your ${APPNAME} save?$\r$\n$\r$\nThis removes your progress, cards, decks, titles, photos and settings from this PC for good. Choose No to keep them for if you install ${APPNAME} again." /SD IDNO IDYES wipe IDNO kept
  wipe:
  RMDir /r "$APPDATA\${APPNAME}"
  kept:
SectionEnd
