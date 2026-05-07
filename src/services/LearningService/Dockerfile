# Stage 1: Build
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /app

# Sao chép và restore dự án (thay đổi PROJECT_NAME tùy service)
# Dùng ARG để tái sử dụng template này
ARG PROJECT_PATH=src/services/LearningService
ARG PROJECT_NAME=LearningService

COPY ["${PROJECT_PATH}/${PROJECT_NAME}.csproj", "${PROJECT_PATH}/"]
COPY ["src/shared/NihongoWeb.Shared.Common/NihongoWeb.Shared.Common.csproj", "src/shared/NihongoWeb.Shared.Common/"]

RUN dotnet restore "${PROJECT_PATH}/${PROJECT_NAME}.csproj"

COPY . .
WORKDIR "/app/${PROJECT_PATH}"
RUN dotnet build "${PROJECT_NAME}.csproj" -c Release -o /app/build

# Stage 2: Publish
FROM build AS publish
ARG PROJECT_NAME=LearningService
RUN dotnet publish "${PROJECT_NAME}.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Stage 3: Final - Runtime
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app
EXPOSE 8080
COPY --from=publish /app/publish .
ARG PROJECT_NAME=LearningService

RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*

ENV DLL_NAME=${PROJECT_NAME}.dll
ENTRYPOINT dotnet $DLL_NAME
# Lưu ý: Cú pháp ENTRYPOINT "dotnet $DLL_NAME" cần shell form hoặc dùng exec với hằng số.
# Ở đây tôi fix cứng DLL name cho đơn giản khi copy.
