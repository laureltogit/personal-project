@echo off
rem 轻量 Maven Wrapper：首次运行自动下载 Maven 3.8.8（优先阿里云镜像）
setlocal
set MAVEN_VERSION=3.8.8
set WRAPPER_DIR=%USERPROFILE%\.m2\wrapper
set MAVEN_HOME_DIR=%WRAPPER_DIR%\apache-maven-%MAVEN_VERSION%

if not exist "%MAVEN_HOME_DIR%\bin\mvn.cmd" (
  echo [mvnw] Downloading Maven %MAVEN_VERSION% ...
  if not exist "%WRAPPER_DIR%" mkdir "%WRAPPER_DIR%"
  powershell -NoProfile -ExecutionPolicy Bypass -Command ^
    "[Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12;" ^
    "$zip=\"$env:TEMP\apache-maven-%MAVEN_VERSION%-bin.zip\";" ^
    "try { Invoke-WebRequest -Uri 'https://maven.aliyun.com/repository/public/org/apache/maven/apache-maven/%MAVEN_VERSION%/apache-maven-%MAVEN_VERSION%-bin.zip' -OutFile $zip -UseBasicParsing }" ^
    "catch { Invoke-WebRequest -Uri 'https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/%MAVEN_VERSION%/apache-maven-%MAVEN_VERSION%-bin.zip' -OutFile $zip -UseBasicParsing };" ^
    "Expand-Archive -Path $zip -DestinationPath '%WRAPPER_DIR%' -Force"
)

if not exist "%MAVEN_HOME_DIR%\bin\mvn.cmd" (
  echo [mvnw] Maven download failed. Check network and retry.
  exit /b 1
)

call "%MAVEN_HOME_DIR%\bin\mvn.cmd" -s "%~dp0maven-settings.xml" %*
endlocal