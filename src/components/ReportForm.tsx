import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { Progress } from './ui/progress';
import { projectId } from '../utils/supabase/info';
import { 
  MapPin, 
  Camera, 
  Upload, 
  AlertTriangle, 
  CheckCircle, 
  X,
  Navigation,
  Phone,
  Mail,
  Tag,
  FileText,
  Image as ImageIcon,
  Video
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface ReportFormProps {
  onSuccess?: () => void;
}

interface LocationData {
  lat: number;
  lng: number;
  address?: string;
}

export function ReportForm({ onSuccess }: ReportFormProps) {
  const { user, getAccessToken } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);
  
  const [formData, setFormData] = useState({
    type: '',
    severity: '',
    description: '',
    location: '',
    coordinates: null as LocationData | null,
    tags: [] as string[],
    contactInfo: {
      phone: '',
      email: '',
      name: ''
    }
  });

  const hazardTypes = [
    { id: 'tsunami', label: 'Tsunami Warning', icon: '🌊', description: 'Large ocean wave threat' },
    { id: 'high-tide', label: 'High Tide', icon: '🏄', description: 'Unusually high water levels' },
    { id: 'coastal-flooding', label: 'Coastal Flooding', icon: '🌊', description: 'Flooding along coastline' },
    { id: 'rough-seas', label: 'Rough Seas', icon: '⛈️', description: 'Dangerous wave conditions' },
    { id: 'oil-spill', label: 'Oil Spill', icon: '🛢️', description: 'Environmental contamination' },
    { id: 'marine-debris', label: 'Marine Debris', icon: '🗑️', description: 'Dangerous floating objects' },
    { id: 'rip-current', label: 'Rip Current', icon: '🌀', description: 'Strong offshore current' },
    { id: 'jellyfish', label: 'Jellyfish Swarm', icon: '🪼', description: 'Large jellyfish presence' }
  ];

  const severityLevels = [
    { id: 'low', label: 'Low Risk', color: 'bg-green-500', description: 'Minor threat, caution advised' },
    { id: 'medium', label: 'Medium Risk', color: 'bg-yellow-500', description: 'Moderate threat, avoid area' },
    { id: 'high', label: 'High Risk', color: 'bg-red-500', description: 'Serious threat, immediate danger' }
  ];

  const commonTags = [
    'Swimming Risk', 'Boating Risk', 'Fishing Risk', 'Tourism Impact',
    'Environmental Concern', 'Wildlife Affected', 'Infrastructure Damage',
    'Emergency Response Needed', 'Local Evacuation', 'Media Alert'
  ];

  useEffect(() => {
    // Pre-fill user contact info
    if (user) {
      setFormData(prev => ({
        ...prev,
        contactInfo: {
          ...prev.contactInfo,
          email: user.email || '',
          name: user.user_metadata?.name || ''
        }
      }));
    }
  }, [user]);

  const getCurrentLocation = async () => {
    setLocationLoading(true);
    
    try {
      if (!navigator.geolocation) {
        throw new Error('Geolocation is not supported by this browser');
      }

      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000
        });
      });

      const { latitude, longitude } = position.coords;
      
      // Mock reverse geocoding for demo
      const mockAddress = `${latitude.toFixed(4)}, ${longitude.toFixed(4)} (Indian Coast)`;
      
      setFormData(prev => ({
        ...prev,
        coordinates: { lat: latitude, lng: longitude, address: mockAddress },
        location: mockAddress
      }));
      
      toast.success('Location captured successfully');
      
    } catch (error) {
      console.error('Error getting location:', error);
      toast.error('Failed to get current location. Please enter manually.');
      
      // Fallback to Mumbai coordinates for demo
      const fallbackLocation = { lat: 19.0760, lng: 72.8777, address: 'Mumbai, Maharashtra (Demo)' };
      setFormData(prev => ({
        ...prev,
        coordinates: fallbackLocation,
        location: fallbackLocation.address
      }));
    } finally {
      setLocationLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    try {
      setLoading(true);
      
      // Simulate file upload for demo
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockUrls = files.map((file, index) => `demo-upload-${Date.now()}-${index}-${file.name}`);
      setUploadedFiles(prev => [...prev, ...mockUrls]);
      toast.success(`Uploaded ${files.length} file(s) successfully`);

    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload files');
    } finally {
      setLoading(false);
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const addTag = (tag: string) => {
    if (!formData.tags.includes(tag)) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tag]
      }));
    }
  };

  const removeTag = (tag: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag)
    }));
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      
      // Validate required fields
      if (!formData.type || !formData.severity || !formData.description || !formData.location) {
        toast.error('Please fill in all required fields');
        return;
      }

      // Simulate successful submission for demo
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate API call delay
      
      toast.success('Hazard report submitted successfully!');
      
      // Reset form
      setFormData({
        type: '',
        severity: '',
        description: '',
        location: '',
        coordinates: null,
        tags: [],
        contactInfo: { phone: '', email: user?.email || '', name: user?.user_metadata?.name || '' }
      });
      setUploadedFiles([]);
      setCurrentStep(1);
      
      if (onSuccess) {
        onSuccess();
      }

    } catch (error) {
      console.error('Submit error:', error);
      toast.error('Failed to submit report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => {
    if (currentStep < 4) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const getStepTitle = (step: number) => {
    switch (step) {
      case 1: return 'Hazard Type & Severity';
      case 2: return 'Location & Description';
      case 3: return 'Media & Additional Info';
      case 4: return 'Review & Submit';
      default: return 'Report Hazard';
    }
  };

  const isStepValid = (step: number) => {
    switch (step) {
      case 1: return formData.type && formData.severity;
      case 2: return formData.description && formData.location;
      case 3: return true; // Optional step
      case 4: return true;
      default: return false;
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Report Ocean Hazard</h1>
        <p className="text-gray-600">Help keep coastal communities safe by reporting ocean hazards</p>
      </div>

      {/* Progress Bar */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium">Step {currentStep} of 4</h3>
            <span className="text-sm text-gray-500">{getStepTitle(currentStep)}</span>
          </div>
          <Progress value={(currentStep / 4) * 100} className="mb-4" />
          <div className="flex justify-between text-xs text-gray-500">
            <span className={currentStep >= 1 ? 'text-blue-600 font-medium' : ''}>Type & Severity</span>
            <span className={currentStep >= 2 ? 'text-blue-600 font-medium' : ''}>Location</span>
            <span className={currentStep >= 3 ? 'text-blue-600 font-medium' : ''}>Media</span>
            <span className={currentStep >= 4 ? 'text-blue-600 font-medium' : ''}>Review</span>
          </div>
        </CardContent>
      </Card>

      {/* Step Content */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5" />
            <span>{getStepTitle(currentStep)}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Step 1: Hazard Type & Severity */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <Label className="text-base font-medium mb-4 block">Select Hazard Type *</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {hazardTypes.map((type) => (
                    <button
                      key={type.id}
                      onClick={() => setFormData({ ...formData, type: type.id })}
                      className={`p-4 rounded-lg border-2 text-left transition-colors ${
                        formData.type === type.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        <span className="text-2xl">{type.icon}</span>
                        <div>
                          <h4 className="font-medium text-gray-900">{type.label}</h4>
                          <p className="text-sm text-gray-600 mt-1">{type.description}</p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-base font-medium mb-4 block">Severity Level *</Label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {severityLevels.map((level) => (
                    <button
                      key={level.id}
                      onClick={() => setFormData({ ...formData, severity: level.id })}
                      className={`p-4 rounded-lg border-2 text-left transition-colors ${
                        formData.severity === level.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center space-x-3 mb-2">
                        <div className={`w-4 h-4 rounded-full ${level.color}`}></div>
                        <span className="font-medium">{level.label}</span>
                      </div>
                      <p className="text-sm text-gray-600">{level.description}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Location & Description */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div>
                <Label className="text-base font-medium mb-3 block">Location *</Label>
                <div className="space-y-3">
                  <div className="flex space-x-3">
                    <Input
                      placeholder="Enter location or address"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={getCurrentLocation}
                      disabled={locationLoading}
                    >
                      {locationLoading ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                      ) : (
                        <Navigation className="w-4 h-4 mr-2" />
                      )}
                      Use GPS
                    </Button>
                  </div>
                  
                  {formData.coordinates && (
                    <Alert>
                      <MapPin className="w-4 h-4" />
                      <AlertDescription>
                        GPS Coordinates: {formData.coordinates.lat.toFixed(4)}, {formData.coordinates.lng.toFixed(4)}
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="description" className="text-base font-medium">Description *</Label>
                <p className="text-sm text-gray-600 mb-3">
                  Provide a detailed description of the hazard, including what you observed, when it started, and any immediate risks.
                </p>
                <Textarea
                  id="description"
                  placeholder="Describe the ocean hazard in detail..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                />
              </div>
            </div>
          )}

          {/* Step 3: Media & Additional Info */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div>
                <Label className="text-base font-medium mb-3 block">Upload Photos/Videos (Optional)</Label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <input
                    type="file"
                    multiple
                    accept="image/*,video/*"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="file-upload"
                  />
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600 mb-1">Click to upload files</p>
                    <p className="text-xs text-gray-500">Supports images and videos up to 10MB each</p>
                  </label>
                </div>

                {uploadedFiles.length > 0 && (
                  <div className="mt-4 space-y-2">
                    <Label>Uploaded Files:</Label>
                    <div className="space-y-2">
                      {uploadedFiles.map((file, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <div className="flex items-center space-x-2">
                            <ImageIcon className="w-4 h-4 text-gray-500" />
                            <span className="text-sm text-gray-700">Media file {index + 1}</span>
                          </div>
                          <Button size="sm" variant="ghost" onClick={() => removeFile(index)}>
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <Label className="text-base font-medium mb-3 block">Tags (Optional)</Label>
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {commonTags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => addTag(tag)}
                        className="px-3 py-1 text-sm border border-gray-300 rounded-full hover:bg-gray-50 transition-colors"
                        disabled={formData.tags.includes(tag)}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                  
                  {formData.tags.length > 0 && (
                    <div className="space-y-2">
                      <Label>Selected Tags:</Label>
                      <div className="flex flex-wrap gap-2">
                        {formData.tags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="cursor-pointer" onClick={() => removeTag(tag)}>
                            {tag} <X className="w-3 h-3 ml-1" />
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <Label className="text-base font-medium mb-3 block">Contact Information (Optional)</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={formData.contactInfo.phone}
                      onChange={(e) => setFormData({
                        ...formData,
                        contactInfo: { ...formData.contactInfo, phone: e.target.value }
                      })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="contact-name">Full Name</Label>
                    <Input
                      id="contact-name"
                      placeholder="Your full name"
                      value={formData.contactInfo.name}
                      onChange={(e) => setFormData({
                        ...formData,
                        contactInfo: { ...formData.contactInfo, name: e.target.value }
                      })}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Review & Submit */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <Alert>
                <CheckCircle className="w-4 h-4" />
                <AlertDescription>
                  Please review your hazard report before submitting. Once submitted, it will be reviewed by emergency officials.
                </AlertDescription>
              </Alert>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label className="font-medium">Hazard Type</Label>
                    <p className="text-sm text-gray-600 mt-1 capitalize">
                      {hazardTypes.find(t => t.id === formData.type)?.label || formData.type}
                    </p>
                  </div>
                  
                  <div>
                    <Label className="font-medium">Severity</Label>
                    <div className="flex items-center space-x-2 mt-1">
                      <div className={`w-3 h-3 rounded-full ${
                        severityLevels.find(s => s.id === formData.severity)?.color || 'bg-gray-500'
                      }`}></div>
                      <span className="text-sm text-gray-600 capitalize">
                        {severityLevels.find(s => s.id === formData.severity)?.label || formData.severity}
                      </span>
                    </div>
                  </div>

                  <div>
                    <Label className="font-medium">Location</Label>
                    <p className="text-sm text-gray-600 mt-1">{formData.location}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label className="font-medium">Description</Label>
                    <p className="text-sm text-gray-600 mt-1">{formData.description}</p>
                  </div>

                  {formData.tags.length > 0 && (
                    <div>
                      <Label className="font-medium">Tags</Label>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {formData.tags.map(tag => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {uploadedFiles.length > 0 && (
                    <div>
                      <Label className="font-medium">Uploaded Media</Label>
                      <p className="text-sm text-gray-600 mt-1">{uploadedFiles.length} file(s) attached</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation Buttons */}
      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={prevStep}
          disabled={currentStep === 1}
        >
          Previous
        </Button>
        
        {currentStep < 4 ? (
          <Button
            onClick={nextStep}
            disabled={!isStepValid(currentStep)}
          >
            Next
          </Button>
        ) : (
          <Button
            onClick={handleSubmit}
            disabled={loading || !isStepValid(currentStep)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {loading ? (
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Submitting...</span>
              </div>
            ) : (
              <>
                <CheckCircle className="w-4 h-4 mr-2" />
                Submit Report
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}