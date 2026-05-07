# Stage 1: Build
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /app

# Sao chép các file dự án (.csproj) và restore dependencies
# Lưu ý: Vì là dự án Microservices, ta cần sao chép cả thư mục shared nếu có dùng chung
COPY ["src/services/IdentityService/IdentityService.csproj", "src/services/IdentityService/"]
COPY ["src/shared/NihongoWeb.Shared.Common/NihongoWeb.Shared.Common.csproj", "src/shared/NihongoWeb.Shared.Common/"]
# Thêm các shared project khác nếu cần...

RUN dotnet restore "src/services/IdentityService/IdentityService.csproj"

# Sao chép toàn bộ mã nguồn và build
COPY . .
WORKDIR "/app/src/services/IdentityService"
RUN dotnet build "IdentityService.csproj" -c Release -o /app/build

# Stage 2: Publish
FROM build AS publish
RUN dotnet publish "IdentityService.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Stage 3: Final - Runtime
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app
EXPOSE 8080
COPY --from=publish /app/publish .

# Cài đặt curl để hỗ trợ Health Check trong Docker Compose
RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*

ENTRYPOINT ["dotnet", "IdentityService.dll"]
