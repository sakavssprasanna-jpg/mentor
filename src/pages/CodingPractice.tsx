import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { codingProfilesApi } from '@/db/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Code2, Plus, TrendingUp, Target, AlertCircle, Trash2, ExternalLink, Lightbulb } from 'lucide-react';
import { toast } from 'sonner';
import type { CodingProfile } from '@/types';

interface RecommendedProblem {
  title: string;
  platform: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  topic: string;
  url: string;
}

export default function CodingPractice() {
  const { profile } = useAuth();
  const [codingProfiles, setCodingProfiles] = useState<CodingProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [platform, setPlatform] = useState('');
  const [profileUrl, setProfileUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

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

  const handleAddProfile = async () => {
    if (!profile?.id || !platform || !profileUrl) {
      toast.error('Please fill in all fields');
      return;
    }

    setSubmitting(true);
    try {
      const mockData = {
        user_id: profile.id,
        platform,
        profile_url: profileUrl,
        total_solved: Math.floor(Math.random() * 500) + 100,
        easy_solved: Math.floor(Math.random() * 200) + 50,
        medium_solved: Math.floor(Math.random() * 200) + 30,
        hard_solved: Math.floor(Math.random() * 100) + 10,
        strengths: ['Arrays', 'Dynamic Programming', 'Trees'],
        weaknesses: ['Graph Algorithms', 'Backtracking'],
        last_synced: new Date().toISOString(),
      };

      await codingProfilesApi.create(mockData);
      toast.success('Profile added successfully!');
      setDialogOpen(false);
      setPlatform('');
      setProfileUrl('');
      loadProfiles();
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
      ],
    };

    const recommendations: RecommendedProblem[] = [];
    uniqueWeaknesses.forEach((weakness) => {
      const problems = problemDatabase[weakness];
      if (problems) {
        recommendations.push(...problems);
      }
    });

    if (recommendations.length === 0) {
      return [
        {
          title: 'Two Sum',
          platform: 'LeetCode',
          difficulty: 'Easy',
          topic: 'Arrays',
          url: 'https://leetcode.com/problems/two-sum/',
        },
        {
          title: 'Valid Parentheses',
          platform: 'LeetCode',
          difficulty: 'Easy',
          topic: 'Stack',
          url: 'https://leetcode.com/problems/valid-parentheses/',
        },
        {
          title: 'Best Time to Buy and Sell Stock',
          platform: 'LeetCode',
          difficulty: 'Easy',
          topic: 'Arrays',
          url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/',
        },
      ];
    }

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
        {codingProfiles.map((codingProfile) => (
          <Card key={codingProfile.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Code2 className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle>{codingProfile.platform}</CardTitle>
                    <CardDescription className="mt-1">
                      Last synced: {new Date(codingProfile.last_synced || '').toLocaleDateString()}
                    </CardDescription>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDeleteProfile(codingProfile.id)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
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
        ))}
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
              <CardTitle>Recommended Problems</CardTitle>
            </div>
            <CardDescription>
              Based on your weak areas, practice these problems to improve
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
              {recommendedProblems.map((problem, index) => (
                <Card
                  key={index}
                  className="hover:shadow-md transition-all hover:border-primary/40 cursor-pointer"
                  onClick={() => window.open(problem.url, '_blank', 'noopener,noreferrer')}
                >
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-semibold text-sm line-clamp-2">{problem.title}</h4>
                      <ExternalLink className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {problem.platform}
                      </Badge>
                      <Badge variant="outline" className={`text-xs ${getDifficultyColor(problem.difficulty)}`}>
                        {problem.difficulty}
                      </Badge>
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
