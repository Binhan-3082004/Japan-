using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace IdentityService.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddRankingPoints : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "ranking_points",
                table: "users",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.InsertData(
                table: "users",
                columns: new[] { "id", "avatar_url", "created_at", "email", "full_name", "jlpt_level", "password_hash", "updated_at", "user_name" },
                values: new object[] { 1, null, new DateTime(2026, 4, 25, 0, 0, 0, 0, DateTimeKind.Unspecified), "admin@gmail.com", "System Administrator", "N1", "$2a$11$Wsj0FqtTIVVwMUBVZHZdq.JaC.114R80p0r/1t6moCnD4uEuJBz3S", new DateTime(2026, 4, 25, 0, 0, 0, 0, DateTimeKind.Unspecified), "admin" });

            migrationBuilder.InsertData(
                table: "user_roles",
                columns: new[] { "role_id", "user_id" },
                values: new object[] { 2, 1 });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "user_roles",
                keyColumns: new[] { "role_id", "user_id" },
                keyValues: new object[] { 2, 1 });

            migrationBuilder.DeleteData(
                table: "users",
                keyColumn: "id",
                keyValue: 1);

            migrationBuilder.DropColumn(
                name: "ranking_points",
                table: "users");
        }
    }
}
