using LuneApi.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LuneApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    private readonly AppDbContext _db;

    public ProductsController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<IActionResult> GetProducts(
        [FromQuery] string? search,
        [FromQuery] int[]? typeIds,
        [FromQuery] int[]? materialIds,
        [FromQuery] int[]? stoneIds,
        [FromQuery] int? minPrice,
        [FromQuery] int? maxPrice,
        [FromQuery] bool? featured,
        [FromQuery] string? sort)
    {
        var query = _db.Products
            .Where(p => p.IsActive)
            .Include(p => p.Type)
            .Include(p => p.Images)
            .Include(p => p.ProductMaterials).ThenInclude(pm => pm.Material)
            .Include(p => p.ProductStones).ThenInclude(ps => ps.Stone)
            .AsQueryable();

        if (typeIds is { Length: > 0 })
            query = query.Where(p => typeIds.Contains(p.TypeId));

        if (materialIds is { Length: > 0 })
            query = query.Where(p => p.ProductMaterials.Any(pm => materialIds.Contains(pm.MaterialId)));

        if (stoneIds is { Length: > 0 })
            query = query.Where(p => p.ProductStones.Any(ps => stoneIds.Contains(ps.StoneId)));

        if (minPrice.HasValue)
            query = query.Where(p => p.PriceUah >= minPrice.Value);

        if (maxPrice.HasValue)
            query = query.Where(p => p.PriceUah <= maxPrice.Value);

        if (featured == true)
            query = query.Where(p => p.IsFeatured);

        query = sort switch
        {
            "price_asc" => query.OrderBy(p => p.PriceUah),
            "price_desc" => query.OrderByDescending(p => p.PriceUah),
            "rating" => query.OrderByDescending(p => p.Rating),
            _ => query.OrderByDescending(p => p.PopularityScore)
        };

        var items = await query.Select(p => new
        {
            p.Id,
            p.Name,
            p.Description,
            p.PriceUah,
            Type = p.Type != null ? p.Type.Name : "",
            p.TypeId,
            PrimaryImage = p.Images
                .OrderByDescending(i => i.IsPrimary)
                .ThenBy(i => i.SortOrder)
                .Select(i => i.ImageUrl)
                .FirstOrDefault(),
            Has3D = p.ModelUrl != null,
            p.IsFeatured,
            p.Rating,
            p.ReviewsCount,
            Materials = p.ProductMaterials.Select(pm => new
            {
                pm.Material!.Id,
                pm.Material.Name,
                pm.Material.ColorCode
            }),
            Stones = p.ProductStones.Select(ps => new
            {
                ps.Stone!.Id,
                ps.Stone.Name,
                ps.Stone.ColorCode
            })
        }).ToListAsync();
        
        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();
            items = items
                .Where(p =>
                    p.Name.Contains(term, StringComparison.OrdinalIgnoreCase) ||
                    p.Description.Contains(term, StringComparison.OrdinalIgnoreCase))
                .ToList();
        }

        return Ok(items);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetProductById(int id)
    {
        var product = await _db.Products
            .Where(p => p.IsActive && p.Id == id)
            .Include(p => p.Type)
            .Include(p => p.Images)
            .Include(p => p.ProductMaterials).ThenInclude(pm => pm.Material)
            .Include(p => p.ProductStones).ThenInclude(ps => ps.Stone)
            .Include(p => p.Sizes)
            .FirstOrDefaultAsync();

        if (product == null)
            return NotFound(new { message = "Прикрасу не знайдено" });

        return Ok(new
        {
            product.Id,
            product.Name,
            product.Description,
            product.PriceUah,
            product.WeightGrams,
            Type = product.Type?.Name ?? "",
            product.ModelUrl,
            product.Rating,
            product.ReviewsCount,
            Images = product.Images
                .OrderByDescending(i => i.IsPrimary)
                .ThenBy(i => i.SortOrder)
                .Select(i => new { i.Id, i.ImageUrl, i.IsPrimary }),
            Materials = product.ProductMaterials.Select(pm => new
            {
                pm.Material!.Id,
                pm.Material.Name,
                pm.Material.ColorCode
            }),
            Stones = product.ProductStones.Select(ps => new
            {
                ps.Stone!.Id,
                ps.Stone.Name,
                ps.Stone.ColorCode
            }),
            Sizes = product.Sizes
                .OrderBy(s => s.SortOrder)
                .Select(s => s.SizeLabel)
        });
    }

    [HttpGet("filters")]
    public async Task<IActionResult> GetFilters()
    {
        var types = await _db.JewelryTypes.OrderBy(t => t.Id).ToListAsync();
        var materials = await _db.Materials.OrderBy(m => m.Id).ToListAsync();
        var stones = await _db.Stones.OrderBy(s => s.Id).ToListAsync();

        return Ok(new { types, materials, stones });
    }
}