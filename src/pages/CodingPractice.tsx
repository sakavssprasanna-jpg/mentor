import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { codingProfilesApi } from '@/db/api';
import { supabase } from '@/db/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Code2, Plus, TrendingUp, Target, AlertCircle, Trash2, ExternalLink, Lightbulb, RefreshCw, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';
import type { CodingProfile } from '@/types';

interface RecommendedProblem {
  title: string;
  platform: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  topic: string;
  url: string;
  isSolved?: boolean;
}

export default function CodingPractice() {
  const { profile } = useAuth();
  const [codingProfiles, setCodingProfiles] = useState<CodingProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [platform, setPlatform] = useState('');
  const [profileUrl, setProfileUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [syncingProfiles, setSyncingProfiles] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadProfiles();
  }, [profile?.id]);

  const loadProfiles = async () => {
    if (!profile?.id) return;
    try {
      const data = await codingProfilesApi.getByUserId(profile.id);
      setCodingProfiles(data);
    } catch (error) {
      console.error('Failed to load coding profiles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSyncProfile = async (codingProfile: CodingProfile) => {
    if (codingProfile.platform.toLowerCase() !== 'leetcode') {
      toast.error('Only LeetCode profiles can be synced at this time');
      return;
    }

    setSyncingProfiles(prev => new Set(prev).add(codingProfile.id));
    
    try {
      // Update status to syncing
      await codingProfilesApi.update(codingProfile.id, { sync_status: 'syncing' });
      
      const { data, error } = await supabase.functions.invoke('fetch-leetcode-stats', {
        body: JSON.stringify({
          profileUrl: codingProfile.profile_url,
          profileId: codingProfile.id
        })
      });

      if (error) {
        const errorMsg = await error?.context?.text();
        console.error('Edge function error in fetch-leetcode-stats:', errorMsg);
        throw new Error(errorMsg || 'Failed to sync profile');
      }

      if (data?.success) {
        toast.success(`Profile synced! Found ${data.data.totalSolved} solved problems`);
        await loadProfiles();
      } else {
        throw new Error(data?.error || 'Failed to sync profile');
      }
    } catch (error: any) {
      console.error('Sync error:', error);
      toast.error(error.message || 'Failed to sync profile');
      await codingProfilesApi.update(codingProfile.id, { sync_status: 'error' });
    } finally {
      setSyncingProfiles(prev => {
        const newSet = new Set(prev);
        newSet.delete(codingProfile.id);
        return newSet;
      });
    }
  };

  const handleAddProfile = async () => {
    if (!profile?.id || !platform || !profileUrl) {
      toast.error('Please fill in all fields');
      return;
    }

    setSubmitting(true);
    try {
      const newProfile = {
        user_id: profile.id,
        platform,
        profile_url: profileUrl,
        total_solved: 0,
        easy_solved: 0,
        medium_solved: 0,
        hard_solved: 0,
        strengths: [],
        weaknesses: [],
        sync_status: 'pending',
        solved_problems: [],
        last_synced: null,
      };

      const created = await codingProfilesApi.create(newProfile);
      toast.success('Profile added! Click "Sync Profile" to fetch your data');
      setDialogOpen(false);
      setPlatform('');
      setProfileUrl('');
      await loadProfiles();
      
      // Auto-sync if LeetCode
      if (platform.toLowerCase() === 'leetcode' && created) {
        setTimeout(() => handleSyncProfile(created as CodingProfile), 500);
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to add profile');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProfile = async (id: string) => {
    try {
      await codingProfilesApi.delete(id);
      toast.success('Profile deleted successfully');
      loadProfiles();
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete profile');
    }
  };

  const generateRecommendedProblems = (): RecommendedProblem[] => {
    if (codingProfiles.length === 0) return [];

    // Get all solved problem titles from all profiles
    const solvedTitles = new Set<string>();
    codingProfiles.forEach(profile => {
      if (profile.solved_problems && Array.isArray(profile.solved_problems)) {
        profile.solved_problems.forEach(problem => {
          solvedTitles.add(problem.title.toLowerCase());
        });
      }
    });

    const allWeaknesses = codingProfiles.flatMap((p) => p.weaknesses || []);
    const uniqueWeaknesses = [...new Set(allWeaknesses)];

    const problemDatabase: Record<string, RecommendedProblem[]> = {
      'Graph Algorithms': [
        {
          title: 'Number of Islands',
          platform: 'LeetCode',
          difficulty: 'Medium',
          topic: 'Graph Algorithms',
          url: 'https://leetcode.com/problems/number-of-islands/',
        },
        {
          title: 'Clone Graph',
          platform: 'LeetCode',
          difficulty: 'Medium',
          topic: 'Graph Algorithms',
          url: 'https://leetcode.com/problems/clone-graph/',
        },
        {
          title: 'Course Schedule',
          platform: 'LeetCode',
          difficulty: 'Medium',
          topic: 'Graph Algorithms',
          url: 'https://leetcode.com/problems/course-schedule/',
        },
      ],
      'Backtracking': [
        {
          title: 'Permutations',
          platform: 'LeetCode',
          difficulty: 'Medium',
          topic: 'Backtracking',
          url: 'https://leetcode.com/problems/permutations/',
        },
        {
          title: 'Combination Sum',
          platform: 'LeetCode',
          difficulty: 'Medium',
          topic: 'Backtracking',
          url: 'https://leetcode.com/problems/combination-sum/',
        },
        {
          title: 'Subsets',
          platform: 'LeetCode',
          difficulty: 'Medium',
          topic: 'Backtracking',
          url: 'https://leetcode.com/problems/subsets/',
        },
      ],
      'Dynamic Programming': [
        {
          title: 'Climbing Stairs',
          platform: 'LeetCode',
          difficulty: 'Easy',
          topic: 'Dynamic Programming',
          url: 'https://leetcode.com/problems/climbing-stairs/',
        },
        {
          title: 'Coin Change',
          platform: 'LeetCode',
          difficulty: 'Medium',
          topic: 'Dynamic Programming',
          url: 'https://leetcode.com/problems/coin-change/',
        },
        {
          title: 'Longest Increasing Subsequence',
          platform: 'LeetCode',
          difficulty: 'Medium',
          topic: 'Dynamic Programming',
          url: 'https://leetcode.com/problems/longest-increasing-subsequence/',
        },
      ],
      'Trees': [
        {
          title: 'Binary Tree Inorder Traversal',
          platform: 'LeetCode',
          difficulty: 'Easy',
          topic: 'Trees',
          url: 'https://leetcode.com/problems/binary-tree-inorder-traversal/',
        },
        {
          title: 'Validate Binary Search Tree',
          platform: 'LeetCode',
          difficulty: 'Medium',
          topic: 'Trees',
          url: 'https://leetcode.com/problems/validate-binary-search-tree/',
        },
        {
          title: 'Binary Tree Level Order Traversal',
          platform: 'LeetCode',
          difficulty: 'Medium',
          topic: 'Trees',
          url: 'https://leetcode.com/problems/binary-tree-level-order-traversal/',
        },
      ],
      'Linked Lists': [
        {
          title: 'Reverse Linked List',
          platform: 'LeetCode',
          difficulty: 'Easy',
          topic: 'Linked Lists',
          url: 'https://leetcode.com/problems/reverse-linked-list/',
        },
        {
          title: 'Merge Two Sorted Lists',
          platform: 'LeetCode',
          difficulty: 'Easy',
          topic: 'Linked Lists',
          url: 'https://leetcode.com/problems/merge-two-sorted-lists/',
        },
        {
          title: 'Linked List Cycle',
          platform: 'LeetCode',
          difficulty: 'Easy',
          topic: 'Linked Lists',
          url: 'https://leetcode.com/problems/linked-list-cycle/',
        },
      ],
      'Array': [
        {
          title: 'Two Sum',
          platform: 'LeetCode',
          difficulty: 'Easy',
          topic: 'Array',
          url: 'https://leetcode.com/problems/two-sum/',
        },
        {
          title: 'Best Time to Buy and Sell Stock',
          platform: 'LeetCode',
          difficulty: 'Easy',
          topic: 'Array',
          url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/',
        },
        {
          title: 'Contains Duplicate',
          platform: 'LeetCode',
          difficulty: 'Easy',
          topic: 'Array',
          url: 'https://leetcode.com/problems/contains-duplicate/',
        },
      ],
      'String': [
        {
          title: 'Valid Anagram',
          platform: 'LeetCode',
          difficulty: 'Easy',
          topic: 'String',
          url: 'https://leetcode.com/problems/valid-anagram/',
        },
        {
          title: 'Valid Parentheses',
          platform: 'LeetCode',
          difficulty: 'Easy',
          topic: 'String',
          url: 'https://leetcode.com/problems/valid-parentheses/',
        },
        {
          title: 'Longest Substring Without Repeating Characters',
          platform: 'LeetCode',
          difficulty: 'Medium',
          topic: 'String',
          url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/',
        },
      ],
    };

    const recommendations: RecommendedProblem[] = [];
    
    // Add problems from weak areas
    uniqueWeaknesses.forEach((weakness) => {
      const problems = problemDatabase[weakness];
      if (problems) {
        problems.forEach(problem => {
          const isSolved = solvedTitles.has(problem.title.toLowerCase());
          if (!isSolved) {
            recommendations.push({ ...problem, isSolved: false });
          }
        });
      }
    });

    // If no recommendations from weaknesses, add general problems
    if (recommendations.length === 0) {
      const generalProblems = [
        ...problemDatabase['Array'],
        ...problemDatabase['String'],
      ];
      
      generalProblems.forEach(problem => {
        const isSolved = solvedTitles.has(problem.title.toLowerCase());
        if (!isSolved) {
          recommendations.push({ ...problem, isSolved: false });
        }
      });
    }

    // Limit to 6 recommendations
    return recommendations.slice(0, 6);
  };

  const recommendedProblems = generateRecommendedProblems();

  const totalSolved = codingProfiles.reduce((sum, p) => sum + p.total_solved, 0);
  const totalEasy = codingProfiles.reduce((sum, p) => sum + p.easy_solved, 0);
  const totalMedium = codingProfiles.reduce((sum, p) => sum + p.medium_solved, 0);
  const totalHard = codingProfiles.reduce((sum, p) => sum + p.hard_solved, 0);

  const getDifficultyColor = (difficulty: string) => {
    const colors: Record<string, string> = {
      Easy: 'bg-accent/10 text-accent border-accent/20',
      Medium: 'bg-chart-4/10 text-chart-4 border-chart-4/20',
      Hard: 'bg-destructive/10 text-destructive border-destructive/20',
    };
    return colors[difficulty] || 'bg-muted';
  };

  return (
    <div className="p-6 xl:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">Coding Practice</h1>
          <p className="text-muted-foreground">
            Track your progress across coding platforms
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Add Profile
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Coding Profile</DialogTitle>
              <DialogDescription>
                Link your LeetCode or HackerRank profile to track your progress
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="platform">Platform</Label>
                <Select value={platform} onValueChange={setPlatform}>
                  <SelectTrigger id="platform">
                    <SelectValue placeholder="Select platform" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="LeetCode">LeetCode</SelectItem>
                    <SelectItem value="HackerRank">HackerRank</SelectItem>
                    <SelectItem value="CodeForces">CodeForces</SelectItem>
                    <SelectItem value="CodeChef">CodeChef</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="profileUrl">Profile URL</Label>
                <Input
                  id="profileUrl"
                  type="url"
                  placeholder="https://leetcode.com/username"
                  value={profileUrl}
                  onChange={(e) => setProfileUrl(e.target.value)}
                />
              </div>
              <Button onClick={handleAddProfile} disabled={submitting} className="w-full">
                {submitting ? 'Adding...' : 'Add Profile'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {codingProfiles.length > 0 && (
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-4">
          <Card className="border-primary/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total Solved</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{totalSolved}</div>
              <p className="text-xs text-muted-foreground mt-1">Across all platforms</p>
            </CardContent>
          </Card>
          <Card className="border-accent/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Easy Problems</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-accent">{totalEasy}</div>
              <Progress value={(totalEasy / totalSolved) * 100} className="mt-2" />
            </CardContent>
          </Card>
          <Card className="border-chart-4/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Medium Problems</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-chart-4">{totalMedium}</div>
              <Progress value={(totalMedium / totalSolved) * 100} className="mt-2" />
            </CardContent>
          </Card>
          <Card className="border-destructive/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Hard Problems</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-destructive">{totalHard}</div>
              <Progress value={(totalHard / totalSolved) * 100} className="mt-2" />
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid gap-6 grid-cols-1 xl:grid-cols-2">
        {codingProfiles.map((codingProfile) => {
          const isSyncing = syncingProfiles.has(codingProfile.id);
          const syncStatus = codingProfile.sync_status || 'pending';
          
          return (
            <Card key={codingProfile.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Code2 className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <CardTitle className="flex items-center gap-2">
                        {codingProfile.platform}
                        {syncStatus === 'success' && (
                          <CheckCircle2 className="h-4 w-4 text-accent" />
                        )}
                        {syncStatus === 'error' && (
                          <XCircle className="h-4 w-4 text-destructive" />
                        )}
                        {syncStatus === 'pending' && (
                          <Clock className="h-4 w-4 text-muted-foreground" />
                        )}
                      </CardTitle>
                      <CardDescription className="mt-1">
                        {codingProfile.last_synced 
                          ? `Last synced: ${new Date(codingProfile.last_synced).toLocaleDateString()}`
                          : 'Not synced yet'}
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleSyncProfile(codingProfile)}
                      disabled={isSyncing || codingProfile.platform.toLowerCase() !== 'leetcode'}
                      className="gap-2"
                    >
                      <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
                      {isSyncing ? 'Syncing...' : 'Sync'}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteProfile(codingProfile.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="p-3 rounded-lg bg-muted">
                  <div className="text-2xl font-bold">{codingProfile.total_solved}</div>
                  <div className="text-xs text-muted-foreground mt-1">Total</div>
                </div>
                <div className="p-3 rounded-lg bg-accent/10">
                  <div className="text-2xl font-bold text-accent">{codingProfile.easy_solved}</div>
                  <div className="text-xs text-muted-foreground mt-1">Easy</div>
                </div>
                <div className="p-3 rounded-lg bg-chart-4/10">
                  <div className="text-2xl font-bold text-chart-4">{codingProfile.medium_solved}</div>
                  <div className="text-xs text-muted-foreground mt-1">Medium</div>
                </div>
                <div className="p-3 rounded-lg bg-destructive/10">
                  <div className="text-2xl font-bold text-destructive">{codingProfile.hard_solved}</div>
                  <div className="text-xs text-muted-foreground mt-1">Hard</div>
                </div>
              </div>

              {codingProfile.strengths && codingProfile.strengths.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <TrendingUp className="h-4 w-4 text-accent" />
                    Strengths
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {codingProfile.strengths.map((strength, idx) => (
                      <Badge key={idx} variant="secondary" className="bg-accent/10 text-accent">
                        {strength}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {codingProfile.weaknesses && codingProfile.weaknesses.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <Target className="h-4 w-4 text-chart-4" />
                    Areas to Improve
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {codingProfile.weaknesses.map((weakness, idx) => (
                      <Badge key={idx} variant="secondary" className="bg-chart-4/10 text-chart-4">
                        {weakness}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 text-primary mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">AI Recommendation</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Focus on {codingProfile.weaknesses?.[0] || 'advanced topics'} to improve your overall performance. Practice 2-3 problems daily.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          );
        })}
      </div>

      {codingProfiles.length === 0 && !loading && (
        <Card>
          <CardContent className="py-12 text-center">
            <Code2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Coding Profiles Yet</h3>
            <p className="text-muted-foreground mb-4">
              Add your LeetCode or HackerRank profile to start tracking your progress
            </p>
            <Button onClick={() => setDialogOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Add Your First Profile
            </Button>
          </CardContent>
        </Card>
      )}

      {recommendedProblems.length > 0 && (
        <Card className="border-primary/20">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-primary" />
              <CardTitle>Recommended Problems for You</CardTitle>
            </div>
            <CardDescription>
              Based on your weak areas, practice these problems to improve. All problems shown are unsolved.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
              {recommendedProblems.map((problem, index) => (
                <Card
                  key={index}
                  className="hover:shadow-md transition-all hover:border-primary/40 cursor-pointer group"
                  onClick={() => window.open(problem.url, '_blank', 'noopener,noreferrer')}
                >
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-semibold text-sm line-clamp-2 group-hover:text-primary transition-colors">
                        {problem.title}
                      </h4>
                      <ExternalLink className="h-4 w-4 text-muted-foreground flex-shrink-0 group-hover:text-primary transition-colors" />
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="outline" className="text-xs">
                        {problem.platform}
                      </Badge>
                      <Badge variant="outline" className={`text-xs ${getDifficultyColor(problem.difficulty)}`}>
                        {problem.difficulty}
                      </Badge>
                      {!problem.isSolved && (
                        <Badge variant="outline" className="text-xs bg-muted">
                          Unsolved
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Target className="h-3 w-3" />
                      <span>{problem.topic}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
