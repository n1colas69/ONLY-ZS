'use client';

import { useSearchParams } from 'next/navigation';
import { FilterBar } from '@/components/filters/FilterBar';
import { ProductGrid } from '@/components/products/ProductGrid';
import { categories } from '@/data/categories';
import { applyFilters, parseFilters, parseSort, sortProducts } from '@/lib/filters';
import type { Product } from '@/types';

export function StaticCatalog({
  base,
  catalog,
  brands,
  category,
}: {
  base: string;
  catalog: Product[];
  brands: string[];
  category?: string;
}) {
  const searchParams = useSearchParams();
  const params = Object.fromEntries(searchParams.entries());
  const filters = parseFilters(params, categories.map((item) => item.slug));
  if (category) filters.category = null;
  const sort = parseSort(params);
  const results = sortProducts(applyFilters(catalog, filters), sort);

  return (
    <>
      <FilterBar base={base} params={params} filters={filters} sort={sort} brands={brands} count={results.length} showCategories={!category} />
      <div className="pt-6"><ProductGrid products={results} numbered /></div>
    </>
  );
}
