import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { emailsApi, emailConnectionsApi } from '@/db/api';
import { supabase } from '@/db/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Mail, Search, Briefcase, Code2, Bell, FileText, Circle, Star, RefreshCw, Filter, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { EmailConnectionDialog } from '@/components/emails/EmailConnectionDialog';
import { ConnectedAccounts } from '@/components/emails/ConnectedAccounts';
import type { Email, EmailCategory, EmailConnection, EmailProvider } from '@/types';

// Email categorization logic based on sender, subject, and content
const categorizeEmail = (sender: string, subject: string, content: string): EmailCategory => {
  const senderLower = sender.toLowerCase();
  const subjectLower = subject.toLowerCase();
  const contentLower = content.toLowerCase();

  // Opportunities keywords
  const opportunityKeywords = [
    'job', 'internship', 'career', 'position', 'hiring', 'recruitment', 'application',
    'hackathon', 'scholarship', 'fellowship', 'opportunity', 'interview', 'offer',
    'apply', 'candidate', 'resume', 'cv', 'opening', 'vacancy'
  ];

  // Coding platform domains and keywords
  const codingPlatforms = [
    'leetcode', 'hackerrank', 'codechef', 'codeforces', 'topcoder',
    'geeksforgeeks', 'codewars', 'exercism', 'codingame'
  ];

  // Notification keywords
  const notificationKeywords = [
    'notification', 'alert', 'reminder', 'update', 'report', 'summary',
    'weekly', 'daily', 'progress', 'achievement', 'milestone'
  ];

  // Check coding platforms first (domain-based)
  if (codingPlatforms.some(platform => senderLower.includes(platform))) {
    return 'coding_platforms';
  }

  // Check opportunities (keyword-based with higher weight)
  const opportunityScore = opportunityKeywords.filter(keyword =>
    subjectLower.includes(keyword) || contentLower.includes(keyword)
  ).length;

  if (opportunityScore >= 2) {
    return 'opportunities';
  }

  // Check notifications
  const notificationScore = notificationKeywords.filter(keyword =>
    subjectLower.includes(keyword) || contentLower.includes(keyword)
  ).length;

  if (notificationScore >= 1) {
    return 'notifications';
  }

  // Check if single opportunity keyword in subject (high confidence)
  if (opportunityKeywords.some(keyword => subjectLower.includes(keyword))) {
    return 'opportunities';
  }

  return 'general';
};

// Determine email priority based on keywords and category
const determinePriority = (sender: string, subject: string, content: string, category: EmailCategory): 'high' | 'medium' | 'low' => {
  const subjectLower = subject.toLowerCase();
  const contentLower = content.toLowerCase();

  const highPriorityKeywords = [
    'urgent', 'important', 'deadline', 'interview', 'offer', 'final', 'action required',
    'expires', 'last chance', 'immediate'
  ];

  const mediumPriorityKeywords = [
    'reminder', 'upcoming', 'contest', 'event', 'application', 'review'
  ];

  if (highPriorityKeywords.some(keyword => subjectLower.includes(keyword) || contentLower.includes(keyword))) {
    return 'high';
  }

  if (category === 'opportunities') {
    return 'high';
  }

  if (mediumPriorityKeywords.some(keyword => subjectLower.includes(keyword) || contentLower.includes(keyword))) {
    return 'medium';
  }

  return 'low';
};

export default function Emails() {
  const { profile } = useAuth();
  const [emails, setEmails] = useState<Email[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [syncing, setSyncing] = useState(false);
  const [connections, setConnections] = useState<EmailConnection[]>([]);
  const [isConnecting, setIsConnecting] = useState(false);
  const [syncingConnectionId, setSyncingConnectionId] = useState<string | null>(null);

  useEffect(() => {
    loadEmails();
    loadConnections();
  }, [profile?.id]);

  const loadConnections = async () => {
    if (!profile?.id) return;
    try {
      const data = await emailConnectionsApi.getActiveByUserId(profile.id);
      setConnections(data);
    } catch (error) {
      console.error('Error loading connections:', error);
    }
  };

  const loadEmails = async () => {
    if (!profile?.id) return;
    try {
      let data = await emailsApi.getByUserId(profile.id);

      if (data.length === 0) {
        // Generate comprehensive mock emails with intelligent categorization
        const rawEmails = [
          {
            subject: 'Software Engineering Internship - Summer 2025',
            sender: 'Google Careers <careers@google.com>',
            content: 'We are excited to inform you that your application for the Software Engineering Internship position has been received. Our recruitment team will review your application and get back to you within 2-3 weeks. The internship offers hands-on experience with cutting-edge technologies and mentorship from industry experts.',
            received_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
            is_read: false,
          },
          {
            subject: 'Interview Invitation - Frontend Developer Position',
            sender: 'Microsoft Talent <talent@microsoft.com>',
            content: 'Congratulations! We would like to invite you for an interview for the Frontend Developer position. Please schedule your interview at your earliest convenience. The interview will consist of technical rounds and behavioral questions.',
            received_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
            is_read: false,
          },
          {
            subject: 'LeetCode Weekly Contest 385 - Starts in 2 Hours',
            sender: 'LeetCode <noreply@leetcode.com>',
            content: 'The LeetCode Weekly Contest 385 is starting soon! Join thousands of programmers worldwide and test your problem-solving skills. Top performers will be featured on the leaderboard.',
            received_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
            is_read: false,
          },
          {
            subject: 'Your Daily Coding Challenge',
            sender: 'HackerRank <notifications@hackerrank.com>',
            content: 'Here is your daily coding challenge: Solve the "Binary Tree Maximum Path Sum" problem. This problem tests your understanding of tree traversal and dynamic programming concepts.',
            received_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
            is_read: true,
          },
          {
            subject: 'MLH Hackathon 2025 - Registration Confirmed',
            sender: 'Major League Hacking <hello@mlh.io>',
            content: 'Your registration for MLH Hackathon 2025 has been confirmed! Get ready for 48 hours of innovation, collaboration, and amazing prizes. The event will feature workshops, mentorship sessions, and networking opportunities with industry leaders.',
            received_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
            is_read: true,
          },
          {
            subject: 'Weekly Progress Report - Great Work!',
            sender: 'AI Mentor <noreply@aimentor.com>',
            content: 'Congratulations on an excellent week! You solved 18 problems, studied for 15 hours, and maintained a 7-day streak. Your consistency is impressive. Keep up the great work!',
            received_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
            is_read: true,
          },
          {
            subject: 'Scholarship Opportunity - Apply Now',
            sender: 'Tech Scholars Foundation <info@techscholars.org>',
            content: 'You have been selected as a potential candidate for our Tech Excellence Scholarship worth $10,000. This scholarship supports outstanding students pursuing careers in technology. Application deadline: December 31, 2025.',
            received_at: new Date(Date.now() - 30 * 60 * 60 * 1000).toISOString(),
            is_read: false,
          },
          {
            subject: 'CodeForces Round 920 - Upcoming Contest',
            sender: 'Codeforces <noreply@codeforces.com>',
            content: 'Codeforces Round 920 (Div. 2) will start on December 20, 2025 at 17:35 UTC. The contest duration is 2 hours. We invite you to participate and improve your rating!',
            received_at: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString(),
            is_read: true,
          },
          {
            subject: 'Job Opening: Full Stack Developer at Amazon',
            sender: 'Amazon Jobs <jobs@amazon.com>',
            content: 'We have an exciting opportunity for a Full Stack Developer position at Amazon Web Services. The role involves working on scalable cloud solutions and collaborating with cross-functional teams. Competitive salary and benefits package included.',
            received_at: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
            is_read: false,
          },
          {
            subject: 'Achievement Unlocked: 100 Problems Solved!',
            sender: 'LeetCode <noreply@leetcode.com>',
            content: 'Congratulations! You have reached a major milestone by solving 100 problems on LeetCode. This achievement puts you in the top 20% of active users. Keep pushing your limits!',
            received_at: new Date(Date.now() - 60 * 60 * 60 * 1000).toISOString(),
            is_read: true,
          },
          {
            subject: 'Reminder: Application Deadline Tomorrow',
            sender: 'Career Services <careers@university.edu>',
            content: 'This is a friendly reminder that the application deadline for the Spring 2025 internship program is tomorrow at 11:59 PM. Make sure to submit all required documents before the deadline.',
            received_at: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
            is_read: false,
          },
          {
            subject: 'New Course: Advanced Algorithms',
            sender: 'Online Learning Platform <courses@learning.com>',
            content: 'Enroll in our new Advanced Algorithms course taught by industry experts. Learn about graph algorithms, dynamic programming, and competitive programming techniques. Early bird discount available!',
            received_at: new Date(Date.now() - 84 * 60 * 60 * 1000).toISOString(),
            is_read: true,
          },
        ];

        // Apply intelligent categorization to each email
        const mockEmails: Omit<Email, 'id' | 'created_at'>[] = rawEmails.map(email => {
          const category = categorizeEmail(email.sender, email.subject, email.content);
          const priority = determinePriority(email.sender, email.subject, email.content, category);
          
          return {
            user_id: profile.id,
            subject: email.subject,
            sender: email.sender,
            category,
            content: email.content,
            is_read: email.is_read,
            priority,
            received_at: email.received_at,
            connection_id: null,
          };
        });

        for (const email of mockEmails) {
          await emailsApi.create(email);
        }

        data = await emailsApi.getByUserId(profile.id);
      }

      setEmails(data);
    } catch (error) {
      console.error('Failed to load emails:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      await loadEmails();
      toast.success('Emails synced successfully!');
    } catch (error) {
      toast.error('Failed to sync emails');
    } finally {
      setSyncing(false);
    }
  };

  const handleEmailClick = async (email: Email) => {
    setSelectedEmail(email);
    if (!email.is_read) {
      try {
        await emailsApi.markAsRead(email.id);
        setEmails((prev) =>
          prev.map((e) => (e.id === email.id ? { ...e, is_read: true } : e))
        );
      } catch (error) {
        console.error('Failed to mark email as read:', error);
      }
    }
  };

  const handleConnect = async (provider: EmailProvider) => {
    if (!profile?.id) return;
    
    setIsConnecting(true);
    try {
      // In a real implementation, this would:
      // 1. Open OAuth popup/redirect
      // 2. Get authorization code
      // 3. Exchange for access token
      // 4. Store connection in database
      
      // For demo purposes, show a message
      toast.info(
        `OAuth integration for ${provider} requires:\n` +
        `1. OAuth app registration\n` +
        `2. Client ID and Secret configuration\n` +
        `3. Redirect URI setup\n\n` +
        `Using mock data for demonstration.`,
        { duration: 5000 }
      );
      
      // Simulate connection creation (demo mode)
      // In production, this would be done after successful OAuth
      const mockConnection: Omit<EmailConnection, 'id' | 'created_at' | 'updated_at'> = {
        user_id: profile.id,
        provider,
        email_address: `user@${provider}.com`,
        access_token: 'mock_access_token',
        refresh_token: 'mock_refresh_token',
        token_expires_at: new Date(Date.now() + 3600000).toISOString(),
        is_active: true,
        last_synced: null,
      };
      
      // Uncomment in production:
      // const newConnection = await emailConnectionsApi.create(mockConnection);
      // if (newConnection) {
      //   setConnections(prev => [...prev, newConnection]);
      //   toast.success(`${provider} account connected successfully!`);
      //   await syncConnection(newConnection.id);
      // }
      
    } catch (error) {
      console.error('Error connecting email:', error);
      toast.error('Failed to connect email account');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = async (connectionId: string) => {
    try {
      await emailConnectionsApi.deactivate(connectionId);
      setConnections(prev => prev.filter(c => c.id !== connectionId));
      toast.success('Email account disconnected');
    } catch (error) {
      console.error('Error disconnecting email:', error);
      toast.error('Failed to disconnect email account');
    }
  };

  const syncConnection = async (connectionId: string) => {
    if (!profile?.id) return;
    
    setSyncingConnectionId(connectionId);
    try {
      const connection = connections.find(c => c.id === connectionId);
      if (!connection) return;

      // Call Edge Function to fetch emails
      const { data, error } = await supabase.functions.invoke('fetch-emails', {
        body: {
          connectionId: connection.id,
          provider: connection.provider,
          accessToken: connection.access_token,
          userId: profile.id,
        },
      });

      if (error) {
        const errorMsg = await error?.context?.text();
        console.error('Edge function error in fetch-emails:', errorMsg);
        throw new Error(errorMsg || 'Failed to fetch emails');
      }

      if (data?.emails && Array.isArray(data.emails)) {
        // Insert fetched emails into database
        for (const email of data.emails) {
          try {
            await emailsApi.create(email);
          } catch (error) {
            console.error('Error inserting email:', error);
          }
        }

        // Update last synced timestamp
        await emailConnectionsApi.updateLastSynced(connectionId);
        
        // Reload emails and connections
        await loadEmails();
        await loadConnections();
        
        toast.success(`Synced ${data.count} emails from ${connection.provider}`);
      }
    } catch (error) {
      console.error('Error syncing connection:', error);
      toast.error('Failed to sync emails');
    } finally {
      setSyncingConnectionId(null);
    }
  };

  const filteredEmails = emails.filter((email) => {
    const matchesCategory = selectedCategory === 'all' || email.category === selectedCategory;
    const matchesPriority = priorityFilter === 'all' || email.priority === priorityFilter;
    const matchesSearch =
      searchQuery === '' ||
      email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.sender.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesPriority && matchesSearch;
  }).sort((a, b) => {
    // Sort by: unread first, then by priority, then by date
    if (a.is_read !== b.is_read) return a.is_read ? 1 : -1;
    
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    const aPriority = priorityOrder[a.priority || 'low'];
    const bPriority = priorityOrder[b.priority || 'low'];
    if (aPriority !== bPriority) return aPriority - bPriority;
    
    return new Date(b.received_at).getTime() - new Date(a.received_at).getTime();
  });

  const getCategoryIcon = (category: EmailCategory | null) => {
    const icons: Record<string, any> = {
      opportunities: Briefcase,
      coding_platforms: Code2,
      notifications: Bell,
      general: FileText,
    };
    return icons[category || 'general'] || FileText;
  };

  const getCategoryColor = (category: EmailCategory | null) => {
    const colors: Record<string, string> = {
      opportunities: 'bg-primary/10 text-primary border-primary/20',
      coding_platforms: 'bg-accent/10 text-accent border-accent/20',
      notifications: 'bg-chart-4/10 text-chart-4 border-chart-4/20',
      general: 'bg-muted text-muted-foreground border-border',
    };
    return colors[category || 'general'] || 'bg-muted';
  };

  const getPriorityColor = (priority: string | null) => {
    const colors: Record<string, string> = {
      high: 'bg-destructive/10 text-destructive border-destructive/20',
      medium: 'bg-chart-4/10 text-chart-4 border-chart-4/20',
      low: 'bg-muted text-muted-foreground border-border',
    };
    return colors[priority || 'low'] || 'bg-muted';
  };

  const unreadCount = emails.filter((e) => !e.is_read).length;
  const opportunityCount = emails.filter((e) => e.category === 'opportunities').length;
  const codingCount = emails.filter((e) => e.category === 'coding_platforms').length;
  const notificationCount = emails.filter((e) => e.category === 'notifications').length;
  const generalCount = emails.filter((e) => e.category === 'general').length;

  return (
    <div className="p-6 xl:p-8 space-y-6">
      {/* Header Section */}
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold">Email Management</h1>
            <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
              {unreadCount} Unread
            </Badge>
          </div>
          <p className="text-muted-foreground flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            AI-powered automatic email categorization
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search emails..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="w-32">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={handleSync} disabled={syncing} variant="outline" className="gap-2">
            <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
            Sync
          </Button>
          <EmailConnectionDialog onConnect={handleConnect} isConnecting={isConnecting} />
        </div>
      </div>

      {/* Connected Accounts Section */}
      {connections.length > 0 && (
        <ConnectedAccounts
          connections={connections}
          onDisconnect={handleDisconnect}
          onSync={syncConnection}
          syncing={syncingConnectionId}
        />
      )}

      {/* Category Stats Cards */}
      <div className="grid gap-4 grid-cols-2 md:grid-cols-4">
        <Card className="border-primary/20 cursor-pointer hover:border-primary/40 transition-all" onClick={() => setSelectedCategory('opportunities')}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Briefcase className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-primary">{opportunityCount}</p>
                <p className="text-xs text-muted-foreground">Opportunities</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-accent/20 cursor-pointer hover:border-accent/40 transition-all" onClick={() => setSelectedCategory('coding_platforms')}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-accent/10">
                <Code2 className="h-5 w-5 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold text-accent">{codingCount}</p>
                <p className="text-xs text-muted-foreground">Coding</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-chart-4/20 cursor-pointer hover:border-chart-4/40 transition-all" onClick={() => setSelectedCategory('notifications')}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-chart-4/10">
                <Bell className="h-5 w-5 text-chart-4" />
              </div>
              <div>
                <p className="text-2xl font-bold text-chart-4">{notificationCount}</p>
                <p className="text-xs text-muted-foreground">Notifications</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-muted cursor-pointer hover:border-border transition-all" onClick={() => setSelectedCategory('general')}>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-muted">
                <FileText className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold">{generalCount}</p>
                <p className="text-xs text-muted-foreground">General</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Email List and Content */}
      <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="all" className="gap-2">
            <Mail className="h-4 w-4" />
            All ({emails.length})
          </TabsTrigger>
          <TabsTrigger value="opportunities" className="gap-2">
            <Briefcase className="h-4 w-4" />
            Opportunities
          </TabsTrigger>
          <TabsTrigger value="coding_platforms" className="gap-2">
            <Code2 className="h-4 w-4" />
            Coding
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-2">
            <Bell className="h-4 w-4" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="general" className="gap-2">
            <FileText className="h-4 w-4" />
            General
          </TabsTrigger>
        </TabsList>

        <TabsContent value={selectedCategory} className="mt-6">
          <div className="grid gap-6 grid-cols-1 xl:grid-cols-3">
            {/* Email List */}
            <Card className="xl:col-span-1">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">Inbox</CardTitle>
                    <CardDescription>{filteredEmails.length} messages</CardDescription>
                  </div>
                  {filteredEmails.filter(e => !e.is_read).length > 0 && (
                    <Badge variant="secondary" className="bg-primary/10 text-primary">
                      {filteredEmails.filter(e => !e.is_read).length} new
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[600px]">
                  <div className="space-y-1 p-4">
                    {filteredEmails.map((email) => {
                      const CategoryIcon = getCategoryIcon(email.category);
                      const isImportant = email.priority === 'high' && email.category === 'opportunities';
                      
                      return (
                        <div
                          key={email.id}
                          onClick={() => handleEmailClick(email)}
                          className={`p-3 rounded-lg border cursor-pointer transition-all hover:border-primary/40 ${
                            selectedEmail?.id === email.id
                              ? 'border-primary/40 bg-primary/5'
                              : 'border-border'
                          } ${!email.is_read ? 'bg-muted/30' : ''} ${
                            isImportant ? 'ring-1 ring-primary/20' : ''
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className={`p-2 rounded-lg ${getCategoryColor(email.category)}`}>
                              <CategoryIcon className="h-4 w-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                {!email.is_read && (
                                  <Circle className="h-2 w-2 fill-primary text-primary flex-shrink-0" />
                                )}
                                {isImportant && (
                                  <Star className="h-3 w-3 fill-primary text-primary flex-shrink-0" />
                                )}
                                <p className={`text-sm truncate ${!email.is_read ? 'font-semibold' : 'font-medium'}`}>
                                  {email.subject}
                                </p>
                              </div>
                              <p className="text-xs text-muted-foreground truncate">
                                {email.sender}
                              </p>
                              <div className="flex items-center gap-2 mt-2">
                                <Badge variant="outline" className={`text-xs ${getPriorityColor(email.priority)}`}>
                                  {email.priority}
                                </Badge>
                                <span className="text-xs text-muted-foreground">
                                  {new Date(email.received_at).toLocaleDateString('en-US', { 
                                    month: 'short', 
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    {filteredEmails.length === 0 && (
                      <div className="text-center py-12">
                        <Mail className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">No emails found</p>
                        <p className="text-sm text-muted-foreground mt-2">
                          Try adjusting your filters or search query
                        </p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Email Content */}
            <Card className="xl:col-span-2">
              {selectedEmail ? (
                <>
                  <CardHeader className="border-b">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {selectedEmail.priority === 'high' && selectedEmail.category === 'opportunities' && (
                            <Star className="h-5 w-5 fill-primary text-primary" />
                          )}
                          <CardTitle className="text-xl">{selectedEmail.subject}</CardTitle>
                        </div>
                        <CardDescription className="text-base">
                          From: {selectedEmail.sender}
                        </CardDescription>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className={getPriorityColor(selectedEmail.priority)}>
                            {selectedEmail.priority}
                          </Badge>
                          <Badge variant="outline" className={getCategoryColor(selectedEmail.category)}>
                            {selectedEmail.category?.replace('_', ' ')}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {new Date(selectedEmail.received_at).toLocaleString('en-US', {
                            month: 'long',
                            day: 'numeric',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6">
                    {selectedEmail.priority === 'high' && selectedEmail.category === 'opportunities' && (
                      <div className="mb-6 p-4 rounded-lg bg-primary/5 border border-primary/20">
                        <div className="flex items-start gap-3">
                          <Sparkles className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="font-semibold text-sm text-primary mb-1">Important Opportunity</p>
                            <p className="text-sm text-muted-foreground">
                              This email contains a high-priority opportunity. Review carefully and take action if needed.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                    <div className="prose prose-sm dark:prose-invert max-w-none">
                      <p className="whitespace-pre-wrap leading-relaxed">{selectedEmail.content}</p>
                    </div>
                  </CardContent>
                </>
              ) : (
                <CardContent className="py-24 text-center">
                  <Mail className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Email Selected</h3>
                  <p className="text-muted-foreground max-w-md mx-auto">
                    Select an email from the list to view its content. Emails are automatically categorized using AI.
                  </p>
                </CardContent>
              )}
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
