import { saleTotals, type SaleDiscount } from './saleTotals';
import { Pencil } from 'lucide-react';
import axios from 'axios';
import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { PageTemplate } from '@/components/page-template';
import { Search, ShoppingCart, Plus, Minus, Trash2, CreditCard, Bookmark, History, LayoutGrid, List, Check, X, Receipt, Package, Tag, User, Settings } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTranslation } from 'react-i18next';
import { Separator } from '@/components/ui/separator';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command } from 'cmdk';
import { ChevronDown } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { router, usePage } from '@inertiajs/react';
import { getImageUrl } from '@/utils/image-helper';
import VariantSelector from './components/VariantSelector';
import AddCustomerDialog, { type POSCustomer } from './components/AddCustomerDialog';
import { formatCurrency } from '@/utils/helpers';
import { Permission } from '@/components/Permission';
import { usePermissions } from '@/hooks/usePermissions';

function CustomerPicker({ customers, selected, onChange }: {
  customers: POSCustomer[];
  selected?: POSCustomer;
  onChange: (id: string | number) => void;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="min-w-32 max-w-full flex-1 justify-between font-normal">
          <span className="truncate">{selected?.name || t('Select customer')}</span>
          <ChevronDown size={16} className="opacity-60" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" collisionPadding={10} aria-label={t('Select customer')}
        className="w-[var(--radix-popover-trigger-width)] min-w-[min(19rem,calc(100vw-20px))] rounded-xl p-0 shadow-lg">
        <Command label={t('Select customer')} filter={(_, query, keywords) => {
          const term = query.trim().toLowerCase();
          const digits = term.replace(/[^0-9]/g, '');
          const [name, phone, email] = keywords || [];
          const match = [name, phone, email].some(value => value?.toLowerCase().includes(term));
          return match || (digits && /^[+0-9 ().-]+$/.test(term) && phone?.replace(/[^0-9]/g, '').includes(digits)) ? 1 : 0;
        }}>
          <div className="flex items-center gap-2 border-b px-3">
            <Search size={16} className="shrink-0 text-muted-foreground" />
            <Command.Input autoComplete="off" placeholder={t('Search by name, phone or email')}
              className="h-11 min-w-0 flex-1 bg-transparent text-sm outline-none" />
          </div>
          <Command.List className="overflow-y-scroll overscroll-contain p-1"
            style={{maxHeight:'min(18rem, 42dvh, calc(var(--radix-popover-content-available-height) - 48px))', scrollbarGutter:'stable', scrollbarWidth:'auto', scrollbarColor:'#059669 transparent'}}>
            <Command.Empty className="p-5 text-center text-sm text-muted-foreground">{t('No customers found')}</Command.Empty>
            {customers.map(customer => (
              <Command.Item key={customer.id} value={String(customer.id)}
                keywords={[customer.name, String(customer.phone ?? ''), customer.email ?? '']}
                onSelect={() => { onChange(customer.id); setOpen(false); }}
                className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm data-[selected=true]:bg-primary/10">
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{customer.name}</span>
                  {customer.phone && <span className="block truncate text-xs text-muted-foreground">{customer.phone}</span>}
                </span>
                {String(selected?.id) === String(customer.id) && <Check size={16} className="text-primary"/>}
              </Command.Item>
            ))}
          </Command.List>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

export default function POS() {
  const { t } = useTranslation();
  const { products, customers: allCustomers, categories, settings, businessMode } = usePage().props as any;
  const [cart, setCart] = useState<any[]>([]);
  const cartPanel = useRef<HTMLDivElement>(null);
  const feedbackTimer = useRef<number>();
  const [lastAdded, setLastAdded] = useState('');
  const itemCount = cart.reduce((count, item) => count + Number(item.quantity), 0);

  useEffect(() => () => window.clearTimeout(feedbackTimer.current), []);

  const [editing,setEditing] = useState<any>(null);
  const [savingEdit,setSavingEdit] = useState(false);
  const [editError,setEditError] = useState('');
  const today = () => {
    const now = new Date();
    return new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
  };
  const [extras,setExtras] = useState<any>(() => JSON.parse(localStorage.getItem('pos_extras') || '{}'));
  const updateExtras = (value:any) => {
    setExtras(value);
    localStorage.setItem('pos_extras',JSON.stringify(value));
  };
  const rates = settings.sale_rates || [settings.tax_rate];
  const [createdCustomers, setCreatedCustomers] = useState<POSCustomer[]>([]);

  // Filter customers based on guest checkout setting
  const isGuestCheckoutEnabled = settings?.enable_guest_checkout !== false;
  const customers = React.useMemo(() => {
    const recent = new Set(createdCustomers.map(customer => String(customer.id)));
    return [
      ...createdCustomers,
      ...allCustomers.filter((customer: POSCustomer) =>
        (isGuestCheckoutEnabled || customer.id !== 'walk-in') && !recent.has(String(customer.id))
      ),
    ];
  }, [allCustomers, createdCustomers, isGuestCheckoutEnabled]);

  const defaultCustomer = customers.length > 0 ? (isGuestCheckoutEnabled ? 'walk-in' : customers[0].id) : '';

  const { hasPermission } = usePermissions();

  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(defaultCustomer);
  const [showInventory, setShowInventory] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [showVariantDialog, setShowVariantDialog] = useState(false);
  const summarizeHolds = (rows: any[]) => rows.map(h => {
    const customer = customers.find((c: POSCustomer) => String(c.id) === String(h.customer_id));
    const totals = saleTotals(h.items || [], {...settings,tax_rate:h.extras?.rate ?? settings.tax_rate}, h.sale_discount, h.discount_amount);
    const unavailable = h.unavailable || !h.items?.length || totals.invalid;
    return {
      id: h.id, server: true, timestamp: h.created_at, reference: h.reference, customer,
      customerMissing: !customer && h.customer_id !== 'walk-in',
      total: unavailable ? null : totals.total,
      count: h.items?.reduce((sum: number, item: any) => sum + Number(item.quantity), 0),
      unavailable,
    };
  });
  const [savedCarts, setSavedCarts] = useState<any[]>([]);
  const [showSavedCarts, setShowSavedCarts] = useState(false);

  // Load cart from localStorage on component mount
  useEffect(() => {
    const savedCart = localStorage.getItem('pos_cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        console.error('Error parsing cart data:', e);
        localStorage.removeItem('pos_cart');
      }
    }
    // Check if guest checkout setting has changed since last visit
    const lastGuestCheckoutState = localStorage.getItem('pos_guest_checkout_enabled');
    const currentGuestCheckoutState = isGuestCheckoutEnabled ? 'true' : 'false';

    if (lastGuestCheckoutState !== null && lastGuestCheckoutState !== currentGuestCheckoutState) {
      // Setting was toggled, remove the saved customer to force the new default
      localStorage.removeItem('pos_customer');
    }
    localStorage.setItem('pos_guest_checkout_enabled', currentGuestCheckoutState);

    // Load selected customer
    const savedCustomerStr = localStorage.getItem('pos_customer');
    if (savedCustomerStr) {
      try {
        const savedCustomerObj = JSON.parse(savedCustomerStr);
        if (customers.some((c: any) => c.id === savedCustomerObj.id)) {
          setSelectedCustomer(savedCustomerObj.id);
        } else {
          localStorage.removeItem('pos_customer');
          const defC = customers.find((c: any) => c.id === defaultCustomer);
          if (defC) localStorage.setItem('pos_customer', JSON.stringify(defC));
        }
      } catch (e) {
        console.error('Error parsing customer data:', e);
        localStorage.removeItem('pos_customer');
        const defC = customers.find((c: any) => c.id === defaultCustomer);
        if (defC) localStorage.setItem('pos_customer', JSON.stringify(defC));
      }
    } else {
      const defC = customers.find((c: any) => c.id === defaultCustomer);
      if (defC) localStorage.setItem('pos_customer', JSON.stringify(defC));
    }
  }, []);

  // Load saved carts from localStorage
  useEffect(() => {
    if(businessMode){axios.get('/business-holds').then(r=>setSavedCarts(summarizeHolds(r.data))).catch(()=>alert('Could not load saved sales from the backend.'));return;}
    const saved = localStorage.getItem('pos_saved_carts');
    if (saved) {
      setSavedCarts(JSON.parse(saved));
    }
  }, []);

  const handleCustomerChange = (customerId: string | number) => {
    setSelectedCustomer(customerId);
    const customer = customers.find((c: any) => String(c.id) === String(customerId));
    if (customer) {
      localStorage.setItem('pos_customer', JSON.stringify(customer));
    } else {
      localStorage.removeItem('pos_customer');
    }
  };

  const addToCart = (product: any, variant?: any) => {
    // Check if product is in stock
    if (product.stock <= 0) {
      alert(t('This product is out of stock'));
      return;
    }

    if (product.hasVariants && !variant) {
      setSelectedProduct(product);
      setShowVariantDialog(true);
      return;
    }

    const itemId = variant ? `${product.id}:${variant.id}` : `product:${product.id}`;
    const itemPrice = variant
      ? (variant.sale_price && parseFloat(String(variant.sale_price)) > 0 ? variant.sale_price : variant.price)
      : (product.sale_price && parseFloat(String(product.sale_price)) > 0 ? product.sale_price : product.price);
    const itemName = variant ? `${product.name} (${variant.name})` : product.name;

    const existingItem = cart.find(item => item.id === itemId);
    let updatedCart;

    if (existingItem) {
      updatedCart = cart.map(item =>
        item.id === itemId
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
      setCart(updatedCart);
    } else {
      const newItem = {
        id: itemId,
        productId: product.id,
        name: itemName,
        price: parseFloat(itemPrice),
        image: product.image,
        variant: variant || null,
        quantity: 1
      };
      updatedCart = [...cart, newItem];
      setCart(updatedCart);
    }

    // Save to localStorage
    localStorage.setItem('pos_cart', JSON.stringify(updatedCart));
    setLastAdded(itemName);
    window.clearTimeout(feedbackTimer.current);
    feedbackTimer.current = window.setTimeout(() => setLastAdded(''), 3000);
  };

  const updateQuantity = (id: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }

    // Find the item in cart
    const item = cart.find(item => item.id === id);
    if (!item) return;

    // Find the product to check stock
    const product = products.find(p => p.id === item.productId);
    if (product && quantity > product.stock) {
      alert(t('Only {{count}} items available in stock', { count: product.stock }));
      return;
    }

    const updatedCart = cart.map(item =>
      item.id === id ? { ...item, quantity } : item
    );
    setCart(updatedCart);
    localStorage.setItem('pos_cart', JSON.stringify(updatedCart));
  };

  const removeFromCart = (id: number) => {
    const updatedCart = cart.filter(item => item.id !== id);
    if (!updatedCart.length) { clearCart(); return; }
    setCart(updatedCart);
    localStorage.setItem('pos_cart', JSON.stringify(updatedCart));
  };

  const [discount, setDiscount] = useState<SaleDiscount | null>(() =>
    localStorage.getItem('pos_cart') ? JSON.parse(localStorage.getItem('pos_sale_discount') || 'null') : null);
  const changeDiscount = (next: SaleDiscount | null) => {
    setDiscount(next);
    if (next) localStorage.setItem('pos_sale_discount', JSON.stringify(next));
    else localStorage.removeItem('pos_sale_discount');
  };
  const clearCart = () => {
    changeDiscount(null);
    updateExtras({});
    setCart([]);
    localStorage.removeItem('pos_hold');
    localStorage.removeItem('pos_request_id');
    localStorage.removeItem('pos_cart');
  };

  const saveCart = async () => {
    if (cart.length === 0) return;

    if(businessMode){try{await axios.post('/business-holds',{items:cart,extras,sale_discount:discount,customer_id:selectedCustomer,reference:`Held ${new Date().toLocaleString()}`});const r=await axios.get('/business-holds');setSavedCarts(summarizeHolds(r.data));clearCart();}catch(e:any){alert(e.response?.data?.message||'Could not save cart.');}return;}
    const savedCart = {
      id: Date.now(),
      items: cart,
      extras, sale_discount: discount,
      customer: selectedCustomerData,
      timestamp: new Date().toLocaleString(),
      total: calculateTotal()
    };

    const updatedSavedCarts = [...savedCarts, savedCart];
    setSavedCarts(updatedSavedCarts);
    localStorage.setItem('pos_saved_carts', JSON.stringify(updatedSavedCarts));

    clearCart();
    alert(t('Cart saved successfully'));
  };

  const loadSavedCart = async (savedCart: any) => {
    if(savedCart.server){try{const {data:h}=await axios.get(`/business-holds/${savedCart.id}`);const customer=customers.find((c:any)=>String(c.id)===String(h.customer_id));if (!customer && h.customer_id !== 'walk-in') { alert(t('Customer unavailable. Please refresh the customer list.')); return; }
    savedCart={...savedCart,items:h.items,extras:h.extras,sale_discount:h.sale_discount,customer};localStorage.setItem('pos_hold',JSON.stringify({id:h.id,discount_amount:h.discount_amount}));}catch(e:any){alert(e.response?.data?.message||'This hold needs review in business records.');return;}}else{localStorage.removeItem('pos_hold');}
    updateExtras(savedCart.extras || {});
    changeDiscount(savedCart.sale_discount ?? null);
    setCart(savedCart.items);

    // Check if saved customer is still valid based on current settings
    const isValidCustomer = savedCart.customer && customers.some((c: any) => c.id === savedCart.customer.id);
    const finalCustomerId = isValidCustomer ? savedCart.customer.id : defaultCustomer;
    const finalCustomerData = isValidCustomer ? savedCart.customer : customers.find((c: any) => c.id === defaultCustomer);

    setSelectedCustomer(finalCustomerId);
    localStorage.setItem('pos_cart', JSON.stringify(savedCart.items));
    if (finalCustomerData) {
      localStorage.setItem('pos_customer', JSON.stringify(finalCustomerData));
    } else {
      localStorage.removeItem('pos_customer');
    }

    setShowSavedCarts(false);
    if (savedCart.server) return;
    // Remove from saved carts
    const updatedSavedCarts = savedCarts.filter(c => c.id !== savedCart.id);
    setSavedCarts(updatedSavedCarts);
    localStorage.setItem('pos_saved_carts', JSON.stringify(updatedSavedCarts));
  };

  const fixedHold = JSON.parse(localStorage.getItem('pos_hold') || 'null')?.discount_amount;
  const totals = saleTotals(cart, {...settings,tax_rate:extras.rate ?? settings.tax_rate}, discount, fixedHold);
  const calculateTotal = () => totals.total;

  const selectedCustomerData = customers.find(c => String(c.id) === String(selectedCustomer));

  const [inStock, setInStock] = useState(false);
  const [list, setList] = useState(false);
  const quantities = new Map<string, number>();
  for (const item of cart) {
    const key = String(item.productId);
    quantities.set(key, (quantities.get(key) || 0) + Number(item.quantity));
  }
  const filteredProducts = products
    .filter(product => {
      // Filter by category
      const categoryMatch = activeCategory === 'all' || product.category === activeCategory;

      // Filter by search query
      const searchMatch = searchQuery === '' ||
        product.name.toLowerCase().includes(searchQuery.toLowerCase());

      return categoryMatch && searchMatch && (!inStock || product.stock > 0);
    });



  return (
    <PageTemplate
      title={t('POS System')}
      description={t('Manage sales and inventory in real-time')}
      url="/pos"
      breadcrumbs={[
        { title: t('Dashboard'), href: route('dashboard') },
        { title: t('POS System') }
      ]}
    >
      <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(330px,34%)]">
        {/* Left Side - Products */}
        <div className="min-w-0 space-y-3">
          <div className="flex flex-col gap-2 rounded-2xl border bg-card p-2.5 shadow-sm">
            <div className="flex items-center gap-2">
            <div className="relative min-w-0 flex-1">
              <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder={t('Search products...')}
                className="h-11 rounded-xl bg-muted/40 pl-10 pr-11" aria-label={t('Search products')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && <button type="button" aria-label={t('Clear search')} onClick={() => setSearchQuery('')} className="absolute right-0 top-0 grid size-11 place-items-center"><X size={16}/></button>}
            </div>
            <Permission permission="manage-settings-pos">
              <Button variant="outline" size="icon" className="size-11 shrink-0 rounded-xl" title={t('Settings')} aria-label={t('Settings')} onClick={() => router.visit(route('pos.settings'))}>
                <Settings size={18}/>
              </Button>
            </Permission>
            </div>
            <div className="flex flex-wrap items-center gap-2 [&>button]:rounded-lg">
              <CustomerPicker key={createdCustomers[0]?.id} customers={customers} selected={selectedCustomerData} onChange={handleCustomerChange} />
              {selectedCustomerData && selectedCustomerData.id !== 'walk-in' && (
                <Permission permission="edit-customers">
                  <Button variant="outline" size="icon" title={t('Edit customer')} aria-label={t('Edit customer')}
                    onClick={() => { setEditError(''); setEditing({...selectedCustomerData}); }}><Pencil size={16}/></Button>
                </Permission>
              )}
              <Dialog open={!!editing} onOpenChange={open => { if (!open && !savingEdit) setEditing(null); }}>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader><DialogTitle>{t('Edit customer')}</DialogTitle></DialogHeader>
                  {editing && <form className="grid gap-4" onSubmit={async e => {
                    e.preventDefault();
                    if (savingEdit) return;
                    setSavingEdit(true);
                    try {
                      const {data:{customer}} = await axios.put(route('customers.update',editing.id),{
                        pos_contact:true,first_name:editing.first_name,last_name:editing.last_name,email:editing.email,phone:editing.phone
                      },{headers:{Accept:'application/json'}});
                      setCreatedCustomers(prev => [customer,...prev.filter(c=>String(c.id)!==String(customer.id))]);
                      setSavedCarts(prev=>prev.map(row=>String(row.customer?.id)===String(customer.id)?{...row,customer}:row));
                      localStorage.setItem('pos_customer',JSON.stringify(customer));
                      setEditing(null);
                    } catch(err:any) {setEditError(err.response?.data?.message || t('Could not save customer'))}
                    finally {setSavingEdit(false)}
                  }}>
                    {[['first_name','First name'],['last_name','Last name'],['email','Email'],['phone','Phone']].map(([key,label])=>
                      <label key={key} className="grid gap-1 text-sm font-medium">{t(label)}
                        <Input type={key==='email'?'email':'text'} value={editing[key] ?? ''} onChange={e=>setEditing({...editing,[key]:e.target.value})}/>
                      </label>)}
                    {editError && <p role="alert" className="text-sm text-destructive">{editError}</p>}
                    <Button type="submit" disabled={savingEdit}>{t('Save changes')}</Button>
                  </form>}
                </DialogContent>
              </Dialog>
              <Permission permissions={['manage-customers', 'create-customers']} requireAll>
                <AddCustomerDialog onCreated={customer => {
                  setCreatedCustomers(previous => [
                    customer,
                    ...previous.filter(item => String(item.id) !== String(customer.id)),
                  ]);
                  setSelectedCustomer(customer.id);
                  localStorage.setItem('pos_customer', JSON.stringify(customer));
                }} />
              </Permission>
              <Dialog open={showInventory} onOpenChange={setShowInventory}>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <Package className="h-4 w-4" />
                    {t('Inventory')}
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[600px] max-h-[80vh] flex flex-col">
                  <DialogHeader className="flex-shrink-0">
                    <DialogTitle>{t('Inventory Management')}</DialogTitle>
                  </DialogHeader>
                  <div className="flex-1 overflow-hidden">
                    <div className="max-h-[60vh] overflow-auto">
                      <table className="w-full min-w-[420px]">
                        <thead className="sticky top-0 bg-background border-b">
                          <tr>
                            <th className="text-left py-2 px-2">{t('Product')}</th>
                            <th className="text-center py-2 px-2">{t('In Stock')}</th>
                            <th className="text-right py-2 px-2">{t('Status')}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {products.map((product) => (
                            <tr key={product.id} className="border-b hover:bg-muted/50">
                              <td className="py-2 px-2">{product.name}</td>
                              <td className="text-center py-2 px-2">{product.stock}</td>
                              <td className="text-right py-2 px-2">
                                <Badge variant="outline" className={product.stock > 0 ? "bg-green-50 text-green-700 hover:bg-green-50" : "bg-red-50 text-red-700 hover:bg-red-50"}>
                                  {product.stock > 0 ? t('In Stock') : t('Out of Stock')}
                                </Badge>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              {savedCarts.length > 0 && (
                <Dialog open={showSavedCarts} onOpenChange={setShowSavedCarts}>
                  <DialogTrigger asChild>
                    <Button variant="outline">
                      <Receipt className="h-4 w-4" />
                      {t('Saved')} ({savedCarts.length})
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[500px] max-h-[80vh] flex flex-col">
                    <DialogHeader className="flex-shrink-0">
                      <DialogTitle>{t('Saved Carts')}</DialogTitle>
                    </DialogHeader>
                    <div className="flex-1 overflow-hidden">
                      <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-2">
                        {savedCarts.map((savedCart) => (
                          <div key={savedCart.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                            <div className="flex-1 min-w-0">
                              <p className="font-medium truncate">{savedCart.customerMissing ? t('Customer unavailable') : savedCart.customer?.name || t('Walk-in Customer')}</p>
                              <p className="text-sm text-muted-foreground">{savedCart.timestamp}</p>
                              <div className="flex flex-wrap items-center gap-2 text-sm">
                                <span className="font-semibold tabular-nums text-primary">{savedCart.unavailable ? t('Needs review') : formatCurrency(savedCart.total)}</span>
                                {savedCart.count > 0 && <span className="text-xs text-muted-foreground">&middot; {savedCart.count} {t('items')}</span>}
                              </div>
                            </div>
                            <Button disabled={savedCart.unavailable || savedCart.customerMissing} size="sm" onClick={() => {
                              loadSavedCart(savedCart);

                            }}>
                              {t('Load')}
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="pos-product-category" className="sr-only">{t('Product category')}</label>
            <select
              id="pos-product-category"
              value={activeCategory}
              onChange={event => setActiveCategory(categories.find(category => String(category.id) === event.target.value)?.id ?? 'all')}
              className="h-10 w-full min-w-0 rounded-lg border border-input sm:w-48 bg-background px-3 text-sm font-medium shadow-xs outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              {categories.map(category => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
            <button type="button" aria-pressed={inStock} onClick={() => setInStock(!inStock)}
              className="flex h-10 items-center gap-2 rounded-lg border bg-card px-3 text-sm font-medium aria-pressed:border-primary aria-pressed:bg-primary/10 aria-pressed:text-primary">
              {inStock ? <Check size={16}/> : <Package size={16}/>}{t('In Stock')}
            </button>
            <span className="text-xs font-medium tabular-nums text-muted-foreground" aria-live="polite">{filteredProducts.length} {t('Products')}</span>
            <div className="ml-auto flex rounded-xl border bg-muted/60 p-1">
              {[false,true].map(mode => (
                <button type="button" key={String(mode)} aria-label={mode ? t('List View') : t('Grid View')}
                  aria-pressed={list === mode} onClick={() => setList(mode)}
                  className="grid size-9 place-items-center rounded-lg text-muted-foreground aria-pressed:bg-card aria-pressed:text-primary aria-pressed:shadow-sm">
                  {mode ? <List size={18}/> : <LayoutGrid size={18}/>}
                </button>
              ))}
            </div>
          </div>
          {!filteredProducts.length && <div className="rounded-xl border border-dashed p-8 text-center text-sm">
            <Search className="mx-auto mb-3 text-muted-foreground"/>{t('No products found')}
            <Button variant="outline" className="mx-auto mt-4 block" onClick={() => {setSearchQuery(''); setActiveCategory('all'); setInStock(false)}}>{t('Clear filters')}</Button>
          </div>}
          <div className={list ? 'grid gap-2' : 'grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(165px,1fr))]'}>
            {filteredProducts.map(product => {
              const qty = quantities.get(String(product.id)) || 0;
              const sale = Number(product.sale_price) > 0 && Number(product.sale_price) < Number(product.price);
              const available = product.stock > 0;
              return (
                <button key={product.id} type="button" disabled={!available} onClick={() => addToCart(product)}
                  className={['group flex min-w-0 overflow-hidden rounded-2xl border bg-card text-left shadow-sm transition enabled:hover:border-primary/60 enabled:hover:shadow-md focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-65',
                    list ? 'items-center p-2' : 'flex-col', qty ? 'border-primary ring-1 ring-primary/30' : 'border-border'].join(' ')}>
                  <span className={list ? 'size-16 shrink-0 overflow-hidden rounded-lg bg-muted' : 'aspect-[5/4] w-full overflow-hidden bg-muted'}>
                    <img src={getImageUrl(product.image)} loading="lazy" alt="" className="size-full object-cover motion-safe:transition-transform motion-safe:group-enabled:group-hover:scale-105"
                      onError={e => {e.currentTarget.src = 'https://placehold.co/200x200?text=Product'}}/>
                  </span>
                  <span className="flex w-full min-w-0 flex-1 flex-col gap-1.5 p-2.5">
                    <span className="line-clamp-2 min-h-10 break-words text-sm font-semibold leading-5" title={product.name}>{product.name}</span>
                    <span className="flex flex-wrap items-center gap-1.5 text-xs">
                      <span className={!available || (settings?.low_stock_alerts !== false && product.stock <= 5) ? 'font-medium text-amber-700 dark:text-amber-400' : 'text-muted-foreground'}>
                        {available ? t('Stock') + ': ' + product.stock : t('Out of Stock')}
                      </span>
                      {qty > 0 && <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 font-semibold text-primary"><Check size={12}/>{qty} {t('in cart')}</span>}
                    </span>
                    <span className="mt-auto flex items-center justify-between gap-1">
                      <span className="flex min-w-0 flex-wrap items-baseline gap-x-2 break-all text-sm font-bold tabular-nums">
                        {formatCurrency(sale ? product.sale_price : product.price)}
                        {sale && <del className="text-xs font-normal text-muted-foreground">{formatCurrency(product.price)}</del>}
                      </span>
                      {available && <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground"><Plus size={18}/></span>}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Side - Cart */}
        <div ref={cartPanel} tabIndex={-1} className={itemCount ? "scroll-mt-4 pb-24 min-w-0 lg:pb-0" : "scroll-mt-4 min-w-0"}>
          <Card className="overflow-hidden rounded-2xl shadow-sm lg:sticky lg:top-4">
            <CardHeader className="border-b bg-emerald-900 px-4 py-3 text-white">
              <CardTitle className="flex items-center">
                <ShoppingCart className="mr-2 h-5 w-5" />
                {t('Current Sale')}
                <span className="ml-auto rounded-full bg-white/15 px-3 py-1 text-sm tabular-nums text-white" aria-live="polite">{itemCount}</span>
              </CardTitle>
              {selectedCustomerData && selectedCustomerData.id !== 'walk-in' && (
                <div className="flex items-center mt-2 text-sm">
                  <User className="h-3 w-3 mr-1" />
                  <span className="font-medium">{selectedCustomerData.name}</span>
                  {selectedCustomerData.phone && (
                    <span className="text-emerald-100 ml-2">{selectedCustomerData.phone}</span>
                  )}
                </div>
              )}
            </CardHeader>
            <CardContent className="p-4">
              <div className="space-y-4">
                <div className="max-h-80 overflow-auto space-y-2 lg:max-h-[max(180px,calc(100dvh-465px))]">
                  {cart.length === 0 ? (
                    <div className="flex flex-col items-center justify-center gap-1 rounded-xl border border-dashed bg-muted/30 py-5 text-center text-muted-foreground">
                      <ShoppingCart className="size-9 rounded-xl bg-primary/10 p-2 text-primary" />
                      <p className="text-sm font-semibold text-foreground">{t('Cart is empty')}</p>
                      <p className="text-sm">{t('Add products to begin')}</p>
                    </div>
                  ) : (
                    cart.map(item => (
                      <div key={item.id} className="flex flex-col gap-2 border-b py-2">
                        <div className="flex min-w-0 items-center space-x-3">
                          <div className="w-10 h-10 shrink-0 rounded-md overflow-hidden border">
                            <img
                              src={getImageUrl(item.image)}
                              alt={item.name}
                              className="h-full w-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = 'https://placehold.co/100x100?text=Product';
                              }}
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-sm">{item.name}</p>
                            <p className="text-xs text-muted-foreground">{formatCurrency(item.price)}</p>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          <span className="mr-auto text-sm font-semibold tabular-nums">{formatCurrency(item.price * item.quantity)}</span>
                          <Button
                            size="icon"
                            variant="outline"
                            className="h-9 w-9"
                            aria-label={t('Decrease quantity')} onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <input
                            key={item.quantity}
                            aria-label={t('Quantity') + ': ' + item.name}
                            className="h-9 w-14 rounded-lg border bg-background text-center font-semibold tabular-nums focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                            type="text"
                            inputMode="numeric"
                            enterKeyHint="done"
                            defaultValue={item.quantity}
                            onFocus={event => event.currentTarget.select()}
                            onKeyDown={event => {
                              if (event.key === 'Escape') event.currentTarget.value = String(item.quantity);
                              if (event.key === 'Enter' || event.key === 'Escape') {
                                event.preventDefault();
                                event.currentTarget.blur();
                              }
                            }}
                            onBlur={event => {
                              const field = event.currentTarget;
                              const value = field.value.trim();
                              const next = Number(value);
                              field.value = String(item.quantity);
                              if (/^[0-9]+$/.test(value) && Number.isSafeInteger(next) && next > 0 && next !== item.quantity) {
                                updateQuantity(item.id, next);
                              }
                            }}
                          />
                          <Button
                            size="icon"
                            variant="outline"
                            className="h-9 w-9"
                            aria-label={t('Increase quantity')} onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-9 w-9 text-red-500"
                            aria-label={t('Remove')} onClick={() => removeFromCart(item.id)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <Separator />

                <div className="space-y-2">
                  <div className="flex flex-wrap justify-between gap-2">
                    <span className="text-muted-foreground">{t('Subtotal')}</span>
                    <span>{formatCurrency(totals.subtotal)}</span>
                  </div>
                  {cart.length > 0 && (
                    <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-2.5">
                      <div className="flex items-center justify-between gap-2 text-sm font-medium">
                        <span className="flex items-center gap-2"><Tag size={15}/>{t('Discount')}</span>
                        {totals.discount > 0 && <span className="text-emerald-700 dark:text-emerald-300">&minus;{formatCurrency(totals.discount)}</span>}
                        {fixedHold == null && <button type="button" className="text-xs font-semibold text-primary hover:underline"
                          onClick={() => changeDiscount(discount ? null : {mode:'percent',value:String(settings?.default_discount || '')})}>
                          {discount ? t('Reset') : totals.discount ? t('Edit') : t('Add discount')}
                        </button>}
                      </div>
                      {discount && fixedHold == null && (
                        <div className="mt-2 flex gap-2">
                          <select aria-label={t('Discount type')} value={discount.mode}
                            onChange={e => changeDiscount({mode:e.target.value as SaleDiscount['mode'],value:''})}
                            className="h-10 rounded-lg border bg-background px-2 text-sm">
                            <option value="percent">{t('Percent')} (%)</option>
                            <option value="amount">{t('Fixed amount')}</option>
                          </select>
                          <Input aria-label={t('Discount value')} autoFocus inputMode="decimal" placeholder="0.00"
                            className="h-10 min-w-0 bg-background text-right" value={discount.value}
                            onChange={e => {
                              const value = e.target.value.replace(',', '.');
                              if (/^[0-9]{0,8}(?:[.][0-9]{0,2})?$/.test(value)) changeDiscount({...discount,value});
                            }}/>
                        </div>
                      )}
                      {totals.invalid && <p role="alert" className="mt-2 text-xs text-destructive">{t('Discount cannot exceed the subtotal or 100%.')}</p>}
                    </div>
                  )}
                  <div className="flex flex-wrap justify-between gap-2">
                    <label className="flex min-w-0 flex-wrap items-center gap-2 text-sm font-medium">
                      {t('Sale type')}
                      <select className="h-10 max-w-full rounded-lg border border-primary/30 bg-background px-2 text-sm font-semibold shadow-sm focus:ring-2 focus:ring-primary/30"
                        value={extras.export ? 'export' : String(extras.rate ?? settings.tax_rate ?? 0)}
                        onChange={e => {
                          const isExport = e.target.value === 'export';
                          updateExtras({...extras, export:isExport, rate:isExport ? 0 : Number(e.target.value)});
                        }}>
                        {rates.map((r:number)=><option key={r} value={r}>{t('Standard')} ({r}% VAT)</option>)}
                        {rates.includes(0) && <option value="export">{t('Export (0% VAT)')}</option>}
                      </select>
                    </label>
                    <span>{formatCurrency(totals.tax)}</span>
                  </div>
                  <label className="flex flex-wrap items-center justify-between gap-2 text-sm font-medium">
                    {t('Invoice date')}
                    <input type="date" className="h-10 min-w-0 rounded-lg border bg-background px-3 text-sm focus:ring-2 focus:ring-primary/30"
                      value={extras.invoice_date ?? today()}
                      onChange={e=>updateExtras({...extras,invoice_date:e.target.value})}
                      onBlur={e=>{if(!e.target.value)updateExtras({...extras,invoice_date:today()})}}/>
                  </label>
                  {cart.length > 0 && <label className="grid gap-1 text-sm font-medium">{t('Invoice description')}
                    <textarea rows={2} maxLength={500} className="w-full resize-y rounded-lg border bg-background p-2 text-sm font-normal"
                      placeholder={t('Optional note printed on the invoice')} value={extras.note || ''}
                      onChange={e=>updateExtras({...extras,note:e.target.value})}/>
                  </label>}
                  <Separator />
                  <div className="flex flex-wrap justify-between gap-2 text-xl font-bold tabular-nums">
                    <span>{t('Total')}</span>
                    <span>{formatCurrency(calculateTotal())}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Permission permission="process-transactions-pos">
                    <Button
                      className="h-12 w-full rounded-xl text-base font-semibold disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100"
                      disabled={cart.length === 0 || totals.invalid}
                      onClick={() => {updateExtras({...extras,invoice_date:extras.invoice_date || today()}); router.visit(route('pos.checkout'));}}
                    >
                      <CreditCard className="mr-2 h-4 w-4" />
                      {t('Checkout ({{amount}})', { amount: formatCurrency(calculateTotal()) })}
                    </Button>
                  </Permission>
                  <div className="flex gap-1.5">
                    <Button
                      variant="outline"
                      disabled={cart.length === 0 || totals.invalid}
                      title={t('Save')} aria-label={t('Save')} onClick={saveCart}
                      className="h-auto min-h-14 min-w-0 flex-1 flex-col gap-1 whitespace-normal rounded-xl has-[>svg]:px-1 px-1 py-2 text-xs"
                    >
                      <Bookmark className="h-4 w-4" />
                      <span className="w-full truncate">{t('Save')}</span>
                    </Button>
                    <Permission permission="view-transactions-pos">
                      <Button
                        variant="outline"
                        title={t('Transactions')} aria-label={t('Transactions')} onClick={() => router.visit(route('pos.transactions'))}
                        className="h-auto min-h-14 min-w-0 flex-[1.45] flex-col gap-1 whitespace-normal rounded-xl has-[>svg]:px-1 px-1 py-2 text-xs"
                      >
                        <History className="h-4 w-4" />
                        <span className="w-full truncate">{t('Transactions')}</span>
                      </Button>
                    </Permission>
                    <Button
                      variant="outline"
                      disabled={cart.length === 0}
                      title={t('Empty')} aria-label={t('Empty')} onClick={clearCart}
                      className="h-auto min-h-14 min-w-0 flex-1 flex-col gap-1 whitespace-normal rounded-xl has-[>svg]:px-1 px-1 py-2 text-xs text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span className="w-full truncate">{t('Empty')}</span>
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {typeof document !== 'undefined' && itemCount > 0 && createPortal(
        <div data-pos-mobile-cart className="pointer-events-none fixed inset-x-0 bottom-0 z-40 pb-[env(safe-area-inset-bottom)] lg:hidden">
          <div className="pointer-events-auto mx-auto max-w-lg px-3 pb-3">
            <button type="button"
              className="flex w-full items-center gap-3 rounded-xl bg-emerald-800 px-4 py-3 text-left text-white shadow-lg ring-1 ring-white/20"
              onClick={() => {
                setLastAdded('');
                cartPanel.current?.focus({ preventScroll: true });
                cartPanel.current?.scrollIntoView({ block: 'start' });
              }}>
              <ShoppingCart className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">{t('View cart')} ({itemCount})</span>
                <span className="block truncate text-xs text-emerald-100" aria-live="polite">
                  {lastAdded ? t('Added: {{product}}', { product: lastAdded }) : t('Current Sale')}
                </span>
              </span>
              <span className="shrink-0 text-sm font-bold">{formatCurrency(calculateTotal())}</span>
            </button>
          </div>
        </div>,
        document.body
      )}

      {/* Variant Selector Dialog */}
      <VariantSelector
        product={selectedProduct}
        open={showVariantDialog}
        onClose={() => setShowVariantDialog(false)}
        onSelectVariant={(product, variant) => {
          addToCart(product, variant);
          setShowVariantDialog(false);
        }}
      />
    </PageTemplate>
  );
}
