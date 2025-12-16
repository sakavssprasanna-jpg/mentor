import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { emailsApi } from '@/db/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Mail, Search, Briefcase, Code2, Bell, FileText, Circle } from 'lucide-react';
import { toast } from 'sonner';
import type { Email, EmailCategory } from '@/types';

export default function Emails() {
  const { profile } = useAuth();
  const [emails, setEmails] = useState<Email[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);

  useEffect(() => {
    loadEmails();
  }, [profile?.id]);

  const loadEmails = async () => {
    if (!profile?.id) return;
    try {
      let data = await emailsApi.getByUserId(profile.id);

      if (data.length === 0) {
        const mockEmails: Omit<Email, 'id' | 'created_at'>[] = [
          {
            user_id: profile.id,
            subject: 'Google Summer Internship 2025 - Application Received',
            sender: 'Google Careers <careers@google.com>',
            category: 'opportunities',
            content: 'Thank you for applying to the Google Summer Internship 2025 program. We have received your application and our team will review it shortly.',
            is_read: false,
            priority: 'high',
            received_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          },
          {
            user_id: profile.id,
            subject: 'LeetCode Weekly Contest Reminder',
            sender: 'LeetCode <noreply@leetcode.com>',
            category: 'coding_platforms',
            content: 'The LeetCode Weekly Contest 380 starts in 2 hours. Don\'t miss your chance to compete!',
            is_read: false,
            priority: 'medium',
            received_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
          },
          {
            user_id: profile.id,
            subject: 'Your Daily Coding Challenge',
            sender: 'HackerRank <notifications@hackerrank.com>',
            category: 'coding_platforms',
            content: 'Here\'s your daily coding challenge: Solve the "Binary Tree Maximum Path Sum" problem.',
            is_read: true,
            priority: 'low',
            received_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          },
          {
            user_id: profile.id,
            subject: 'MLH Hackathon 2025 - Registration Confirmed',
            sender: 'Major League Hacking <hello@mlh.io>',
            category: 'opportunities',
            content: 'Your registration for MLH Hackathon 2025 has been confirmed. Get ready for an amazing experience!',
            is_read: true,
            priority: 'high',
            received_at: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
          },
          {
            user_id: profile.id,
            subject: 'Weekly Progress Report',
            sender: 'AI Mentor <noreply@aimentor.com>',
            category: 'notifications',
            content: 'Great week! You solved 15 problems and studied for 12 hours. Keep up the excellent work!',
            is_read: true,
            priority: 'medium',
            received_at: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
          },
        ];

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

  const filteredEmails = emails.filter((email) => {
    const matchesCategory = selectedCategory === 'all' || email.category === selectedCategory;
    const matchesSearch =
      searchQuery === '' ||
      email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.sender.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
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
      opportunities: 'bg-primary/10 text-primary',
      coding_platforms: 'bg-accent/10 text-accent',
      notifications: 'bg-secondary/10 text-secondary',
      general: 'bg-muted text-muted-foreground',
    };
    return colors[category || 'general'] || 'bg-muted';
  };

  const unreadCount = emails.filter((e) => !e.is_read).length;

  return (
    <div className="p-6 xl:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">Email Management</h1>
          <p className="text-muted-foreground">
            {unreadCount} unread message{unreadCount !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search emails..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
        <TabsList>
          <TabsTrigger value="all">
            All ({emails.length})
          </TabsTrigger>
          <TabsTrigger value="opportunities">
            Opportunities ({emails.filter((e) => e.category === 'opportunities').length})
          </TabsTrigger>
          <TabsTrigger value="coding_platforms">
            Coding ({emails.filter((e) => e.category === 'coding_platforms').length})
          </TabsTrigger>
          <TabsTrigger value="notifications">
            Notifications ({emails.filter((e) => e.category === 'notifications').length})
          </TabsTrigger>
          <TabsTrigger value="general">
            General ({emails.filter((e) => e.category === 'general').length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value={selectedCategory} className="mt-6">
          <div className="grid gap-6 grid-cols-1 xl:grid-cols-3">
            <Card className="xl:col-span-1">
              <CardHeader>
                <CardTitle className="text-lg">Inbox</CardTitle>
                <CardDescription>{filteredEmails.length} messages</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[600px]">
                  <div className="space-y-1 p-4">
                    {filteredEmails.map((email) => {
                      const CategoryIcon = getCategoryIcon(email.category);
                      return (
                        <div
                          key={email.id}
                          onClick={() => handleEmailClick(email)}
                          className={`p-3 rounded-lg border cursor-pointer transition-all hover:border-primary/40 ${
                            selectedEmail?.id === email.id
                              ? 'border-primary/40 bg-primary/5'
                              : 'border-border'
                          } ${!email.is_read ? 'bg-muted/30' : ''}`}
                        >
                          <div className="flex items-start gap-3">
                            <div className={`p-2 rounded-lg ${getCategoryColor(email.category)}`}>
                              <CategoryIcon className="h-4 w-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                {!email.is_read && (
                                  <Circle className="h-2 w-2 fill-primary text-primary" />
                                )}
                                <p className={`text-sm truncate ${!email.is_read ? 'font-semibold' : 'font-medium'}`}>
                                  {email.subject}
                                </p>
                              </div>
                              <p className="text-xs text-muted-foreground mt-1 truncate">
                                {email.sender}
                              </p>
                              <p className="text-xs text-muted-foreground mt-1">
                                {new Date(email.received_at).toLocaleString()}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    {filteredEmails.length === 0 && (
                      <div className="text-center py-12">
                        <Mail className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">No emails found</p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            <Card className="xl:col-span-2">
              {selectedEmail ? (
                <>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <CardTitle>{selectedEmail.subject}</CardTitle>
                        <CardDescription className="mt-2">
                          From: {selectedEmail.sender}
                        </CardDescription>
                      </div>
                      <div className="flex items-center gap-2">
                        {selectedEmail.priority && (
                          <Badge variant="outline">{selectedEmail.priority}</Badge>
                        )}
                        {selectedEmail.category && (
                          <Badge className={getCategoryColor(selectedEmail.category)} variant="outline">
                            {selectedEmail.category}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">
                      {new Date(selectedEmail.received_at).toLocaleString()}
                    </p>
                  </CardHeader>
                  <CardContent>
                    <div className="prose prose-sm dark:prose-invert max-w-none">
                      <p className="whitespace-pre-wrap">{selectedEmail.content}</p>
                    </div>
                  </CardContent>
                </>
              ) : (
                <CardContent className="py-24 text-center">
                  <Mail className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Email Selected</h3>
                  <p className="text-muted-foreground">
                    Select an email from the list to view its content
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
