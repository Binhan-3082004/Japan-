using IdentityService.Data;
using IdentityService.Middleware;
using IdentityService.Repositories;
using IdentityService.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Serilog;
using System.Text;

// ── Serilog: Cấu hình logging sớm ──
Log.Logger = new LoggerConfiguration()
    .WriteTo.Console()
    .CreateBootstrapLogger();

try
{
    Log.Information("🚀 Starting Identity Service...");

    var builder = WebApplication.CreateBuilder(args);

    // ── Serilog đọc cấu hình từ appsettings.json ──
    builder.Host.UseSerilog((context, services, config) =>
        config.ReadFrom.Configuration(context.Configuration)
              .ReadFrom.Services(services)
              .Enrich.FromLogContext());

    Log.Information("🔧 Configuring services...");

    // ── Controllers ──
    builder.Services.AddControllers();

    // ── Swagger ──
    builder.Services.AddEndpointsApiExplorer();
    builder.Services.AddSwaggerGen(c =>
    {
        c.SwaggerDoc("v1", new() { Title = "Identity Service API", Version = "v1" });
        c.AddSecurityDefinition("Bearer", new()
        {
            Name = "Authorization",
            Type = Microsoft.OpenApi.Models.SecuritySchemeType.Http,
            Scheme = "bearer",
            BearerFormat = "JWT",
            In = Microsoft.OpenApi.Models.ParameterLocation.Header,
            Description = "Nhập JWT Token"
        });
        c.AddSecurityRequirement(new()
        {
            {
                new() { Reference = new() { Type = Microsoft.OpenApi.Models.ReferenceType.SecurityScheme, Id = "Bearer" } },
                Array.Empty<string>()
            }
        });
    });

    // ── Database ──
    var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
        ?? throw new InvalidOperationException("Connection string 'DefaultConnection' không tìm thấy!");

    Log.Information("🔗 DB Connection string configured.");

    builder.Services.AddDbContext<AppDbContext>(options =>
        options.UseMySql(
            connectionString,
            new MySqlServerVersion(new Version(8, 0, 45)),
            mysqlOptions =>
            {
                mysqlOptions.EnableRetryOnFailure(
                    maxRetryCount: 10,
                    maxRetryDelay: TimeSpan.FromSeconds(5),
                    errorNumbersToAdd: null);
            })
        .EnableDetailedErrors(builder.Environment.IsDevelopment())
        .EnableSensitiveDataLogging(builder.Environment.IsDevelopment()));

    // ── JWT ──
    var jwtSecret = builder.Configuration["Jwt:Secret"];
    if (string.IsNullOrEmpty(jwtSecret))
    {
        Log.Warning("⚠️ JWT Secret is missing! Generating a temporary one for safety.");
        jwtSecret = "TEMPORARY_SECRET_KEY_FOR_SAFETY_32_CHARS_MINIMUM_REQUIRED";
    }

    builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
        .AddJwtBearer(options =>
        {
            options.TokenValidationParameters = new TokenValidationParameters
            {
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret)),
                ValidateIssuer   = true,
                ValidIssuer      = builder.Configuration["Jwt:Issuer"] ?? "NihongoWeb",
                ValidateAudience = true,
                ValidAudience    = builder.Configuration["Jwt:Audience"] ?? "NihongoWebUsers",
                ValidateLifetime = true,
                ClockSkew        = TimeSpan.Zero
            };
        });

    builder.Services.AddAuthorization();

    builder.Services.AddCors(options =>
    {
        options.AddPolicy("AllowFrontend", policy =>
            policy.WithOrigins("http://localhost:3000", "http://localhost:5173", "http://127.0.0.1:5500")
                  .AllowAnyHeader()
                  .AllowAnyMethod()
                  .AllowCredentials());
    });

    // ── Health Checks ──
    builder.Services.AddHealthChecks()
        .AddDbContextCheck<AppDbContext>("mysql-identity");

    builder.Services.AddScoped<IUserRepository, UserRepository>();
    builder.Services.AddScoped<IRefreshTokenRepository, RefreshTokenRepository>();
    builder.Services.AddScoped<IAuthService, AuthService>();
    builder.Services.AddScoped<IUserService, UserService>();
    builder.Services.AddScoped<ITokenService, TokenService>();
    builder.Services.AddHttpContextAccessor();

    Log.Information("🏗️ Building app...");
    var app = builder.Build();

    // ── Migrations ──
    using (var scope = app.Services.CreateScope())
    {
        try 
        {
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            Log.Information("📦 Checking database connection...");
            
            // Chờ database sẵn sàng
            var canConnect = false;
            for (int i = 0; i < 10; i++)
            {
                if (await db.Database.CanConnectAsync())
                {
                    canConnect = true;
                    break;
                }
                Log.Warning("⏳ Waiting for database... (attempt {Attempt})", i + 1);
                await Task.Delay(3000);
            }

            if (canConnect)
            {
                Log.Information("🔗 Database connection verified. Applying migrations...");
                await db.Database.MigrateAsync();
                Log.Information("✅ Migrations applied successfully.");
            }
            else
            {
                Log.Error("❌ Could not connect to database after multiple attempts.");
            }
        }
        catch (Exception ex)
        {
            Log.Error(ex, "❌ Error during database initialization: {Message}", ex.Message);
        }
    }

    if (app.Environment.IsDevelopment())
    {
        app.UseSwagger();
        app.UseSwaggerUI(c =>
        {
            c.SwaggerEndpoint("/swagger/v1/swagger.json", "Identity Service v1");
            c.RoutePrefix = "swagger";
        });
    }

    app.UseMiddleware<GlobalExceptionMiddleware>();
    app.UseSerilogRequestLogging();

    app.UseCors("AllowFrontend");
    app.UseAuthentication();
    app.UseAuthorization();
    app.MapHealthChecks("/health");
    app.MapControllers();

    Log.Information("✅ Identity Service is ready.");
    await app.RunAsync();
}
catch (Exception ex)
{
    Log.Fatal(ex, "💥 Identity Service khởi động thất bại!");
}
finally
{
    Log.CloseAndFlush();
}
