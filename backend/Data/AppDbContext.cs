using LuneApi.Models;
using Microsoft.EntityFrameworkCore;

namespace LuneApi.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<JewelryType> JewelryTypes => Set<JewelryType>();
    public DbSet<Material> Materials => Set<Material>();
    public DbSet<Stone> Stones => Set<Stone>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<ProductImage> ProductImages => Set<ProductImage>();
    public DbSet<ProductMaterial> ProductMaterials => Set<ProductMaterial>();
    public DbSet<ProductStone> ProductStones => Set<ProductStone>();
    public DbSet<ProductSize> ProductSizes => Set<ProductSize>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<ProductMaterial>()
            .HasKey(pm => new { pm.ProductId, pm.MaterialId });

        modelBuilder.Entity<ProductStone>()
            .HasKey(ps => new { ps.ProductId, ps.StoneId });
    }
}