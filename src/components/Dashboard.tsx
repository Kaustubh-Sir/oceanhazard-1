import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { projectId } from '../utils/supabase/info';
import { 
  AlertTriangle, 
  MapPin, 
  Users, 
  TrendingUp, 
  Shield, 
  Clock,
  CheckCircle,
  XCircle,
  Activity,
  Award
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface DashboardStats {
  totalReports: number;
  todayReports: number;
  verifiedReports: number;
  pendingReports: number;
  activeAlerts: number;
  userRole: string;
}

interface RecentReport {
  id: string;
  type: string;
  severity: string;
  location: string;
  timestamp: string;
  status: string;
  verified: boolean;
}

export function Dashboard() {
  const { user, getAccessToken } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentReports, setRecentReports] = useState<RecentReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<any>(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const token = await getAccessToken();
      if (!token) return;

      // Generate mock data for demo
      const mockStats: DashboardStats = {
        totalReports: 147,
        todayReports: 8,
        verifiedReports: 92,
        pendingReports: 23,
        activeAlerts: 3,
        userRole: user?.user_metadata?.role || 'citizen'
      };
      setStats(mockStats);

      // Generate mock recent reports
      const mockReports: RecentReport[] = [
        {
          id: 'report-1',
          type: 'tsunami',
          severity: 'high',
          location: 'Mumbai Coast',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          status: 'active',
          verified: true
        },
        {
          id: 'report-2',
          type: 'high-tide',
          severity: 'medium',
          location: 'Goa Beach',
          timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
          status: 'verified',
          verified: true
        },
        {
          id: 'report-3',
          type: 'coastal-flooding',
          severity: 'low',
          location: 'Chennai Marina',
          timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
          status: 'pending',
          verified: false
        }
      ];
      setRecentReports(mockReports);

      // Mock user profile
      const mockProfile = {
        points: 150,
        reportsCount: 5,
        name: user?.user_metadata?.name || 'Demo User'
      };
      setUserProfile(mockProfile);

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      // Still set mock data even if there's an error
      setStats({
        totalReports: 147,
        todayReports: 8,
        verifiedReports: 92,
        pendingReports: 23,
        activeAlerts: 3,
        userRole: user?.user_metadata?.role || 'citizen'
      });
    } finally {
      setLoading(false);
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
    return <Activity className="w-4 h-4 text-blue-500" />;
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const userRole = user?.user_metadata?.role || 'citizen';

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user?.user_metadata?.name || 'User'}
          </h1>
          <p className="text-gray-600 mt-1">
            {userRole === 'citizen' && 'Stay informed and report ocean hazards to keep communities safe.'}
            {userRole === 'official' && 'Monitor alerts and coordinate emergency responses effectively.'}
            {userRole === 'analyst' && 'Analyze trends and insights to improve hazard prediction and response.'}
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="secondary" className="capitalize">
            <Shield className="w-3 h-3 mr-1" />
            {userRole}
          </Badge>
          {userProfile && (
            <Badge variant="outline">
              <Award className="w-3 h-3 mr-1" />
              {userProfile.points || 0} points
            </Badge>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-blue-800">Total Reports</CardTitle>
              <MapPin className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-900">{stats.totalReports}</div>
              <p className="text-xs text-blue-700 mt-1">All-time submissions</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-green-800">Today's Reports</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-900">{stats.todayReports}</div>
              <p className="text-xs text-green-700 mt-1">New submissions today</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-purple-800">Verified Reports</CardTitle>
              <CheckCircle className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-900">{stats.verifiedReports}</div>
              <p className="text-xs text-purple-700 mt-1">Confirmed by officials</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-red-800">Active Alerts</CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-900">{stats.activeAlerts}</div>
              <p className="text-xs text-red-700 mt-1">High priority threats</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="w-5 h-5" />
                <span>Recent Activity</span>
              </CardTitle>
              <CardDescription>
                Latest hazard reports and system updates
              </CardDescription>
            </CardHeader>
            <CardContent>
              {recentReports.length > 0 ? (
                <div className="space-y-4">
                  {recentReports.map((report) => (
                    <div key={report.id} className="flex items-start space-x-4 p-3 rounded-lg border bg-gray-50">
                      <div className={`w-3 h-3 rounded-full ${getSeverityColor(report.severity)} flex-shrink-0 mt-2`}></div>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium text-gray-900 capitalize">{report.type}</h4>
                          <div className="flex items-center space-x-2">
                            {getStatusIcon(report.status, report.verified)}
                            <span className="text-xs text-gray-500">
                              {new Date(report.timestamp).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600">{report.location}</p>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline" className="text-xs capitalize">
                            {report.severity}
                          </Badge>
                          <Badge variant="secondary" className="text-xs capitalize">
                            {report.status}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Activity className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>No recent activity</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions & Info */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>
                Common tasks for your role
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {userRole === 'citizen' && (
                <>
                  <Button className="w-full justify-start" variant="outline">
                    <MapPin className="w-4 h-4 mr-2" />
                    Report New Hazard
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <Users className="w-4 h-4 mr-2" />
                    View Nearby Alerts
                  </Button>
                </>
              )}
              
              {(userRole === 'official' || userRole === 'analyst') && (
                <>
                  <Button className="w-full justify-start" variant="outline">
                    <Shield className="w-4 h-4 mr-2" />
                    Review Pending Reports
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    Manage Active Alerts
                  </Button>
                </>
              )}
              
              {userRole === 'analyst' && (
                <Button className="w-full justify-start" variant="outline">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Social Media Analytics
                </Button>
              )}
            </CardContent>
          </Card>

          {/* System Status */}
          <Card>
            <CardHeader>
              <CardTitle>System Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Monitoring System</span>
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-green-600">Online</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Alert Network</span>
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-green-600">Active</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Data Sync</span>
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-green-600">Real-time</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Hero Image */}
          <div className="hidden lg:block">
            <ImageWithFallback 
              src="https://images.unsplash.com/photo-1588268393007-068bc70a443d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbWVyZ2VuY3klMjByZXNwb25zZSUyMGRhc2hib2FyZHxlbnwxfHx8fDE3NTY1MzcyMzN8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
              alt="Emergency response dashboard"
              className="rounded-lg w-full h-40 object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
}