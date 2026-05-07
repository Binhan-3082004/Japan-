# Stage 1: Build
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /app

COPY ["src/services/ExamService/ExamService.csproj", "src/services/ExamService/"]
COPY ["src/shared/NihongoWeb.Shared.Common/NihongoWeb.Shared.Common.csproj", "src/shared/NihongoWeb.Shared.Common/"]
RUN dotnet restore "src/services/ExamService/ExamService.csproj"

COPY . .
WORKDIR "/app/src/services/ExamService"
RUN dotnet build "ExamService.csproj" -c Release -o /app/build

# Stage 2: Publish
FROM build AS publish
RUN dotnet publish "ExamService.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Stage 3: Final - Runtime
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app
EXPOSE 8080
COPY --from=publish /app/publish .

RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*

ENTRYPOINT ["dotnet", "ExamService.dll"]
