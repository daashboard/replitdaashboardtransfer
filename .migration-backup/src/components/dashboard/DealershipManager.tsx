import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Edit, Trash2, Save, X, User, Phone, Mail, ChevronDown } from "lucide-react";
import { Dealership, useDealerships } from "@/hooks/useDealerships";
import { toast } from "sonner";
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
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

interface DealershipManagerProps {
  selectedDealershipId: string | null;
  onSelectDealership: (id: string | null) => void;
}

interface DealershipFormData {
  name: string;
  address: string;
  city: string;
  state: string;
  salesperson_name: string;
  salesperson_phone: string;
  salesperson_email: string;
}

const emptyForm: DealershipFormData = {
  name: "",
  address: "",
  city: "",
  state: "",
  salesperson_name: "",
  salesperson_phone: "",
  salesperson_email: "",
};

export const DealershipManager = ({ selectedDealershipId, onSelectDealership }: DealershipManagerProps) => {
  const { dealerships, loading, createDealership, updateDealership, deleteDealership } = useDealerships();
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<DealershipFormData>(emptyForm);
  const [isSaving, setIsSaving] = useState(false);
  const [isManageOpen, setIsManageOpen] = useState(false);

  const updateField = (field: keyof DealershipFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const startAdd = () => {
    setFormData(emptyForm);
    setEditingId(null);
    setIsAdding(true);
  };

  const startEdit = (d: Dealership) => {
    setFormData({
      name: d.name || "",
      address: d.address || "",
      city: d.city || "",
      state: d.state || "",
      salesperson_name: d.salesperson_name || "",
      salesperson_phone: d.salesperson_phone || "",
      salesperson_email: d.salesperson_email || "",
    });
    setEditingId(d.id);
    setIsAdding(false);
  };

  const cancelForm = () => {
    setIsAdding(false);
    setEditingId(null);
    setFormData(emptyForm);
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      toast.error("Dealership name is required");
      return;
    }
    setIsSaving(true);

    const payload = {
      name: formData.name,
      address: formData.address || null,
      city: formData.city || null,
      state: formData.state || null,
      salesperson_name: formData.salesperson_name || null,
      salesperson_phone: formData.salesperson_phone || null,
      salesperson_email: formData.salesperson_email || null,
    };

    if (editingId) {
      const { error } = await updateDealership(editingId, payload);
      if (error) {
        toast.error("Failed to update dealership");
      } else {
        toast.success("Dealership updated");
        cancelForm();
      }
    } else {
      const { data, error } = await createDealership(payload);
      if (error) {
        toast.error("Failed to create dealership");
      } else {
        toast.success("Dealership added");
        if (data) onSelectDealership(data.id);
        cancelForm();
      }
    }
    setIsSaving(false);
  };

  const handleDelete = async (id: string) => {
    const { error } = await deleteDealership(id);
    if (error) {
      toast.error("Failed to delete dealership");
    } else {
      toast.success("Dealership deleted");
      if (selectedDealershipId === id) {
        onSelectDealership(null);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-3">
        <div className="h-4 w-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const renderForm = () => (
    <div className="space-y-2 border border-border rounded-md p-3 bg-secondary/30">
      <div className="grid grid-cols-[1fr_auto] gap-2">
        <div>
          <Label className="text-xs">Name *</Label>
          <Input value={formData.name} onChange={(e) => updateField("name", e.target.value)} placeholder="ABC Motors" className="text-sm h-8" />
        </div>
        <div>
          <Label className="text-xs">State</Label>
          <Input value={formData.state} onChange={(e) => updateField("state", e.target.value)} placeholder="CA" className="text-sm h-8 w-16" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <Label className="text-xs">Address</Label>
          <Input value={formData.address} onChange={(e) => updateField("address", e.target.value)} placeholder="123 Main St" className="text-sm h-8" />
        </div>
        <div>
          <Label className="text-xs">City</Label>
          <Input value={formData.city} onChange={(e) => updateField("city", e.target.value)} placeholder="Los Angeles" className="text-sm h-8" />
        </div>
      </div>
      <div>
        <Label className="text-xs">Salesperson</Label>
        <Input value={formData.salesperson_name} onChange={(e) => updateField("salesperson_name", e.target.value)} placeholder="John Smith" className="text-sm h-8" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <Label className="text-xs">Phone</Label>
          <Input value={formData.salesperson_phone} onChange={(e) => updateField("salesperson_phone", e.target.value)} placeholder="(555) 123-4567" className="text-sm h-8" />
        </div>
        <div>
          <Label className="text-xs">Email</Label>
          <Input type="email" value={formData.salesperson_email} onChange={(e) => updateField("salesperson_email", e.target.value)} placeholder="email" className="text-sm h-8" />
        </div>
      </div>
      <div className="flex gap-2 pt-1">
        <Button variant="outline" size="sm" className="h-7 text-xs" onClick={cancelForm} disabled={isSaving}>
          <X className="h-3 w-3 mr-1" /> Cancel
        </Button>
        <Button size="sm" className="h-7 text-xs" onClick={handleSave} disabled={isSaving}>
          <Save className="h-3 w-3 mr-1" /> {isSaving ? "Saving..." : "Save"}
        </Button>
      </div>
    </div>
  );

  const renderDealershipRow = (d: Dealership) => (
    <div key={d.id} className="flex items-center justify-between gap-2 py-1.5 group">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 text-sm">
          <span className="font-medium truncate">{d.name}</span>
          {(d.city || d.state) && (
            <span className="text-muted-foreground text-xs truncate">
              {d.city}{d.city && d.state ? ", " : ""}{d.state}
            </span>
          )}
        </div>
        {d.salesperson_name && (
          <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
            <span className="flex items-center gap-1"><User className="h-2.5 w-2.5" />{d.salesperson_name}</span>
            {d.salesperson_phone && <span className="flex items-center gap-1"><Phone className="h-2.5 w-2.5" />{d.salesperson_phone}</span>}
          </div>
        )}
      </div>
      <div className="flex gap-0.5 shrink-0">
        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => startEdit(d)}>
          <Edit className="h-3 w-3" />
        </Button>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive">
              <Trash2 className="h-3 w-3" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent className="mx-4 max-w-md">
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Dealership?</AlertDialogTitle>
              <AlertDialogDescription>
                This will remove "{d.name}" and unlink any vehicle profiles.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={() => handleDelete(d.id)}>Delete</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );

  // When editing or adding, show only the form
  if (editingId || isAdding) {
    return (
      <div className="space-y-2">
        {renderForm()}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {/* Tag selector — only show if dealerships exist */}
      {dealerships.length > 0 && (
        <div className="flex items-center gap-2">
          <Label className="text-xs text-muted-foreground shrink-0">Tagged</Label>
          <Select
            value={selectedDealershipId || "none"}
            onValueChange={(v) => onSelectDealership(v === "none" ? null : v)}
          >
            <SelectTrigger className="text-sm h-8">
              <SelectValue placeholder="Select a dealership" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None</SelectItem>
              {dealerships.map((d) => (
                <SelectItem key={d.id} value={d.id}>
                  {d.name}{d.city ? ` — ${d.city}` : ""}{d.state ? `, ${d.state}` : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Manage list — collapsible compact rows */}
      {dealerships.length > 0 ? (
        <Collapsible open={isManageOpen} onOpenChange={setIsManageOpen}>
          <CollapsibleTrigger asChild>
            <button className="flex items-center justify-between w-full text-xs text-muted-foreground hover:text-foreground transition-colors py-1">
              <span>{dealerships.length} dealership{dealerships.length !== 1 ? "s" : ""}</span>
              <ChevronDown className={`h-3 w-3 transition-transform ${isManageOpen ? "rotate-180" : ""}`} />
            </button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="divide-y divide-border">
              {dealerships.map((d) => renderDealershipRow(d))}
            </div>
            <Button variant="ghost" size="icon" className="h-7 w-7 mt-1" onClick={startAdd} aria-label="Add dealership">
              <Plus className="h-3.5 w-3.5" />
            </Button>
          </CollapsibleContent>
        </Collapsible>
      ) : (
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={startAdd} aria-label="Add dealership">
          <Plus className="h-3.5 w-3.5" />
        </Button>
      )}
    </div>
  );
};
