using System.ComponentModel.DataAnnotations.Schema;

namespace LuneApi.Models;

[Table("jewelry_types")]
public class JewelryType
{
    [Column("id")]
    public int Id { get; set; }

    [Column("name")]
    public string Name { get; set; } = string.Empty;
}

[Table("materials")]
public class Material
{
    [Column("id")]
    public int Id { get; set; }

    [Column("name")]
    public string Name { get; set; } = string.Empty;

    [Column("color_code")]
    public string? ColorCode { get; set; }
}

[Table("stones")]
public class Stone
{
    [Column("id")]
    public int Id { get; set; }

    [Column("name")]
    public string Name { get; set; } = string.Empty;

    [Column("color_code")]
    public string? ColorCode { get; set; }
}

[Table("products")]
public class Product
{
    [Column("id")]
    public int Id { get; set; }

    [Column("name")]
    public string Name { get; set; } = string.Empty;

    [Column("description")]
    public string Description { get; set; } = string.Empty;

    [Column("price_uah")]
    public int PriceUah { get; set; }

    [Column("weight_grams")]
    public double? WeightGrams { get; set; }

    [Column("type_id")]
    public int TypeId { get; set; }

    [ForeignKey(nameof(TypeId))]
    public JewelryType? Type { get; set; }

    [Column("model_url")]
    public string? ModelUrl { get; set; }

    [Column("is_featured")]
    public bool IsFeatured { get; set; }

    [Column("popularity_score")]
    public int PopularityScore { get; set; }

    [Column("rating")]
    public double Rating { get; set; }

    [Column("reviews_count")]
    public int ReviewsCount { get; set; }

    [Column("is_active")]
    public bool IsActive { get; set; }

    public List<ProductImage> Images { get; set; } = new();
    public List<ProductMaterial> ProductMaterials { get; set; } = new();
    public List<ProductStone> ProductStones { get; set; } = new();
    public List<ProductSize> Sizes { get; set; } = new();
}

[Table("product_images")]
public class ProductImage
{
    [Column("id")]
    public int Id { get; set; }

    [Column("product_id")]
    public int ProductId { get; set; }

    [Column("image_url")]
    public string ImageUrl { get; set; } = string.Empty;

    [Column("is_primary")]
    public bool IsPrimary { get; set; }

    [Column("sort_order")]
    public int SortOrder { get; set; }
}

[Table("product_materials")]
public class ProductMaterial
{
    [Column("product_id")]
    public int ProductId { get; set; }

    [Column("material_id")]
    public int MaterialId { get; set; }

    [ForeignKey(nameof(MaterialId))]
    public Material? Material { get; set; }
}

[Table("product_stones")]
public class ProductStone
{
    [Column("product_id")]
    public int ProductId { get; set; }

    [Column("stone_id")]
    public int StoneId { get; set; }

    [ForeignKey(nameof(StoneId))]
    public Stone? Stone { get; set; }
}

[Table("product_sizes")]
public class ProductSize
{
    [Column("id")]
    public int Id { get; set; }

    [Column("product_id")]
    public int ProductId { get; set; }

    [Column("size_label")]
    public string SizeLabel { get; set; } = string.Empty;

    [Column("sort_order")]
    public int SortOrder { get; set; }
}