import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { Hono } from "npm:hono@4.6.10";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from './kv_store.tsx';

const app = new Hono();

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

// CORS configuration
app.use('*', cors({
  origin: '*',
  allowHeaders: ['*'],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
}));

app.use('*', logger(console.log));

// Initialize storage buckets
const initializeBuckets = async () => {
  const bucketNames = ['make-93283870-hazard-media', 'make-93283870-user-avatars'];
  
  for (const bucketName of bucketNames) {
    const { data: buckets } = await supabase.storage.listBuckets();
    const bucketExists = buckets?.some(bucket => bucket.name === bucketName);
    
    if (!bucketExists) {
      const { error } = await supabase.storage.createBucket(bucketName, {
        public: false,
        fileSizeLimit: 50 * 1024 * 1024, // 50MB
        allowedMimeTypes: ['image/*', 'video/*', 'audio/*']
      });
      
      if (error) {
        console.log(`Error creating bucket ${bucketName}:`, error);
      } else {
        console.log(`Successfully created bucket: ${bucketName}`);
      }
    }
  }
};

// Initialize buckets on startup
initializeBuckets();

// Authentication middleware
const requireAuth = async (c: any, next: any) => {
  const accessToken = c.req.header('Authorization')?.split(' ')[1];
  
  if (!accessToken) {
    return c.json({ error: 'Authorization token required' }, 401);
  }
  
  const { data: { user }, error } = await supabase.auth.getUser(accessToken);
  
  if (error || !user) {
    return c.json({ error: 'Invalid or expired token' }, 401);
  }
  
  c.set('user', user);
  await next();
};

// User Registration
app.post('/make-server-93283870/auth/signup', async (c) => {
  try {
    const { email, password, name, role = 'citizen' } = await c.req.json();
    
    if (!email || !password || !name) {
      return c.json({ error: 'Email, password, and name are required' }, 400);
    }
    
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { 
        name, 
        role,
        points: 0,
        verified: false
      },
      email_confirm: true // Auto-confirm since no email server configured
    });
    
    if (error) {
      console.log('User signup error:', error);
      return c.json({ error: error.message }, 400);
    }
    
    // Store additional user data in KV store
    await kv.set(`user:${data.user.id}`, {
      id: data.user.id,
      email,
      name,
      role,
      points: 0,
      verified: false,
      createdAt: new Date().toISOString()
    });
    
    return c.json({ 
      success: true, 
      user: data.user,
      message: 'User registered successfully'
    });
    
  } catch (error) {
    console.log('Signup server error:', error);
    return c.json({ error: 'Internal server error during signup' }, 500);
  }
});

// Submit Hazard Report
app.post('/make-server-93283870/reports', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const reportData = await c.req.json();
    
    const reportId = crypto.randomUUID();
    const report = {
      id: reportId,
      userId: user.id,
      userEmail: user.email,
      userName: user.user_metadata?.name || 'Anonymous',
      type: reportData.type,
      severity: reportData.severity,
      description: reportData.description,
      location: reportData.location,
      coordinates: reportData.coordinates,
      mediaUrls: reportData.mediaUrls || [],
      timestamp: new Date().toISOString(),
      status: 'pending',
      verified: false,
      tags: reportData.tags || [],
      contactInfo: reportData.contactInfo
    };
    
    await kv.set(`report:${reportId}`, report);
    await kv.set(`user_report:${user.id}:${reportId}`, reportId);
    
    // Award points for reporting
    const userData = await kv.get(`user:${user.id}`);
    if (userData) {
      userData.points = (userData.points || 0) + 10;
      await kv.set(`user:${user.id}`, userData);
    }
    
    console.log(`New hazard report submitted: ${reportId} by user ${user.id}`);
    return c.json({ success: true, reportId, report });
    
  } catch (error) {
    console.log('Error submitting hazard report:', error);
    return c.json({ error: 'Failed to submit hazard report' }, 500);
  }
});

// Get Hazard Reports
app.get('/make-server-93283870/reports', async (c) => {
  try {
    const { status, type, limit = '50', offset = '0' } = c.req.query();
    
    const allReports = await kv.getByPrefix('report:');
    let reports = allReports.map(item => item.value);
    
    // Apply filters
    if (status) {
      reports = reports.filter(report => report.status === status);
    }
    
    if (type) {
      reports = reports.filter(report => report.type === type);
    }
    
    // Sort by timestamp (newest first)
    reports.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    
    // Apply pagination
    const startIndex = parseInt(offset);
    const limitNum = parseInt(limit);
    const paginatedReports = reports.slice(startIndex, startIndex + limitNum);
    
    return c.json({ 
      reports: paginatedReports,
      total: reports.length,
      hasMore: startIndex + limitNum < reports.length
    });
    
  } catch (error) {
    console.log('Error fetching hazard reports:', error);
    return c.json({ error: 'Failed to fetch hazard reports' }, 500);
  }
});

// Update Report Status (Officials/Analysts only)
app.put('/make-server-93283870/reports/:id/status', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const reportId = c.req.param('id');
    const { status, verified, notes } = await c.req.json();
    
    // Check if user has permission (official or analyst)
    const userRole = user.user_metadata?.role;
    if (userRole !== 'official' && userRole !== 'analyst') {
      return c.json({ error: 'Insufficient permissions' }, 403);
    }
    
    const report = await kv.get(`report:${reportId}`);
    if (!report) {
      return c.json({ error: 'Report not found' }, 404);
    }
    
    const updatedReport = {
      ...report,
      status: status || report.status,
      verified: verified !== undefined ? verified : report.verified,
      notes: notes || report.notes,
      updatedAt: new Date().toISOString(),
      updatedBy: user.id
    };
    
    await kv.set(`report:${reportId}`, updatedReport);
    
    console.log(`Report ${reportId} status updated by ${user.id}`);
    return c.json({ success: true, report: updatedReport });
    
  } catch (error) {
    console.log('Error updating report status:', error);
    return c.json({ error: 'Failed to update report status' }, 500);
  }
});

// Get User Profile
app.get('/make-server-93283870/users/profile', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const userData = await kv.get(`user:${user.id}`);
    
    if (!userData) {
      return c.json({ error: 'User profile not found' }, 404);
    }
    
    // Get user's reports count
    const userReports = await kv.getByPrefix(`user_report:${user.id}:`);
    
    return c.json({
      ...userData,
      reportsCount: userReports.length,
      email: user.email
    });
    
  } catch (error) {
    console.log('Error fetching user profile:', error);
    return c.json({ error: 'Failed to fetch user profile' }, 500);
  }
});

// Upload Media File
app.post('/make-server-93283870/upload', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const formData = await c.req.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return c.json({ error: 'No file provided' }, 400);
    }
    
    const fileExt = file.name.split('.').pop();
    const fileName = `${crypto.randomUUID()}.${fileExt}`;
    const filePath = `${user.id}/${fileName}`;
    
    const { data, error } = await supabase.storage
      .from('make-93283870-hazard-media')
      .upload(filePath, file, {
        contentType: file.type,
        duplex: 'half'
      });
    
    if (error) {
      console.log('File upload error:', error);
      return c.json({ error: 'Failed to upload file' }, 500);
    }
    
    // Generate signed URL for private access
    const { data: urlData } = await supabase.storage
      .from('make-93283870-hazard-media')
      .createSignedUrl(filePath, 3600 * 24 * 7); // 7 days
    
    return c.json({ 
      success: true, 
      filePath: data.path,
      signedUrl: urlData?.signedUrl
    });
    
  } catch (error) {
    console.log('Upload server error:', error);
    return c.json({ error: 'Internal server error during upload' }, 500);
  }
});

// Social Media Analytics (Mock implementation)
app.get('/make-server-93283870/social-analytics', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const userRole = user.user_metadata?.role;
    
    if (userRole !== 'official' && userRole !== 'analyst') {
      return c.json({ error: 'Insufficient permissions' }, 403);
    }
    
    // Mock social media data (in production, this would integrate with real APIs)
    const mockData = {
      platforms: {
        twitter: {
          mentions: 245,
          sentiment: 0.3,
          trending: ['#OceanSafety', '#CoastalAlert', '#TsunamiWarning']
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
        { keyword: 'beach safety', count: 45, sentiment: 0.3 }
      ],
      alerts: [
        {
          id: 1,
          platform: 'Twitter',
          content: 'Multiple reports of unusual wave patterns near Mumbai coast',
          severity: 'medium',
          timestamp: new Date().toISOString()
        }
      ]
    };
    
    return c.json(mockData);
    
  } catch (error) {
    console.log('Error fetching social media analytics:', error);
    return c.json({ error: 'Failed to fetch social media analytics' }, 500);
  }
});

// Get Dashboard Statistics
app.get('/make-server-93283870/dashboard/stats', requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const allReports = await kv.getByPrefix('report:');
    const reports = allReports.map(item => item.value);
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayReports = reports.filter(report => 
      new Date(report.timestamp) >= today
    );
    
    const stats = {
      totalReports: reports.length,
      todayReports: todayReports.length,
      verifiedReports: reports.filter(r => r.verified).length,
      pendingReports: reports.filter(r => r.status === 'pending').length,
      activeAlerts: reports.filter(r => r.severity === 'high' && r.status === 'active').length,
      userRole: user.user_metadata?.role || 'citizen'
    };
    
    return c.json(stats);
    
  } catch (error) {
    console.log('Error fetching dashboard statistics:', error);
    return c.json({ error: 'Failed to fetch dashboard statistics' }, 500);
  }
});

// Leaderboard
app.get('/make-server-93283870/leaderboard', async (c) => {
  try {
    const allUsers = await kv.getByPrefix('user:');
    const users = allUsers.map(item => item.value)
      .sort((a, b) => (b.points || 0) - (a.points || 0))
      .slice(0, 10)
      .map(user => ({
        id: user.id,
        name: user.name,
        points: user.points || 0,
        role: user.role
      }));
    
    return c.json({ leaderboard: users });
    
  } catch (error) {
    console.log('Error fetching leaderboard:', error);
    return c.json({ error: 'Failed to fetch leaderboard' }, 500);
  }
});

console.log("Ocean Hazard Monitoring Server starting...");

Deno.serve(app.fetch);