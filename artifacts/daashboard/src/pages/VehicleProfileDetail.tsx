import { lazy, Suspense, useEffect, useState, useRef } from "react";
import { useParams, useNavigate, Link, useLocation } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  ArrowLeft, 
  Car, 
  Building2, 
  User, 
  Phone, 
  Mail, 
  RefreshCw, 
  TrendingUp,
  ExternalLink,
  FileText,
  Trash2,
  Edit,
  Save,
  X,
  Plus,
  Upload,
  ImageIcon,
  Youtube,
  Link2,
  Calculator,
  DollarSign,
  Info,
  List,
  FileSearch
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useVehicleProfiles, VehicleProfile } from "@/hooks/useVehicleProfiles";
import { useComparableListings, ComparableListing } from "@/hooks/useComparableListings";
import { useAuth } from "@/hooks/useAuth";
import { useHasPurchased } from "@/hooks/useHasPurchased";
import { FeaturePaywall } from "@/components/dashboard/FeaturePaywall";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { CalculatorHeroHeader } from "@/components/calculators/CalculatorHeroHeader";
import coveredCarPlaceholder from "@/assets/covered-car-placeholder.png";
import { OTDQuoteUploads } from "@/components/dashboard/OTDQuoteUploads";
import { CreditScoreHistory } from "@/components/dashboard/CreditScoreHistory";
import { DisclaimerAnalystPanel } from "@/components/dashboard/DisclaimerAnalystPanel";
import { DealerSentimentDashboard } from "@/components/dashboard/DealerSentimentDashboard";
import { VinPriceTracker } from "@/components/dashboard/VinPriceTracker";
import { VehicleIncentivesSearch } from "@/components/dashboard/VehicleIncentivesSearch";
import { DealershipManager } from "@/components/dashboard/DealershipManager";
import { NotFoundInput, cleanNotFound, isNotFound } from "@/components/dashboard/NotFoundInput";
import { useDealerships } from "@/hooks/useDealerships";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const OTDCalculator = lazy(() =>
  import("@/components/dashboard/OTDCalculator").then(({ OTDCalculator }) => ({
    default: OTDCalculator,
  })),
);
const DealBuilder = lazy(() =>
  import("@/components/dashboard/DealBuilder").then(({ DealBuilder }) => ({
    default: DealBuilder,
  })),
);

function ToolLoading() {
  return (
    <div className="flex min-h-40 items-center justify-center text-sm text-muted-foreground">
      Loading calculator…
    </div>
  );
}

interface FormData {
  name: string;
  condition: string;
  acquisition_type: string;
  model_year: string;
  make: string;
  model: string;
  trim: string;
  stock_number: string;
  vin: string;
  wants: string;
  needs: string;
  dealership_name: string;
  dealership_address: string;
  dealership_city: string;
  dealership_state: string;
  salesperson_name: string;
  salesperson_phone: string;
  salesperson_email: string;
  trade_in_vehicle: string;
  trade_in_value: string;
  trade_in_valuation_notes: string;
  trade_in_payoff: string;
  test_drive_notes: string;
  notes: string;
  credit_score: string;
  credit_bureau: string;
  dealer_listing_url: string;
  exterior_color: string;
  interior_color: string;
  drivetrain: string;
  transmission: string;
  engine: string;
  fuel_efficiency: string;
}

const VehicleProfileDetail = () => {
  const location = useLocation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { hasPurchased } = useHasPurchased();
  const { profiles, loading: profilesLoading, deleteProfile, updateProfile } = useVehicleProfiles();
  const { listings: comparableListings, addListing, deleteListing: deleteComparableListing } = useComparableListings(id);
  const { dealerships, createDealership, updateDealership } = useDealerships();
  const [profile, setProfile] = useState<VehicleProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState("");
  const [editingVehicleDetails, setEditingVehicleDetails] = useState(false);
  const [editingCarReviews, setEditingCarReviews] = useState(false);
  const [editingComparableListings, setEditingComparableListings] = useState(false);
  const [editingTestDriveNotes, setEditingTestDriveNotes] = useState(false);
  const [editingNotes, setEditingNotes] = useState(false);
  const [editingTradeIn, setEditingTradeIn] = useState(false);
  const [editingNeedsWants, setEditingNeedsWants] = useState(false);
  const [editingDealershipInfo, setEditingDealershipInfo] = useState(false);
  const [savingSection, setSavingSection] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    name: "",
    condition: "",
    acquisition_type: "",
    model_year: "",
    make: "",
    model: "",
    trim: "",
    stock_number: "",
    vin: "",
    wants: "",
    needs: "",
    dealership_name: "",
    dealership_address: "",
    dealership_city: "",
    dealership_state: "",
    salesperson_name: "",
    salesperson_phone: "",
    salesperson_email: "",
    trade_in_vehicle: "",
    trade_in_value: "",
    trade_in_valuation_notes: "",
    trade_in_payoff: "",
    test_drive_notes: "",
    notes: "",
    credit_score: "",
    credit_bureau: "",
    dealer_listing_url: "",
    exterior_color: "",
    interior_color: "",
    drivetrain: "",
    transmission: "",
    engine: "",
    fuel_efficiency: "",
  });
  const [isFetchingDetails, setIsFetchingDetails] = useState(false);
  const [valuationLinks, setValuationLinks] = useState<string[]>([]);
  const [reviewLinks, setReviewLinks] = useState<string[]>([]);
  const [newLink, setNewLink] = useState("");
  const [newReviewLink, setNewReviewLink] = useState("");
  const [newComparable, setNewComparable] = useState({ url: "", title: "", price: "", notes: "" });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [videoMetadata, setVideoMetadata] = useState<Record<string, { title: string; thumbnail: string; author?: string | null; views?: number | null; publishedAt?: string | null }>>({});
  const [signedImageUrl, setSignedImageUrl] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("my-info");
  const tabsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hash = location.hash.replace("#", "");
    const tabBySection: Record<string, string> = {
      "needs-wants": "my-info",
      "trade-in": "my-info",
      "otd-price": "pricing",
      "build-your-deal": "deal",
    };
    const tab = tabBySection[hash];
    if (!tab || !profile) return;

    setActiveTab(tab);
    const timer = window.setTimeout(() => {
      document.getElementById(hash)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 150);
    return () => window.clearTimeout(timer);
  }, [location.hash, profile?.id]);

  // Generate signed URL for vehicle image
  useEffect(() => {
    const generateSignedUrl = async () => {
      if (profile?.image_url) {
        const { data } = await supabase.storage
          .from('vehicle-images')
          .createSignedUrl(profile.image_url, 3600); // 1 hour expiry
        if (data?.signedUrl) {
          setSignedImageUrl(data.signedUrl);
        }
      } else {
        setSignedImageUrl(null);
      }
    };
    generateSignedUrl();
  }, [profile?.image_url]);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/sign-in", { replace: true });
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!profilesLoading && profiles.length > 0 && id) {
      const found = profiles.find((p) => p.id === id);
      setProfile(found || null);
      if (found) {
        setFormData({
          name: found.name || "",
          condition: found.condition || "",
          acquisition_type: found.acquisition_type || "",
          model_year: found.model_year?.toString() || "",
          make: found.make || "",
          model: found.model || "",
          trim: found.trim || "",
          stock_number: found.stock_number || "",
          vin: found.vin || "",
          wants: found.wants || "",
          needs: found.needs || "",
          dealership_name: found.dealership_name || "",
          dealership_address: found.dealership_address || "",
          dealership_city: found.dealership_city || "",
          dealership_state: found.dealership_state || "",
          salesperson_name: found.salesperson_name || "",
          salesperson_phone: found.salesperson_phone || "",
          salesperson_email: found.salesperson_email || "",
          trade_in_vehicle: found.trade_in_vehicle || "",
          trade_in_value: found.trade_in_value?.toString() || "",
          trade_in_valuation_notes: found.trade_in_valuation_notes || "",
          trade_in_payoff: found.trade_in_payoff?.toString() || "",
          test_drive_notes: (found as any).test_drive_notes || "",
          notes: found.notes || "",
          credit_score: found.credit_score?.toString() || "",
          credit_bureau: found.credit_bureau || "",
          dealer_listing_url: (found as any).dealer_listing_url || "",
          exterior_color: (found as any).exterior_color || "",
          interior_color: (found as any).interior_color || "",
          drivetrain: (found as any).drivetrain || "",
          transmission: (found as any).transmission || "",
          engine: (found as any).engine || "",
          fuel_efficiency: (found as any).fuel_efficiency || "",
        });
        setValuationLinks(found.valuation_links || []);
        setReviewLinks(found.review_links || []);
      }
    }
  }, [profiles, profilesLoading, id]);

  // Extract YouTube video ID from URL
  const getYouTubeVideoId = (url: string): string | null => {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
      /youtube\.com\/shorts\/([^&\n?#]+)/
    ];
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }
    return null;
  };

  // Fetch YouTube video metadata (title and thumbnail)
  // Keep profile dealership fields in sync when the tagged dealership row changes
  // (e.g. edited via the Dealer tab's DealershipManager).
  useEffect(() => {
    if (!profile) return;
    const tagId = (profile as any).dealership_id as string | null | undefined;
    if (!tagId) return;
    const d = dealerships.find((x) => x.id === tagId);
    if (!d) return;
    const changed =
      (profile.dealership_name ?? null) !== (d.name ?? null) ||
      (profile.dealership_address ?? null) !== (d.address ?? null) ||
      (profile.dealership_city ?? null) !== (d.city ?? null) ||
      (profile.dealership_state ?? null) !== (d.state ?? null) ||
      (profile.salesperson_name ?? null) !== (d.salesperson_name ?? null) ||
      (profile.salesperson_phone ?? null) !== (d.salesperson_phone ?? null) ||
      (profile.salesperson_email ?? null) !== (d.salesperson_email ?? null);
    if (!changed) return;
    const updates: any = {
      dealership_name: d.name ?? null,
      dealership_address: d.address ?? null,
      dealership_city: d.city ?? null,
      dealership_state: d.state ?? null,
      salesperson_name: d.salesperson_name ?? null,
      salesperson_phone: d.salesperson_phone ?? null,
      salesperson_email: d.salesperson_email ?? null,
    };
    void updateProfile(profile.id, updates).then(({ data, error }) => {
      if (error) {
        toast.error("Failed to sync dealership details", { description: String(error) });
        return;
      }
      setProfile(data);
      setFormData((prev) => ({
        ...prev,
        dealership_name: d.name ?? "",
        dealership_address: d.address ?? "",
        dealership_city: d.city ?? "",
        dealership_state: d.state ?? "",
        salesperson_name: d.salesperson_name ?? "",
        salesperson_phone: d.salesperson_phone ?? "",
        salesperson_email: d.salesperson_email ?? "",
      }));
    });
  }, [dealerships, profile?.id, (profile as any)?.dealership_id]);

  useEffect(() => {
    const fetchVideoMetadata = async () => {
      const youtubeLinks = reviewLinks.filter(link => getYouTubeVideoId(link));
      
      for (const link of youtubeLinks) {
        if (videoMetadata[link]) continue;
        
        const videoId = getYouTubeVideoId(link);
        if (!videoId) continue;

        try {
          const { data, error } = await supabase.functions.invoke("youtube-metadata", {
            body: { videoId },
          });
          if (!error && data && data.title) {
            setVideoMetadata(prev => ({
              ...prev,
              [link]: {
                title: data.title,
                thumbnail: data.thumbnail || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
                author: data.author ?? null,
                views: typeof data.views === "number" ? data.views : null,
                publishedAt: data.publishedAt ?? null,
              },
            }));
          }
        } catch {
          // Silently fail - we'll just show the URL
        }
      }
    };

    if (reviewLinks.length > 0) {
      fetchVideoMetadata();
    }
  }, [reviewLinks]);

  const handleDelete = async () => {
    if (!profile) return;
    const { error } = await deleteProfile(profile.id);
    if (error) {
      toast.error("Failed to delete vehicle profile");
    } else {
      toast.success("Vehicle profile deleted");
      navigate("/daashboard");
    }
  };

  const handleClearSection = async (
    updates: Partial<VehicleProfile>,
    label: string,
    formReset?: Partial<FormData>,
  ) => {
    if (!profile) return;
    const { data, error } = await updateProfile(profile.id, updates);
    if (error) {
      toast.error(`Failed to clear ${label}`, { description: String(error) });
      return;
    }
    setProfile(data);
    if (formReset) {
      setFormData((prev) => ({ ...prev, ...formReset }));
    }
    if ("valuation_links" in updates) setValuationLinks([]);
    if ("review_links" in updates) setReviewLinks([]);
    toast.success(`${label} cleared`);
  };


  const updateField = (field: keyof FormData, value: string) => {
    setFormData((prev) => {
      const updated = { ...prev, [field]: value };
      if (field === "condition" && value === "pre-owned" && prev.acquisition_type === "lease") {
        updated.acquisition_type = "";
      }
      return updated;
    });
  };

  const addValuationLink = () => {
    if (!newLink.trim()) return;
    if (valuationLinks.length >= 5) {
      toast.error("Maximum of 5 valuation links allowed");
      return;
    }
    try {
      new URL(newLink);
      setValuationLinks((prev) => [...prev, newLink.trim()]);
      setNewLink("");
    } catch {
      toast.error("Please enter a valid URL");
    }
  };

  const removeValuationLink = (index: number) => {
    setValuationLinks((prev) => prev.filter((_, i) => i !== index));
  };

  const addReviewLink = () => {
    if (!newReviewLink.trim()) return;
    if (reviewLinks.length >= 10) {
      toast.error("Maximum of 10 review links allowed");
      return;
    }
    try {
      new URL(newReviewLink);
      setReviewLinks((prev) => [...prev, newReviewLink.trim()]);
      setNewReviewLink("");
    } catch {
      toast.error("Please enter a valid URL");
    }
  };

  const removeReviewLink = (index: number) => {
    setReviewLinks((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddComparable = async () => {
    if (!newComparable.url.trim() || !id) return true;
    try {
      new URL(newComparable.url);
      const { error } = await addListing({
        vehicle_profile_id: id,
        url: newComparable.url.trim(),
        title: newComparable.title.trim() || null,
        price: newComparable.price ? parseFloat(newComparable.price) : null,
        notes: newComparable.notes.trim() || null,
      });
      if (error) throw error;
      setNewComparable({ url: "", title: "", price: "", notes: "" });
      toast.success("Comparable listing added");
      return true;
    } catch {
      toast.error("Failed to add comparable listing");
      return false;
    }
  };

  const handleSaveComparableListings = async () => {
    setSavingSection("Comparable Listings");
    if (newComparable.url.trim()) {
      const success = await handleAddComparable();
      if (!success) {
        setSavingSection(null);
        return;
      }
    }
    setSavingSection(null);
    setEditingComparableListings(false);
  };

  const onComparableKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSaveComparableListings();
    }
  };

  const handleDeleteComparable = async (listingId: string) => {
    const { error } = await deleteComparableListing(listingId);
    if (error) {
      toast.error("Failed to delete listing");
    }
  };

  const resizeImageTo4x3 = (file: File): Promise<File> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      img.onload = () => {
        // Target dimensions: 800x600 (4:3 ratio)
        const targetWidth = 800;
        const targetHeight = 600;
        
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        
        if (!ctx) {
          reject(new Error('Could not get canvas context'));
          return;
        }
        
        // Calculate crop dimensions to maintain 4:3 ratio
        const sourceRatio = img.width / img.height;
        const targetRatio = targetWidth / targetHeight;
        
        let sourceX = 0;
        let sourceY = 0;
        let sourceWidth = img.width;
        let sourceHeight = img.height;
        
        if (sourceRatio > targetRatio) {
          // Image is wider, crop horizontally
          sourceWidth = img.height * targetRatio;
          sourceX = (img.width - sourceWidth) / 2;
        } else {
          // Image is taller, crop vertically
          sourceHeight = img.width / targetRatio;
          sourceY = (img.height - sourceHeight) / 2;
        }
        
        ctx.drawImage(img, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, targetWidth, targetHeight);
        
        canvas.toBlob((blob) => {
          if (blob) {
            const resizedFile = new File([blob], file.name, { type: 'image/jpeg' });
            resolve(resizedFile);
          } else {
            reject(new Error('Failed to create blob'));
          }
        }, 'image/jpeg', 0.9);
      };
      
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = URL.createObjectURL(file);
    });
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image must be less than 5MB");
        return;
      }
      
      try {
        const resizedFile = await resizeImageTo4x3(file);
        setImageFile(resizedFile);
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreview(reader.result as string);
        };
        reader.readAsDataURL(resizedFile);
        toast.success("Image resized to 800x600 (4:3)");
      } catch {
        toast.error("Failed to process image");
      }
    }
  };

  const uploadImage = async (): Promise<string | null> => {
    if (!imageFile || !user || !profile) return profile?.image_url || null;
    
    const fileExt = imageFile.name.split('.').pop();
    const fileName = `${user.id}/${profile.id}.${fileExt}`;
    
    const { data: uploaded, error: uploadError } = await supabase.storage
      .from('vehicle-images')
      .upload(fileName, imageFile);
    
    if (uploadError) {
      console.error("Upload error:", uploadError);
      throw uploadError;
    }
    
    if (!uploaded?.path) throw new Error("The uploaded image path was not returned");
    // App Storage assigns the actual object path; the requested filename is
    // only a label and cannot be used to retrieve the uploaded image.
    return uploaded.path;
  };

  const handleSave = async () => {
    if (!profile || !formData.name.trim()) {
      toast.error("Profile name is required");
      return;
    }

    setIsSaving(true);
    
    let imageUrl = profile.image_url;
    
    if (imageFile) {
      try {
        imageUrl = await uploadImage();
      } catch {
        toast.error("Failed to upload image");
        setIsSaving(false);
        return;
      }
    }
    
    const { data, error } = await updateProfile(profile.id, {
      name: formData.name,
      condition: formData.condition as "new" | "pre-owned" | null || null,
      acquisition_type: formData.acquisition_type as "lease" | "finance" | "cash" | null || null,
      model_year: formData.model_year && !/not\s*found/i.test(formData.model_year) ? parseInt(formData.model_year) : null,
      make: cleanNotFound(formData.make),
      model: cleanNotFound(formData.model),
      trim: cleanNotFound(formData.trim),
      stock_number: cleanNotFound(formData.stock_number),
      vin: cleanNotFound(formData.vin),
      wants: formData.wants || null,
      needs: formData.needs || null,
      dealership_name: cleanNotFound(formData.dealership_name),
      dealership_address: cleanNotFound(formData.dealership_address),
      dealership_city: cleanNotFound(formData.dealership_city),
      dealership_state: cleanNotFound(formData.dealership_state),
      salesperson_name: formData.salesperson_name || null,
      salesperson_phone: cleanNotFound(formData.salesperson_phone),
      salesperson_email: formData.salesperson_email || null,
      trade_in_vehicle: formData.trade_in_vehicle || null,
      trade_in_value: formData.trade_in_value ? parseFloat(formData.trade_in_value) : null,
      trade_in_valuation_notes: formData.trade_in_valuation_notes || null,
      trade_in_payoff: formData.trade_in_payoff ? parseFloat(formData.trade_in_payoff) : null,
      valuation_links: valuationLinks.length > 0 ? valuationLinks : null,
      review_links: reviewLinks.length > 0 ? reviewLinks : null,
      test_drive_notes: formData.test_drive_notes || null,
      notes: formData.notes || null,
      image_url: imageUrl,
      credit_score: formData.credit_score ? parseInt(formData.credit_score) : null,
      credit_bureau: formData.credit_bureau || null,
      dealer_listing_url: formData.dealer_listing_url || null,
      exterior_color: cleanNotFound(formData.exterior_color),
      interior_color: cleanNotFound(formData.interior_color),
      drivetrain: cleanNotFound(formData.drivetrain),
      transmission: cleanNotFound(formData.transmission),
      engine: cleanNotFound(formData.engine),
      fuel_efficiency: cleanNotFound(formData.fuel_efficiency),
    } as any);

    setIsSaving(false);

    if (error) {
      if (imageFile && imageUrl && imageUrl !== profile.image_url) {
        await supabase.storage.from("vehicle-images").remove([imageUrl]);
      }
      toast.error("Failed to save changes", { description: String(error) });
    } else {
      setProfile(data);
      toast.success("Changes saved");
      setIsEditing(false);
      setImageFile(null);
      setImagePreview(null);
    }
  };

  const handleCancel = () => {
    if (profile) {
      setFormData({
        name: profile.name || "",
        condition: profile.condition || "",
        acquisition_type: profile.acquisition_type || "",
        model_year: profile.model_year?.toString() || "",
        make: profile.make || "",
        model: profile.model || "",
        trim: profile.trim || "",
        stock_number: profile.stock_number || "",
        vin: profile.vin || "",
        wants: profile.wants || "",
        needs: profile.needs || "",
        dealership_name: profile.dealership_name || "",
        dealership_address: profile.dealership_address || "",
        dealership_city: profile.dealership_city || "",
        dealership_state: profile.dealership_state || "",
        salesperson_name: profile.salesperson_name || "",
        salesperson_phone: profile.salesperson_phone || "",
        salesperson_email: profile.salesperson_email || "",
        trade_in_vehicle: profile.trade_in_vehicle || "",
        trade_in_value: profile.trade_in_value?.toString() || "",
        trade_in_valuation_notes: profile.trade_in_valuation_notes || "",
        trade_in_payoff: profile.trade_in_payoff?.toString() || "",
        test_drive_notes: (profile as any).test_drive_notes || "",
        notes: profile.notes || "",
        credit_score: profile.credit_score?.toString() || "",
        credit_bureau: profile.credit_bureau || "",
        dealer_listing_url: (profile as any).dealer_listing_url || "",
        exterior_color: (profile as any).exterior_color || "",
        interior_color: (profile as any).interior_color || "",
        drivetrain: (profile as any).drivetrain || "",
        transmission: (profile as any).transmission || "",
        engine: (profile as any).engine || "",
        fuel_efficiency: (profile as any).fuel_efficiency || "",
      });
      setValuationLinks(profile.valuation_links || []);
      setReviewLinks(profile.review_links || []);
      setImageFile(null);
      setImagePreview(null);
    }
    setIsEditing(false);
  };

  const saveSection = async (
    updates: Partial<VehicleProfile>,
    label: string,
    closeEditing: () => void
  ) => {
    if (!profile) return;
    setSavingSection(label);
    try {
      const { data, error } = await updateProfile(profile.id, updates);
      if (error) throw error;
      setProfile(data);
      toast.success(`${label} saved`);
      closeEditing();
    } catch (error) {
      toast.error(`Failed to save ${label}`, { description: String(error) });
    } finally {
      setSavingSection(null);
    }
  };

  const SectionSaveCancel = ({
    label,
    isSaving,
    onSave,
    onCancel,
  }: {
    label: string;
    isSaving: boolean;
    onSave: () => void;
    onCancel: () => void;
  }) => (
    <div className="flex items-center gap-2">
      <Button variant="outline" size="sm" onClick={onCancel} disabled={isSaving} className="h-7 px-2">
        <X className="h-3.5 w-3.5 mr-1" />
        Cancel
      </Button>
      <Button size="sm" onClick={onSave} disabled={isSaving} className="h-7 px-3">
        <Save className="h-3.5 w-3.5 mr-1" />
        {isSaving ? "Saving…" : "Save"}
      </Button>
    </div>
  );

  const handleFetchDetails = async () => {
    const url = formData.dealer_listing_url.trim();
    if (!url) {
      toast.error("Paste a dealer listing URL first");
      return;
    }
    try { new URL(url); } catch {
      toast.error("Please enter a valid URL");
      return;
    }
    setIsFetchingDetails(true);
    try {
      const { data, error } = await supabase.functions.invoke("fetch-vehicle-details", {
        body: { listing_url: url },
      });
      if (error) throw error;
      const d = data?.details;
      if (!d) {
        toast.error("Couldn't extract details from that page");
        return;
      }
      setFormData((prev) => ({
        ...prev,
        model_year: d.model_year ? String(d.model_year) : prev.model_year || "Not Found",
        make: d.make || prev.make || "Not Found",
        model: d.model || prev.model || "Not Found",
        trim: d.trim || prev.trim || "Not Found",
        stock_number: d.stock_number || prev.stock_number || "Not Found",
        vin: d.vin || prev.vin || "Not Found",
        exterior_color: d.exterior_color || prev.exterior_color || "Not Found",
        interior_color: d.interior_color || prev.interior_color || "Not Found",
        drivetrain: d.drivetrain || prev.drivetrain || "Not Found",
        transmission: d.transmission || prev.transmission || "Not Found",
        engine: d.engine || prev.engine || "Not Found",
        fuel_efficiency: d.fuel_efficiency || prev.fuel_efficiency || "Not Found",
        // Dealership fields — only auto-fill when currently blank
        dealership_name: prev.dealership_name || d.dealership_name || "Not Found",
        dealership_address: prev.dealership_address || d.dealership_address || "Not Found",
        dealership_city: prev.dealership_city || d.dealership_city || "Not Found",
        dealership_state: prev.dealership_state || d.dealership_state || "Not Found",
        salesperson_phone: prev.salesperson_phone || d.sales_phone || "Not Found",
      }));
      if (profile) {
        const { error } = await updateProfile(profile.id, { listing_url: url } as any);
        if (error) throw error;
      }

      // Create/find a Dealership entry from the auto-filled info and tag this profile
      if (profile && d.dealership_name && !isNotFound(d.dealership_name)) {
        const name = String(d.dealership_name).trim();
        const city = d.dealership_city && !isNotFound(d.dealership_city) ? String(d.dealership_city).trim() : null;
        const state = d.dealership_state && !isNotFound(d.dealership_state) ? String(d.dealership_state).trim() : null;
        const existing = dealerships.find(
          (x) =>
            x.name.trim().toLowerCase() === name.toLowerCase() &&
            (x.state ?? "").trim().toLowerCase() === (state ?? "").toLowerCase(),
        );
        let dealershipId: string | null = existing?.id ?? null;
        if (!existing) {
          const { data: newD } = await createDealership({
            name,
            address: d.dealership_address && !isNotFound(d.dealership_address) ? String(d.dealership_address).trim() : null,
            city,
            state,
            salesperson_name: null,
            salesperson_phone: d.sales_phone && !isNotFound(d.sales_phone) ? String(d.sales_phone).trim() : null,
            salesperson_email: null,
          });
          if (newD) {
            dealershipId = newD.id;
            toast.success(`Added dealership: ${newD.name}`);
          }
        } else {
          toast.success(`Linked to existing dealership: ${existing.name}`);
        }
        if (dealershipId && (profile as any).dealership_id !== dealershipId) {
          const { data, error } = await updateProfile(profile.id, { dealership_id: dealershipId } as any);
          if (error) throw error;
          setProfile(data);
        }
      }

      toast.success("Vehicle details refreshed — review and save");
    } catch (err) {
      console.error("fetch-vehicle-details error:", err);
      toast.error("Failed to fetch vehicle details");
    } finally {
      setIsFetchingDetails(false);
    }
  };

  if (authLoading || profilesLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!profile) {
    return (
      <DashboardLayout>
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-2">Vehicle Profile Not Found</h1>
            <p className="text-muted-foreground mb-4">This profile may have been deleted or doesn't exist.</p>
              <Button asChild variant="ghost" size="icon" className="rounded-full">
                <Link to="/daashboard" aria-label="Back to daashboard">
                  <ArrowLeft className="h-5 w-5" />
                </Link>
              </Button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const ymmTitle = profile.make && profile.model
    ? `${profile.model_year || ""} ${profile.make} ${profile.model}${profile.trim ? ` ${profile.trim}` : ""}`.trim()
    : "";
  const vehicleTitle = (profile.name && profile.name.trim()) || ymmTitle || "Untitled Vehicle";

  

  return (
    <DashboardLayout>
      <div className={`p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto overflow-x-hidden ${isEditing ? 'pb-24 sm:pb-20' : ''}`}>
        {/* Back Button */}
        <Button asChild variant="ghost" size="icon" className="rounded-full mb-6">
          <Link to="/daashboard" aria-label="Back to daashboard">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>

          {/* Sticky Edit Bar */}
          {isEditing && (
            <div className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-t border-border px-4 py-3 shadow-lg">
              <div className="container mx-auto max-w-4xl flex justify-end gap-2">
                <Button variant="outline" onClick={handleCancel} disabled={isSaving}>
                  <X className="h-4 w-4 mr-2" />
                  Cancel
                </Button>
                <Button onClick={handleSave} disabled={isSaving}>
                  <Save className="h-4 w-4 mr-2" />
                  {isSaving ? "Saving..." : "Save"}
                </Button>
              </div>
            </div>
          )}

          {/* Custom Profile Name */}
          {!isEditing && (
            <div className="glass-card mb-4">
              <div className="glass-card-header">
                <h2 className="text-lg font-bold tracking-tight flex items-center gap-2 text-foreground">
                  <Edit className="h-5 w-5 text-primary/70" />
                  Profile Name
                </h2>
                {editingName ? (
                  <SectionSaveCancel
                    label="Profile Name"
                    isSaving={savingSection === "Profile Name"}
                    onSave={() => {
                      if (!nameDraft.trim()) {
                        toast.error("Profile name is required");
                        return;
                      }
                      saveSection(
                        { name: nameDraft.trim() },
                        "Profile Name",
                        () => setEditingName(false)
                      );
                    }}
                    onCancel={() => setEditingName(false)}
                  />
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2"
                    onClick={() => {
                      setNameDraft(profile.name || "");
                      setEditingName(true);
                    }}
                  >
                    <Edit className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
              <div className="p-4">
                {editingName ? (
                  <>
                    <Input
                      value={nameDraft}
                      onChange={(e) => setNameDraft(e.target.value)}
                      placeholder={ymmTitle || "e.g. My Daily Driver"}
                      className="font-semibold"
                      required
                    />
                  </>
                ) : (
                  <p className="font-semibold text-foreground">{vehicleTitle}</p>
                )}
              </div>
            </div>
          )}

          {/* Header */}
          {!isEditing ? (
            <CalculatorHeroHeader
              title={vehicleTitle}
              showTitleOverlay={false}
              subtitle={profile.name && profile.name.trim() && ymmTitle && profile.name.trim() !== ymmTitle ? ymmTitle : undefined}
               image={signedImageUrl || coveredCarPlaceholder}
              imageAlt={vehicleTitle}
              kpiLayout="vertical"
              badges={[
                ...(profile.condition ? [{ label: profile.condition === "pre-owned" ? "Pre-Owned" : "New", tone: "info" as const }] : []),
                ...(profile.acquisition_type ? [{ label: profile.acquisition_type, tone: "neutral" as const }] : []),
              ]}
              kpis={[
                {
                  label: "Stock #",
                  value: profile.stock_number || "—",
                  sublabel: profile.trim || undefined,
                },
                {
                  label: "Colors",
                  value: (profile as any).exterior_color || "—",
                  sublabel: (profile as any).interior_color ? `Int: ${(profile as any).interior_color}` : undefined,
                  tooltip: "Exterior / Interior colors",
                },
                {
                  label: "Drivetrain",
                  value: (profile as any).drivetrain || "—",
                },
                {
                  label: "Transmission",
                  value: (profile as any).transmission || "—",
                },
                {
                  label: "Fuel Economy",
                  value: (profile as any).fuel_efficiency || "—",
                },
              ]}
              rightSlot={
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" onClick={() => setIsEditing(true)} className="h-8">
                    <Edit className="h-3.5 w-3.5 mr-1.5" />
                    Edit
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="secondary" size="icon" className="h-8 w-8">
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="mx-4 max-w-md">
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Vehicle Profile?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently delete the vehicle profile and all associated data.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter className="flex-col sm:flex-row gap-2">
                        <AlertDialogCancel className="w-full sm:w-auto">Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="w-full sm:w-auto">Delete</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              }
            />
          ) : (
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6 sm:mb-8">
            <div className="flex items-center gap-3 sm:gap-4">
                <div className="relative">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageChange}
                    accept="image/*"
                    className="hidden"
                  />
                  <div className="flex flex-col items-start gap-2">
                    {imagePreview || signedImageUrl ? (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="relative group"
                      >
                        <img
                          src={imagePreview || signedImageUrl || ""}
                          alt="Vehicle"
                          className="h-[48px] w-[64px] sm:h-[60px] sm:w-[80px] object-cover border-2 border-border"
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <Upload className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                        </div>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="h-[48px] w-[64px] sm:h-[60px] sm:w-[80px] bg-secondary border-2 border-dashed border-border flex flex-col items-center justify-center hover:bg-secondary/70 transition-colors"
                      >
                        <ImageIcon className="h-5 w-5 sm:h-6 sm:w-6 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground mt-1">Upload</span>
                      </button>
                    )}
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground cursor-help">
                            <Info className="h-3 w-3" />
                            <span>4:3 ratio (800×600)</span>
                          </div>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Images from Cars.com are optimized for upload.</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                </div>
              <div className="min-w-0 flex-1">
                <Label htmlFor="profile-name" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Edit className="h-3 w-3" />
                  Custom Profile Name
                </Label>
                <Input
                  id="profile-name"
                  value={formData.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  className="text-lg sm:text-xl font-bold h-auto py-1 mt-1"
                  placeholder={ymmTitle || "e.g. My Daily Driver"}
                  required
                />
                <p className="text-sm text-muted-foreground capitalize truncate mt-2">
                  {profile.condition || "Condition not specified"} • {profile.acquisition_type || "Type not specified"}
                </p>
              </div>
            </div>
          </div>
          )}


          <div ref={tabsRef}>
            <Tabs
              value={activeTab}
              onValueChange={(value) => {
                setActiveTab(value);
                if (value !== "my-info" && tabsRef.current) {
                  tabsRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
                }
              }}
              className="w-full"
            >
              <TabsList className="w-full h-auto grid grid-cols-3 sm:grid-cols-5 gap-1.5 bg-muted p-1.5 mb-4 sm:mb-6 rounded-lg">
                <TabsTrigger value="my-info"    className="h-11 px-2 text-xs sm:text-sm whitespace-nowrap rounded-md data-[state=active]:bg-accent data-[state=active]:text-foreground">My Info</TabsTrigger>
                <TabsTrigger value="vehicle"    className="h-11 px-2 text-xs sm:text-sm whitespace-nowrap rounded-md data-[state=active]:bg-accent data-[state=active]:text-foreground">Vehicle</TabsTrigger>
                <TabsTrigger value="dealership" className="h-11 px-2 text-xs sm:text-sm whitespace-nowrap rounded-md data-[state=active]:bg-accent data-[state=active]:text-foreground">Dealer</TabsTrigger>
                <TabsTrigger value="pricing"    className="h-11 px-2 text-xs sm:text-sm whitespace-nowrap rounded-md data-[state=active]:bg-accent data-[state=active]:text-foreground">OTD Price</TabsTrigger>
                <TabsTrigger value="deal"       className="h-11 px-2 text-xs sm:text-sm whitespace-nowrap rounded-md data-[state=active]:bg-accent data-[state=active]:text-foreground">Deal</TabsTrigger>
              </TabsList>

            <TabsContent value="vehicle" className="space-y-4 sm:space-y-6 mt-0 min-h-screen">


            <div className="glass-card">
              <div className="glass-card-header">
                <h2 className="text-lg font-bold tracking-tight flex items-center gap-2 text-foreground">
                  <Car className="h-5 w-5 text-primary/70" />
                  Vehicle Details
                </h2>
                {editingVehicleDetails ? (
                  <SectionSaveCancel
                    label="Vehicle Details"
                    isSaving={savingSection === "Vehicle Details"}
                    onSave={() =>
                      saveSection(
                        {
                          model_year: formData.model_year && !/not\s*found/i.test(formData.model_year) ? parseInt(formData.model_year) : null,
                          make: cleanNotFound(formData.make),
                          model: cleanNotFound(formData.model),
                          trim: cleanNotFound(formData.trim),
                          condition: formData.condition as "new" | "pre-owned" | null || null,
                          acquisition_type: formData.acquisition_type as "lease" | "finance" | "cash" | null || null,
                          stock_number: cleanNotFound(formData.stock_number),
                          vin: cleanNotFound(formData.vin),
                          dealer_listing_url: formData.dealer_listing_url || null,
                          exterior_color: cleanNotFound(formData.exterior_color),
                          interior_color: cleanNotFound(formData.interior_color),
                          drivetrain: cleanNotFound(formData.drivetrain),
                          transmission: cleanNotFound(formData.transmission),
                          engine: cleanNotFound(formData.engine),
                          fuel_efficiency: cleanNotFound(formData.fuel_efficiency),
                        },
                        "Vehicle Details",
                        () => setEditingVehicleDetails(false)
                      )
                    }
                    onCancel={() => setEditingVehicleDetails(false)}
                  />
                ) : (
                  <Button variant="ghost" size="sm" onClick={() => setEditingVehicleDetails(true)} className="h-7 px-2">
                    <Edit className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
              {editingVehicleDetails ? (
                  <div className="space-y-3 sm:space-y-4">
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4">
                    <div>
                      <Label className="text-xs sm:text-sm">Year</Label>
                      <NotFoundInput
                        type="number"
                        value={formData.model_year}
                        onChange={(v) => updateField("model_year", v)}
                        placeholder="2024"
                        className="text-sm"
                      />
                    </div>
                    <div>
                      <Label className="text-xs sm:text-sm">Make</Label>
                      <NotFoundInput
                        value={formData.make}
                        onChange={(v) => updateField("make", v)}
                        placeholder="Honda"
                        className="text-sm"
                      />
                    </div>
                  </div>
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4">
                    <div>
                      <Label className="text-xs sm:text-sm">Model</Label>
                      <NotFoundInput
                        value={formData.model}
                        onChange={(v) => updateField("model", v)}
                        placeholder="Accord"
                        className="text-sm"
                      />
                    </div>
                    <div>
                      <Label className="text-xs sm:text-sm">Trim</Label>
                      <NotFoundInput
                        value={formData.trim}
                        onChange={(v) => updateField("trim", v)}
                        placeholder="EX-L"
                        className="text-sm"
                      />
                    </div>
                  </div>
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4">
                    <div>
                      <Label className="text-xs sm:text-sm">Condition</Label>
                      <Select value={formData.condition} onValueChange={(v) => updateField("condition", v)}>
                        <SelectTrigger className="text-sm">
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="new">New</SelectItem>
                          <SelectItem value="pre-owned">Pre-Owned</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs sm:text-sm">Acquisition</Label>
                      <Select value={formData.acquisition_type} onValueChange={(v) => updateField("acquisition_type", v)}>
                        <SelectTrigger className="text-sm">
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          {formData.condition !== "pre-owned" && (
                            <SelectItem value="lease">Lease</SelectItem>
                          )}
                          <SelectItem value="finance">Finance</SelectItem>
                          <SelectItem value="cash">Cash</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4">
                    <div>
                      <Label className="text-xs sm:text-sm">Stock #</Label>
                      <NotFoundInput
                        value={formData.stock_number}
                        onChange={(v) => updateField("stock_number", v)}
                        placeholder="A12345"
                        className="text-sm"
                      />
                    </div>
                    <div>
                      <Label className="text-xs sm:text-sm">VIN</Label>
                      <NotFoundInput
                        value={formData.vin}
                        onChange={(v) => updateField("vin", v)}
                        placeholder="1HGBH41JXMN109186"
                        maxLength={17}
                        className="text-sm"
                      />
                    </div>
                  </div>

                  <div className="pt-3 border-t border-border space-y-2">
                    <Label className="text-xs sm:text-sm">Dealer Listing URL</Label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <Input
                        type="url"
                        value={formData.dealer_listing_url}
                        onChange={(e) => updateField("dealer_listing_url", e.target.value)}
                        placeholder="https://www.dealer.com/vehicle/..."
                        className="text-sm flex-1"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleFetchDetails}
                        disabled={isFetchingDetails || !formData.dealer_listing_url.trim()}
                        className="shrink-0"
                      >
                        <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${isFetchingDetails ? "animate-spin" : ""}`} />
                        {isFetchingDetails ? "Fetching…" : "Auto-fill"}
                      </Button>
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      Paste a fresh dealer URL and click Auto-fill to refresh the fields below. Any value we can't detect is marked <span className="font-medium text-amber-700 dark:text-amber-400">Not Found</span> — click the pencil to override with your own text; only your saved value persists (Not Found is stored as empty).
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4">
                    <div>
                      <Label className="text-xs sm:text-sm">Exterior Color</Label>
                      <NotFoundInput
                        value={formData.exterior_color}
                        onChange={(v) => updateField("exterior_color", v)}
                        placeholder="Polar White"
                        className="text-sm"
                      />
                    </div>
                    <div>
                      <Label className="text-xs sm:text-sm">Interior Color / Material</Label>
                      <NotFoundInput
                        value={formData.interior_color}
                        onChange={(v) => updateField("interior_color", v)}
                        placeholder="Black Leather"
                        className="text-sm"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4">
                    <div>
                      <Label className="text-xs sm:text-sm">Drivetrain</Label>
                      <NotFoundInput
                        value={formData.drivetrain}
                        onChange={(v) => updateField("drivetrain", v)}
                        placeholder="AWD"
                        className="text-sm"
                      />
                    </div>
                    <div>
                      <Label className="text-xs sm:text-sm">Transmission</Label>
                      <NotFoundInput
                        value={formData.transmission}
                        onChange={(v) => updateField("transmission", v)}
                        placeholder="9-Speed Automatic"
                        className="text-sm"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4">
                    <div>
                      <Label className="text-xs sm:text-sm">Engine / Battery</Label>
                      <NotFoundInput
                        value={formData.engine}
                        onChange={(v) => updateField("engine", v)}
                        placeholder="2.0L Turbo I4"
                        className="text-sm"
                      />
                    </div>
                    <div>
                      <Label className="text-xs sm:text-sm">Fuel Efficiency / Range</Label>
                      <NotFoundInput
                        value={formData.fuel_efficiency}
                        onChange={(v) => updateField("fuel_efficiency", v)}
                        placeholder="25/33 MPG city/hwy"
                        className="text-sm"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <InfoRow label="Year" value={profile.model_year?.toString()} />
                  <InfoRow label="Make" value={profile.make} />
                  <InfoRow label="Model" value={profile.model} />
                  <InfoRow label="Trim" value={profile.trim} />
                  <InfoRow label="Condition" value={profile.condition} capitalize />
                  <InfoRow label="Acquisition" value={profile.acquisition_type} capitalize />
                  <InfoRow label="Stock #" value={profile.stock_number} />
                  <InfoRow label="VIN" value={profile.vin} />
                  <InfoRow label="Exterior" value={(profile as any).exterior_color} />
                  <InfoRow label="Interior" value={(profile as any).interior_color} />
                  <InfoRow label="Drivetrain" value={(profile as any).drivetrain} />
                  <InfoRow label="Transmission" value={(profile as any).transmission} />
                  <InfoRow label="Engine" value={(profile as any).engine} />
                  <InfoRow label="Fuel Efficiency" value={(profile as any).fuel_efficiency} />
                   
                   {(profile as any).dealer_listing_url ? (
                     <div className="flex items-start justify-between gap-3 text-sm">
                       <span className="text-muted-foreground shrink-0">Listing URL</span>
                       <a
                         href={(profile as any).dealer_listing_url}
                         target="_blank"
                         rel="noopener noreferrer"
                         className="text-primary hover:underline break-all text-right inline-flex items-center gap-1"
                       >
                         <span className="truncate max-w-[220px]">{(profile as any).dealer_listing_url}</span>
                         <ExternalLink className="h-3 w-3 shrink-0" />
                       </a>
                     </div>
                   ) : null}
                </div>
              )}

              {/* Listing Price Tracker - embedded */}
              <div className="mt-4 pt-4 border-t border-border">
                {hasPurchased ? (
                  <VinPriceTracker
                    vehicleProfileId={profile.id}
                    listingUrl={(profile as any).listing_url ?? null}
                    vinTrackingEnabled={(profile as any).vin_tracking_enabled ?? false}
                    onTrackingToggle={async (enabled) => {
                      const { error } = await updateProfile(profile.id, { vin_tracking_enabled: enabled } as any);
                      if (error) {
                        toast.error("Failed to update tracking setting");
                      } else {
                        toast.success(enabled ? "VIN price tracking enabled" : "VIN price tracking disabled");
                      }
                    }}
                    onListingUrlChange={async (url) => {
                      const { data, error } = await updateProfile(profile.id, { listing_url: url } as any);
                      if (error) throw error;
                      setProfile(data);
                    }}
                    onListingUrlClear={async () => {
                      const { data, error } = await updateProfile(profile.id, { listing_url: null, vin_tracking_enabled: false } as any);
                      if (error) throw error;
                      setProfile(data);
                    }}
                  />
                ) : (
                  <FeaturePaywall
                    featureName="Listing Price Tracker"
                    description="Track daily changes to the dealer's listing price, MSRP, and posted rebates on any VIN, with historical price snapshots."
                  />
                )}
              </div>
            </div>


            {/* Dealership Info (editable — synced with Dealer tab) */}
            <div className="glass-card">
              <div className="glass-card-header">
                <h2 className="text-lg font-bold tracking-tight flex items-center gap-2 text-foreground">
                  <Building2 className="h-5 w-5 text-primary/70" />
                  Dealership Info
                </h2>
                {editingDealershipInfo ? (
                  <SectionSaveCancel
                    label="Dealership Info"
                    isSaving={savingSection === "Dealership Info"}
                    onSave={async () => {
                      const updates: any = {
                        dealership_name: cleanNotFound(formData.dealership_name),
                        dealership_address: cleanNotFound(formData.dealership_address),
                        dealership_city: cleanNotFound(formData.dealership_city),
                        dealership_state: cleanNotFound(formData.dealership_state),
                        salesperson_name: formData.salesperson_name || null,
                        salesperson_phone: cleanNotFound(formData.salesperson_phone),
                        salesperson_email: formData.salesperson_email || null,
                      };
                      // Also sync into the linked Dealership entry, if any
                      const tagId = (profile as any).dealership_id as string | null | undefined;
                      setSavingSection("Dealership Info");
                      if (tagId && updates.dealership_name) {
                        const { error } = await updateDealership(tagId, {
                          name: updates.dealership_name,
                          address: updates.dealership_address,
                          city: updates.dealership_city,
                          state: updates.dealership_state,
                          salesperson_name: updates.salesperson_name,
                          salesperson_phone: updates.salesperson_phone,
                          salesperson_email: updates.salesperson_email,
                        });
                        if (error) {
                          setSavingSection(null);
                          toast.error("Failed to save Dealership Info", { description: String(error) });
                          return;
                        }
                      }
                      await saveSection(updates, "Dealership Info", () => setEditingDealershipInfo(false));
                    }}
                    onCancel={() => setEditingDealershipInfo(false)}
                  />
                ) : (
                  <Button variant="ghost" size="sm" onClick={() => setEditingDealershipInfo(true)} className="h-7 px-2">
                    <Edit className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
              {editingDealershipInfo ? (
                <div className="space-y-3 sm:space-y-4">
                  <div>
                    <Label className="text-xs sm:text-sm">Dealership Name</Label>
                    <NotFoundInput
                      value={formData.dealership_name}
                      onChange={(v) => updateField("dealership_name", v)}
                      placeholder="ABC Motors"
                      className="text-sm"
                    />
                  </div>
                  <div>
                    <Label className="text-xs sm:text-sm">Address</Label>
                    <NotFoundInput
                      value={formData.dealership_address}
                      onChange={(v) => updateField("dealership_address", v)}
                      placeholder="123 Main St"
                      className="text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:gap-4">
                    <div>
                      <Label className="text-xs sm:text-sm">City</Label>
                      <NotFoundInput
                        value={formData.dealership_city}
                        onChange={(v) => updateField("dealership_city", v)}
                        placeholder="Los Angeles"
                        className="text-sm"
                      />
                    </div>
                    <div>
                      <Label className="text-xs sm:text-sm">State</Label>
                      <NotFoundInput
                        value={formData.dealership_state}
                        onChange={(v) => updateField("dealership_state", v)}
                        placeholder="CA"
                        className="text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs sm:text-sm">Salesperson Name</Label>
                    <Input
                      value={formData.salesperson_name}
                      onChange={(e) => updateField("salesperson_name", e.target.value)}
                      placeholder="John Smith"
                      className="text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:gap-4">
                    <div>
                      <Label className="text-xs sm:text-sm">Salesperson Phone</Label>
                      <NotFoundInput
                        value={formData.salesperson_phone}
                        onChange={(v) => updateField("salesperson_phone", v)}
                        placeholder="(555) 123-4567"
                        className="text-sm"
                      />
                    </div>
                    <div>
                      <Label className="text-xs sm:text-sm">Salesperson Email</Label>
                      <Input
                        type="email"
                        value={formData.salesperson_email}
                        onChange={(e) => updateField("salesperson_email", e.target.value)}
                        placeholder="sales@example.com"
                        className="text-sm"
                      />
                    </div>
                  </div>
                  {(profile as any).dealership_id ? (
                    <p className="text-xs text-muted-foreground">
                      Linked to a dealership in the Dealer tab — saving here updates that record too.
                    </p>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Not linked to a dealership entry. Tag one in the Dealer tab to keep both in sync.
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <InfoRow label="Name" value={profile.dealership_name} />
                  <InfoRow label="Address" value={profile.dealership_address} />
                  <InfoRow label="City" value={profile.dealership_city} />
                  <InfoRow label="State" value={profile.dealership_state} />
                  <InfoRow label="Salesperson" value={profile.salesperson_name} />
                  <InfoRow label="Phone" value={profile.salesperson_phone} />
                  <InfoRow label="Email" value={profile.salesperson_email} />
                </div>
              )}
            </div>

            {hasPurchased ? (
              <VehicleIncentivesSearch
                vehicleProfileId={profile.id}
                year={profile.model_year}
                make={profile.make}
                model={profile.model}
                trim={profile.trim}
                state={profile.dealership_state}
              />
            ) : (
              <FeaturePaywall
                featureName="Vehicle Incentives Search"
                description="Pull current manufacturer rebates, finance offers, and lease deals for your exact year/make/model/trim in your ZIP, and save historical snapshots."
              />
            )}
            {/* Disclaimer Analyst */}
            <div className="glass-card">
              <div className="glass-card-header">
                <h2 className="text-lg font-bold tracking-tight flex items-center gap-2 text-foreground">
                  <FileSearch className="h-5 w-5 text-primary/70" />
                  Dealer Disclaimer Analyst
                </h2>
              </div>
              {hasPurchased ? (
                <DisclaimerAnalystPanel
                  vehicleProfileId={profile.id}
                  vehicleName={profile.name}
                  height="500px"
                />
              ) : (
                <FeaturePaywall
                  featureName="Dealer Disclaimer Analyst"
                  description="Run daash's AI autopsy on any dealer ad fine print to expose hidden fees, misleading claims, and 2026 FTC CARS Rule violations before you walk in."
                />
              )}
            </div>

          <div className="glass-card mt-4 sm:mt-6">
            <div className="glass-card-header">
              <h2 className="text-lg font-bold tracking-tight flex items-center gap-2 text-foreground">
                <Youtube className="h-5 w-5 text-primary/70" />
                Car Reviews
              </h2>
              {editingCarReviews ? (
                <SectionSaveCancel
                  label="Car Reviews"
                  isSaving={savingSection === "Car Reviews"}
                  onSave={() =>
                    saveSection(
                      { review_links: reviewLinks.length > 0 ? reviewLinks : null },
                      "Car Reviews",
                      () => setEditingCarReviews(false)
                    )
                  }
                  onCancel={() => setEditingCarReviews(false)}
                />
              ) : (
                reviewLinks.length === 0 ? (
                  <Button size="sm" onClick={() => setEditingCarReviews(true)} className="h-7 px-3 rounded-lg">
                    <Plus className="h-3.5 w-3.5 mr-1" />
                    Add
                  </Button>
                ) : (
                  <div className="flex items-center gap-1">
                    <ClearSectionButton
                      label="Car Reviews"
                      hasContent={reviewLinks.length > 0}
                      onConfirm={() => handleClearSection({ review_links: [] }, "Car Reviews")}
                    />
                    <Button variant="ghost" size="sm" onClick={() => setEditingCarReviews(true)} className="h-7 px-2">
                      <Edit className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                )
              )}
            </div>
            {editingCarReviews ? (
              <div className="space-y-3 sm:space-y-4">
                {reviewLinks.length > 0 && (
                  <div className="space-y-2">
                    {reviewLinks.map((link, index) => (
                      <div key={index} className="flex items-center gap-2 bg-secondary/50 p-2 rounded min-w-0">
                        <ExternalLink className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                        <span className="text-sm min-w-0 truncate flex-1">{link}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => removeReviewLink(index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
                {reviewLinks.length < 10 && (
                  <Input
                    placeholder="https://youtube.com/watch?v=..."
                    value={newReviewLink}
                    onChange={(e) => setNewReviewLink(e.target.value)}
                    className="min-w-0"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addReviewLink();
                      }
                    }}
                  />
                )}
                <p className="text-xs text-muted-foreground">Add YouTube videos, articles, or other reviews (up to 10)</p>
              </div>
            ) : reviewLinks.length > 0 ? (
              <div className="space-y-4">
                {reviewLinks.map((link, index) => {
                  const metadata = videoMetadata[link];
                  const isYouTube = getYouTubeVideoId(link);
                  
                  return (
                    <a
                      key={index}
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block group"
                    >
                      {isYouTube && metadata?.thumbnail ? (
                        <div className="flex gap-4 items-start">
                          <div className="relative flex-shrink-0 w-32 aspect-video overflow-hidden rounded-md bg-muted">
                            <img
                              src={metadata.thumbnail}
                              alt={metadata.title || "Video thumbnail"}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            />
                            <div className="absolute inset-0 flex items-center justify-center">
                              <div className="w-10 h-10 bg-black/70 rounded-full flex items-center justify-center">
                                <div className="w-0 h-0 border-t-[6px] border-t-transparent border-l-[10px] border-l-white border-b-[6px] border-b-transparent ml-1" />
                              </div>
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors line-clamp-2">
                              {metadata.title}
                            </p>
                            {(metadata.author || metadata.views != null || metadata.publishedAt) && (
                              <p className="text-xs text-muted-foreground mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                {metadata.author && <span className="truncate max-w-[14rem]">{metadata.author}</span>}
                                {metadata.views != null && (
                                  <>
                                    {metadata.author && <span aria-hidden>·</span>}
                                    <span>{Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(metadata.views)} views</span>
                                  </>
                                )}
                                {metadata.publishedAt && (
                                  <>
                                    {(metadata.author || metadata.views != null) && <span aria-hidden>·</span>}
                                    <span>{new Date(metadata.publishedAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</span>
                                  </>
                                )}
                              </p>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-sm text-primary hover:underline min-w-0">
                          <ExternalLink className="h-3 w-3" />
                          <span className="min-w-0 flex-1 truncate">{link}</span>
                        </div>
                      )}
                    </a>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No reviews added</p>
            )}
          </div>
          <div className="glass-card">
            <div className="glass-card-header">
              <h2 className="text-lg font-bold tracking-tight flex items-center gap-2 text-foreground">
                <Link2 className="h-5 w-5 text-primary/70" />
                Comparable Listings
              </h2>
              {editingComparableListings ? (
                <SectionSaveCancel
                  label="Comparable Listings"
                  isSaving={savingSection === "Comparable Listings"}
                  onSave={handleSaveComparableListings}
                  onCancel={() => {
                    setNewComparable({ url: "", title: "", price: "", notes: "" });
                    setEditingComparableListings(false);
                  }}
                />
              ) : (
                comparableListings.length === 0 ? (
                  <Button size="sm" onClick={() => setEditingComparableListings(true)} className="h-7 px-3 rounded-lg">
                    + Add
                  </Button>
                ) : (
                  <Button variant="ghost" size="sm" onClick={() => setEditingComparableListings(true)} className="h-7 px-2">
                    <Edit className="h-3.5 w-3.5" />
                  </Button>
                )
              )}
            </div>
            {editingComparableListings ? (
              <div className="space-y-3 sm:space-y-4">
                {comparableListings.length > 0 && (
                  <div className="space-y-2">
                    {comparableListings.map((listing) => (
                      <div key={listing.id} className="flex items-start gap-2 bg-secondary/50 p-2 rounded">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{listing.title || listing.url}</p>
                          {listing.price && (
                            <p className="text-xs text-muted-foreground">${listing.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                          )}
                          {listing.notes && (
                            <p className="text-xs text-muted-foreground mt-1">{listing.notes}</p>
                          )}
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 shrink-0"
                          onClick={() => handleDeleteComparable(listing.id)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
                <div className="space-y-2 border-t border-border pt-4">
                  <Input
                    placeholder="Listing URL (e.g., autotrader.com/...)"
                    value={newComparable.url}
                    onChange={(e) => setNewComparable((prev) => ({ ...prev, url: e.target.value }))}
                    onKeyDown={onComparableKeyDown}
                  />
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Input
                      placeholder="Title (optional)"
                      value={newComparable.title}
                      onChange={(e) => setNewComparable((prev) => ({ ...prev, title: e.target.value }))}
                      onKeyDown={onComparableKeyDown}
                      className="min-w-0 flex-1"
                    />
                    <Input
                      type="number"
                      placeholder="Price"
                      value={newComparable.price}
                      onChange={(e) => setNewComparable((prev) => ({ ...prev, price: e.target.value }))}
                      onKeyDown={onComparableKeyDown}
                      className="w-full sm:w-32"
                    />
                  </div>
                  <Input
                    placeholder="Notes (optional, e.g., mileage, condition)"
                    value={newComparable.notes}
                    onChange={(e) => setNewComparable((prev) => ({ ...prev, notes: e.target.value }))}
                    onKeyDown={onComparableKeyDown}
                  />
                  <p className="text-xs text-muted-foreground">
                    Fill in the fields above and click Save to add this comparable.
                  </p>
                </div>
                <p className="text-xs text-muted-foreground">Add listings from other dealers for price comparison</p>
              </div>
            ) : comparableListings.length > 0 ? (
              <div className="space-y-3">
                {comparableListings.map((listing) => (
                  <a
                    key={listing.id}
                    href={listing.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block p-3 border border-border rounded hover:bg-secondary/50 transition-colors"
                  >
                    <p className="text-sm font-medium text-primary">{listing.title || "View Listing"}</p>
                    {listing.price && (
                      <p className="text-sm text-muted-foreground">${listing.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                    )}
                    {listing.notes && (
                      <p className="text-sm text-muted-foreground">{listing.notes}</p>
                    )}
                    <p className="text-xs text-muted-foreground truncate mt-1">{listing.url}</p>
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No comparable listings added</p>
            )}
          </div>
          <div className="glass-card mt-4 sm:mt-6">
            <div className="glass-card-header">
              <div>
                <h2 className="text-lg font-bold tracking-tight flex items-center gap-2 text-foreground">
                  <Car className="h-5 w-5 text-primary/70" />
                  Test Drive Notes
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Info className="h-3.5 w-3.5 text-foreground/70 cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent side="top" className="max-w-xs text-xs">
                        <p className="font-semibold mb-1">Things to note during your test drive:</p>
                        <ul className="list-disc pl-3 space-y-0.5">
                          <li>Comfort: seat position, visibility, cabin noise</li>
                          <li>Handling: steering feel, braking, acceleration</li>
                          <li>Technology: infotainment ease, phone pairing, camera quality</li>
                          <li>Storage: trunk space, cup holders, cargo flexibility</li>
                          <li>Gut feeling: could you see yourself driving this daily?</li>
                          <li>Salesperson pressure tactics or red flags</li>
                        </ul>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </h2>
              </div>
              {editingTestDriveNotes ? (
                <SectionSaveCancel
                  label="Test Drive Notes"
                  isSaving={savingSection === "Test Drive Notes"}
                  onSave={() =>
                    saveSection(
                      { test_drive_notes: formData.test_drive_notes || null },
                      "Test Drive Notes",
                      () => setEditingTestDriveNotes(false)
                    )
                  }
                  onCancel={() => setEditingTestDriveNotes(false)}
                />
              ) : (
                !(profile as any).test_drive_notes ? (
                  <Button size="sm" onClick={() => setEditingTestDriveNotes(true)} className="h-7 px-3 rounded-lg">
                    <Plus className="h-3.5 w-3.5 mr-1" />
                    Add
                  </Button>
                ) : (
                  <div className="flex items-center gap-1">
                    <ClearSectionButton
                      label="Test Drive Notes"
                      hasContent={Boolean((profile as any).test_drive_notes)}
                      onConfirm={() =>
                        handleClearSection(
                          { test_drive_notes: null } as any,
                          "Test Drive Notes",
                          { test_drive_notes: "" },
                        )
                      }
                    />
                    <Button variant="ghost" size="sm" onClick={() => setEditingTestDriveNotes(true)} className="h-7 px-2">
                      <Edit className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                )
              )}
            </div>
            {editingTestDriveNotes ? (
              <Textarea
                value={formData.test_drive_notes}
                onChange={(e) => updateField("test_drive_notes", e.target.value)}
                placeholder="How did it feel behind the wheel? Note comfort, handling, tech, and any concerns..."
                rows={4}
                className="text-sm"
              />
            ) : (
              <p className="text-sm whitespace-pre-wrap">{(profile as any).test_drive_notes || "No test drive notes yet"}</p>
            )}
          </div>
          <div className="glass-card mt-4 sm:mt-6">
            <div className="glass-card-header">
              <h2 className="text-lg font-bold tracking-tight flex items-center gap-2 text-foreground">
                <FileText className="h-5 w-5 text-primary/70" />
                Notes
              </h2>
              {editingNotes ? (
                <SectionSaveCancel
                  label="Notes"
                  isSaving={savingSection === "Notes"}
                  onSave={() =>
                    saveSection(
                      { notes: formData.notes || null },
                      "Notes",
                      () => setEditingNotes(false)
                    )
                  }
                  onCancel={() => setEditingNotes(false)}
                />
              ) : (
                !profile.notes ? (
                  <Button size="sm" onClick={() => setEditingNotes(true)} className="h-7 px-3 rounded-lg">
                    <Plus className="h-3.5 w-3.5 mr-1" />
                    Add
                  </Button>
                ) : (
                  <div className="flex items-center gap-1">
                    <ClearSectionButton
                      label="Notes"
                      hasContent={Boolean(profile.notes)}
                      onConfirm={() =>
                        handleClearSection({ notes: null }, "Notes", { notes: "" })
                      }
                    />
                    <Button variant="ghost" size="sm" onClick={() => setEditingNotes(true)} className="h-7 px-2">
                      <Edit className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                )
              )}
            </div>
            {editingNotes ? (
              <Textarea
                value={formData.notes}
                onChange={(e) => updateField("notes", e.target.value)}
                placeholder="Any additional notes..."
                rows={4}
                className="text-sm"
              />
            ) : (
              <p className="text-sm whitespace-pre-wrap">{profile.notes || "No notes"}</p>
            )}
          </div>
            </TabsContent>

            <TabsContent value="dealership" className="space-y-4 sm:space-y-6 mt-0 min-h-screen">
            {/* Dealership Info */}
            <div className="glass-card">
              <div className="glass-card-header">
                <h2 className="text-lg font-bold tracking-tight flex items-center gap-2 text-foreground">
                  <Building2 className="h-5 w-5 text-primary/70" />
                   Dealerships
                </h2>
              </div>
              <DealershipManager
                selectedDealershipId={(profile as any).dealership_id ?? null}
                onSelectDealership={async (dealershipId) => {
                  const selected = dealershipId ? dealerships.find((d) => d.id === dealershipId) : null;
                  const updates: any = {
                    dealership_id: dealershipId,
                    dealership_name: selected?.name ?? null,
                    dealership_address: selected?.address ?? null,
                    dealership_city: selected?.city ?? null,
                    dealership_state: selected?.state ?? null,
                  };
                  const { error } = await updateProfile(profile.id, updates);
                  if (error) {
                    toast.error("Failed to update dealership");
                  } else {
                    setProfile((prev) => prev ? { ...prev, ...updates } as VehicleProfile : null);
                  }
                }}
              />
            </div>
          {/* Dealer Sentiment Dashboard */}

          <div className="glass-card mt-4 sm:mt-6">
            <div className="glass-card-header">
              <h2 className="text-lg font-bold tracking-tight flex items-center gap-2 text-foreground">
                <TrendingUp className="h-5 w-5 text-primary/70" />
                Dealer Sentiment Dashboard
              </h2>
            </div>
            {hasPurchased ? (
              <DealerSentimentDashboard
                vehicleProfileId={profile.id}
                dealershipName={profile.dealership_name}
                dealershipAddress={profile.dealership_address}
                dealershipCity={profile.dealership_city}
                dealershipState={profile.dealership_state}
              />
            ) : (
              <FeaturePaywall
                featureName="Dealer Sentiment Dashboard"
                description="Get a real-time reputation split of any dealership across Google, Cars.com, Autotrader, Edmunds, and CarEdge with AI-analyzed complaint and praise themes."
              />
            )}
          </div>
            </TabsContent>

            <TabsContent id="otd-price" value="pricing" className="space-y-4 sm:space-y-6 mt-0 min-h-screen scroll-mt-4">
          {/* Out the Door Price Calculator */}
          <div className="glass-card mt-4 sm:mt-6">
            <div className="glass-card-header">
              <h2 className="text-lg font-bold tracking-tight flex items-center gap-2 text-foreground">
                <Calculator className="h-5 w-5 text-primary/70" />
                Out-the-Door (OTD) Price Calculator
              </h2>
            </div>
            {hasPurchased ? (
              <Suspense fallback={<ToolLoading />}>
                <OTDCalculator vehicleProfileId={profile.id} />
              </Suspense>
            ) : (
              <FeaturePaywall
                featureName="OTD Price Calculator"
                description="Build and save unlimited Out-the-Door price scenarios per vehicle, side-by-side compare dealer offers, and export PDFs. Free accounts can preview OTD math on the public state calculators."
              />
            )}
          </div>

          {/* OTD Quote Uploads */}
          <OTDQuoteUploads vehicleProfileId={profile.id} />
            </TabsContent>

            <TabsContent id="build-your-deal" value="deal" className="space-y-4 sm:space-y-6 mt-0 min-h-screen scroll-mt-4">
          {/* Build Your Deal */}
          <div className="glass-card mt-4 sm:mt-6">
            <div className="glass-card-header">
              <h2 className="text-lg font-bold tracking-tight flex items-center gap-2 text-foreground">
                <DollarSign className="h-5 w-5 text-primary/70" />
                Build Your Deal
              </h2>
            </div>
            <Suspense fallback={<ToolLoading />}>
              <DealBuilder
                vehicleProfileId={profile.id}
                vehicleCondition={profile.condition}
                tradeInValue={profile.trade_in_value}
                tradeInVehicle={profile.trade_in_vehicle}
                tradeInPayoff={profile.trade_in_payoff ?? null}
                onTradeInSaved={(updates) => {
                  setProfile((prev) => prev ? { ...prev, ...updates } as VehicleProfile : null);
                  setFormData((prev) => ({
                    ...prev,
                    trade_in_vehicle: updates.trade_in_vehicle || "",
                    trade_in_value: updates.trade_in_value ? String(updates.trade_in_value) : "",
                    trade_in_payoff: updates.trade_in_payoff ? String(updates.trade_in_payoff) : "",
                  }));
                }}
              />
            </Suspense>
          </div>
            </TabsContent>

            <TabsContent value="my-info" className="space-y-4 sm:space-y-6 mt-0">
              <CreditScoreHistory />
              <div id="trade-in" className="glass-card scroll-mt-4">
                <div className="glass-card-header">
                  <h2 className="text-lg font-bold tracking-tight flex items-center gap-2 text-foreground">
                    <RefreshCw className="h-5 w-5 text-primary/70" />
                    Trade-In
                  </h2>
                  {editingTradeIn ? (
                    <SectionSaveCancel
                      label="Trade-In"
                      isSaving={savingSection === "Trade-In"}
                      onSave={() =>
                        saveSection(
                          {
                            trade_in_vehicle: formData.trade_in_vehicle || null,
                            trade_in_value: formData.trade_in_value ? parseFloat(formData.trade_in_value) : null,
                            trade_in_valuation_notes: formData.trade_in_valuation_notes || null,
                            trade_in_payoff: formData.trade_in_payoff ? parseFloat(formData.trade_in_payoff) : null,
                            valuation_links: valuationLinks.length > 0 ? valuationLinks : null,
                          },
                          "Trade-In",
                          () => setEditingTradeIn(false)
                        )
                      }
                      onCancel={() => setEditingTradeIn(false)}
                    />
                  ) : (
                    !(profile.trade_in_vehicle || profile.trade_in_value || profile.trade_in_valuation_notes || (profile.valuation_links && profile.valuation_links.length > 0)) ? (
                      <Button size="sm" onClick={() => setEditingTradeIn(true)} className="h-7 px-3 rounded-lg">
                        <Plus className="h-3.5 w-3.5 mr-1" />
                        Add
                      </Button>
                    ) : (
                      <div className="flex items-center gap-1">
                        <ClearSectionButton
                          label="Trade-In"
                          hasContent={Boolean(
                            profile.trade_in_vehicle ||
                            profile.trade_in_value ||
                            profile.trade_in_payoff ||
                            profile.trade_in_valuation_notes ||
                            (profile.valuation_links && profile.valuation_links.length > 0),
                          )}
                          onConfirm={() =>
                            handleClearSection(
                              {
                                trade_in_vehicle: null,
                                trade_in_value: null,
                                trade_in_payoff: null,
                                trade_in_valuation_notes: null,
                                valuation_links: [],
                              },
                              "Trade-In",
                              { trade_in_vehicle: "", trade_in_value: "", trade_in_payoff: "", trade_in_valuation_notes: "" },
                            )
                          }
                        />
                        <Button variant="ghost" size="sm" onClick={() => setEditingTradeIn(true)} className="h-7 px-2">
                          <Edit className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    )
                  )}
                </div>
                {editingTradeIn ? (
                  <div className="space-y-3 sm:space-y-4">
                    <div>
                      <Label className="text-xs sm:text-sm">Current Vehicle</Label>
                      <Input
                        value={formData.trade_in_vehicle}
                        onChange={(e) => updateField("trade_in_vehicle", e.target.value)}
                        placeholder="2018 Toyota Camry"
                        className="text-sm"
                      />
                    </div>
                    <div>
                      <Label className="text-xs sm:text-sm">Estimated Value ($)</Label>
                      <Input
                        type="number"
                        value={formData.trade_in_value}
                        onChange={(e) => updateField("trade_in_value", e.target.value)}
                        placeholder="15000"
                        className="text-sm"
                      />
                    </div>
                    <div>
                      <Label className="text-xs sm:text-sm">Payoff Amount ($)</Label>
                      <Input
                        type="number"
                        value={formData.trade_in_payoff}
                        onChange={(e) => updateField("trade_in_payoff", e.target.value)}
                        placeholder="12000"
                        className="text-sm"
                      />
                    </div>
                    <div>
                      <Label className="text-xs sm:text-sm">Estimated Value ($) Notes</Label>
                      <Input
                        value={formData.trade_in_valuation_notes}
                        onChange={(e) => updateField("trade_in_valuation_notes", e.target.value)}
                        placeholder="e.g., KBB Good Condition, 45k miles"
                        className="text-sm"
                      />
                    </div>
                    <div>
                      <Label className="text-xs sm:text-sm">Valuation Links (up to 5)</Label>
                      {valuationLinks.length > 0 && (
                        <div className="space-y-2 my-2">
                          {valuationLinks.map((link, index) => (
                            <div key={index} className="flex items-center gap-2 bg-secondary/50 p-2 rounded">
                              <ExternalLink className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                              <span className="text-sm truncate flex-1">{link}</span>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                onClick={() => removeValuationLink(index)}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}
                      {valuationLinks.length < 5 && (
                        <div className="flex flex-col sm:flex-row gap-2 mt-2">
                          <Input
                            placeholder="https://www.kbb.com/..."
                            value={newLink}
                            onChange={(e) => setNewLink(e.target.value)}
                            className="min-w-0 flex-1"
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                addValuationLink();
                              }
                            }}
                          />
                          <Button type="button" variant="outline" onClick={addValuationLink} className="w-full sm:w-auto">
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="space-y-3">
                      <InfoRow label="Vehicle" value={profile.trade_in_vehicle} />
                      <InfoRow 
                        label="Estimated Value" 
                        value={profile.trade_in_value ? `$${profile.trade_in_value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : undefined} 
                      />
                      <InfoRow 
                        label="Payoff Amount" 
                        value={profile.trade_in_payoff ? `$${profile.trade_in_payoff.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : undefined} 
                      />
                      {profile.trade_in_value != null && profile.trade_in_payoff != null && (
                        <InfoRow 
                          label="Net Equity" 
                          value={`$${(profile.trade_in_value - profile.trade_in_payoff).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                          className={profile.trade_in_value >= profile.trade_in_payoff ? "text-green-600 font-medium" : "text-red-600 font-medium"}
                        />
                      )}
                      <InfoRow label="Valuation Source" value={profile.trade_in_valuation_notes} />
                    </div>
                    
                    {profile.valuation_links && profile.valuation_links.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-border">
                        <h3 className="text-sm font-medium text-muted-foreground mb-2">Valuation Links</h3>
                        <div className="space-y-2">
                          {profile.valuation_links.map((link, index) => (
                            <a
                              key={index}
                              href={link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 text-sm text-primary hover:underline min-w-0"
                            >
                              <ExternalLink className="h-3 w-3" />
                              <span className="min-w-0 flex-1 truncate">{link}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>

              <div id="needs-wants" className="glass-card scroll-mt-4">
                <div className="glass-card-header">
                  <h2 className="text-lg font-bold tracking-tight flex items-center gap-2 text-foreground">
                    <List className="h-5 w-5 text-primary/70" />
                    Needs & Wants
                  </h2>
                  {editingNeedsWants ? (
                    <SectionSaveCancel
                      label="Needs & Wants"
                      isSaving={savingSection === "Needs & Wants"}
                      onSave={() =>
                        saveSection(
                          { needs: formData.needs || null, wants: formData.wants || null },
                          "Needs & Wants",
                          () => setEditingNeedsWants(false)
                        )
                      }
                      onCancel={() => setEditingNeedsWants(false)}
                    />
                  ) : (
                    !(profile.needs || profile.wants) ? (
                      <Button size="sm" onClick={() => setEditingNeedsWants(true)} className="h-7 px-3 rounded-lg">
                        <Plus className="h-3.5 w-3.5 mr-1" />
                        Add
                      </Button>
                    ) : (
                      <div className="flex items-center gap-1">
                        <ClearSectionButton
                          label="Needs & Wants"
                          hasContent={Boolean(profile.needs || profile.wants)}
                          onConfirm={() =>
                            handleClearSection(
                              { needs: null, wants: null },
                              "Needs & Wants",
                              { needs: "", wants: "" },
                            )
                          }
                        />
                        <Button variant="ghost" size="sm" onClick={() => setEditingNeedsWants(true)} className="h-7 px-2">
                          <Edit className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    )
                  )}
                </div>
                {editingNeedsWants ? (
                  <div className="space-y-3 sm:space-y-4">
                    <div>
                      <Label className="text-xs sm:text-sm">Needs (Must have)</Label>
                      <Textarea
                        value={formData.needs}
                        onChange={(e) => updateField("needs", e.target.value)}
                        placeholder="AWD, safety features..."
                        rows={2}
                        className="text-sm"
                      />
                    </div>
                    <div>
                      <Label className="text-xs sm:text-sm">Wants (Nice to have)</Label>
                      <Textarea
                        value={formData.wants}
                        onChange={(e) => updateField("wants", e.target.value)}
                        placeholder="Sunroof, premium audio..."
                        rows={2}
                        className="text-sm"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 sm:space-y-4">
                    <div>
                      <h3 className="text-xs sm:text-sm font-medium text-muted-foreground mb-1">Needs (Must have)</h3>
                      <p className="text-sm">{profile.needs || "Not specified"}</p>
                    </div>
                    <div>
                      <h3 className="text-xs sm:text-sm font-medium text-muted-foreground mb-1">Wants (Nice to have)</h3>
                      <p className="text-sm">{profile.wants || "Not specified"}</p>
                    </div>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
          </div>
      </div>
    </DashboardLayout>
  );
};

const InfoRow = ({
  label,
  value,
  capitalize = false,
  className,
}: {
  label: string;
  value?: string | null;
  capitalize?: boolean;
  className?: string;
}) => (
  <div className="flex items-start justify-between gap-3 min-w-0">
    <span className="text-sm text-muted-foreground flex-shrink-0">{label}</span>
    <span
      className={`text-sm font-medium text-right min-w-0 flex-1 break-words leading-snug ${capitalize ? "capitalize" : ""} ${className || ""}`}
    >
      {value || "—"}
    </span>
  </div>
);

const ClearSectionButton = ({
  label,
  hasContent,
  onConfirm,
}: {
  label: string;
  hasContent: boolean;
  onConfirm: () => void | Promise<void>;
}) => {
  if (!hasContent) return null;
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-muted-foreground hover:text-destructive"
          aria-label={`Clear ${label}`}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="mx-4 max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle>Clear {label}?</AlertDialogTitle>
          <AlertDialogDescription>
            This removes all {label.toLowerCase()} details from this vehicle profile. You can re-enter them anytime.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-col sm:flex-row gap-2">
          <AlertDialogCancel className="w-full sm:w-auto">Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm} className="w-full sm:w-auto">Clear</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default VehicleProfileDetail;