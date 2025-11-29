import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Card, CardContent } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { Edit, Trash2, Eye, Leaf } from "lucide-react";
import { toast } from "sonner";
import { authService } from "../../services/authService";

interface Product {
  productId: number;
  name: string;
  category: string;
  price: number;
  stockQuantity: number;
  carbonFootprint: number;
  status?: "active" | "inactive" | string;
}

export default function SellerProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [productToView, setProductToView] = useState<Product | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const token = authService.getToken();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get("/api/seller/my-products", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (Array.isArray(res.data)) {
          setProducts(res.data);
        } else {
          console.error("Unexpected response:", res.data);
          toast.error("Invalid data format from backend");
          setProducts([]);
        }
      } catch (err) {
        console.error("Error fetching products:", err);
        toast.error("Failed to load products");
      }
    };

    fetchProducts();
  }, [token]);

  const handleDelete = async () => {
    if (!productToDelete) return;

    setIsDeleting(true);
    try {
      await axios.delete(`/api/seller/delete-product/${productToDelete.productId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      toast.success(`${productToDelete.name} deleted successfully`);
      setProducts((prev) => prev.filter((p) => p.productId !== productToDelete.productId));
    } catch (error) {
      console.error("Error deleting product:", error);
      const message = (error as any)?.response?.data || "Failed to delete product";
      toast.error(message);
    } finally {
      setIsDeleting(false);
      setIsDialogOpen(false);
      setProductToDelete(null);
    }
  };

  const openDeleteDialog = (product: Product) => {
    setProductToDelete(product);
    setIsDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2>My Products</h2>
        <Button
          className="bg-emerald-600 hover:bg-emerald-700"
          onClick={() => navigate("/seller/add-product")}
        >
          Add New Product
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Carbon (kg CO₂)</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.productId}>
                  <TableCell>{product.name}</TableCell>
                  <TableCell>{product.category}</TableCell>
                  <TableCell className="text-emerald-600">
                    ${product.price.toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={product.stockQuantity < 50 ? "destructive" : "outline"}
                    >
                      {product.stockQuantity ?? 0} units
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Leaf className="w-4 h-4 text-emerald-600" />
                      {product.carbonFootprint}
                    </div>
                  </TableCell>
                  <TableCell>
                    {(() => {
                      const status = (product.status || "active").toLowerCase();
                      const isActive = status === "active";
                      return (
                        <Badge className={isActive ? "bg-green-600" : "bg-gray-600"}>
                          {isActive ? "active" : status}
                        </Badge>
                      );
                    })()}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setProductToView(product)}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                          navigate(`/seller/products/${product.productId}/edit`, {
                            state: { product },
                          })
                        }
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-red-600 hover:text-red-700"
                        onClick={() => openDeleteDialog(product)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {isDialogOpen && productToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-emerald-50 bg-white p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
              <Trash2 className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-xl font-semibold">
              Delete {productToDelete.name}?
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              This action cannot be undone. The product will be permanently removed from your listings.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Button
                type="button"
                className="w-full bg-emerald-600 text-white hover:bg-emerald-700"
                disabled={isDeleting}
                onClick={() => {
                  if (isDeleting) return;
                  setIsDialogOpen(false);
                  setProductToDelete(null);
                }}
              >
                Keep Product
              </Button>
              <Button
                type="button"
                className="w-full bg-emerald-600 text-white hover:bg-emerald-700"
                disabled={isDeleting}
                onClick={handleDelete}
              >
                {isDeleting ? "Deleting..." : "Delete Anyway"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {productToView && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-emerald-50 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm uppercase text-emerald-600">Product preview</p>
                <h3 className="text-2xl font-semibold text-slate-900">{productToView.name}</h3>
                <p className="text-sm text-slate-500">{productToView.category}</p>
              </div>
              <div className="text-right">
                <p className="text-emerald-600 text-xl font-semibold">
                  ${productToView.price.toFixed(2)}
                </p>
                <p className="text-xs text-slate-500">{productToView.stockQuantity} units</p>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border p-3">
                <p className="text-xs uppercase text-slate-500">Carbon Footprint</p>
                <p className="mt-1 flex items-center gap-1 text-lg font-semibold text-slate-900">
                  <Leaf className="h-4 w-4 text-emerald-600" />
                  {productToView.carbonFootprint} kg CO₂e
                </p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-xs uppercase text-slate-500">Status</p>
                <p className="mt-1">
                  <Badge className="bg-emerald-600">{productToView.status ?? "active"}</Badge>
                </p>
              </div>
            </div>

            {productToView?.description && (
              <div className="mt-6">
                <p className="text-xs uppercase text-slate-500">Description</p>
                <p className="mt-1 text-sm text-slate-600">{productToView.description}</p>
              </div>
            )}

            <div className="mt-8 flex justify-end">
              <Button
                type="button"
                className="w-full bg-emerald-600 text-white hover:bg-emerald-700 sm:w-32"
                onClick={() => setProductToView(null)}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
