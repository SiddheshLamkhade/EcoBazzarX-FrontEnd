import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Package, Truck, CheckCircle, XCircle, Leaf } from 'lucide-react';
import { orderService } from '../../services/orderService';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  useEffect(() => {
    let active = true;

    const fetchOrders = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await orderService.getMyOrders();
        if (!active) return;
        setOrders(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Failed to load orders', err);
        if (active) {
          setError('We could not load your latest orders. Please try again.');
          setOrders([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchOrders();
    return () => {
      active = false;
    };
  }, []);

  const statusMeta = {
    PENDING: { label: 'Pending', badge: 'bg-yellow-100 text-yellow-800', icon: Package, iconColor: 'text-yellow-600', filter: 'pending' },
    CONFIRMED: { label: 'Confirmed', badge: 'bg-blue-100 text-blue-800', icon: Package, iconColor: 'text-blue-600', filter: 'pending' },
    SHIPPED: { label: 'Shipped', badge: 'bg-blue-100 text-blue-800', icon: Truck, iconColor: 'text-blue-600', filter: 'pending' },
    DELIVERED: { label: 'Delivered', badge: 'bg-green-100 text-green-800', icon: CheckCircle, iconColor: 'text-green-600', filter: 'delivered' },
    CANCELLED: { label: 'Cancelled', badge: 'bg-red-100 text-red-800', icon: XCircle, iconColor: 'text-red-600', filter: 'cancelled' },
  };

  const getStatusMeta = (status) => statusMeta[status?.toUpperCase()] || statusMeta.PENDING;

  const filterOrders = (filterKey) => {
    if (!filterKey) return orders;
    return orders.filter((order) => getStatusMeta(order.status).filter === filterKey);
  };

  const stats = useMemo(() => {
    const aggregate = orders.reduce(
      (acc, order) => {
        const meta = getStatusMeta(order.status);
        acc.total += 1;
        if (meta.filter === 'delivered') acc.delivered += 1;
        if (meta.filter === 'pending') acc.pending += 1;
        if (meta.filter === 'cancelled') acc.cancelled += 1;
        acc.spent += meta.filter === 'cancelled' ? 0 : order.totalPrice || 0;
        acc.carbon += order.totalCarbon || 0;
        return acc;
      },
      { total: 0, delivered: 0, pending: 0, cancelled: 0, spent: 0, carbon: 0 }
    );
    return aggregate;
  }, [orders]);

  const handleViewDetails = (order) => {
    setSelectedOrderId((prev) => (prev === order.id ? null : order.id));
  };

  const selectedOrder = useMemo(
    () => orders.find((order) => order.id === selectedOrderId) || null,
    [orders, selectedOrderId]
  );

  const OrderList = ({ orders, onView }) => (
    <div className="space-y-4">
      {loading ? (
        [...Array(3)].map((_, idx) => (
          <Card key={`skeleton-${idx}`} className="animate-pulse">
            <CardContent className="p-6 space-y-4">
              <div className="h-6 bg-gray-200 rounded w-2/3" />
              <div className="grid md:grid-cols-4 gap-4">
                {[...Array(4)].map((__, i) => (
                  <div key={i} className="space-y-2">
                    <div className="h-3 bg-gray-200 rounded" />
                    <div className="h-4 bg-gray-200 rounded" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))
      ) : orders.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <Package className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <p>No orders found</p>
        </div>
      ) : (
        orders.map((order) => {
          const meta = getStatusMeta(order.status);
          const Icon = meta.icon;
          const itemsCount = order.items?.reduce((sum, item) => sum + (item.quantity || 0), 0) || 0;
          const totalAmount = order.totalPrice || 0;
          const carbon = order.totalCarbon || 0;

          return (
            <Card key={order.id}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <Icon className={`w-5 h-5 ${meta.iconColor}`} />
                    <div>
                      <h4 className="mb-1">Order ORD-{String(order.id).padStart(3, '0')}</h4>
                      <p className="text-sm text-gray-600">
                        Placed on {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : '—'}
                      </p>
                    </div>
                  </div>
                  <Badge className={meta.badge}>{meta.label.toUpperCase()}</Badge>
                </div>

                <div className="grid md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-xs text-gray-600 mb-1">Items</p>
                    <p className="text-sm">{itemsCount} products</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 mb-1">Total Amount</p>
                    <p className="text-sm text-emerald-600">${totalAmount.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 mb-1">Carbon Footprint</p>
                    <p className="text-sm flex items-center gap-1">
                      <Leaf className="w-3 h-3 text-emerald-600" />
                      {carbon.toFixed(1)} kg CO₂
                    </p>
                  </div>
                  <div className="flex items-end">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() => onView(order)}
                    >
                      {selectedOrderId === order.id ? 'Hide Details' : 'View Details'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Total Orders</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{loading ? '...' : stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Delivered</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl text-green-600">{loading ? '...' : stats.delivered}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Total Spent</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl text-emerald-600">{loading ? '...' : `$${stats.spent.toFixed(2)}`}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">CO₂ Saved</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl text-blue-600">{loading ? '...' : `${stats.carbon.toFixed(1)} kg`}</div>
          </CardContent>
        </Card>
      </div>

      {error && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="text-sm text-amber-900 p-4">{error}</CardContent>
        </Card>
      )}

      {/* Orders List */}
      <Card>
        <CardHeader>
          <CardTitle>My Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all">
            <TabsList>
              <TabsTrigger value="all">All Orders</TabsTrigger>
              <TabsTrigger value="delivered">Delivered</TabsTrigger>
              <TabsTrigger value="pending">Pending</TabsTrigger>
              <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="mt-6">
              <OrderList orders={orders} onView={handleViewDetails} />
            </TabsContent>
            <TabsContent value="delivered" className="mt-6">
              <OrderList orders={filterOrders('delivered')} onView={handleViewDetails} />
            </TabsContent>
            <TabsContent value="pending" className="mt-6">
              <OrderList orders={filterOrders('pending')} onView={handleViewDetails} />
            </TabsContent>
            <TabsContent value="cancelled" className="mt-6">
              <OrderList orders={filterOrders('cancelled')} onView={handleViewDetails} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {selectedOrder && (
        <Card>
          <CardHeader>
            <CardTitle>Order Details</CardTitle>
            <p className="text-sm text-gray-500">
              Order {`ORD-${String(selectedOrder.id).padStart(3, '0')}`} •{' '}
              {selectedOrder.createdAt
                ? new Date(selectedOrder.createdAt).toLocaleString()
                : '—'}
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2">
              {(() => {
                const meta = getStatusMeta(selectedOrder.status);
                return <Badge className={meta.badge}>{meta.label}</Badge>;
              })()}
              <span className="text-sm text-gray-500">
                {selectedOrder.items?.reduce((sum, item) => sum + (item.quantity || 0), 0) || 0} items
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <Card>
                <CardContent className="p-4">
                  <p className="text-xs text-gray-500 mb-1">Total Amount</p>
                  <p className="text-lg text-emerald-600">
                    ${Number(selectedOrder.totalPrice || selectedOrder.totalAmount || 0).toFixed(2)}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <p className="text-xs text-gray-500 mb-1">Carbon Footprint</p>
                  <p className="text-lg text-blue-600 flex items-center gap-1">
                    <Leaf className="w-4 h-4" />
                    {Number(selectedOrder.totalCarbon || 0).toFixed(1)} kg CO₂
                  </p>
                </CardContent>
              </Card>
            </div>

            <div>
              <h4 className="text-sm font-semibold mb-2">Items</h4>
              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {selectedOrder.items?.length ? (
                  selectedOrder.items.map((item, index) => (
                    <div key={`${item.productId}-${index}`} className="flex justify-between text-sm">
                      <div>
                        <p className="font-medium">{item.productName}</p>
                        <p className="text-gray-500">
                          {item.quantity} × ${Number(item.priceAtPurchase || 0).toFixed(2)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-emerald-600">
                          ${(Number(item.priceAtPurchase || 0) * (item.quantity || 0)).toFixed(2)}
                        </p>
                        <p className="text-xs text-gray-500 flex items-center gap-1 justify-end">
                          <Leaf className="w-3 h-3" />
                          {Number(item.carbonAtPurchase || 0).toFixed(1)} kg
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500">No item details available.</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
