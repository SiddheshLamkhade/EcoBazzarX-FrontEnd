import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Loader2, Leaf } from 'lucide-react';
import { toast } from 'sonner';
import { authService } from '../../services/authService';

const emptyForm = {
  name: '',
  category: '',
  price: '',
  stock: '',
  description: '',
  imageUrl: '',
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
};

export default function EditProduct() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const token = authService.getToken();

  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const categories = useMemo(
    () => [
      'Organic Food',
      'Sustainable Fashion',
      'Eco-Friendly Products',
      'Home & Garden',
      'Electronics',
      'Beauty & Personal Care',
    ],
    []
  );

  const productFromState = location.state?.product;

  useEffect(() => {
    const product = productFromState;
    if (product) {
      setFormData(mapProductToForm(product));
      setLoading(false);
      return;
    }

    const fetchProduct = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`/api/products/${productId}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });
        setFormData(mapProductToForm(res.data));
      } catch (error) {
        console.error('Failed to load product', error);
        toast.error('Unable to load product details');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productFromState, productId, token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!productId) return;

    if (!formData.name || !formData.category || !formData.price || !formData.stock) {
      toast.error('Please fill in all required fields');
      return;
    }

    setSaving(true);
    try {
      const payload = buildPayload(formData);
      await axios.put(`/api/seller/update-product/${productId}`, payload, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      toast.success('Product updated successfully');
      navigate('/seller/products');
    } catch (error) {
      console.error('Failed to update product', error);
      const message = error?.response?.data || 'Failed to update product';
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2>Edit Product</h2>
        <p className="mt-2 text-gray-600">Update details for this listing.</p>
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

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="price">Price (USD) *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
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
                value={formData.imageUrl}
                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
              />
            </div>

            <div className="border-t pt-4">
              <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold">
                <Leaf className="h-5 w-5 text-emerald-600" />
                Carbon Footprint Details
              </h3>
              <div className="grid gap-4 md:grid-cols-2">
                {renderTextInput('volume', 'Volume', formData, setFormData)}
                {renderTextInput('weight', 'Weight', formData, setFormData)}
                {renderTextInput('materialComposition', 'Material Composition', formData, setFormData)}
                {renderTextInput('manufacturingLocation', 'Manufacturing Location', formData, setFormData)}
                {renderTextInput('electricityType', 'Electricity Type', formData, setFormData)}
                {renderTextInput('manufacturingEnergyUsed', 'Manufacturing Energy Used', formData, setFormData)}
                {renderTextInput('packagingDetails', 'Packaging Details', formData, setFormData)}
                {renderTextInput('shippingMode', 'Shipping Mode', formData, setFormData)}
                {renderTextInput('seaFreightDistance', 'Sea Freight Distance (km)', formData, setFormData, 'number')}
                {renderTextInput('truckDistance', 'Truck Distance (km)', formData, setFormData, 'number')}
                {renderTextInput('lifespan', 'Lifespan', formData, setFormData)}
                {renderTextInput('powerUsage', 'Power Usage', formData, setFormData)}
                {renderTextInput('recyclabilityRate', 'Recyclability Rate (%)', formData, setFormData, 'number')}
                {renderTextInput('biodegradabilityRate', 'Biodegradability Rate (%)', formData, setFormData, 'number')}
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => navigate('/seller/products')}>
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-emerald-600 text-white hover:bg-emerald-700"
                disabled={saving}
              >
                {saving ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" /> Saving...
                  </span>
                ) : (
                  'Save Changes'
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function mapProductToForm(product = {}) {
  const carbon = product.carbonDetails || product;
  return {
    name: product.name || '',
    category: product.category || '',
    price: product.price != null ? String(product.price) : '',
    stock: product.stockQuantity != null ? String(product.stockQuantity) : String(product.stock || ''),
    description: product.description || '',
    imageUrl: product.imageUrl || '',
    volume: carbon.volume || '',
    weight: carbon.weight || '',
    materialComposition: carbon.materialComposition || '',
    manufacturingLocation: carbon.manufacturingLocation || '',
    electricityType: carbon.electricityType || '',
    manufacturingEnergyUsed: carbon.manufacturingEnergyUsed || '',
    packagingDetails: carbon.packagingDetails || '',
    shippingMode: carbon.shippingMode || '',
    seaFreightDistance: carbon.seaFreightDistance != null ? String(carbon.seaFreightDistance) : '',
    truckDistance: carbon.truckDistance != null ? String(carbon.truckDistance) : '',
    lifespan: carbon.lifespan || '',
    powerUsage: carbon.powerUsage || '',
    recyclabilityRate: carbon.recyclabilityRate != null ? String(carbon.recyclabilityRate) : '',
    biodegradabilityRate: carbon.biodegradabilityRate != null ? String(carbon.biodegradabilityRate) : '',
  };
}

function buildPayload(form) {
  return {
    name: form.name,
    description: form.description,
    category: form.category,
    price: parseFloat(form.price),
    stockQuantity: parseInt(form.stock, 10),
    imageUrl: form.imageUrl,
    carbonDetails: {
      productName: form.name,
      volume: form.volume,
      weight: form.weight,
      materialComposition: form.materialComposition,
      manufacturingLocation: form.manufacturingLocation,
      electricityType: form.electricityType,
      manufacturingEnergyUsed: form.manufacturingEnergyUsed,
      packagingDetails: form.packagingDetails,
      shippingMode: form.shippingMode,
      seaFreightDistance: parseFloat(form.seaFreightDistance) || 0,
      truckDistance: parseFloat(form.truckDistance) || 0,
      lifespan: form.lifespan,
      powerUsage: form.powerUsage,
      recyclabilityRate: parseFloat(form.recyclabilityRate) || 0,
      biodegradabilityRate: parseFloat(form.biodegradabilityRate) || 0,
    },
  };
}

function renderTextInput(key, label, formData, setFormData, type = 'text') {
  return (
    <div className="space-y-2">
      <Label htmlFor={key}>{label}</Label>
      <Input
        id={key}
        type={type}
        value={formData[key]}
        onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
      />
    </div>
  );
}
