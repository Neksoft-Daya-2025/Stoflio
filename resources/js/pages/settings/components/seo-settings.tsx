import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Save, Globe, Info, Upload, X } from 'lucide-react';
import { SettingsSection } from '@/components/settings-section';
import { useTranslation } from 'react-i18next';
import { router, usePage } from '@inertiajs/react';
import { toast } from '@/components/custom-toast';
import InputError from '@/components/input-error';

interface SeoSettingsProps {
  settings?: Record<string, string>;
}

export default function SeoSettings({ settings = {} }: SeoSettingsProps) {
  const { t } = useTranslation();
  const { props } = usePage();
  const { errors } = props as any;
  const pageProps = props as any;

  // Default settings
  const defaultSettings = {
    metaTitle: '',
    metaKeywords: '',
    metaDescription: '',
    metaImage: ''
  };

  // Combine settings from props and page props
  const settingsData = Object.keys(settings).length > 0
    ? settings
    : (pageProps.settings || {});

  // Initialize state with merged settings
  const [seoSettings, setSeoSettings] = useState(() => ({
    metaTitle: settingsData.metaTitle || defaultSettings.metaTitle,
    metaKeywords: settingsData.metaKeywords || defaultSettings.metaKeywords,
    metaDescription: settingsData.metaDescription || defaultSettings.metaDescription,
    metaImage: settingsData.metaImage || defaultSettings.metaImage
  }));

  // State for image upload
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  // Update state when settings change
  useEffect(() => {
    if (Object.keys(settingsData).length > 0) {
      const mergedSettings = Object.keys(defaultSettings).reduce((acc, key) => {
        acc[key] = settingsData[key] || defaultSettings[key as keyof typeof defaultSettings];
        return acc;
      }, {} as Record<string, string>);

      setSeoSettings(prevSettings => ({
        ...prevSettings,
        ...mergedSettings
      }));
    }
  }, [settingsData]);

  // Cleanup blob URLs to prevent memory leaks
  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // Handle SEO settings form changes
  const handleSeoSettingsChange = (field: string, value: string) => {
    setSeoSettings(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handle file upload for meta image
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should be less than 5MB');
      return;
    }

    // Create a URL for preview
    const fileUrl = URL.createObjectURL(file);

    // Reset error state and set preview
    setImagePreview(fileUrl);
    setUploadedFile(file);

    // Auto-update filename in input display
    setSeoSettings(prev => ({ ...prev, metaImage: file.name }));
  };

  const removeImage = () => {
    setImagePreview(null);
    setUploadedFile(null);
    setSeoSettings(prev => ({
      ...prev,
      metaImage: ''
    }));
  };

  // Handle SEO settings form submission
  const submitSeoSettings = (e: React.FormEvent) => {
    e.preventDefault();

    // Client-side validation
    if (!seoSettings.metaKeywords.trim()) {
      toast.error(t('Meta Keywords is required'));
      return;
    }

    if (!seoSettings.metaDescription.trim()) {
      toast.error(t('Meta Description is required'));
      return;
    }

    if (!seoSettings.metaImage.trim() && !imagePreview && !uploadedFile && !settingsData.metaImage) {
      toast.error(t('Meta Image is required'));
      return;
    }

    const formData = {
      ...seoSettings,
      metaImageFile: uploadedFile
    };

    // Submit to backend using Inertia
    router.post(route('settings.seo.update'), formData, {
      preserveScroll: true,
      onSuccess: (page) => {
        // Update settings with new values from server
        const newSettings = page.props.systemSettings || page.props.settings || {};
        setSeoSettings(prev => ({
          ...prev,
          metaTitle: newSettings.metaTitle || prev.metaTitle,
          metaKeywords: newSettings.metaKeywords || prev.metaKeywords,
          metaDescription: newSettings.metaDescription || prev.metaDescription,
          metaImage: newSettings.metaImage || prev.metaImage
        }));

        // Clear upload state
        setUploadedFile(null);
        if (imagePreview && imagePreview.startsWith('blob:')) {
          URL.revokeObjectURL(imagePreview);
          setImagePreview(null);
        }
      },
      onError: (errors) => {
        const errorMessage = errors.error || Object.values(errors).join(', ') || t('Failed to update SEO settings');
        toast.error(errorMessage);
      }
    });
  };

  // Keyword counter helper
  const keywordCount = seoSettings.metaKeywords.split(',').filter(k => k.trim().length > 0).length;

  return (
    <SettingsSection
      title={t("SEO Settings")}
      description={t("Configure SEO settings to improve your website's search engine visibility")}
      action={
        <Button type="submit" form="seo-settings-form" size="sm" className="bg-emerald-500 hover:bg-emerald-600">
          <Save className="h-4 w-4 mr-2" />
          {t("Save Changes")}
        </Button>
      }
    >
      <form noValidate id="seo-settings-form" onSubmit={submitSeoSettings}>
        <Card>
          <CardContent className="p-4 sm:p-6">
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] xl:grid-cols-[1fr_300px] gap-8 items-start">

          {/* Left Form Column */}
          <div className="space-y-6">

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label htmlFor="metaTitle" className="font-semibold text-gray-800">{t("Meta Title")}</Label>
                <span className={`text-sm ${seoSettings.metaTitle.length > 60 ? 'text-red-500' : 'text-emerald-500'}`}>
                  {seoSettings.metaTitle.length}/60
                </span>
              </div>
              <Input
                id="metaTitle"
                type="text"
                value={seoSettings.metaTitle}
                onChange={(e) => handleSeoSettingsChange('metaTitle', e.target.value)}
                placeholder={t("Enter meta title here")}
                className="focus-visible:ring-emerald-500"
              />
              <p className="text-sm text-gray-500 mt-1">
                {t("Appears as the clickable headline in search results")}
              </p>
              <InputError message={errors.metaTitle} />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label htmlFor="metaDescription" required className="font-semibold text-gray-800">{t("Meta Description")}</Label>
                <div className="flex items-center gap-1">
                  <span className={`text-sm ${seoSettings.metaDescription.length > 160 || seoSettings.metaDescription.length < 120 ? 'text-orange-500' : 'text-emerald-500'}`}>
                    {seoSettings.metaDescription.length}/160
                  </span>
                </div>
              </div>
              <Textarea
                id="metaDescription"
                value={seoSettings.metaDescription}
                onChange={(e) => handleSeoSettingsChange('metaDescription', e.target.value)}
                placeholder={t("Enter a brief description for search engines...")}
                rows={4}
                required
                className="resize-none focus-visible:ring-emerald-500"
              />
              <p className="text-sm text-gray-500 mt-1">
                {t("Appears below the title in search results. Optimal length: 120-160 characters")}
              </p>
              <InputError message={errors.metaDescription} />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label htmlFor="metaKeywords" required className="font-semibold text-gray-800">{t("Meta Keywords")}</Label>
                <span className="text-sm font-medium text-gray-700">{keywordCount} {t("keywords")}</span>
              </div>
              <Input
                id="metaKeywords"
                type="text"
                value={seoSettings.metaKeywords}
                onChange={(e) => handleSeoSettingsChange('metaKeywords', e.target.value)}
                placeholder={t("workdo, dashboard, admin, panel, management")}
                required
                className="focus-visible:ring-emerald-500"
              />
              <p className="text-sm text-gray-500 mt-1">
                {t("Comma-separated keywords relevant to your content")}
              </p>
              <InputError message={errors.metaKeywords} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="metaImage" required className="font-semibold text-gray-800">{t("Meta Image")}</Label>
              <div className="flex gap-2">
                <Input
                  type="text"
                  readOnly
                  value={uploadedFile ? uploadedFile.name : (seoSettings.metaImage ? seoSettings.metaImage.split('/').pop() : '')}
                  placeholder={t("Select an image")}
                  className="bg-gray-50 flex-1 focus-visible:ring-emerald-500"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById('meta-image-upload')?.click()}
                  className="whitespace-nowrap"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  {t("Browse")}
                </Button>
                {(uploadedFile || imagePreview || seoSettings.metaImage) && (
                  <Button type="button" variant="ghost" onClick={removeImage} className="text-red-500">
                    <X className="h-4 w-4" />
                  </Button>
                )}
                <input
                  id="meta-image-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                />
              </div>
              <p className="text-sm text-gray-500 mt-1">
                {t("Image displayed when sharing on social media. Recommended: 1200x630px")}
              </p>
            </div>

          </div>

          {/* Right Preview Column */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 shadow-sm h-fit space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
              <Globe className="h-5 w-5 text-emerald-600" />
              <h3 className="text-base font-bold text-gray-800">{t("SEO Preview")}</h3>
            </div>

            {/* Google Search Preview */}
            <div className="bg-white border border-slate-200 rounded-lg p-3">
              <div className="text-xs text-primary flex items-center gap-1 mb-1">
                <span>example.com</span>
              </div>
              <h4 className="text-[15px] text-[#1a0dab] font-medium leading-snug cursor-pointer hover:underline mb-1 truncate">
                {seoSettings.metaTitle || t('Your Meta Title Here')}
              </h4>
              <p className="text-xs text-[#4d5156] leading-snug line-clamp-2">
                {seoSettings.metaDescription || t('Your meta description will appear here. It should be concise and relevant.')}
              </p>
            </div>

            {/* Social Media Preview */}
            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <h5 className="text-[11px] font-medium text-gray-500 px-3 py-1 bg-slate-100/50 border-b border-slate-200 tracking-wider">
                {t("Social Media Preview")}
              </h5>
              <div className="w-full bg-slate-100 aspect-[1.91/1] flex items-center justify-center relative overflow-hidden border-b border-slate-200">
                {(imagePreview || seoSettings.metaImage) ? (
                  <img
                    src={imagePreview || seoSettings.metaImage}
                    alt="Preview"
                    className="w-full h-full object-cover"
                    onError={(e) => { e.currentTarget.src = ''; }}
                  />
                ) : (
                  <div className="text-gray-400 flex flex-col items-center">
                    <Globe className="h-8 w-8 mb-1 opacity-50" />
                    <span className="text-xs">{t("No image selected")}</span>
                  </div>
                )}
              </div>
              <div className="p-2.5 bg-[#f2f3f5]">
                <h4 className="text-sm font-semibold text-gray-900 leading-tight mb-0.5 truncate">
                  {seoSettings.metaTitle || t('Social Media Title Preview')}
                </h4>
                <p className="text-[13px] text-gray-600 leading-snug line-clamp-1">
                  {seoSettings.metaDescription || t('Social media description preview goes here...')}
                </p>
              </div>
            </div>

            {/* SEO Tips */}
            <div className="bg-blue-50/50 border border-blue-100 rounded-lg p-3">
              <h5 className="text-xs font-semibold text-blue-900 flex items-center mb-1.5">
                <Info className="h-3.5 w-3.5 mr-1.5" /> {t("SEO Tips")}
              </h5>
              <ul className="text-[11px] text-blue-800 space-y-1 list-disc pl-4 opacity-90">
                <li><span className="font-medium">{t("Title:")}</span> {t("50-60 characters optimal")}</li>
                <li><span className="font-medium">{t("Description:")}</span> {t("150-160 characters")}</li>
                <li>{t("Include target keywords early")}</li>
                <li><span className="font-medium">{t("Image:")}</span> {t("1200x630px works well")}</li>
              </ul>
            </div>

          </div>
            </div>
          </CardContent>
        </Card>
      </form>
    </SettingsSection>
  );
}