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

; The app's own files and folders, by name (what electron-builder put in dist/win-unpacked, and the
; icon), so nothing else in the folder is ever deleted.
!macro REMOVE_APP_FILES
  ; files.nsh is written by build.sh: one line per file and folder in dist/win-unpacked.
  !include "files.nsh"
  Delete "$INSTDIR\icon.ico"
!macroend
Function RemoveAppFiles
  !insertmacro REMOVE_APP_FILES
FunctionEnd
Function un.RemoveAppFiles
  !insertmacro REMOVE_APP_FILES
FunctionEnd

VIProductVersion "${VERSION}.0"
VIAddVersionKey "ProductName" "${APPNAME}"
VIAddVersionKey "FileDescription" "${APPNAME} installer"
VIAddVersionKey "FileVersion" "${VERSION}"
VIAddVersionKey "ProductVersion" "${VERSION}"
VIAddVersionKey "LegalCopyright" "${APPNAME}"

; The app always goes in a folder of its own: if the user picks an existing folder (say Documents),
; it's installed in an "Animal Almanac" folder inside it, never loose among their files.
Function .onVerifyInstDir
  StrCpy $1 "$INSTDIR" "" -14
  StrCmp $1 "${APPNAME}" ok
  StrCpy $INSTDIR "$INSTDIR\${APPNAME}"
  ok:
FunctionEnd

Section "Install"
  StrCpy $1 "$INSTDIR" "" -14
  StrCmp $1 "${APPNAME}" +2
  StrCpy $INSTDIR "$INSTDIR\${APPNAME}"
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

  ; Replace an older version: remove only the app's own files and folders (never anything else
  ; that happens to be in the folder).
  Call RemoveAppFiles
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
  Call un.RemoveAppFiles
  Delete "$INSTDIR\Uninstall ${APPNAME}.exe"
  ; Removes the folder only if it's now empty: anything else the user put there stays.
  RMDir "$INSTDIR"
  DeleteRegKey HKCU "${UNINSTKEY}"
  DeleteRegKey HKCU "Software\AnimalAlmanac"
  ; The save (progress, cards, settings and the app's copies of photos: the user's originals are
  ; never in here) is in the app's data folder. Kept unless the user chooses to delete it; a silent
  ; uninstall keeps it.
  IfFileExists "$APPDATA\${APPNAME}\*.*" 0 kept
  MessageBox MB_YESNO|MB_ICONQUESTION|MB_DEFBUTTON2 "Also delete your ${APPNAME} save?$\r$\n$\r$\nThis removes your progress, cards, decks, titles and settings, and the app's own copies of the photos you added, from this PC for good. Your original photos are not touched.$\r$\n$\r$\nChoose No to keep your save for if you install ${APPNAME} again." /SD IDNO IDYES wipe IDNO kept
  wipe:
  RMDir /r "$APPDATA\${APPNAME}"
  kept:
SectionEnd
