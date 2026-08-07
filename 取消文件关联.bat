@echo off
echo ========================================
echo   漫影厅 - 取消文件关联
echo ========================================
echo.

echo 正在取消文件关联...
echo.

REM Unregister for each video format
for %%ext in (mp4 mkv avi mov webm flv wmv m4v rmvb ts) do (
    reg delete "HKCU\Software\Classes\.%%ext\OpenWithProgids" /v "MangaCinema" /f 2>nul
    echo   已取消: .%%ext
)

REM Remove application registration
reg delete "HKCU\Software\Classes\MangaCinema" /f 2>nul

echo.
echo ========================================
echo   已取消所有文件关联
echo ========================================
echo.
pause
