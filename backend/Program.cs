using LuneApi.Data;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader());
});

var app = builder.Build();

// Автоматичне заповнення бази з init_db.sql, якщо таблиць ще немає
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    var conn = db.Database.GetDbConnection();
    conn.Open();

    using var checkCmd = conn.CreateCommand();
    checkCmd.CommandText = "SELECT name FROM sqlite_master WHERE type='table' AND name='products';";
    var hasProductsTable = checkCmd.ExecuteScalar() != null;

    if (!hasProductsTable)
    {
        var sqlPath = Path.Combine(app.Environment.ContentRootPath, "init_db.sql");
        if (File.Exists(sqlPath))
        {
            var sql = File.ReadAllText(sqlPath);
            using var initCmd = conn.CreateCommand();
            initCmd.CommandText = sql;
            initCmd.ExecuteNonQuery();
        }
    }
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AllowFrontend");
app.UseStaticFiles();
app.MapControllers();

app.Run();