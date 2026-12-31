import ProductVideoField from '@/components/ProductVideoField';
import React, { useState, useEffect } from 'react';
import { PageTemplate } from '@/components/page-template';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Save,
  Plus,
  Trash2,
  Package,
  DollarSign,
  FileText,
  Layers,
  FileDown,
  X,
  SlidersHorizontal,
  Tag,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { useTranslation } from 'react-i18next';
import { QuickPicks, PicksFields, defaults } from './HomepagePicks';
import { router, usePage } from '@inertiajs/react';
import MediaPicker from '@/components/MediaPicker';
import { RichTextEditor } from '@/components/ui/rich-text-editor';
import InputError from '@/components/input-error';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { toast } from '@/components/custom-toast';

export default function EditProduct() {
  const { t } = useTranslation();
  const { product, categories = [], taxes = [], errors = {}, supportsPicks } = usePage().props as any;

  const [formData, setFormData] = useState({
    name: product?.name || '',
    sku: product?.sku || '',
    description: product?.description || '',
    specifications: product?.specifications || '',
    details: product?.details || '',
    price: product?.price || '',
    sale_price: product?.sale_price || '',
    stock: product?.stock ?? 0,
    cover_image: product?.cover_image || '',
    images: product?.images || '',
    video_url: product?.video_url || '',
    category_id: product?.category_id ? String(product.category_id) : '',
    tax_id: product?.tax_id ? String(product.tax_id) : '',
    is_active: product?.is_active !== undefined ? product.is_active : true,
    homepage_sections: product?.homepage_sections ?? defaults,
    is_downloadable: product?.is_downloadable || false,
    downloadable_file: product?.downloadable_file || '',
  });

  const [customFields, setCustomFields] = useState(
    product?.custom_fields && product.custom_fields.length > 0
      ? product.custom_fields
      : [{ name: '', value: '' }]
  );

  const [variants, setVariants] = useState(() => {
    if (product?.variants && Array.isArray(product.variants) && product.variants.length > 0) {
      return product.variants.map((v: any) => ({
        name: v.name || '',
        values: Array.isArray(v.values) ? v.values : (Array.isArray(v.options) ? v.options : ['']),
      }));
    }
    return [{ name: '', values: [''] }];
  });

  const [variantOptions, setVariantOptions] = useState<any[]>(
    product?.variant_options && Array.isArray(product.variant_options) && product.variant_options.length > 0
      ? product.variant_options
      : []
  );

  // Synchronize state if product prop updates
  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || '',
        sku: product.sku || '',
        description: product.description || '',
        specifications: product.specifications || '',
        details: product.details || '',
        price: product.price || '',
        sale_price: product.sale_price || '',
        stock: product.stock ?? 0,
        cover_image: product.cover_image || '',
        images: product.images || '',
        video_url: product.video_url || '',
        category_id: product.category_id ? String(product.category_id) : '',
        tax_id: product.tax_id ? String(product.tax_id) : '',
        is_active: product.is_active !== undefined ? product.is_active : true,
        homepage_sections: product.homepage_sections ?? defaults,
        is_downloadable: product.is_downloadable || false,
        downloadable_file: product.downloadable_file || '',
      });

      if (product.custom_fields && product.custom_fields.length > 0) {
        setCustomFields(product.custom_fields);
      }

      if (product.variants && Array.isArray(product.variants) && product.variants.length > 0) {
        setVariants(
          product.variants.map((v: any) => ({
            name: v.name || '',
            values: Array.isArray(v.values) ? v.values : (Array.isArray(v.options) ? v.options : ['']),
          }))
        );
      }

      if (product.variant_options && Array.isArray(product.variant_options)) {
        setVariantOptions(product.variant_options);
      }
    }
  }, [product]);

  const [currentStep, setCurrentStep] = useState(0);
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

  const combinedErrors = { ...errors, ...localErrors };

  // Generate Cartesian combinations for variants pricing matrix
  useEffect(() => {
    const timer = setTimeout(() => {
      const activeVariants = variants.filter(
        (v: any) => v.name.trim() !== '' && v.values.some((val: any) => val.trim() !== '')
      );
      if (activeVariants.length === 0) {
        setVariantOptions([]);
        return;
      }

      const generateCombinations = (arrays: string[][]): string[][] => {
        if (arrays.length === 0) return [[]];
        const result: string[][] = [];
        const rest = generateCombinations(arrays.slice(1));
        arrays[0].forEach((item) => {
          rest.forEach((r) => {
            result.push([item, ...r]);
          });
        });
        return result;
      };

      const variantValues = activeVariants.map((v: any) =>
        Array.from(new Set(v.values.filter((val: any) => val.trim() !== '')))
      );
      const allCombinations = generateCombinations(variantValues);

      setVariantOptions((prevOptions) => {
        return allCombinations.map((combo) => {
          const name = combo.join(' - ');
          const existing = prevOptions.find((opt: any) => opt.name === name);
          return {
            id: existing ? existing.id : Math.random().toString(36).substring(7),
            name: name,
            price: existing ? existing.price : formData.price.toString(),
            sale_price: existing ? existing.sale_price : formData.sale_price.toString(),
          };
        });
      });
    }, 400);

    return () => clearTimeout(timer);
  }, [variants, formData.price, formData.sale_price]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'number' ? (value === '' ? '' : parseFloat(value)) : value,
    }));

    if (localErrors[name]) {
      setLocalErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSwitchChange = (name: string, checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      [name]: checked,
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (localErrors[name]) {
      setLocalErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const validateStep = (s: number): boolean => {
    const e: Record<string, string> = {};
    if (s === 0) {
      if (!formData.name?.trim()) e.name = t('Product name is required');
      if (!formData.sku?.trim()) e.sku = t('SKU is required');
    }
    if (s === 1) {
      if (formData.price === '' || formData.price === null || formData.price === undefined || Number(formData.price) < 0) {
        e.price = t('Valid price is required');
      }
      if (formData.stock === '' || formData.stock === null || formData.stock === undefined || Number(formData.stock) < 0) {
        e.stock = t('Valid stock quantity is required');
      }
      if (formData.is_downloadable && !formData.downloadable_file) {
        e.downloadable_file = t('Downloadable file is required for digital products');
      }
    }
    setLocalErrors(e);
    return Object.keys(e).length === 0;
  };

  const STEP_FIELDS: Record<number, string[]> = {
    0: ['name', 'sku', 'category_id', 'cover_image', 'images', 'video_url'],
    1: ['price', 'sale_price', 'stock', 'downloadable_file'],
    2: ['description', 'specifications', 'details'],
    3: ['variants', 'variant_options', 'custom_fields'],
  };

  const stepHasError = (i: number) => {
    const fields = STEP_FIELDS[i] || [];
    return fields.some((f) => combinedErrors[f]);
  };

  const STEPS = [
    { key: 'general', label: t('General & Media'), icon: Package },
    { key: 'pricing', label: t('Pricing & Stock'), icon: DollarSign },
    { key: 'content', label: t('Product Content'), icon: FileText },
    { key: 'variants', label: t('Variants & Custom Fields'), icon: Layers },
  ];

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (!validateStep(currentStep)) return;
    if (!validateStep(0)) {
      setCurrentStep(0);
      return;
    }
    if (!validateStep(1)) {
      setCurrentStep(1);
      return;
    }

    const productData = {
      ...formData,
      homepage_sections: supportsPicks ? formData.homepage_sections : undefined,
      variants: variants.filter((v: any) => v.name.trim() !== ''),
      variant_options: variantOptions,
      custom_fields: customFields.filter((f: any) => f.name.trim() !== ''),
    };

    router.put(route('products.update', product.id), productData, {
      preserveScroll: true,
      onSuccess: (page: any) => {
        toast.dismiss();
        if (page?.props?.flash?.success) {
          toast.success(t(page.props.flash.success));
        } else if (page?.props?.flash?.error) {
          toast.error(t(page.props.flash.error));
        } else {
          toast.success(t('Product updated successfully!'));
        }
      },
      onError: (errs: any) => {
        toast.dismiss();
        const firstError = Object.values(errs)[0] as string;
        toast.error(t(firstError || 'Please check form for errors'));
      },
    });
  };

  return (
    <PageTemplate
      title={t('Edit Product')}
      url="/products/edit"
      actions={[]}
      backUrl={route('products.index')}
      breadcrumbs={[
        { title: t('Dashboard'), href: route('dashboard') },
        { title: t('Product Management'), href: route('products.index') },
        { title: t('Products'), href: route('products.index') },
        { title: t('Edit Product') },
      ]}
      description={t('Update product details, pricing, inventory, and variants.')}
    >
      <div className="space-y-6">
        {/* Step Indicator Header */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-xl p-4 shadow-xs">
          <div className="flex items-center w-full overflow-x-auto pb-1 sm:pb-0">
            {STEPS.map((s, i) => {
              const done = i < currentStep;
              const active = i === currentStep;
              const hasErr = stepHasError(i);
              return (
                <div key={s.key} className="flex items-center flex-1 last:flex-none">
                  <button
                    type="button"
                    onClick={() => {
                      if (i < currentStep || validateStep(currentStep)) {
                        setCurrentStep(i);
                      }
                    }}
                    className="flex items-center gap-2 shrink-0 cursor-pointer text-start focus:outline-none"
                  >
                    <div
                      className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-colors ${
                        hasErr
                          ? 'bg-red-50 border-red-500 text-red-600 dark:bg-red-950/40'
                          : done
                          ? 'bg-primary border-primary text-white'
                          : active
                          ? 'border-primary text-primary bg-white dark:bg-zinc-900'
                          : 'border-zinc-300 dark:border-zinc-600 text-zinc-400 bg-white dark:bg-zinc-900'
                      }`}
                    >
                      {done && !hasErr ? <Check className="h-4 w-4" /> : i + 1}
                    </div>
                    <span
                      className={`text-xs sm:text-sm font-medium whitespace-nowrap ${
                        hasErr
                          ? 'text-red-600'
                          : active
                          ? 'text-primary font-semibold'
                          : done
                          ? 'text-zinc-700 dark:text-zinc-300'
                          : 'text-zinc-400 dark:text-zinc-500'
                      }`}
                    >
                      {s.label}
                    </span>
                  </button>
                  {i < STEPS.length - 1 && (
                    <div
                      className={`flex-1 h-px mx-3 min-w-[20px] transition-colors ${
                        done && !hasErr ? 'bg-primary' : 'bg-zinc-200 dark:bg-zinc-800'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Stepper Form Content */}
        <div className="space-y-6">
          {/* STEP 0: GENERAL & MEDIA */}
          {currentStep === 0 && (
            <div className="space-y-6 animate-in fade-in-50 duration-200">
              <Card className="shadow-xs border-zinc-200/80 dark:border-zinc-800">
                <CardHeader className="pb-4 border-b border-zinc-100 dark:border-zinc-800">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-primary/10 text-primary">
                      <Package className="h-5 w-5" />
                    </div>
                    <div>
                      <CardTitle className="text-base font-semibold">{t('Product Information')}</CardTitle>
                      <CardDescription className="text-xs text-muted-foreground">
                        {t('Core identification, category, and display settings')}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="!pt-5 space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="grid gap-1.5">
                      <Label htmlFor="name" required>{t('Product Name')}</Label>
                      <Input
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder={t('Enter product name')}
                        aria-invalid={!!combinedErrors.name}
                        className={combinedErrors.name ? 'border-red-500' : ''}
                      />
                      <InputError message={combinedErrors.name} />
                    </div>
                    <div className="grid gap-1.5">
                      <Label htmlFor="sku" required>{t('SKU')}</Label>
                      <Input
                        id="sku"
                        name="sku"
                        value={formData.sku}
                        onChange={handleChange}
                        placeholder={t('Product SKU (e.g. PRD-001)')}
                        aria-invalid={!!combinedErrors.sku}
                        className={combinedErrors.sku ? 'border-red-500' : ''}
                      />
                      <InputError message={combinedErrors.sku} />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="grid gap-1.5">
                      <Label htmlFor="category_id">{t('Category')} ({t('optional')})</Label>
                      <Select
                        value={formData.category_id || 'uncategorized'}
                        onValueChange={(value) => value && handleSelectChange('category_id', value === 'uncategorized' ? '' : value)}
                      >
                        <SelectTrigger
                          aria-invalid={!!combinedErrors.category_id}
                          className={combinedErrors.category_id ? 'border-red-500' : ''}
                        >
                          <SelectValue placeholder={t('Select category')} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="uncategorized">{t('No category')}</SelectItem>
                          {categories?.map((category: any) => (
                            <SelectItem key={category.id} value={String(category.id)}>
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <InputError message={combinedErrors.category_id} />
                    </div>

                    <div className="grid gap-1.5">
                      <Label htmlFor="tax_id">{t('Product Tax')}</Label>
                      <Select
                        value={formData.tax_id}
                        onValueChange={(value) => handleSelectChange('tax_id', value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={t('Select tax class')} />
                        </SelectTrigger>
                        <SelectContent>
                          {taxes?.map((tax: any) => (
                            <SelectItem key={tax.id} value={String(tax.id)}>
                              {tax.name} ({tax.rate}%)
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-2">
                    <ProductVideoField value={formData.video_url} onChange={(value) => handleSelectChange('video_url', value)} error={combinedErrors.video_url} />
                    <div className="grid gap-1.5">
                      <MediaPicker
                        label={t('Cover Image') + ' (' + t('optional') + ')'}
                        value={formData.cover_image}
                        onChange={(value) => handleSelectChange('cover_image', value)}
                        placeholder={t('Select cover image...')}
                      />
                      <InputError message={combinedErrors.cover_image} />
                    </div>

                    <div className="grid gap-1.5">
                      <MediaPicker
                        label={t('Product Gallery Images')}
                        value={formData.images}
                        onChange={(value) => handleSelectChange('images', value)}
                        multiple={true}
                        placeholder={t('Select product images...')}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-lg border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 mt-2">
                    <div>
                      <Label className="text-sm font-medium cursor-pointer">{t('Product Display')}</Label>
                      <p className="text-xs text-muted-foreground">{t('Enable to make product visible on your live store')}</p>
                    </div>
                    <Switch
                      checked={formData.is_active}
                      onCheckedChange={(checked) => handleSwitchChange('is_active', checked)}
                    />
                  </div>
                {supportsPicks && <PicksFields value={formData.homepage_sections} change={homepage_sections => setFormData(prev => ({...prev, homepage_sections}))} />}
                </CardContent>
              </Card>
            </div>
          )}

          {/* STEP 1: PRICING & STOCK */}
          {currentStep === 1 && (
            <div className="space-y-6 animate-in fade-in-50 duration-200">
              <Card className="shadow-xs border-zinc-200/80 dark:border-zinc-800">
                <CardHeader className="pb-4 border-b border-zinc-100 dark:border-zinc-800">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-primary/10 text-primary">
                      <DollarSign className="h-5 w-5" />
                    </div>
                    <div>
                      <CardTitle className="text-base font-semibold">{t('Pricing & Inventory')}</CardTitle>
                      <CardDescription className="text-xs text-muted-foreground">
                        {t('Set product pricing, discount rates, and inventory stock')}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="!pt-5 space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="grid gap-1.5">
                      <Label htmlFor="price" required>{t('Regular Price')}</Label>
                      <Input
                        id="price"
                        name="price"
                        type="number"
                        step="0.01"
                        min="0"
                        value={formData.price}
                        onChange={handleChange}
                        placeholder="0.00"
                        aria-invalid={!!combinedErrors.price}
                        className={combinedErrors.price ? 'border-red-500' : ''}
                      />
                      <InputError message={combinedErrors.price} />
                    </div>

                    <div className="grid gap-1.5">
                      <Label htmlFor="sale_price">{t('Sale Price')}</Label>
                      <Input
                        id="sale_price"
                        name="sale_price"
                        type="number"
                        step="0.01"
                        min="0"
                        value={formData.sale_price}
                        onChange={handleChange}
                        placeholder="0.00"
                        aria-invalid={!!combinedErrors.sale_price}
                        className={combinedErrors.sale_price ? 'border-red-500' : ''}
                      />
                      <InputError message={combinedErrors.sale_price} />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="grid gap-1.5">
                      <Label htmlFor="stock" required>{t('Stock Quantity')}</Label>
                      <Input
                        id="stock"
                        name="stock"
                        type="number"
                        min="0"
                        value={formData.stock}
                        onChange={handleChange}
                        placeholder="0"
                        aria-invalid={!!combinedErrors.stock}
                        className={combinedErrors.stock ? 'border-red-500' : ''}
                      />
                      <InputError message={combinedErrors.stock} />
                    </div>
                  </div>

                  {/* Downloadable / Digital Delivery */}
                  <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 space-y-3">
                    <div className="flex items-center justify-between p-3 rounded-lg border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50">
                      <div>
                        <Label className="text-sm font-medium cursor-pointer">{t('Downloadable Product')}</Label>
                        <p className="text-xs text-muted-foreground">{t('Is this a digital product delivered upon purchase?')}</p>
                      </div>
                      <Switch
                        checked={formData.is_downloadable}
                        onCheckedChange={(checked) => handleSwitchChange('is_downloadable', checked)}
                      />
                    </div>

                    {formData.is_downloadable && (
                      <div className="p-3.5 rounded-lg border border-blue-200/80 bg-blue-50/40 dark:border-blue-900/40 dark:bg-blue-950/20 space-y-2 animate-in fade-in-50">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300">
                          <FileDown className="h-4 w-4" />
                          <span>{t('Digital Delivery File')}</span>
                        </div>
                        <MediaPicker
                          label={t('Downloadable File')}
                          value={formData.downloadable_file}
                          onChange={(value) => handleSelectChange('downloadable_file', value)}
                          placeholder={t('Select downloadable file...')}
                          required={formData.is_downloadable}
                        />
                        <InputError message={combinedErrors.downloadable_file} />
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* STEP 2: PRODUCT CONTENT */}
          {currentStep === 2 && (
            <div className="space-y-6 animate-in fade-in-50 duration-200">
              <Card className="shadow-xs border-zinc-200/80 dark:border-zinc-800">
                <CardHeader className="pb-4 border-b border-zinc-100 dark:border-zinc-800">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-primary/10 text-primary">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <CardTitle className="text-base font-semibold">{t('Product Content')}</CardTitle>
                      <CardDescription className="text-xs text-muted-foreground">
                        {t('Provide comprehensive product descriptions, specifications, and extra details')}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="!pt-5 space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="description" className="text-xs font-semibold">{t('Product Description')}</Label>
                    <RichTextEditor
                      key={`description-${product.id}`}
                      value={formData.description}
                      onChange={(value) => handleSelectChange('description', value)}
                      placeholder={t('Enter product description...')}
                    />
                    <InputError message={combinedErrors.description} />
                  </div>

                  <div className="space-y-2 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                    <Label htmlFor="specifications" className="text-xs font-semibold">{t('Product Specifications')}</Label>
                    <RichTextEditor
                      key={`specifications-${product.id}`}
                      value={formData.specifications}
                      onChange={(value) => handleSelectChange('specifications', value)}
                      placeholder={t('Enter technical specifications, dimensions, materials...')}
                    />
                    <InputError message={combinedErrors.specifications} />
                  </div>

                  <div className="space-y-2 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                    <Label htmlFor="details" className="text-xs font-semibold">{t('Additional Product Details')}</Label>
                    <RichTextEditor
                      key={`details-${product.id}`}
                      value={formData.details}
                      onChange={(value) => handleSelectChange('details', value)}
                      placeholder={t('Enter additional product details, shipping information, warranty...')}
                    />
                    <InputError message={combinedErrors.details} />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* STEP 3: VARIANTS & CUSTOM FIELDS */}
          {currentStep === 3 && (
            <TooltipProvider delayDuration={150}>
              <div className="space-y-6 animate-in fade-in-50 duration-200">
                {/* Variants Card */}
                <Card className="shadow-xs border-zinc-200/80 dark:border-zinc-800">
                  <CardHeader className="pb-4 border-b border-zinc-100 dark:border-zinc-800">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="p-2 rounded-lg bg-primary/10 text-primary">
                          <Layers className="h-5 w-5" />
                        </div>
                        <div>
                          <CardTitle className="text-base font-semibold">{t('Product Variants')}</CardTitle>
                          <CardDescription className="text-xs text-muted-foreground">
                            {t('Add options like Color, Size, or Material with values')}
                          </CardDescription>
                        </div>
                      </div>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 text-xs cursor-pointer"
                        onClick={() => setVariants([...variants, { name: '', values: [''] }])}
                      >
                        <Plus className="h-3.5 w-3.5 me-1.5" />
                        {t('Add Variant')}
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="!pt-5 space-y-4">
                    {variants.map((variant: any, index: number) => (
                      <div
                        key={index}
                        className="border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 sm:p-4 space-y-3 bg-zinc-50/50 dark:bg-zinc-900/40"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Input
                            placeholder={t('Variant name (e.g., Color, Size)')}
                            value={variant.name}
                            onChange={(e) => {
                              const newVariants = [...variants];
                              newVariants[index].name = e.target.value;
                              setVariants(newVariants);
                            }}
                            className="bg-white dark:bg-zinc-900 h-9"
                          />
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-9 w-9 text-muted-foreground hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 shrink-0 cursor-pointer transition-colors"
                                onClick={() =>
                                  setVariants(variants.filter((_: any, i: number) => i !== index))
                                }
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>{t('Remove')}</TooltipContent>
                          </Tooltip>
                        </div>

                        <div className="space-y-2 pt-1 border-t border-zinc-100 dark:border-zinc-800">
                          <div className="flex flex-wrap items-center gap-2">
                            {variant.values.map((value: string, valueIndex: number) => (
                              <div
                                key={valueIndex}
                                className="flex items-center gap-1 bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-700 px-2 py-0.5"
                              >
                                <Input
                                  placeholder={t('Variant value')}
                                  value={value}
                                  onChange={(e) => {
                                    const newVariants = [...variants];
                                    newVariants[index].values[valueIndex] = e.target.value;
                                    setVariants(newVariants);
                                  }}
                                  className="w-28 sm:w-36 h-7 text-xs border-0 focus-visible:ring-0 p-0"
                                />
                                {variant.values.length > 1 && (
                                  <button
                                    type="button"
                                    className="text-muted-foreground hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors p-0.5 rounded cursor-pointer"
                                    onClick={() => {
                                      const newVariants = [...variants];
                                      newVariants[index].values = newVariants[index].values.filter(
                                        (_: any, vi: number) => vi !== valueIndex
                                      );
                                      setVariants(newVariants);
                                    }}
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </button>
                                )}
                              </div>
                            ))}
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-8 text-xs cursor-pointer"
                              onClick={() => {
                                const newVariants = [...variants];
                                newVariants[index].values.push('');
                                setVariants(newVariants);
                              }}
                            >
                              <Plus className="h-3.5 w-3.5 me-1" />
                              {t('Add Value')}
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}

                    {/* Variant Combinations Pricing Table */}
                    {variantOptions.length > 0 && (
                      <div className="mt-6 pt-4 border-t border-zinc-200 dark:border-zinc-800">
                        <div className="flex items-center gap-2 mb-3">
                          <SlidersHorizontal className="h-4 w-4 text-primary" />
                          <h4 className="text-sm font-semibold text-foreground">
                            {t('Variant Pricing Matrix ({{count}} combinations)', {
                              count: variantOptions.length,
                            })}
                          </h4>
                        </div>
                        <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-2xs">
                          <table className="w-full text-sm text-start">
                            <thead className="bg-zinc-50 dark:bg-zinc-800/60 text-xs font-semibold text-muted-foreground uppercase border-b border-zinc-200 dark:border-zinc-800">
                              <tr>
                                <th className="px-4 py-3">{t('Variant Combination')}</th>
                                <th className="px-4 py-3 w-36">{t('Price')}</th>
                                <th className="px-4 py-3 w-36">{t('Sale Price')}</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 bg-white dark:bg-zinc-900">
                              {variantOptions.map((opt, index) => (
                                <tr key={opt.id || index} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30">
                                  <td className="px-4 py-2.5 font-medium text-foreground">
                                    {opt.name}
                                  </td>
                                  <td className="px-4 py-2.5">
                                    <Input
                                      type="number"
                                      step="0.01"
                                      min="0"
                                      value={opt.price}
                                      onChange={(e) => {
                                        const newOptions = [...variantOptions];
                                        newOptions[index].price = e.target.value;
                                        setVariantOptions(newOptions);
                                      }}
                                      placeholder="0.00"
                                      className="h-8 text-xs"
                                    />
                                  </td>
                                  <td className="px-4 py-2.5">
                                    <Input
                                      type="number"
                                      step="0.01"
                                      min="0"
                                      value={opt.sale_price}
                                      onChange={(e) => {
                                        const newOptions = [...variantOptions];
                                        newOptions[index].sale_price = e.target.value;
                                        setVariantOptions(newOptions);
                                      }}
                                      placeholder="0.00"
                                      className="h-8 text-xs"
                                    />
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Custom Fields Card */}
                <Card className="shadow-xs border-zinc-200/80 dark:border-zinc-800">
                  <CardHeader className="pb-4 border-b border-zinc-100 dark:border-zinc-800">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="p-2 rounded-lg bg-primary/10 text-primary">
                          <Tag className="h-5 w-5" />
                        </div>
                        <div>
                          <CardTitle className="text-base font-semibold">{t('Custom Fields')}</CardTitle>
                          <CardDescription className="text-xs text-muted-foreground">
                            {t('Additional attributes like Brand, Origin, Warranty period...')}
                          </CardDescription>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 text-xs cursor-pointer"
                        onClick={() => setCustomFields([...customFields, { name: '', value: '' }])}
                      >
                        <Plus className="h-3.5 w-3.5 me-1.5" />
                        {t('Add Field')}
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="!pt-5 space-y-3">
                    {customFields.map((field: any, index: number) => (
                      <div key={index} className="flex flex-wrap items-center gap-2">
                        <Input
                          placeholder={t('Field name (e.g. Brand)')}
                          value={field.name}
                          onChange={(e) => {
                            const newFields = [...customFields];
                            newFields[index].name = e.target.value;
                            setCustomFields(newFields);
                          }}
                          className="min-w-[140px] flex-1 h-9"
                        />
                        <Input
                          placeholder={t('Field value (e.g. Acme Corp)')}
                          value={field.value}
                          onChange={(e) => {
                            const newFields = [...customFields];
                            newFields[index].value = e.target.value;
                            setCustomFields(newFields);
                          }}
                          className="min-w-[140px] flex-1 h-9"
                        />
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-9 w-9 text-muted-foreground hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 shrink-0 cursor-pointer"
                              onClick={() =>
                                setCustomFields(customFields.filter((_: any, i: number) => i !== index))
                              }
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>{t('Remove')}</TooltipContent>
                        </Tooltip>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </TooltipProvider>
          )}

          {/* Stepper Navigation Buttons */}
          <div className="flex justify-between items-center pt-4 border-t border-zinc-200 dark:border-zinc-800">
            {currentStep !== 0 ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => setCurrentStep((s) => s - 1)}
                className="cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4 me-2 rtl:rotate-180" />
                {t('Previous')}
              </Button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-3">
              {currentStep < STEPS.length - 1 ? (
                <Button
                  type="button"
                  onClick={() => {
                    if (validateStep(currentStep)) {
                      setCurrentStep((s) => s + 1);
                    }
                  }}
                  className="cursor-pointer"
                >
                  {t('Next')}
                  <ArrowRight className="h-4 w-4 ms-2 rtl:rotate-180" />
                </Button>
              ) : (
                <Button type="button" onClick={handleSubmit} className="cursor-pointer">
                  <Save className="h-4 w-4 me-2" />
                  {t('Update Product')}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </PageTemplate>
  );
}
