import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Alert, AlertDescription } from './ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { projectId } from '../utils/supabase/info';
import { 
  Shield, 
  CheckCircle, 
  XCircle, 
  Clock, 
  AlertTriangle,
  Search,
  Filter,
  Eye,
  Edit,
  Trash2,
  Users,
  BarChart3,
  FileText,
  MapPin,
  Calendar,
  Download,
  RefreshCw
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
  userEmail: string;
  mediaUrls: string[];
  notes?: string;
}

export function AdminPanel() {
  const { user, getAccessToken } = useAuth();
  const [reports, setReports] = useState<HazardReport[]>([]);
  const [filteredReports, setFilteredReports] = useState<HazardReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<HazardReport | null>(null);
  const [showReportDialog, setShowReportDialog] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  
  const [filters, setFilters] = useState({
    status: 'all',
    severity: 'all',
    type: 'all',
    verified: 'all'
  });
  
  const [searchTerm, setSearchTerm] = useState('');
  const [updateData, setUpdateData] = useState({
    status: '',
    verified: false,
    notes: ''
  });

  useEffect(() => {
    loadReports();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [reports, filters, searchTerm]);

  const loadReports = async () => {
    try {
      setLoading(true);
      
      // Always use mock data for demo
      const mockReports = generateMockReports();
      setReports(mockReports);
      
    } catch (error) {
      console.error('Error loading reports:', error);
      // Generate mock data for demo
      const mockReports = generateMockReports();
      setReports(mockReports);
    } finally {
      setLoading(false);
    }
  };

  const generateMockReports = (): HazardReport[] => {
    const types = ['tsunami', 'high-tide', 'coastal-flooding', 'rough-seas', 'oil-spill'];
    const severities = ['low', 'medium', 'high'];
    const statuses = ['pending', 'verified', 'active', 'resolved', 'rejected'];
    const locations = ['Mumbai Coast', 'Goa Beach', 'Chennai Marina', 'Kochi Harbor', 'Visakhapatnam Port'];

    return Array.from({ length: 25 }, (_, i) => ({
      id: `admin-report-${i}`,
      type: types[Math.floor(Math.random() * types.length)],
      severity: severities[Math.floor(Math.random() * severities.length)],
      description: `Detailed hazard report ${i + 1} for administrative review and verification.`,
      location: locations[Math.floor(Math.random() * locations.length)],
      coordinates: {
        lat: 19.0760 + (Math.random() - 0.5) * 2,
        lng: 72.8777 + (Math.random() - 0.5) * 2
      },
      timestamp: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      status: statuses[Math.floor(Math.random() * statuses.length)],
      verified: Math.random() > 0.6,
      userName: `Reporter ${i + 1}`,
      userEmail: `reporter${i + 1}@demo.com`,
      mediaUrls: Math.random() > 0.7 ? ['demo-image.jpg'] : [],
      notes: Math.random() > 0.8 ? `Administrative notes for report ${i + 1}` : undefined
    }));
  };

  const applyFilters = () => {
    let filtered = [...reports];

    // Apply status filter
    if (filters.status !== 'all') {
      filtered = filtered.filter(report => report.status === filters.status);
    }

    // Apply severity filter
    if (filters.severity !== 'all') {
      filtered = filtered.filter(report => report.severity === filters.severity);
    }

    // Apply type filter
    if (filters.type !== 'all') {
      filtered = filtered.filter(report => report.type === filters.type);
    }

    // Apply verified filter
    if (filters.verified !== 'all') {
      const isVerified = filters.verified === 'verified';
      filtered = filtered.filter(report => report.verified === isVerified);
    }

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(report =>
        report.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.type.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Sort by timestamp (newest first)
    filtered.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    setFilteredReports(filtered);
  };

  const openReportDialog = (report: HazardReport) => {
    setSelectedReport(report);
    setUpdateData({
      status: report.status,
      verified: report.verified,
      notes: report.notes || ''
    });
    setShowReportDialog(true);
  };

  const updateReport = async () => {
    if (!selectedReport) return;

    try {
      setUpdateLoading(true);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock update for demo
      setReports(prev => prev.map(report => 
        report.id === selectedReport.id 
          ? { ...report, ...updateData, updatedAt: new Date().toISOString() }
          : report
      ));
      toast.success('Report updated successfully');
      setShowReportDialog(false);
      
    } catch (error) {
      console.error('Error updating report:', error);
      toast.error('Failed to update report');
    } finally {
      setUpdateLoading(false);
    }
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

  const getStatusIcon = (status: string, verified: boolean) => {
    if (verified) return <CheckCircle className="w-4 h-4 text-green-500" />;
    if (status === 'pending') return <Clock className="w-4 h-4 text-yellow-500" />;
    if (status === 'rejected') return <XCircle className="w-4 h-4 text-red-500" />;
    if (status === 'active') return <AlertTriangle className="w-4 h-4 text-orange-500" />;
    return <CheckCircle className="w-4 h-4 text-blue-500" />;
  };

  const exportReports = () => {
    const csvContent = [
      ['ID', 'Type', 'Severity', 'Status', 'Verified', 'Location', 'Reporter', 'Timestamp'],
      ...filteredReports.map(report => [
        report.id,
        report.type,
        report.severity,
        report.status,
        report.verified ? 'Yes' : 'No',
        report.location,
        report.userName,
        new Date(report.timestamp).toLocaleString()
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hazard-reports-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    toast.success('Reports exported successfully');
  };

  const userRole = user?.user_metadata?.role;

  if (userRole !== 'official' && userRole !== 'analyst') {
    return (
      <div className="p-6">
        <Alert>
          <AlertTriangle className="w-4 h-4" />
          <AlertDescription>
            Access denied. Admin panel is only available to officials and analysts.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-6 h-full flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading admin panel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Panel</h1>
          <p className="text-gray-600 mt-1">Manage hazard reports, verify information, and coordinate responses</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" onClick={exportReports}>
            <Download className="w-4 h-4 mr-2" />
            Export Data
          </Button>
          <Button variant="outline" onClick={loadReports}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-800">Total Reports</CardTitle>
            <FileText className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">{reports.length}</div>
            <p className="text-xs text-blue-700 mt-1">All submissions</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-yellow-800">Pending</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-900">
              {reports.filter(r => r.status === 'pending').length}
            </div>
            <p className="text-xs text-yellow-700 mt-1">Awaiting review</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">Verified</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">
              {reports.filter(r => r.verified).length}
            </div>
            <p className="text-xs text-green-700 mt-1">Confirmed reports</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-red-800">High Priority</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-900">
              {reports.filter(r => r.severity === 'high').length}
            </div>
            <p className="text-xs text-red-700 mt-1">Urgent attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Filter className="w-5 h-5" />
            <span>Filters & Search</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search reports..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            <Select value={filters.status} onValueChange={(value) => setFilters({...filters, status: value})}>
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="verified">Verified</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.severity} onValueChange={(value) => setFilters({...filters, severity: value})}>
              <SelectTrigger>
                <SelectValue placeholder="Severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Severity</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.type} onValueChange={(value) => setFilters({...filters, type: value})}>
              <SelectTrigger>
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="tsunami">Tsunami</SelectItem>
                <SelectItem value="high-tide">High Tide</SelectItem>
                <SelectItem value="coastal-flooding">Flooding</SelectItem>
                <SelectItem value="rough-seas">Rough Seas</SelectItem>
                <SelectItem value="oil-spill">Oil Spill</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.verified} onValueChange={(value) => setFilters({...filters, verified: value})}>
              <SelectTrigger>
                <SelectValue placeholder="Verification" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="verified">Verified</SelectItem>
                <SelectItem value="unverified">Unverified</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Reports Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Hazard Reports ({filteredReports.length})</CardTitle>
            <Badge variant="secondary">
              {filteredReports.filter(r => r.status === 'pending').length} pending review
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <div className="space-y-3">
              {filteredReports.length > 0 ? (
                filteredReports.map((report) => (
                  <div key={report.id} className="p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center space-x-3">
                          <div className={`w-3 h-3 rounded-full ${getSeverityColor(report.severity)}`}></div>
                          <h4 className="font-medium text-gray-900 capitalize">
                            {report.type.replace('-', ' ')}
                          </h4>
                          <Badge variant="outline" className="text-xs capitalize">
                            {report.severity}
                          </Badge>
                          <Badge 
                            variant={report.status === 'pending' ? 'secondary' : 
                                    report.status === 'verified' ? 'default' : 'outline'}
                            className="text-xs capitalize"
                          >
                            {getStatusIcon(report.status, report.verified)}
                            <span className="ml-1">{report.status}</span>
                          </Badge>
                          {report.verified && (
                            <Badge variant="default" className="text-xs bg-green-600">
                              ✓ Verified
                            </Badge>
                          )}
                        </div>

                        <p className="text-sm text-gray-600 line-clamp-2">{report.description}</p>

                        <div className="flex items-center space-x-4 text-xs text-gray-500">
                          <div className="flex items-center space-x-1">
                            <MapPin className="w-3 h-3" />
                            <span>{report.location}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Users className="w-3 h-3" />
                            <span>{report.userName}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Calendar className="w-3 h-3" />
                            <span>{new Date(report.timestamp).toLocaleDateString()}</span>
                          </div>
                          {report.mediaUrls.length > 0 && (
                            <Badge variant="outline" className="text-xs">
                              {report.mediaUrls.length} media files
                            </Badge>
                          )}
                        </div>

                        {report.notes && (
                          <div className="mt-2 p-2 bg-blue-50 rounded text-xs">
                            <strong>Notes:</strong> {report.notes}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center space-x-2 ml-4">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => openReportDialog(report)}
                        >
                          <Edit className="w-4 h-4 mr-1" />
                          Review
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>No reports match current filters</p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Report Review Dialog */}
      <Dialog open={showReportDialog} onOpenChange={setShowReportDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Review Hazard Report</DialogTitle>
            <DialogDescription>
              Update the status and verification of this hazard report
            </DialogDescription>
          </DialogHeader>

          {selectedReport && (
            <div className="space-y-4">
              {/* Report Details */}
              <div className="p-4 bg-gray-50 rounded-lg space-y-2">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <strong>Type:</strong> <span className="capitalize">{selectedReport.type.replace('-', ' ')}</span>
                  </div>
                  <div>
                    <strong>Severity:</strong> <span className="capitalize">{selectedReport.severity}</span>
                  </div>
                  <div>
                    <strong>Location:</strong> {selectedReport.location}
                  </div>
                  <div>
                    <strong>Reporter:</strong> {selectedReport.userName}
                  </div>
                </div>
                <div className="pt-2">
                  <strong>Description:</strong>
                  <p className="mt-1 text-sm text-gray-600">{selectedReport.description}</p>
                </div>
              </div>

              {/* Update Form */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Status</label>
                  <Select value={updateData.status} onValueChange={(value) => setUpdateData({...updateData, status: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending Review</SelectItem>
                      <SelectItem value="verified">Verified</SelectItem>
                      <SelectItem value="active">Active Alert</SelectItem>
                      <SelectItem value="resolved">Resolved</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Verification</label>
                  <Select 
                    value={updateData.verified ? 'verified' : 'unverified'} 
                    onValueChange={(value) => setUpdateData({...updateData, verified: value === 'verified'})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="verified">Verified</SelectItem>
                      <SelectItem value="unverified">Unverified</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Administrative Notes</label>
                <Textarea
                  placeholder="Add notes about this report..."
                  value={updateData.notes}
                  onChange={(e) => setUpdateData({...updateData, notes: e.target.value})}
                  rows={3}
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowReportDialog(false)}>
              Cancel
            </Button>
            <Button onClick={updateReport} disabled={updateLoading}>
              {updateLoading ? (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Updating...</span>
                </div>
              ) : (
                'Update Report'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}