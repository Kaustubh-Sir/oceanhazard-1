import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Alert, AlertDescription } from './ui/alert';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Waves, Shield, Users, BarChart3, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

export function LoginPage() {
  const { signIn, signUp } = useAuth();
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    role: 'citizen'
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let result;
      if (isSignUp) {
        result = await signUp(formData.email, formData.password, formData.name, formData.role);
      } else {
        result = await signIn(formData.email, formData.password);
      }

      if (result.success) {
        toast.success(isSignUp ? 'Account created successfully!' : 'Welcome back!');
      } else {
        toast.error(result.error || 'Authentication failed');
      }
    } catch (error) {
      toast.error('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const roleIcons = {
    citizen: <Users className="w-4 h-4" />,
    official: <Shield className="w-4 h-4" />,
    analyst: <BarChart3 className="w-4 h-4" />
  };

  const roleDescriptions = {
    citizen: 'Report ocean hazards and stay informed about coastal safety',
    official: 'Manage alerts, verify reports, and coordinate emergency responses',
    analyst: 'Access advanced analytics, social media monitoring, and trend analysis'
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-cyan-600 to-teal-500 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-8 items-center">
        {/* Hero Section */}
        <div className="text-white space-y-6 text-center lg:text-left">
          <div className="flex items-center justify-center lg:justify-start space-x-3 mb-8">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
              <Waves className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold">Ocean Guard</h1>
          </div>
          
          <h2 className="text-4xl lg:text-5xl font-bold leading-tight">
            Unified Ocean Hazard
            <br />
            <span className="text-cyan-200">Monitoring Platform</span>
          </h2>
          
          <p className="text-xl text-blue-100 max-w-lg">
            Protecting coastal communities through collaborative reporting, 
            real-time monitoring, and data-driven insights.
          </p>

          <div className="hidden lg:block">
            <ImageWithFallback 
              src="https://images.unsplash.com/photo-1754615636175-d61daad4da9c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvY2VhbiUyMGNvYXN0YWwlMjBtb25pdG9yaW5nfGVufDF8fHx8MTc1NjU0MTI3N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
              alt="Ocean coastal monitoring"
              className="rounded-2xl shadow-2xl w-full h-64 object-cover"
            />
          </div>
        </div>

        {/* Authentication Form */}
        <div className="w-full max-w-md mx-auto">
          <Card className="shadow-2xl border-0 bg-white/95 backdrop-blur-sm">
            <CardHeader className="space-y-1 pb-6">
              <CardTitle className="text-2xl text-center">
                {isSignUp ? 'Join Ocean Guard' : 'Welcome Back'}
              </CardTitle>
              <CardDescription className="text-center">
                {isSignUp 
                  ? 'Create your account to start reporting and monitoring ocean hazards'
                  : 'Sign in to access your Ocean Guard dashboard'
                }
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {isSignUp && (
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      type="text"
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required={isSignUp}
                      className="h-11"
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    className="h-11"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      required
                      className="h-11 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-gray-500 hover:text-gray-700"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {isSignUp && (
                  <div className="space-y-2">
                    <Label htmlFor="role">Account Type</Label>
                    <Select value={formData.role} onValueChange={(value) => setFormData({ ...formData, role: value })}>
                      <SelectTrigger className="h-11">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="citizen">
                          <div className="flex items-center space-x-2">
                            {roleIcons.citizen}
                            <span>Citizen Reporter</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="official">
                          <div className="flex items-center space-x-2">
                            {roleIcons.official}
                            <span>Emergency Official</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="analyst">
                          <div className="flex items-center space-x-2">
                            {roleIcons.analyst}
                            <span>Data Analyst</span>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    
                    <Alert>
                      <AlertDescription className="text-sm">
                        {roleDescriptions[formData.role as keyof typeof roleDescriptions]}
                      </AlertDescription>
                    </Alert>
                  </div>
                )}

                <Button 
                  type="submit" 
                  className="w-full h-11 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
                  disabled={loading}
                >
                  {loading ? (
                    <div className="flex items-center space-x-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>{isSignUp ? 'Creating Account...' : 'Signing In...'}</span>
                    </div>
                  ) : (
                    isSignUp ? 'Create Account' : 'Sign In'
                  )}
                </Button>
              </form>
            </CardContent>

            <CardFooter className="justify-center">
              <p className="text-sm text-gray-600">
                {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
                <button
                  onClick={() => setIsSignUp(!isSignUp)}
                  className="text-blue-600 hover:text-blue-800 font-medium"
                >
                  {isSignUp ? 'Sign In' : 'Sign Up'}
                </button>
              </p>
            </CardFooter>
          </Card>

          {/* Demo Accounts */}
          <div className="mt-6 p-4 bg-white/10 backdrop-blur-sm rounded-lg border border-white/20">
            <h3 className="text-white font-medium mb-2">Demo Accounts:</h3>
            <div className="text-sm text-blue-100 space-y-1">
              <p>• Citizen: citizen@demo.com / demo123</p>
              <p>• Official: official@demo.com / demo123</p>
              <p>• Analyst: analyst@demo.com / demo123</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}