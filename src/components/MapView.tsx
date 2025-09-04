import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { projectId } from '../utils/supabase/info';
import { 
  MapPin, 
  Filter, 
  Search, 
  AlertTriangle, 
  Calendar, 
  Clock,
  Layers,
  Maximize2,
  RefreshCw,
  MapIcon,
  Waves,
  Info
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface HazardReport {
  id: string;
  type: string;
  severity: string;
  description: string;
  location: string;
  coordinates: { lat: number; lng: number };
  timestamp: string;
  status: string;
  verified: boolean;
  userName: string;
}

export function MapView() {
  const { getAccessToken } = useAuth();
  const [reports, setReports] = useState<HazardReport[]>([]);
  const [filteredReports, setFilteredReports] = useState<HazardReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<HazardReport | null>(null);
  const [filters, setFilters] = useState({
    type: '',
    severity: '',
    status: '',
    dateRange: '7d'
  });
  const [searchLocation, setSearchLocation] = useState('');
  const [mapCenter, setMapCenter] = useState({ lat: 19.0760, lng: 72.8777 }); // Mumbai default

  useEffect(() => {
    loadReports();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [reports, filters, searchLocation]);

  const loadReports = async () => {
    try {
      setLoading(true);
      
      // Always use mock data for demo to avoid fetch errors
      const mockReports = generateMockReports();
      setReports(mockReports);
      
    } catch (error) {
      console.error('Error loading reports:', error);
      // Use mock data for demo
      const mockReports = generateMockReports();
      setReports(mockReports);
    } finally {
      setLoading(false);
    }
  };

  const generateMockReports = (): HazardReport[] => {
    const types = ['tsunami', 'high-tide', 'coastal-flooding', 'rough-seas', 'oil-spill'];
    const severities = ['low', 'medium', 'high'];
    const statuses = ['pending', 'verified', 'active', 'resolved'];
    const locations = ['Mumbai Coast', 'Goa Beach', 'Chennai Marina', 'Kochi Harbor', 'Visakhapatnam Port'];

    return Array.from({ length: 20 }, (_, i) => ({
      id: `mock-${i}`,
      type: types[Math.floor(Math.random() * types.length)],
      severity: severities[Math.floor(Math.random() * severities.length)],
      description: `Mock hazard report for demonstration purposes`,
      location: locations[Math.floor(Math.random() * locations.length)],
      coordinates: {
        lat: 19.0760 + (Math.random() - 0.5) * 2,
        lng: 72.8777 + (Math.random() - 0.5) * 2
      },
      timestamp: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
      status: statuses[Math.floor(Math.random() * statuses.length)],
      verified: Math.random() > 0.5,
      userName: `User ${i + 1}`
    }));
  };

  const applyFilters = () => {
    let filtered = [...reports];

    // Filter by type
    if (filters.type) {
      filtered = filtered.filter(report => report.type === filters.type);
    }

    // Filter by severity
    if (filters.severity) {
      filtered = filtered.filter(report => report.severity === filters.severity);
    }

    // Filter by status
    if (filters.status) {
      filtered = filtered.filter(report => report.status === filters.status);
    }

    // Filter by date range
    const now = new Date();
    let dateThreshold = new Date();
    switch (filters.dateRange) {
      case '1d':
        dateThreshold.setDate(now.getDate() - 1);
        break;
      case '7d':
        dateThreshold.setDate(now.getDate() - 7);
        break;
      case '30d':
        dateThreshold.setDate(now.getDate() - 30);
        break;
    }
    
    if (filters.dateRange !== 'all') {
      filtered = filtered.filter(report => new Date(report.timestamp) >= dateThreshold);
    }

    // Filter by location search
    if (searchLocation) {
      filtered = filtered.filter(report => 
        report.location.toLowerCase().includes(searchLocation.toLowerCase())
      );
    }

    setFilteredReports(filtered);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'high':
        return 'bg-red-500';
      case 'medium':
        return 'bg-yellow-500';
      case 'low':
        return 'bg-green-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'tsunami':
        return '🌊';
      case 'high-tide':
        return '🏄';
      case 'coastal-flooding':
        return '🌊';
      case 'rough-seas':
        return '⛈️';
      case 'oil-spill':
        return '🛢️';
      default:
        return '⚠️';
    }
  };

  if (loading) {
    return (
      <div className="p-6 h-full flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading interactive map...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col lg:flex-row">
      {/* Map Container */}
      <div className="flex-1 relative bg-blue-50">
        {/* Map Header */}
        <div className="absolute top-4 left-4 right-4 z-10">
          <Card className="shadow-lg">
            <CardHeader className="pb-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between space-y-2 md:space-y-0">
                <CardTitle className="flex items-center space-x-2">
                  <MapIcon className="w-5 h-5" />
                  <span>Interactive Hazard Map</span>
                </CardTitle>
                <div className="flex items-center space-x-2">
                  <Button size="sm" variant="outline" onClick={loadReports}>
                    <RefreshCw className="w-4 h-4 mr-1" />
                    Refresh
                  </Button>
                  <Badge variant="secondary">
                    {filteredReports.length} hazards
                  </Badge>
                </div>
              </div>
            </CardHeader>
          </Card>
        </div>

        {/* Mock Map Display */}
        <div className="h-full relative">
          <ImageWithFallback 
            src="https://images.unsplash.com/photo-1634743556192-d19f0c69ff3a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2JpbGUlMjBtYXAlMjBpbnRlcmZhY2V8ZW58MXx8fHwxNzU2NTQxMjc4fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
            alt="Interactive map interface"
            className="w-full h-full object-cover"
          />
          
          {/* Map Overlays - Mock Markers */}
          <div className="absolute inset-0">
            {filteredReports.slice(0, 10).map((report, index) => (
              <div
                key={report.id}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer"
                style={{
                  left: `${30 + (index % 5) * 15}%`,
                  top: `${25 + Math.floor(index / 5) * 20}%`
                }}
                onClick={() => setSelectedReport(report)}
              >
                <div className={`w-6 h-6 rounded-full ${getSeverityColor(report.severity)} flex items-center justify-center shadow-lg border-2 border-white hover:scale-110 transition-transform`}>
                  <span className="text-xs">
                    {getTypeIcon(report.type)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Map Legend */}
          <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-lg p-3">
            <h4 className="font-medium text-sm mb-2">Severity Levels</h4>
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="text-xs">High Risk</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <span className="text-xs">Medium Risk</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-xs">Low Risk</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sidebar */}
      <div className="w-full lg:w-96 bg-white border-l border-gray-200 flex flex-col">
        {/* Filters */}
        <Card className="m-4 mb-2">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center space-x-2 text-lg">
              <Filter className="w-5 h-5" />
              <span>Filters & Search</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search location..."
                value={searchLocation}
                onChange={(e) => setSearchLocation(e.target.value)}
                className="pl-9"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Select value={filters.type} onValueChange={(value) => setFilters({...filters, type: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Types</SelectItem>
                  <SelectItem value="tsunami">Tsunami</SelectItem>
                  <SelectItem value="high-tide">High Tide</SelectItem>
                  <SelectItem value="coastal-flooding">Flooding</SelectItem>
                  <SelectItem value="rough-seas">Rough Seas</SelectItem>
                  <SelectItem value="oil-spill">Oil Spill</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filters.severity} onValueChange={(value) => setFilters({...filters, severity: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Severity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Levels</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Select value={filters.status} onValueChange={(value) => setFilters({...filters, status: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="verified">Verified</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filters.dateRange} onValueChange={(value) => setFilters({...filters, dateRange: value})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1d">Last 24h</SelectItem>
                  <SelectItem value="7d">Last 7 days</SelectItem>
                  <SelectItem value="30d">Last 30 days</SelectItem>
                  <SelectItem value="all">All time</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Reports List */}
        <div className="flex-1 overflow-hidden flex flex-col">
          <div className="px-4 py-2 border-b border-gray-200">
            <h3 className="font-medium text-gray-900">Hazard Reports ({filteredReports.length})</h3>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {filteredReports.length > 0 ? (
              filteredReports.map((report) => (
                <Card 
                  key={report.id} 
                  className={`cursor-pointer hover:shadow-md transition-shadow ${
                    selectedReport?.id === report.id ? 'ring-2 ring-blue-500 bg-blue-50' : ''
                  }`}
                  onClick={() => setSelectedReport(report)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <span className="text-lg">{getTypeIcon(report.type)}</span>
                        <h4 className="font-medium text-gray-900 capitalize">
                          {report.type.replace('-', ' ')}
                        </h4>
                      </div>
                      <div className={`w-3 h-3 rounded-full ${getSeverityColor(report.severity)}`}></div>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-2 line-clamp-2">{report.description}</p>
                    
                    <div className="flex items-center space-x-2 text-xs text-gray-500 mb-2">
                      <MapPin className="w-3 h-3" />
                      <span>{report.location}</span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-3 h-3 text-gray-400" />
                        <span className="text-xs text-gray-500">
                          {new Date(report.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex space-x-1">
                        <Badge variant="outline" className="text-xs capitalize">
                          {report.status}
                        </Badge>
                        {report.verified && (
                          <Badge variant="secondary" className="text-xs">
                            ✓ Verified
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Waves className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>No hazards match current filters</p>
              </div>
            )}
          </div>
        </div>

        {/* Selected Report Details */}
        {selectedReport && (
          <div className="border-t border-gray-200 p-4 bg-gray-50">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-medium text-gray-900">Report Details</h4>
              <Button size="sm" variant="ghost" onClick={() => setSelectedReport(null)}>
                ✕
              </Button>
            </div>
            <div className="space-y-2 text-sm">
              <div>
                <span className="font-medium">Type:</span>
                <span className="ml-2 capitalize">{selectedReport.type.replace('-', ' ')}</span>
              </div>
              <div>
                <span className="font-medium">Severity:</span>
                <Badge className={`ml-2 text-xs capitalize ${getSeverityColor(selectedReport.severity)}`}>
                  {selectedReport.severity}
                </Badge>
              </div>
              <div>
                <span className="font-medium">Reporter:</span>
                <span className="ml-2">{selectedReport.userName}</span>
              </div>
              <div>
                <span className="font-medium">Status:</span>
                <Badge variant="outline" className="ml-2 text-xs capitalize">
                  {selectedReport.status}
                </Badge>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}