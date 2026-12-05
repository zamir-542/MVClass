FROM mcr.microsoft.com/dotnet/sdk:10.0

RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    libgomp1 \
    libglib2.0-0 \
 && rm -rf /var/lib/apt/lists/*

RUN if ! getent passwd 1000 >/dev/null; then useradd -m -u 1000 -s /bin/bash mvuser; fi \
 && mkdir -p /app/runner /app/Learning/.live_outputs /app/.dotnet /app/.nuget/packages \
 && chown -R 1000:1000 /app/runner /app/Learning/.live_outputs /app/.dotnet /app/.nuget

USER 1000
WORKDIR /app

ENV HOME=/app \
    DOTNET_CLI_HOME=/app/.dotnet \
    NUGET_PACKAGES=/app/.nuget/packages \
    DOTNET_CLI_TELEMETRY_OPTOUT=1 \
    DOTNET_NOLOGO=1 \
    DOTNET_SKIP_FIRST_TIME_EXPERIENCE=1 \
    DOTNET_gcServer=0 \
    DOTNET_GCHeapHardLimit=0x10000000 \
    DOTNET_EnableDiagnostics=0 \
    MSBUILDDISABLENODEREUSE=1 \
    MV_MODE=cloud \
    MV_HOST=0.0.0.0 \
    PORT=10000 \
    MV_PROJECT_DIR=/app \
    MV_LEARNING_DIR=/app/Learning \
    MV_RUNNER_DIR=/app/runner

COPY --chown=1000:1000 docker/MVRunner.csproj /app/runner/MVRunner.csproj
COPY --chown=1000:1000 docker/Program.stub.cs /app/runner/Program.cs
RUN dotnet restore /app/runner/MVRunner.csproj \
 && dotnet build /app/runner/MVRunner.csproj --no-restore \
    -m:1 /nodeReuse:false /p:UseSharedCompilation=false /p:BuildInParallel=false \
    /p:ProduceReferenceAssembly=false /p:DebugType=none /p:DebugSymbols=false

COPY --chown=0:0 \
    Learning/mv_bridge_server.py \
    /app/mv_bridge_server.py

COPY --chown=0:0 \
    Learning/MV_Interactive_Guide.html \
    Learning/mv_lessons_data.js \
    Learning/tailwindcss.min.js \
    Learning/manifest.webmanifest \
    Learning/sw.js \
    Learning/mv_studio_logo.png \
    Learning/mv_studio_logo_192.png \
    Learning/favicon.ico \
    Learning/crop_1.png \
    /app/Learning/

COPY --chown=0:0 Learning/MVLessons_code /app/Learning/MVLessons_code

EXPOSE 10000

CMD ["python3", "/app/mv_bridge_server.py"]
