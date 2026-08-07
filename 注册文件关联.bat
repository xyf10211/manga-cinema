@echo off
echo ========================================
echo   漫影厅 - 文件关联注册工具
echo ========================================
echo.

set EXE_PATH=D:\AI_Workspace\manga-cinema\release\manga-cinema-win32-x64\manga-cinema.exe

if not exist "%EXE_PATH%" (
    echo [错误] 找不到 exe 文件: %EXE_PATH%
    pause
    exit /b 1
)

echo 正在注册文件关联...
echo.

REM Register the application
reg add "HKCU\Software\Classes\MangaCinema" /ve /d "漫影厅视频播放器" /f
reg add "HKCU\Software\Classes\MangaCinema\shell\open\command" /ve /d "\"%EXE_PATH%\" \"%%1\"" /f

REM Register for each video format
for %%ext in (mp4 mkv avi mov webm flv wmv m4v rmvb ts) do (
    reg add "HKCU\Software\Classes\.%%ext\OpenWithProgids" /v "MangaCinema" /t REG_SZ /d "" /f
    echo   已注册: .%%ext
)

echo.
echo ========================================
echo   注册完成！
echo.
echo   现在你可以：
echo   1. 右键点击视频文件
echo   2. 选择「打开方式」
echo   3. 选择「漫影厅」
echo ========================================
echo.
pause
