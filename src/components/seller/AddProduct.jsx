import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { toast } from 'sonner';
import { Upload, Leaf, Loader2 } from 'lucide-react';
import { productService } from '../../services/productService';

export default function AddProduct() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    stock: '',
    description: '',
    imageUrl: '',
    // Carbon details
    volume: '',
    weight: '',
    materialComposition: '',
    manufacturingLocation: '',
    electricityType: '',
    manufacturingEnergyUsed: '',
    packagingDetails: '',
    shippingMode: '',
    seaFreightDistance: '',
    truckDistance: '',
    lifespan: '',
    powerUsage: '',
    recyclabilityRate: '',
    biodegradabilityRate: '',
  });

  const categories = [
    'Organic Food',
    'Sustainable Fashion',
    'Eco-Friendly Products',
    'Home & Garden',
    'Electronics',
    'Beauty & Personal Care',
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.name || !formData.category || !formData.price || !formData.stock) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      // Prepare request payload matching backend AddProductRequest
      const productRequest = {
        name: formData.name,
        description: formData.description || '',
        category: formData.category,
        price: parseFloat(formData.price),
        stockQuantity: parseInt(formData.stock),
        imageUrl: formData.imageUrl || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
        carbonDetails: {
          productName: formData.name,
          volume: formData.volume || 'N/A',
          weight: formData.weight || 'N/A',
          materialComposition: formData.materialComposition || 'N/A',
          manufacturingLocation: formData.manufacturingLocation || 'N/A',
          electricityType: formData.electricityType || 'Grid',
          manufacturingEnergyUsed: formData.manufacturingEnergyUsed || 'N/A',
          packagingDetails: formData.packagingDetails || 'Standard',
          shippingMode: formData.shippingMode || 'Truck',
          seaFreightDistance: parseFloat(formData.seaFreightDistance) || 0.0,
          truckDistance: parseFloat(formData.truckDistance) || 0.0,
          lifespan: formData.lifespan || '1 year',
          powerUsage: formData.powerUsage || 'N/A',
          recyclabilityRate: parseFloat(formData.recyclabilityRate) || 0.0,
          biodegradabilityRate: parseFloat(formData.biodegradabilityRate) || 0.0,
        },
      };

      const message = await productService.createProduct(productRequest);
      toast.success(message || 'Product added successfully!');
      navigate('/seller/products');
    } catch (error) {
      toast.error(error.message || 'Failed to add product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2>Add New Product</h2>
        <p className="text-gray-600 mt-2">List a new eco-friendly product</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Product Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Product Name *</Label>
              <Input
                id="name"
                placeholder="e.g., Organic Cotton T-Shirt"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData({ ...formData, category: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price">Price (USD) *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  placeholder="29.99"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="stock">Stock Quantity *</Label>
                <Input
                  id="stock"
                  type="number"
                  placeholder="100"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Describe your eco-friendly product..."
                rows={4}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="imageUrl">Product Image URL</Label>
              <Input
                id="imageUrl"
                type="url"
                placeholder="https://example.com/image.jpg"
                value={formData.imageUrl}
                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
              />
              <p className="text-xs text-gray-500">Enter a direct URL to the product image</p>
            </div>

            {/* Carbon Details Section */}
            <div className="pt-4 border-t">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Leaf className="w-5 h-5 text-emerald-600" />
                Carbon Footprint Details
              </h3>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="weight">Weight</Label>
                  <Input
                    id="weight"
                    placeholder="e.g., 500g"
                    value={formData.weight}
                    onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="volume">Volume</Label>
                  <Input
                    id="volume"
                    placeholder="e.g., 30x20x10 cm"
                    value={formData.volume}
                    onChange={(e) => setFormData({ ...formData, volume: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="materialComposition">Material Composition</Label>
                  <Input
                    id="materialComposition"
                    placeholder="e.g., 100% Organic Cotton"
                    value={formData.materialComposition}
                    onChange={(e) => setFormData({ ...formData, materialComposition: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="manufacturingLocation">Manufacturing Location</Label>
                  <Input
                    id="manufacturingLocation"
                    placeholder="e.g., India"
                    value={formData.manufacturingLocation}
                    onChange={(e) => setFormData({ ...formData, manufacturingLocation: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="electricityType">Electricity Type</Label>
                  <Select
                    value={formData.electricityType}
                    onValueChange={(value) => setFormData({ ...formData, electricityType: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select electricity type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Solar">Solar</SelectItem>
                      <SelectItem value="Wind">Wind</SelectItem>
                      <SelectItem value="Renewable">Renewable Mix</SelectItem>
                      <SelectItem value="Grid">Grid (Standard)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="shippingMode">Shipping Mode</Label>
                  <Select
                    value={formData.shippingMode}
                    onValueChange={(value) => setFormData({ ...formData, shippingMode: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select shipping mode" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Sea Freight">Sea Freight</SelectItem>
                      <SelectItem value="Air Freight">Air Freight</SelectItem>
                      <SelectItem value="Truck">Truck</SelectItem>
                      <SelectItem value="Rail">Rail</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="recyclabilityRate">Recyclability Rate (%)</Label>
                  <Input
                    id="recyclabilityRate"
                    type="number"
                    min="0"
                    max="100"
                    placeholder="85"
                    value={formData.recyclabilityRate}
                    onChange={(e) => setFormData({ ...formData, recyclabilityRate: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="biodegradabilityRate">Biodegradability Rate (%)</Label>
                  <Input
                    id="biodegradabilityRate"
                    type="number"
                    min="0"
                    max="100"
                    placeholder="70"
                    value={formData.biodegradabilityRate}
                    onChange={(e) => setFormData({ ...formData, biodegradabilityRate: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lifespan">Product Lifespan</Label>
                  <Input
                    id="lifespan"
                    placeholder="e.g., 5 years"
                    value={formData.lifespan}
                    onChange={(e) => setFormData({ ...formData, lifespan: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="packagingDetails">Packaging Details</Label>
                  <Input
                    id="packagingDetails"
                    placeholder="e.g., Recycled cardboard"
                    value={formData.packagingDetails}
                    onChange={(e) => setFormData({ ...formData, packagingDetails: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                type="submit"
                disabled={loading}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Adding Product...
                  </>
                ) : (
                  'Add Product'
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={loading}
                onClick={() => navigate('/seller/products')}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
