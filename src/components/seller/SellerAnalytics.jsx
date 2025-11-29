import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { DollarSign, ShoppingCart, Package, TrendingUp } from 'lucide-react';
import { apiFetch } from '../../services/apiClient';

export default function SellerAnalytics() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    revenue: 0,
    growth: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const fetchStats = async () => {
      setIsLoading(true);
      setError('');
      try {
        const data = await apiFetch('/api/seller/dashboard-stats');
        if (!isMounted) return;
        setStats({
          totalProducts: data?.totalProducts ?? 0,
          totalOrders: data?.totalOrders ?? 0,
          revenue: data?.revenue ?? 0,
          growth: data?.growth ?? 0,
        });
      } catch (err) {
        console.error('Failed to load seller analytics data', err);
        if (isMounted) {
          setError('Unable to load the latest analytics. Showing zeros for now.');
          setStats({ totalProducts: 0, totalOrders: 0, revenue: 0, growth: 0 });
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchStats();
    return () => {
      isMounted = false;
    };
  }, []);

  const salesData = [
    { month: 'Jan', sales: 2400, orders: 24 },
    { month: 'Feb', sales: 3200, orders: 32 },
    { month: 'Mar', sales: 2800, orders: 28 },
    { month: 'Apr', sales: 4100, orders: 41 },
    { month: 'May', sales: 3800, orders: 38 },
    { month: 'Jun', sales: 4500, orders: 45 },
  ];

  const metricCards = useMemo(() => ([
    {
      title: 'Total Revenue',
      value: isLoading ? '...' : `$${stats.revenue.toFixed(2)}`,
      change: isLoading ? '' : `${stats.growth >= 0 ? '+' : ''}${stats.growth.toFixed(1)}% vs last 30d`,
      icon: DollarSign,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-100',
    },
    {
      title: 'Total Orders',
      value: isLoading ? '...' : stats.totalOrders.toString(),
      change: '',
      icon: ShoppingCart,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      title: 'Products Listed',
      value: isLoading ? '...' : stats.totalProducts.toString(),
      change: '',
      icon: Package,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
    {
      title: 'Growth Rate',
      value: isLoading ? '...' : `${stats.growth >= 0 ? '+' : ''}${stats.growth.toFixed(1)}%`,
      change: isLoading ? '' : 'vs prev. 30d',
      icon: TrendingUp,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
    },
  ]), [stats, isLoading]);

  return (
    <div className="space-y-6">
      <div>
        <h2>Analytics</h2>
        <p className="text-gray-600 mt-2">Track your sales performance</p>
      </div>

      {error && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="text-sm text-amber-900 p-4">{error}</CardContent>
        </Card>
      )}

      <div className="grid md:grid-cols-4 gap-6">
        {metricCards.map((stat, index) => (
          <Card key={index}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`${stat.bgColor} p-3 rounded-lg`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
                <div className="flex items-end gap-2">
                  <span className="text-2xl">{stat.value}</span>
                  {stat.change && (
                    <span className="text-sm text-green-600 mb-1">{stat.change}</span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Sales</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="sales" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Order Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="orders" stroke="#3b82f6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Top Performing Products</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { name: 'Organic Cotton T-Shirt', sales: 145, revenue: 4350 },
              { name: 'Bamboo Toothbrush Set', sales: 89, revenue: 1423 },
              { name: 'Reusable Water Bottle', sales: 67, revenue: 2010 },
              { name: 'Eco-Friendly Tote Bag', sales: 54, revenue: 1620 },
            ].map((product, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex-1">
                  <h4 className="mb-1">{product.name}</h4>
                  <p className="text-sm text-gray-600">{product.sales} units sold</p>
                </div>
                <div className="text-right">
                  <p className="text-emerald-600">${product.revenue.toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
