using LearningService.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

/// <summary>
/// Design-time factory cho EF Core migrations.
/// Dùng connection string giả để tạo migration offline — DB thật không cần chạy.
/// </summary>
public class LearningDbContextFactory : IDesignTimeDbContextFactory<LearningDbContext>
{
    public LearningDbContext CreateDbContext(string[] args)
    {
        var optionsBuilder = new DbContextOptionsBuilder<LearningDbContext>();
        // Connection string chỉ dùng cho migration generation — DB thật không cần online
        optionsBuilder.UseMySql(
            "Server=127.0.0.1;Port=3307;Database=learning_design;Uid=design;Pwd=design;",
            new MySqlServerVersion(new Version(8, 0, 45)),
            o => o.EnableRetryOnFailure(0)
        );
        return new LearningDbContext(optionsBuilder.Options);
    }
}
