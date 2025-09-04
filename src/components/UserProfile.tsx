import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Progress } from './ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Alert, AlertDescription } from './ui/alert';
import { projectId } from '../utils/supabase/info';
import { 
  User, 
  Award, 
  TrendingUp, 
  MapPin, 
  Calendar,
  Star,
  Trophy,
  Target,
  Activity,
  CheckCircle,
  Clock,
  FileText,
  Camera,
  Mail,
  Phone,
  Edit,
  Save,
  Crown,
  Medal,
  Zap
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  points: number;
  verified: boolean;
  createdAt: string;
  reportsCount: number;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  points: number;
  unlocked: boolean;
  progress?: number;
  maxProgress?: number;
}

interface UserReport {
  id: string;
  type: string;
  severity: string;
  status: string;
  verified: boolean;
  timestamp: string;
  location: string;
}

export function UserProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [userReports, setUserReports] = useState<UserReport[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState({
    name: '',
    phone: '',
    location: ''
  });

  useEffect(() => {
    loadProfile();
    loadUserReports();
    loadAchievements();
  }, []);

  const loadProfile = async () => {
    try {
      const token = await getAccessToken();
      if (!token) return;

      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-93283870/users/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setProfile(data);
        setEditData({
          name: data.name || '',
          phone: data.phone || '',
          location: data.location || ''
        });
      } else {
        throw new Error('Failed to fetch profile');
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      
      // Use mock data for demo
      const mockProfile: UserProfile = {
        id: user?.id || 'demo-user',
        name: user?.user_metadata?.name || 'Demo User',
        email: user?.email || 'demo@example.com',
        role: user?.user_metadata?.role || 'citizen',
        points: 150,
        verified: false,
        createdAt: '2024-01-01T00:00:00Z',
        reportsCount: 5
      };
      setProfile(mockProfile);
      setEditData({
        name: mockProfile.name,
        phone: '+91 98765 43210',
        location: 'Mumbai, Maharashtra'
      });
    } finally {
      setLoading(false);
    }
  };

  const getAccessToken = async () => {
    // This would normally get the access token from auth context
    return 'demo-token';
  };

  const loadUserReports = async () => {
    // Mock user reports for demo
    const mockReports: UserReport[] = [
      {
        id: 'report-1',
        type: 'high-tide',
        severity: 'medium',
        status: 'verified',
        verified: true,
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        location: 'Mumbai Coast'
      },
      {
        id: 'report-2',
        type: 'coastal-flooding',
        severity: 'high',
        status: 'active',
        verified: true,
        timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        location: 'Juhu Beach'
      },
      {
        id: 'report-3',
        type: 'rough-seas',
        severity: 'low',
        status: 'resolved',
        verified: false,
        timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        location: 'Marine Drive'
      }
    ];
    setUserReports(mockReports);
  };

  const loadAchievements = async () => {
    // Mock achievements for demo
    const mockAchievements: Achievement[] = [
      {
        id: 'first-report',
        title: 'First Reporter',
        description: 'Submit your first hazard report',
        icon: '🏆',
        points: 10,
        unlocked: true
      },
      {
        id: 'verified-reporter',
        title: 'Verified Reporter',
        description: 'Have 5 reports verified by officials',
        icon: '✅',
        points: 50,
        unlocked: true
      },
      {
        id: 'community-hero',
        title: 'Community Hero',
        description: 'Earn 100 points helping coastal safety',
        icon: '🦸',
        points: 100,
        unlocked: true
      },
      {
        id: 'emergency-responder',
        title: 'Emergency Responder',
        description: 'Report 3 high-severity hazards',
        icon: '🚨',
        points: 75,
        unlocked: false,
        progress: 1,
        maxProgress: 3
      },
      {
        id: 'coastal-guardian',
        title: 'Coastal Guardian',
        description: 'Submit reports for 30 consecutive days',
        icon: '🛡️',
        points: 200,
        unlocked: false,
        progress: 7,
        maxProgress: 30
      },
      {
        id: 'media-contributor',
        title: 'Media Contributor',
        description: 'Upload 10 photos/videos with reports',
        icon: '📸',
        points: 30,
        unlocked: false,
        progress: 3,
        maxProgress: 10
      }
    ];
    setAchievements(mockAchievements);
  };

  const saveProfile = async () => {
    try {
      setLoading(true);
      // Mock save for demo
      setProfile(prev => prev ? { ...prev, name: editData.name } : null);
      toast.success('Profile updated successfully');
      setEditing(false);
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const getNextLevel = (points: number) => {
    const levels = [
      { level: 1, threshold: 0, title: 'Newcomer' },
      { level: 2, threshold: 50, title: 'Reporter' },
      { level: 3, threshold: 100, title: 'Guardian' },
      { level: 4, threshold: 200, title: 'Hero' },
      { level: 5, threshold: 500, title: 'Legend' }
    ];

    const currentLevel = levels.reverse().find(l => points >= l.threshold) || levels[0];
    const nextLevel = levels.find(l => l.threshold > points);

    return {
      current: currentLevel,
      next: nextLevel,
      progress: nextLevel ? ((points - currentLevel.threshold) / (nextLevel.threshold - currentLevel.threshold)) * 100 : 100
    };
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
    return <Activity className="w-4 h-4 text-blue-500" />;
  };

  if (loading || !profile) {
    return (
      <div className="p-6 h-full flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  const levelInfo = getNextLevel(profile.points);

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">User Profile</h1>
        <p className="text-gray-600">Manage your account and track your contributions to ocean safety</p>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="profile">Profile & Stats</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
          <TabsTrigger value="reports">My Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Profile Card */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center space-x-2">
                    <User className="w-5 h-5" />
                    <span>Profile Information</span>
                  </CardTitle>
                  <Button
                    variant={editing ? "default" : "outline"}
                    size="sm"
                    onClick={editing ? saveProfile : () => setEditing(true)}
                  >
                    {editing ? (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Save Changes
                      </>
                    ) : (
                      <>
                        <Edit className="w-4 h-4 mr-2" />
                        Edit Profile
                      </>
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-4 mb-6">
                  <Avatar className="h-16 w-16">
                    <AvatarFallback className="bg-blue-100 text-blue-600 text-xl">
                      {profile.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-xl font-semibold">{profile.name}</h3>
                    <div className="flex items-center space-x-2">
                      <Badge variant="secondary" className="capitalize">
                        {profile.role}
                      </Badge>
                      {profile.verified && (
                        <Badge variant="default" className="bg-green-600">
                          ✓ Verified
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Full Name</Label>
                    {editing ? (
                      <Input
                        id="name"
                        value={editData.name}
                        onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                      />
                    ) : (
                      <p className="text-sm text-gray-600 mt-1">{profile.name}</p>
                    )}
                  </div>

                  <div>
                    <Label>Email Address</Label>
                    <p className="text-sm text-gray-600 mt-1">{profile.email}</p>
                  </div>

                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    {editing ? (
                      <Input
                        id="phone"
                        value={editData.phone}
                        onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                      />
                    ) : (
                      <p className="text-sm text-gray-600 mt-1">{editData.phone || 'Not provided'}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="location">Location</Label>
                    {editing ? (
                      <Input
                        id="location"
                        value={editData.location}
                        onChange={(e) => setEditData({ ...editData, location: e.target.value })}
                      />
                    ) : (
                      <p className="text-sm text-gray-600 mt-1">{editData.location || 'Not provided'}</p>
                    )}
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <div className="flex items-center space-x-1">
                      <Calendar className="w-4 h-4" />
                      <span>Joined {new Date(profile.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <FileText className="w-4 h-4" />
                      <span>{profile.reportsCount} reports submitted</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Level & Points Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Trophy className="w-5 h-5" />
                  <span>Level & Progress</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600 mb-1">{profile.points}</div>
                  <p className="text-sm text-gray-600">Total Points</p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">
                      Level {levelInfo.current.level}: {levelInfo.current.title}
                    </span>
                    {levelInfo.next && (
                      <span className="text-xs text-gray-500">
                        {levelInfo.next.threshold - profile.points} to next level
                      </span>
                    )}
                  </div>
                  <Progress value={levelInfo.progress} className="h-2" />
                  {levelInfo.next && (
                    <p className="text-xs text-gray-500 text-center">
                      Next: Level {levelInfo.next.level} - {levelInfo.next.title}
                    </p>
                  )}
                </div>

                <div className="pt-4 border-t space-y-3">
                  <h4 className="font-medium text-sm">Quick Stats</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Reports Verified</span>
                      <span className="font-medium">
                        {userReports.filter(r => r.verified).length}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>High Priority Reports</span>
                      <span className="font-medium">
                        {userReports.filter(r => r.severity === 'high').length}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Active Alerts</span>
                      <span className="font-medium">
                        {userReports.filter(r => r.status === 'active').length}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Leaderboard Preview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Crown className="w-5 h-5" />
                <span>Community Leaderboard</span>
              </CardTitle>
              <CardDescription>
                See how you rank among other ocean safety contributors
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { rank: 1, name: 'Marine Guardian', points: 850, isUser: false },
                  { rank: 2, name: 'Coastal Hero', points: 720, isUser: false },
                  { rank: 3, name: profile.name, points: profile.points, isUser: true },
                  { rank: 4, name: 'Wave Watcher', points: 140, isUser: false },
                  { rank: 5, name: 'Beach Patrol', points: 125, isUser: false }
                ].map((entry) => (
                  <div 
                    key={entry.rank} 
                    className={`flex items-center justify-between p-2 rounded ${
                      entry.isUser ? 'bg-blue-50 border border-blue-200' : ''
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        entry.rank === 1 ? 'bg-yellow-400 text-white' :
                        entry.rank === 2 ? 'bg-gray-400 text-white' :
                        entry.rank === 3 ? 'bg-orange-400 text-white' :
                        'bg-gray-200 text-gray-600'
                      }`}>
                        {entry.rank}
                      </div>
                      <span className={`font-medium ${entry.isUser ? 'text-blue-600' : ''}`}>
                        {entry.name}
                      </span>
                      {entry.isUser && <Badge variant="secondary">You</Badge>}
                    </div>
                    <div className="flex items-center space-x-1">
                      <Star className="w-4 h-4 text-yellow-500" />
                      <span className="font-medium">{entry.points}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="achievements" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Award className="w-5 h-5" />
                <span>Achievements</span>
              </CardTitle>
              <CardDescription>
                Unlock rewards by contributing to coastal safety and ocean hazard reporting
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {achievements.map((achievement) => (
                  <div 
                    key={achievement.id}
                    className={`p-4 rounded-lg border-2 ${
                      achievement.unlocked 
                        ? 'bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200' 
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div className="text-center mb-3">
                      <div className={`text-3xl mb-2 ${achievement.unlocked ? '' : 'grayscale'}`}>
                        {achievement.icon}
                      </div>
                      <h3 className={`font-semibold ${achievement.unlocked ? 'text-yellow-800' : 'text-gray-600'}`}>
                        {achievement.title}
                      </h3>
                      <p className="text-xs text-gray-600 mt-1">{achievement.description}</p>
                    </div>

                    {achievement.progress !== undefined && achievement.maxProgress && (
                      <div className="mb-3">
                        <div className="flex justify-between text-xs text-gray-600 mb-1">
                          <span>Progress</span>
                          <span>{achievement.progress}/{achievement.maxProgress}</span>
                        </div>
                        <Progress 
                          value={(achievement.progress / achievement.maxProgress) * 100} 
                          className="h-2" 
                        />
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <Badge 
                        variant={achievement.unlocked ? "default" : "secondary"}
                        className={achievement.unlocked ? "bg-yellow-600" : ""}
                      >
                        {achievement.unlocked ? 'Unlocked' : 'Locked'}
                      </Badge>
                      <div className="flex items-center space-x-1 text-sm">
                        <Zap className="w-3 h-3 text-blue-500" />
                        <span>{achievement.points} pts</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="w-5 h-5" />
                <span>My Reports</span>
              </CardTitle>
              <CardDescription>
                Track all your submitted hazard reports and their status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {userReports.length > 0 ? (
                  userReports.map((report) => (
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

                          <div className="flex items-center space-x-4 text-xs text-gray-500">
                            <div className="flex items-center space-x-1">
                              <MapPin className="w-3 h-3" />
                              <span>{report.location}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Calendar className="w-3 h-3" />
                              <span>{new Date(report.timestamp).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>

                        <div className="text-right text-xs text-gray-500">
                          <div className="mb-1">Report ID:</div>
                          <div className="font-mono">{report.id}</div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>No reports submitted yet</p>
                    <p className="text-sm mt-1">Start reporting hazards to track them here</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}