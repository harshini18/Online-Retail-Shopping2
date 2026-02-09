import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LayoutDashboard, Package, BarChart3, Settings, LogOut,
    Plus, Edit, Trash2, Check, X, Bell, Users, TrendingUp, AlertTriangle
} from 'lucide-react';
import { productAPI, categoryAPI, inventoryAPI, orderAPI, notificationAPI } from '../services/api';

const AdminDashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('dashboard');
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [showProductModal, setShowProductModal] = useState(false);
    const [newProduct, setNewProduct] = useState({ name: '', description: '', price: '', categoryId: 1, imageUrl: '' });
    const [inventoryMap, setInventoryMap] = useState({});
    const [showStockModal, setShowStockModal] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [stockAction, setStockAction] = useState('add'); // 'add' or 'set'
    const [stockQuantity, setStockQuantity] = useState('');

    useEffect(() => {
        if (user?.role !== 'ADMIN') {
            navigate('/dashboard');
        }
        loadData();
    }, [user]);

    const loadData = async () => {
        try {
            const [productsRes, ordersRes] = await Promise.all([
                productAPI.getAll(),
                orderAPI.getAllOrders().catch((err) => {
                    console.error("Failed to load orders", err);
                    return { data: [] };
                })
            ]);
            setProducts(productsRes.data || []);
            setOrders(ordersRes.data || []);

            // Load inventory for all products
            if (productsRes.data && productsRes.data.length > 0) {
                loadInventoryData(productsRes.data);
            }
        } catch (error) {
            console.error('Error loading data:', error);
        }
    };

    const loadInventoryData = async (productList) => {
        const inventoryData = {};
        await Promise.all(
            productList.map(async (product) => {
                try {
                    const res = await inventoryAPI.getStock(product.id);
                    inventoryData[product.id] = res.data?.quantity || 0;
                } catch (err) {
                    console.error(`Failed to load inventory for product ${product.id}`, err);
                    inventoryData[product.id] = 0;
                }
            })
        );
        setInventoryMap(inventoryData);
    };

    const handleApproveOrder = async (orderId) => {
        try {
            await orderAPI.updateStatus(orderId, 'SHIPPED');
            alert('Order approved successfully!');
            loadData();
        } catch (error) {
            console.error('Error approving order:', error);
            alert('Failed to approve order');
        }
    };

    const handleEditProduct = (product) => {
        setNewProduct({ ...product, price: product.price.toString() });
        setShowProductModal(true);
    };

    const handleSaveProduct = async () => {
        try {
            const productData = { ...newProduct, price: parseFloat(newProduct.price) };

            if (newProduct.id) {
                // Update existing
                await productAPI.update(newProduct.id, productData);
                alert('Product updated successfully!');
            } else {
                // Create new
                await productAPI.create(productData);
                await inventoryAPI.updateStock(products.length + 1, 100);

                await notificationAPI.sendNotification({
                    userId: 0,
                    type: 'EMAIL',
                    recipient: 'all@users.com',
                    subject: 'New Product Launched!',
                    message: `Check out our new product: ${newProduct.name}`
                });
                alert('Product created and users notified!');
            }

            setShowProductModal(false);
            setNewProduct({ name: '', description: '', price: '', categoryId: 1, imageUrl: '' });
            loadData();
        } catch (error) {
            console.error('Error saving product:', error);
            alert('Failed to save product');
        }
    };

    const handleManageStock = (product) => {
        setSelectedProduct(product);
        setStockAction('add');
        setStockQuantity('');
        setShowStockModal(true);
    };

    const handleUpdateStock = async () => {
        if (!selectedProduct || !stockQuantity) {
            alert('Please enter a valid quantity');
            return;
        }

        try {
            const quantity = parseInt(stockQuantity);
            if (isNaN(quantity) || quantity < 0) {
                alert('Please enter a valid positive number');
                return;
            }

            if (stockAction === 'add') {
                await inventoryAPI.addToStock(selectedProduct.id, quantity);
                alert(`Added ${quantity} units to ${selectedProduct.name}`);
            } else {
                await inventoryAPI.updateStock(selectedProduct.id, quantity);
                alert(`Stock updated to ${quantity} units for ${selectedProduct.name}`);
            }

            setShowStockModal(false);
            setStockQuantity('');
            loadData();
        } catch (error) {
            console.error('Error updating stock:', error);
            alert('Failed to update stock: ' + (error.response?.data?.message || error.message));
        }
    };

    const handleCreateProduct = handleSaveProduct; // Alias for backward compatibility if needed, though we use handleSaveProduct now

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <div className="min-h-screen flex">
            {/* Sidebar */}
            <div className="w-64 bg-white shadow-xl p-6">
                <div className="flex items-center gap-3 mb-8">
                    <div className="bg-gradient-primary p-2 rounded-xl">
                        <Package className="w-6 h-6 text-white" />
                    </div>
                    <h1 className="text-xl font-bold text-gray-800">Admin Panel</h1>
                </div>

                <nav className="space-y-2">
                    <button
                        onClick={() => setActiveTab('dashboard')}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'dashboard' ? 'bg-gradient-primary text-white' : 'text-gray-600 hover:bg-gray-100'
                            }`}
                    >
                        <LayoutDashboard className="w-5 h-5" />
                        <span>Dashboard</span>
                    </button>
                    <button
                        onClick={() => setActiveTab('products')}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'products' ? 'bg-gradient-primary text-white' : 'text-gray-600 hover:bg-gray-100'
                            }`}
                    >
                        <Package className="w-5 h-5" />
                        <span>Products</span>
                    </button>
                    <button
                        onClick={() => setActiveTab('orders')}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'orders' ? 'bg-gradient-primary text-white' : 'text-gray-600 hover:bg-gray-100'
                            }`}
                    >
                        <BarChart3 className="w-5 h-5" />
                        <span>Orders</span>
                    </button>
                </nav>

                <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 mt-auto text-red-600 hover:bg-red-50 rounded-xl transition-all absolute bottom-6"
                >
                    <LogOut className="w-5 h-5" />
                    <span>Logout</span>
                </button>
            </div>

            {/* Main Content */}
            <div className="flex-1 p-8">
                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-3xl font-bold text-gray-800">
                        {activeTab === 'dashboard' && 'Dashboard (v1.2)'}
                        {activeTab === 'products' && 'Product Management'}
                        {activeTab === 'orders' && 'Order Management'}
                    </h2>
                    <div className="flex items-center gap-3">
                        <Bell className="w-6 h-6 text-gray-600" />
                        <div className="flex items-center gap-2">
                            <div className="w-10 h-10 bg-gradient-primary rounded-full flex items-center justify-center text-white font-bold">
                                A
                            </div>
                            <span className="font-semibold">Admin</span>
                        </div>
                    </div>
                </div>

                {/* Dashboard Tab */}
                {activeTab === 'dashboard' && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="card bg-gradient-to-br from-purple-500 to-purple-700 text-white">
                            <h3 className="text-lg mb-2">Total Products</h3>
                            <p className="text-4xl font-bold">{products.length}</p>
                        </div>
                        <div className="card bg-gradient-to-br from-pink-500 to-pink-700 text-white">
                            <h3 className="text-lg mb-2">Total Orders</h3>
                            <p className="text-4xl font-bold">{orders.length}</p>
                        </div>
                        <div className="card bg-gradient-to-br from-cyan-500 to-cyan-700 text-white">
                            <h3 className="text-lg mb-2">Pending Approvals</h3>
                            <p className="text-4xl font-bold">{orders.filter(o => o.status === 'CONFIRMED').length}</p>
                        </div>
                    </div>
                )}

                {/* Products Tab */}
                {activeTab === 'products' && (
                    <div>
                        <button
                            onClick={() => {
                                setNewProduct({ name: '', description: '', price: '', categoryId: 1, imageUrl: '' });
                                setShowProductModal(true);
                            }}
                            className="btn-primary mb-6 flex items-center gap-2"
                        >
                            <Plus className="w-5 h-5" />
                            Add New Product
                        </button>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {products.map((product) => {
                                const stock = inventoryMap[product.id] || 0;
                                const isLowStock = stock > 0 && stock < 10;
                                const isOutOfStock = stock === 0;

                                return (
                                    <div key={product.id} className="card relative">
                                        {/* Stock Badge */}
                                        <div className="absolute top-4 right-4 z-10">
                                            {isOutOfStock ? (
                                                <span className="px-3 py-1 bg-red-500 text-white text-xs font-bold rounded-full flex items-center gap-1">
                                                    <X className="w-3 h-3" />
                                                    Out of Stock
                                                </span>
                                            ) : isLowStock ? (
                                                <span className="px-3 py-1 bg-yellow-500 text-white text-xs font-bold rounded-full flex items-center gap-1">
                                                    <AlertTriangle className="w-3 h-3" />
                                                    Low Stock
                                                </span>
                                            ) : (
                                                <span className="px-3 py-1 bg-green-500 text-white text-xs font-bold rounded-full">
                                                    In Stock
                                                </span>
                                            )}
                                        </div>

                                        <div className="h-48 bg-white rounded-xl mb-4 flex items-center justify-center overflow-hidden">
                                            <img src={product.imageUrl} alt={product.name} className="max-h-full object-contain" />
                                        </div>
                                        <h3 className="font-bold text-lg mb-2">{product.name}</h3>
                                        <p className="text-gray-600 text-sm mb-2 line-clamp-2">{product.description}</p>

                                        {/* Stock Display */}
                                        <div className="mb-3 p-2 bg-gray-50 rounded-lg">
                                            <p className="text-sm text-gray-600">Current Stock</p>
                                            <p className={`text-2xl font-bold ${isOutOfStock ? 'text-red-600' : isLowStock ? 'text-yellow-600' : 'text-green-600'}`}>
                                                {stock} units
                                            </p>
                                        </div>

                                        <p className="text-2xl font-bold text-primary-600 mb-4">₹{product.price}</p>
                                        <div className="flex flex-col gap-2">
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleEditProduct(product)}
                                                    className="btn-secondary flex-1 flex items-center justify-center gap-1"
                                                >
                                                    <Edit className="w-4 h-4" />
                                                    Edit
                                                </button>
                                                <button className="px-4 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                            <button
                                                onClick={() => handleManageStock(product)}
                                                className="w-full px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-xl hover:from-cyan-600 hover:to-blue-600 flex items-center justify-center gap-2 font-semibold"
                                            >
                                                <TrendingUp className="w-4 h-4" />
                                                Manage Stock
                                            </button>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                )}

                {/* Orders Tab */}
                {activeTab === 'orders' && (
                    <div className="card">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b">
                                    <th className="text-left py-3 px-4">Order ID</th>
                                    <th className="text-left py-3 px-4">User ID</th>
                                    <th className="text-left py-3 px-4">Txn ID</th>
                                    <th className="text-left py-3 px-4">Amount</th>
                                    <th className="text-left py-3 px-4">Address</th>
                                    <th className="text-left py-3 px-4">Status</th>
                                    <th className="text-left py-3 px-4">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map((order) => (
                                    <tr key={order.id} className="border-b hover:bg-gray-50">
                                        <td className="py-3 px-4">#{order.id}</td>
                                        <td className="py-3 px-4">{order.userId}</td>
                                        <td className="py-3 px-4 font-mono text-xs">{order.transactionId || 'N/A'}</td>
                                        <td className="py-3 px-4">₹{order.totalAmount}</td>
                                        <td className="py-3 px-4">{order.shippingAddress}</td>
                                        <td className="py-3 px-4">
                                            <span className={`px-3 py-1 rounded-full text-sm ${order.status === 'CONFIRMED' ? 'bg-yellow-100 text-yellow-800' :
                                                order.status === 'SHIPPED' ? 'bg-green-100 text-green-800' :
                                                    'bg-gray-100 text-gray-800'
                                                }`}>
                                                {order.status}
                                            </span>
                                        </td>
                                        <td className="py-3 px-4">
                                            {order.status === 'CONFIRMED' && (
                                                <button
                                                    onClick={() => handleApproveOrder(order.id)}
                                                    className="btn-primary px-4 py-2 flex items-center gap-1"
                                                >
                                                    <Check className="w-4 h-4" />
                                                    Approve
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Product Modal */}
            {showProductModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="card w-full max-w-md">
                        <h3 className="text-2xl font-bold mb-4">
                            {newProduct.id ? 'Edit Product' : 'Add New Product'}
                        </h3>
                        <div className="space-y-4">
                            <input
                                type="text"
                                placeholder="Product Name"
                                className="input-field"
                                value={newProduct.name}
                                onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                            />
                            <textarea
                                placeholder="Description"
                                className="input-field"
                                rows="3"
                                value={newProduct.description}
                                onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                            />
                            <input
                                type="number"
                                placeholder="Price"
                                className="input-field"
                                value={newProduct.price}
                                onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                            />
                            <input
                                type="text"
                                placeholder="Image URL"
                                className="input-field"
                                value={newProduct.imageUrl}
                                onChange={(e) => setNewProduct({ ...newProduct, imageUrl: e.target.value })}
                            />
                            <div className="flex gap-3">
                                <button onClick={handleSaveProduct} className="btn-primary flex-1">
                                    {newProduct.id ? 'Update Product' : 'Create & Notify Users'}
                                </button>
                                <button onClick={() => setShowProductModal(false)} className="btn-secondary flex-1">
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Stock Management Modal */}
            {showStockModal && selectedProduct && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="card w-full max-w-md">
                        <h3 className="text-2xl font-bold mb-4">Manage Stock - {selectedProduct.name}</h3>
                        <div className="space-y-4">
                            <div className="p-4 bg-gray-50 rounded-lg">
                                <p className="text-sm text-gray-600">Current Stock</p>
                                <p className="text-3xl font-bold text-primary-600">{inventoryMap[selectedProduct.id] || 0} units</p>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold mb-2">Action</label>
                                <select
                                    className="input-field"
                                    value={stockAction}
                                    onChange={(e) => setStockAction(e.target.value)}
                                >
                                    <option value="add">Add to Current Stock</option>
                                    <option value="set">Set Absolute Stock</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold mb-2">
                                    {stockAction === 'add' ? 'Quantity to Add' : 'New Stock Quantity'}
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    placeholder="Enter quantity"
                                    className="input-field"
                                    value={stockQuantity}
                                    onChange={(e) => setStockQuantity(e.target.value)}
                                />
                            </div>

                            {stockAction === 'add' && stockQuantity && (
                                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                                    <p className="text-sm text-blue-800">
                                        New stock will be: <span className="font-bold">{(inventoryMap[selectedProduct.id] || 0) + parseInt(stockQuantity || 0)}</span> units
                                    </p>
                                </div>
                            )}

                            <div className="flex gap-3">
                                <button
                                    onClick={handleUpdateStock}
                                    className="btn-primary flex-1"
                                >
                                    Update Stock
                                </button>
                                <button
                                    onClick={() => setShowStockModal(false)}
                                    className="btn-secondary flex-1"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
