export const API_BASE_URL = 'http://localhost:5083';

export interface TagItem {
  id: number;
  name: string;
  colorCode?: string | null;
}

export type FilterItem = TagItem;

export interface ProductListItem {
  id: number;
  name: string;
  description: string;
  priceUah: number;
  type: string;
  typeId: number;
  primaryImage: string | null;
  has3D: boolean;
  isFeatured: boolean;
  rating: number;
  reviewsCount: number;
  materials: TagItem[];
  stones: TagItem[];
}

export interface ProductImage {
  id: number;
  imageUrl: string;
  isPrimary: boolean;
}

export type ProductImageItem = ProductImage;

export interface ProductDetails {
  id: number;
  name: string;
  description: string;
  priceUah: number;
  weightGrams: number | null;
  type: string;
  modelUrl: string | null;
  rating: number;
  reviewsCount: number;
  images: ProductImage[];
  materials: TagItem[];
  stones: TagItem[];
  sizes: string[];
}

export interface FiltersResponse {
  types: TagItem[];
  materials: TagItem[];
  stones: TagItem[];
}

export interface ProductQueryParams {
  search?: string;
  typeIds?: number[];
  materialIds?: number[];
  stoneIds?: number[];
  minPrice?: number;
  maxPrice?: number;
  featured?: boolean;
  sort?: string;
}

export async function fetchProducts(params: ProductQueryParams = {}): Promise<ProductListItem[]> {
  const url = new URL(`${API_BASE_URL}/api/Products`);

  if (params.search?.trim()) url.searchParams.set('search', params.search.trim());
  params.typeIds?.forEach((id) => url.searchParams.append('typeIds', String(id)));
  params.materialIds?.forEach((id) => url.searchParams.append('materialIds', String(id)));
  params.stoneIds?.forEach((id) => url.searchParams.append('stoneIds', String(id)));
  if (params.minPrice !== undefined) url.searchParams.set('minPrice', String(params.minPrice));
  if (params.maxPrice !== undefined) url.searchParams.set('maxPrice', String(params.maxPrice));
  if (params.featured !== undefined) url.searchParams.set('featured', String(params.featured));
  if (params.sort) url.searchParams.set('sort', params.sort);

  const response = await fetch(url.toString());
  if (!response.ok) throw new Error('Не вдалося завантажити каталог прикрас');
  return response.json();
}

export async function fetchProductById(id: number): Promise<ProductDetails> {
  const response = await fetch(`${API_BASE_URL}/api/Products/${id}`);
  if (!response.ok) throw new Error('Прикрасу не знайдено');
  return response.json();
}

export async function fetchFilters(): Promise<FiltersResponse> {
  const response = await fetch(`${API_BASE_URL}/api/Products/filters`);
  if (!response.ok) throw new Error('Не вдалося завантажити фільтри');
  return response.json();
}