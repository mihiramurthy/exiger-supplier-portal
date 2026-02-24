import ProductTable from "@/components/product-catalog/ProductTable";

export default function ProductCatalogPage() {
    return (
        <div className="flex flex-col gap-6 p-4">
            <h1 className="text-2xl font-bold">Product Catalog</h1>
            <ProductTable />
        </div>
    );
}
