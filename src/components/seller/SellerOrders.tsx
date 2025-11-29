import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Package, Clock, CheckCircle, XCircle, Truck } from 'lucide-react';
import { apiFetch } from '../../services/apiClient';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { toast } from 'sonner';

type DisplayStatus = 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

interface SellerOrderItem {
  productId: number;
  productName: string;
  quantity: number;
  priceAtPurchase: number;
}

interface SellerOrder {
  orderId: number;
  status: string;
  orderDate: string;
  customerName: string;
  customerUsername: string;
  totalAmount: number;
  items: SellerOrderItem[];
}

const normalizeStatus = (status: string): DisplayStatus => {
  switch (status) {
    case 'CONFIRMED':
      return 'PROCESSING';
    case 'SHIPPED':
      return 'SHIPPED';
    case 'DELIVERED':
      return 'DELIVERED';
    case 'CANCELLED':
      return 'CANCELLED';
    case 'PENDING':
    default:
      return 'PENDING';
  }
};

const formatOrderCode = (orderId: number) => `ORD-${String(orderId).padStart(3, '0')}`;

export default function SellerOrders() {
  const [orders, setOrders] = useState<SellerOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusDialogOrder, setStatusDialogOrder] = useState<SellerOrder | null>(null);
  const [statusChoice, setStatusChoice] = useState<string>('PENDING');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchOrders = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await apiFetch('/api/seller/my-orders');
        if (!isMounted) return;
        setOrders(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Failed to load seller orders', err);
        if (isMounted) {
          setError('Could not load your latest orders. Please try again in a moment.');
          setOrders([]);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchOrders();
    return () => {
      isMounted = false;
    };
  }, []);

  const getStatusBadge = (status: DisplayStatus) => {
    const config: Record<DisplayStatus, { color: string; icon: typeof Clock }> = {
      PENDING: { color: 'bg-yellow-100 text-yellow-800', icon: Clock },
      PROCESSING: { color: 'bg-blue-100 text-blue-800', icon: Package },
      SHIPPED: { color: 'bg-purple-100 text-purple-800', icon: Truck },
      DELIVERED: { color: 'bg-green-100 text-green-800', icon: CheckCircle },
      CANCELLED: { color: 'bg-red-100 text-red-800', icon: XCircle },
    };
    const { color, icon: Icon } = config[status];
    return (
      <Badge className={color}>
        <Icon className="w-3 h-3 mr-1" />
        {status}
      </Badge>
    );
  };

  const statusCounts = orders.reduce(
    (acc, order) => {
      const status = normalizeStatus(order.status);
      if (status === 'PENDING') acc.pending += 1;
      if (status === 'PROCESSING') acc.processing += 1;
      if (status === 'SHIPPED') acc.shipped += 1;
      if (status === 'DELIVERED') acc.delivered += 1;
      return acc;
    },
    { pending: 0, processing: 0, shipped: 0, delivered: 0 }
  );

  const renderCount = (value: number) => (isLoading ? '...' : value);

  const openStatusDialog = (order: SellerOrder) => {
    setStatusDialogOrder(order);
    setStatusChoice(order.status);
  };

  const closeStatusDialog = () => {
    setStatusDialogOrder(null);
  };

  const handleStatusUpdate = async () => {
    if (!statusDialogOrder) return;
    setIsUpdatingStatus(true);
    try {
      const orderId = statusDialogOrder.orderId;
      await apiFetch(`/api/checkout/status/${orderId}?status=${statusChoice}`, {
        method: 'PUT',
      });
      setOrders((prev) =>
        prev.map((order) =>
          order.orderId === orderId ? { ...order, status: statusChoice } : order
        )
      );
      toast.success(`${formatOrderCode(orderId)} updated to ${statusChoice}.`);
      closeStatusDialog();
    } catch (err) {
      console.error('Failed to update order status', err);
      toast.error('Could not update order status.');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const statusOptions = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

  return (
    <div className="space-y-6">
      <div>
        <h2>Orders</h2>
        <p className="text-gray-600 mt-2">Manage your product orders</p>
      </div>

      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-2xl">{renderCount(statusCounts.pending)}</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Processing</p>
                <p className="text-2xl">{renderCount(statusCounts.processing)}</p>
              </div>
              <Package className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Shipped</p>
                <p className="text-2xl">{renderCount(statusCounts.shipped)}</p>
              </div>
              <Truck className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Delivered</p>
                <p className="text-2xl">{renderCount(statusCounts.delivered)}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {error && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="text-sm text-amber-900 p-4">{error}</CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
        </CardHeader>
        <CardContent>
          {orders.length === 0 && !isLoading ? (
            <p className="text-sm text-gray-500">No orders to show yet.</p>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const status = normalizeStatus(order.status);
                const customerLabel = order.customerName || order.customerUsername;
                const productSummary = order.items && order.items.length > 0
                  ? order.items.map((item) => `${item.productName} x${item.quantity}`).join(', ')
                  : 'No items recorded';
                const totalItems = order.items?.reduce((acc, item) => acc + item.quantity, 0) ?? 0;

                return (
                  <div
                    key={order.orderId}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4>{formatOrderCode(order.orderId)}</h4>
                        {getStatusBadge(status)}
                      </div>
                      <div className="grid md:grid-cols-3 gap-4 text-sm text-gray-600">
                        <div>
                          <span className="text-gray-500">Products:</span> {productSummary}
                        </div>
                        <div>
                          <span className="text-gray-500">Customer:</span> {customerLabel}
                        </div>
                        <div>
                          <span className="text-gray-500">Items:</span> {totalItems}
                        </div>
                      </div>
                      <div className="mt-2 text-sm">
                        <span className="text-gray-500">Order Date:</span>{' '}
                        {new Date(order.orderDate).toLocaleString()}
                      </div>
                    </div>
                    <div className="text-right ml-4">
                      <div className="text-emerald-600 mb-2">
                        ${order.totalAmount?.toFixed(2) ?? '0.00'}
                      </div>
                      <Button size="sm" variant="outline" onClick={() => openStatusDialog(order)}>
                        Update Status
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={Boolean(statusDialogOrder)} onOpenChange={(open) => (open ? null : closeStatusDialog())}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Update {statusDialogOrder ? formatOrderCode(statusDialogOrder.orderId) : 'Order'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-gray-600 mb-2">Select new status</p>
              <Select value={statusChoice} onValueChange={setStatusChoice}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose status" />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status.charAt(0) + status.slice(1).toLowerCase()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeStatusDialog} disabled={isUpdatingStatus}>
              Cancel
            </Button>
            <Button onClick={handleStatusUpdate} disabled={isUpdatingStatus}>
              {isUpdatingStatus ? 'Updating...' : 'Save' }
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
