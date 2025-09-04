import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Alert, AlertDescription } from './ui/alert';
import { Progress } from './ui/progress';
import { projectId } from '../utils/supabase/info';
import { 
  TrendingUp, 
  TrendingDown,
  MessageCircle, 
  Share2, 
  Eye, 
  Heart,
  RefreshCw,
  Filter,
  Calendar,
  Search,
  AlertTriangle,
  Twitter,
  Facebook,
  Youtube,
  BarChart3,
  Activity,
  Globe
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface SocialAnalyticsData {
  platforms: {
    twitter: {
      mentions: number;
      sentiment: number;
      trending: string[];
    };
    facebook: {
      posts: number;
      engagement: number;
      sentiment: number;
    };
    youtube: {
      videos: number;
      views: number;
      sentiment: number;
    };
  };
  trends: Array<{
    keyword: string;
    count: number;
    sentiment: number;
  }>;
  alerts: Array<{
    id: number;
    platform: string;
    content: string;
    severity: string;
    timestamp: string;
  }>;
}

interface SocialPost {
  id: string;
  platform: string;
  content: string;
  author: string;
  timestamp: string;
  engagement: {
    likes: number;
    shares: number;
    comments: number;
  };
  sentiment: 'positive' | 'negative' | 'neutral';
  location?: string;
  hashtags: string[];
}

export function SocialAnalytics() {
  const { user, getAccessToken } = useAuth();
  const [analyticsData, setAnalyticsData] = useState<SocialAnalyticsData | null>(null);
  const [recentPosts, setRecentPosts] = useState<SocialPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [timeRange, setTimeRange] = useState('24h');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState('all');

  useEffect(() => {
    loadAnalyticsData();
    generateMockPosts();
  }, [timeRange, selectedPlatform]);

  const loadAnalyticsData = async () => {
    try {
      // Always use mock data for demo to avoid fetch errors
      setAnalyticsData(generateMockAnalytics());
    } catch (error) {
      console.error('Error loading analytics data:', error);
      // Use mock data for demonstration
      setAnalyticsData(generateMockAnalytics());
    } finally {
      setLoading(false);
    }
  };

  const generateMockAnalytics = (): SocialAnalyticsData => ({
    platforms: {
      twitter: {
        mentions: 245,
        sentiment: 0.3,
        trending: ['#OceanSafety', '#CoastalAlert', '#TsunamiWarning', '#BeachSafety', '#MarineLife']
      },
      facebook: {
        posts: 156,
        engagement: 1200,
        sentiment: 0.1
      },
      youtube: {
        videos: 23,
        views: 45000,
        sentiment: 0.2
      }
    },
    trends: [
      { keyword: 'coastal flooding', count: 89, sentiment: -0.4 },
      { keyword: 'high tide warning', count: 67, sentiment: -0.2 },
      { keyword: 'beach safety', count: 45, sentiment: 0.3 },
      { keyword: 'tsunami alert', count: 34, sentiment: -0.7 },
      { keyword: 'marine rescue', count: 28, sentiment: 0.1 },
      { keyword: 'ocean pollution', count: 23, sentiment: -0.5 }
    ],
    alerts: [
      {
        id: 1,
        platform: 'Twitter',
        content: 'Multiple reports of unusual wave patterns near Mumbai coast #OceanAlert',
        severity: 'medium',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 2,
        platform: 'Facebook',
        content: 'Local fishermen reporting strong currents affecting boat operations',
        severity: 'low',
        timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 3,
        platform: 'YouTube',
        content: 'Emergency response video gaining traction - tsunami preparedness',
        severity: 'high',
        timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString()
      }
    ]
  });

  const generateMockPosts = () => {
    const platforms = ['Twitter', 'Facebook', 'Instagram', 'YouTube'];
    const sentiments: ('positive' | 'negative' | 'neutral')[] = ['positive', 'negative', 'neutral'];
    const hashtags = ['#OceanSafety', '#CoastalAlert', '#BeachLife', '#MarineRescue', '#TsunamiPrep'];
    
    const posts: SocialPost[] = Array.from({ length: 15 }, (_, i) => ({
      id: `post-${i}`,
      platform: platforms[Math.floor(Math.random() * platforms.length)],
      content: `Mock social media post about ocean conditions and coastal safety #${i + 1}`,
      author: `User${i + 1}`,
      timestamp: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000).toISOString(),
      engagement: {
        likes: Math.floor(Math.random() * 100),
        shares: Math.floor(Math.random() * 50),
        comments: Math.floor(Math.random() * 20)
      },
      sentiment: sentiments[Math.floor(Math.random() * sentiments.length)],
      location: Math.random() > 0.5 ? 'Mumbai, India' : undefined,
      hashtags: hashtags.slice(0, Math.floor(Math.random() * 3) + 1)
    }));
    
    setRecentPosts(posts);
  };

  const refreshData = async () => {
    setRefreshing(true);
    await loadAnalyticsData();
    generateMockPosts();
    setRefreshing(false);
    toast.success('Data refreshed successfully');
  };

  const getSentimentColor = (sentiment: number) => {
    if (sentiment > 0.2) return 'text-green-600';
    if (sentiment < -0.2) return 'text-red-600';
    return 'text-yellow-600';
  };

  const getSentimentLabel = (sentiment: number) => {
    if (sentiment > 0.2) return 'Positive';
    if (sentiment < -0.2) return 'Negative';
    return 'Neutral';
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'twitter':
        return <Twitter className="w-4 h-4" />;
      case 'facebook':
        return <Facebook className="w-4 h-4" />;
      case 'youtube':
        return <Youtube className="w-4 h-4" />;
      default:
        return <Globe className="w-4 h-4" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'high':
        return 'border-l-red-500 bg-red-50';
      case 'medium':
        return 'border-l-yellow-500 bg-yellow-50';
      case 'low':
        return 'border-l-green-500 bg-green-50';
      default:
        return 'border-l-gray-500 bg-gray-50';
    }
  };

  if (loading) {
    return (
      <div className="p-6 h-full flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading social media analytics...</p>
        </div>
      </div>
    );
  }

  const userRole = user?.user_metadata?.role;
  
  if (userRole !== 'official' && userRole !== 'analyst') {
    return (
      <div className="p-6">
        <Alert>
          <AlertTriangle className="w-4 h-4" />
          <AlertDescription>
            Access denied. Social media analytics are only available to officials and analysts.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Social Media Analytics</h1>
          <p className="text-gray-600 mt-1">Real-time monitoring of ocean hazard discussions and trends</p>
        </div>
        <div className="flex items-center space-x-3">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1h">Last Hour</SelectItem>
              <SelectItem value="24h">Last 24h</SelectItem>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={refreshData} disabled={refreshing}>
            <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Platform Overview */}
      {analyticsData && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-blue-800">Twitter</CardTitle>
              <Twitter className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-900">{analyticsData.platforms.twitter.mentions}</div>
              <p className="text-xs text-blue-700 mt-1">Mentions in {timeRange}</p>
              <div className="mt-2">
                <span className={`text-sm font-medium ${getSentimentColor(analyticsData.platforms.twitter.sentiment)}`}>
                  {getSentimentLabel(analyticsData.platforms.twitter.sentiment)} Sentiment
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-purple-800">Facebook</CardTitle>
              <Facebook className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-900">{analyticsData.platforms.facebook.posts}</div>
              <p className="text-xs text-purple-700 mt-1">Posts in {timeRange}</p>
              <div className="mt-2">
                <span className={`text-sm font-medium ${getSentimentColor(analyticsData.platforms.facebook.sentiment)}`}>
                  {getSentimentLabel(analyticsData.platforms.facebook.sentiment)} Sentiment
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-red-800">YouTube</CardTitle>
              <Youtube className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-900">{analyticsData.platforms.youtube.videos}</div>
              <p className="text-xs text-red-700 mt-1">Videos in {timeRange}</p>
              <div className="mt-2">
                <span className={`text-sm font-medium ${getSentimentColor(analyticsData.platforms.youtube.sentiment)}`}>
                  {getSentimentLabel(analyticsData.platforms.youtube.sentiment)} Sentiment
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trending Keywords */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5" />
              <span>Trending Keywords</span>
            </CardTitle>
            <CardDescription>
              Most mentioned ocean-related keywords with sentiment analysis
            </CardDescription>
          </CardHeader>
          <CardContent>
            {analyticsData?.trends && (
              <div className="space-y-4">
                {analyticsData.trends.map((trend, index) => (
                  <div key={trend.keyword} className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium text-gray-900">{trend.keyword}</span>
                        <Badge variant="outline" className="text-xs">
                          {trend.count} mentions
                        </Badge>
                      </div>
                      <div className="flex items-center mt-1">
                        <div className="w-24 bg-gray-200 rounded-full h-2 mr-2">
                          <div 
                            className={`h-2 rounded-full ${
                              trend.sentiment > 0 ? 'bg-green-500' : 
                              trend.sentiment < -0.3 ? 'bg-red-500' : 'bg-yellow-500'
                            }`}
                            style={{ width: `${Math.abs(trend.sentiment) * 100}%` }}
                          ></div>
                        </div>
                        <span className={`text-xs font-medium ${getSentimentColor(trend.sentiment)}`}>
                          {getSentimentLabel(trend.sentiment)}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center">
                      {trend.sentiment > 0 ? (
                        <TrendingUp className="w-4 h-4 text-green-500" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-red-500" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* AI-Generated Alerts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5" />
              <span>AI-Generated Alerts</span>
            </CardTitle>
            <CardDescription>
              Automated alerts based on social media monitoring
            </CardDescription>
          </CardHeader>
          <CardContent>
            {analyticsData?.alerts && (
              <div className="space-y-3">
                {analyticsData.alerts.map((alert) => (
                  <div 
                    key={alert.id} 
                    className={`p-3 rounded-lg border-l-4 ${getSeverityColor(alert.severity)}`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        {getPlatformIcon(alert.platform)}
                        <span className="font-medium text-sm">{alert.platform}</span>
                        <Badge 
                          variant={alert.severity === 'high' ? 'destructive' : 
                                  alert.severity === 'medium' ? 'default' : 'secondary'}
                          className="text-xs"
                        >
                          {alert.severity}
                        </Badge>
                      </div>
                      <span className="text-xs text-gray-500">
                        {new Date(alert.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700">{alert.content}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Posts */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="w-5 h-5" />
                <span>Recent Social Media Posts</span>
              </CardTitle>
              <CardDescription>
                Latest posts related to ocean hazards and coastal safety
              </CardDescription>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search posts..."
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  className="pl-9 w-48"
                />
              </div>
              
              <Select value={selectedPlatform} onValueChange={setSelectedPlatform}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Platforms</SelectItem>
                  <SelectItem value="twitter">Twitter</SelectItem>
                  <SelectItem value="facebook">Facebook</SelectItem>
                  <SelectItem value="instagram">Instagram</SelectItem>
                  <SelectItem value="youtube">YouTube</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentPosts
              .filter(post => 
                (selectedPlatform === 'all' || post.platform.toLowerCase() === selectedPlatform) &&
                (searchKeyword === '' || post.content.toLowerCase().includes(searchKeyword.toLowerCase()))
              )
              .slice(0, 10)
              .map((post) => (
                <div key={post.id} className="p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      {getPlatformIcon(post.platform)}
                      <span className="font-medium text-sm">{post.platform}</span>
                      <span className="text-sm text-gray-600">@{post.author}</span>
                      <Badge 
                        variant={post.sentiment === 'positive' ? 'secondary' : 
                                post.sentiment === 'negative' ? 'destructive' : 'outline'}
                        className="text-xs"
                      >
                        {post.sentiment}
                      </Badge>
                    </div>
                    <span className="text-xs text-gray-500">
                      {new Date(post.timestamp).toLocaleString()}
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-700 mb-3">{post.content}</p>
                  
                  {post.hashtags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {post.hashtags.map(tag => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Heart className="w-3 h-3" />
                        <span>{post.engagement.likes}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Share2 className="w-3 h-3" />
                        <span>{post.engagement.shares}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <MessageCircle className="w-3 h-3" />
                        <span>{post.engagement.comments}</span>
                      </div>
                    </div>
                    {post.location && (
                      <div className="flex items-center space-x-1 text-xs text-gray-500">
                        <MapPin className="w-3 h-3" />
                        <span>{post.location}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))
            }
          </div>
        </CardContent>
      </Card>
    </div>
  );
}