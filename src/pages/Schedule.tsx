import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { schedulesApi, codingProfilesApi } from '@/db/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Calendar, Clock, Plus, Sparkles, Coffee, Code2, BookOpen, Target, ExternalLink, CheckCircle2, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import type { Schedule, ScheduleBlock, ScheduleProblem, CodingProfile } from '@/types';

export default function SchedulePage() {
  const { profile } = useAuth();
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dailyHours, setDailyHours] = useState('');
  const [generating, setGenerating] = useState(false);
  const [codingProfiles, setCodingProfiles] = useState<CodingProfile[]>([]);

  useEffect(() => {
    loadData();
  }, [profile?.id]);

  const loadData = async () => {
    if (!profile?.id) return;
    try {
      const [schedulesData, profilesData] = await Promise.all([
        schedulesApi.getByUserId(profile.id, 7),
        codingProfilesApi.getByUserId(profile.id)
      ]);
      setSchedules(schedulesData);
      setCodingProfiles(profilesData);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Generate problem recommendations based on weak areas
  const generateProblemRecommendations = (weaknesses: string[], count: number): ScheduleProblem[] => {
    const problemDatabase: Record<string, ScheduleProblem[]> = {
      'Graph Algorithms': [
        { title: 'Number of Islands', platform: 'LeetCode', difficulty: 'Medium', url: 'https://leetcode.com/problems/number-of-islands/', topic: 'Graph Algorithms' },
        { title: 'Clone Graph', platform: 'LeetCode', difficulty: 'Medium', url: 'https://leetcode.com/problems/clone-graph/', topic: 'Graph Algorithms' },
        { title: 'Course Schedule', platform: 'LeetCode', difficulty: 'Medium', url: 'https://leetcode.com/problems/course-schedule/', topic: 'Graph Algorithms' },
      ],
      'Backtracking': [
        { title: 'Permutations', platform: 'LeetCode', difficulty: 'Medium', url: 'https://leetcode.com/problems/permutations/', topic: 'Backtracking' },
        { title: 'Combination Sum', platform: 'LeetCode', difficulty: 'Medium', url: 'https://leetcode.com/problems/combination-sum/', topic: 'Backtracking' },
        { title: 'Subsets', platform: 'LeetCode', difficulty: 'Medium', url: 'https://leetcode.com/problems/subsets/', topic: 'Backtracking' },
      ],
      'Dynamic Programming': [
        { title: 'Climbing Stairs', platform: 'LeetCode', difficulty: 'Easy', url: 'https://leetcode.com/problems/climbing-stairs/', topic: 'Dynamic Programming' },
        { title: 'Coin Change', platform: 'LeetCode', difficulty: 'Medium', url: 'https://leetcode.com/problems/coin-change/', topic: 'Dynamic Programming' },
        { title: 'Longest Increasing Subsequence', platform: 'LeetCode', difficulty: 'Medium', url: 'https://leetcode.com/problems/longest-increasing-subsequence/', topic: 'Dynamic Programming' },
      ],
      'Trees': [
        { title: 'Binary Tree Inorder Traversal', platform: 'LeetCode', difficulty: 'Easy', url: 'https://leetcode.com/problems/binary-tree-inorder-traversal/', topic: 'Trees' },
        { title: 'Validate Binary Search Tree', platform: 'LeetCode', difficulty: 'Medium', url: 'https://leetcode.com/problems/validate-binary-search-tree/', topic: 'Trees' },
        { title: 'Binary Tree Level Order Traversal', platform: 'LeetCode', difficulty: 'Medium', url: 'https://leetcode.com/problems/binary-tree-level-order-traversal/', topic: 'Trees' },
      ],
      'Array': [
        { title: 'Two Sum', platform: 'LeetCode', difficulty: 'Easy', url: 'https://leetcode.com/problems/two-sum/', topic: 'Array' },
        { title: 'Best Time to Buy and Sell Stock', platform: 'LeetCode', difficulty: 'Easy', url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/', topic: 'Array' },
        { title: 'Product of Array Except Self', platform: 'LeetCode', difficulty: 'Medium', url: 'https://leetcode.com/problems/product-of-array-except-self/', topic: 'Array' },
      ],
      'String': [
        { title: 'Valid Anagram', platform: 'LeetCode', difficulty: 'Easy', url: 'https://leetcode.com/problems/valid-anagram/', topic: 'String' },
        { title: 'Valid Parentheses', platform: 'LeetCode', difficulty: 'Easy', url: 'https://leetcode.com/problems/valid-parentheses/', topic: 'String' },
        { title: 'Longest Substring Without Repeating Characters', platform: 'LeetCode', difficulty: 'Medium', url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/', topic: 'String' },
      ],
    };

    const recommendations: ScheduleProblem[] = [];
    
    // Get problems from weak areas
    weaknesses.forEach(weakness => {
      const problems = problemDatabase[weakness];
      if (problems) {
        recommendations.push(...problems.slice(0, 2));
      }
    });

    // Fill with general problems if needed
    if (recommendations.length < count) {
      const generalProblems = [...problemDatabase['Array'], ...problemDatabase['String']];
      recommendations.push(...generalProblems.slice(0, count - recommendations.length));
    }

    return recommendations.slice(0, count);
  };

  const generateSchedule = async () => {
    if (!profile?.id || !dailyHours) {
      toast.error('Please enter available hours');
      return;
    }

    const hours = parseInt(dailyHours);
    if (isNaN(hours) || hours < 1 || hours > 16) {
      toast.error('Please enter a valid number of hours (1-16)');
      return;
    }

    setGenerating(true);
    try {
      // Get weak areas from coding profiles
      const allWeaknesses = codingProfiles.flatMap(p => p.weaknesses || []);
      const uniqueWeaknesses = [...new Set(allWeaknesses)].slice(0, 3);
      const primaryWeakness = uniqueWeaknesses[0] || 'Data Structures';

      // Calculate time allocation (60% coding, 25% revision, 15% new topics)
      const totalMinutes = hours * 60;
      const codingTime = Math.floor(totalMinutes * 0.6);
      const revisionTime = Math.floor(totalMinutes * 0.25);
      const newTopicsTime = totalMinutes - codingTime - revisionTime;

      // Calculate target problems based on hours
      const targetProblems = Math.max(2, Math.floor(hours / 2));

      const blocks: ScheduleBlock[] = [];
      let currentTime = 9; // Start at 9 AM

      const formatTime = (time: number) => {
        const hour = Math.floor(time);
        const minute = Math.round((time % 1) * 60);
        return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
      };

      // Block 1: Coding Practice (Weak Areas)
      if (codingTime > 0) {
        const codingProblems = generateProblemRecommendations(uniqueWeaknesses, Math.ceil(targetProblems * 0.6));
        const codingDuration = codingTime / 60;
        
        blocks.push({
          start_time: formatTime(currentTime),
          end_time: formatTime(currentTime + codingDuration),
          task_type: 'coding',
          topic: primaryWeakness,
          problems: codingProblems,
          completed: false,
          description: `Focus on ${primaryWeakness} - solve ${codingProblems.length} problems`
        });
        
        currentTime += codingDuration;

        // Add break after coding if more than 1 hour
        if (codingDuration >= 1) {
          blocks.push({
            start_time: formatTime(currentTime),
            end_time: formatTime(currentTime + 0.083), // 5 minutes
            task_type: 'break',
            description: 'Short break - stretch and hydrate',
            completed: false
          });
          currentTime += 0.083;
        }
      }

      // Block 2: Revision
      if (revisionTime > 0) {
        const revisionDuration = revisionTime / 60;
        const revisionProblems = generateProblemRecommendations(uniqueWeaknesses, Math.ceil(targetProblems * 0.25));
        
        blocks.push({
          start_time: formatTime(currentTime),
          end_time: formatTime(currentTime + revisionDuration),
          task_type: 'revision',
          topic: uniqueWeaknesses[1] || 'Core Concepts',
          problems: revisionProblems,
          completed: false,
          description: `Review and practice ${uniqueWeaknesses[1] || 'Core Concepts'}`
        });
        
        currentTime += revisionDuration;

        // Add break
        if (revisionDuration >= 0.5) {
          blocks.push({
            start_time: formatTime(currentTime),
            end_time: formatTime(currentTime + 0.083),
            task_type: 'break',
            description: 'Quick break',
            completed: false
          });
          currentTime += 0.083;
        }
      }

      // Block 3: New Topics
      if (newTopicsTime > 0) {
        const newTopicsDuration = newTopicsTime / 60;
        const newProblems = generateProblemRecommendations(['Array', 'String'], Math.ceil(targetProblems * 0.15));
        
        blocks.push({
          start_time: formatTime(currentTime),
          end_time: formatTime(currentTime + newTopicsDuration),
          task_type: 'new_topics',
          topic: 'New Concepts',
          problems: newProblems,
          completed: false,
          description: 'Explore new topics and patterns'
        });
      }

      const today = new Date().toISOString().split('T')[0];
      await schedulesApi.create({
        user_id: profile.id,
        date: today,
        daily_hours: hours,
        schedule_blocks: blocks,
        target_problems: targetProblems,
        completed_problems: 0,
        last_generated: today,
        preferences: {}
      });

      toast.success(`Schedule generated! Target: ${targetProblems} problems`);
      setDialogOpen(false);
      setDailyHours('');
      loadData();
    } catch (error: any) {
      toast.error(error.message || 'Failed to generate schedule');
    } finally {
      setGenerating(false);
    }
  };

  const getBlockColor = (type: string) => {
    const colors: Record<string, string> = {
      coding: 'bg-primary/10 border-primary/20',
      revision: 'bg-accent/10 border-accent/20',
      new_topics: 'bg-chart-4/10 border-chart-4/20',
      break: 'bg-muted border-border',
    };
    return colors[type] || 'bg-muted';
  };

  const getBlockIcon = (type: string) => {
    const icons: Record<string, any> = {
      coding: Code2,
      revision: BookOpen,
      new_topics: Target,
      break: Coffee,
    };
    return icons[type] || Clock;
  };

  const getDifficultyColor = (difficulty: string) => {
    const colors: Record<string, string> = {
      Easy: 'bg-accent/10 text-accent border-accent/20',
      Medium: 'bg-chart-4/10 text-chart-4 border-chart-4/20',
      Hard: 'bg-destructive/10 text-destructive border-destructive/20',
    };
    return colors[difficulty] || 'bg-muted';
  };

  const todaySchedule = schedules.find(
    (s) => s.date === new Date().toISOString().split('T')[0]
  );

  const hasProfiles = codingProfiles.length > 0;

  return (
    <div className="p-6 xl:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">Smart Daily Schedule</h1>
          <p className="text-muted-foreground">
            AI-powered personalized learning schedule based on your coding profile
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Generate Schedule
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Generate AI-Driven Schedule</DialogTitle>
              <DialogDescription>
                Enter your available study hours. We'll create a personalized schedule based on your weak areas.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              {!hasProfiles && (
                <div className="p-3 rounded-lg bg-chart-4/10 border border-chart-4/20 text-sm">
                  <p className="font-medium text-chart-4 mb-1">💡 Tip</p>
                  <p className="text-muted-foreground">
                    Add your coding profile in the Coding Practice page for personalized recommendations!
                  </p>
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="hours">Daily Available Hours</Label>
                <Input
                  id="hours"
                  type="number"
                  min="1"
                  max="16"
                  placeholder="e.g., 4"
                  value={dailyHours}
                  onChange={(e) => setDailyHours(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Enter 1-16 hours (recommended: 4-8 hours for optimal learning)
                </p>
              </div>
              <Button onClick={generateSchedule} disabled={generating} className="w-full gap-2">
                <Sparkles className="h-4 w-4" />
                {generating ? 'Generating...' : 'Generate AI Schedule'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {todaySchedule ? (
        <div className="grid gap-6 grid-cols-1 xl:grid-cols-3">
          <div className="xl:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-primary" />
                    <CardTitle>Today's Schedule</CardTitle>
                  </div>
                  <Badge variant="secondary" className="gap-1">
                    <TrendingUp className="h-3 w-3" />
                    {todaySchedule.daily_hours}h planned
                  </Badge>
                </div>
                <CardDescription>
                  Target: {todaySchedule.target_problems} problems | Completed: {todaySchedule.completed_problems}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {todaySchedule.schedule_blocks.map((block, index) => {
                  const BlockIcon = getBlockIcon(block.task_type);
                  
                  return (
                    <div
                      key={index}
                      className={`p-4 rounded-lg border ${getBlockColor(block.task_type)} transition-all hover:shadow-md`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-start gap-3 flex-1">
                            <div className="p-2 rounded-lg bg-background/50">
                              <BlockIcon className="h-4 w-4" />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <Clock className="h-3 w-3 text-muted-foreground" />
                                <span className="text-sm font-medium">
                                  {block.start_time} - {block.end_time}
                                </span>
                              </div>
                              <p className="font-semibold capitalize">
                                {block.task_type?.replace('_', ' ') || 'Task'}
                                {block.topic && `: ${block.topic}`}
                              </p>
                              {block.description && (
                                <p className="text-sm text-muted-foreground mt-1">
                                  {block.description}
                                </p>
                              )}
                            </div>
                          </div>
                          <Checkbox
                            checked={block.completed}
                            className="mt-1"
                          />
                        </div>

                        {block.problems && block.problems.length > 0 && (
                          <div className="pl-11 space-y-2">
                            <p className="text-xs font-medium text-muted-foreground">
                              Recommended Problems:
                            </p>
                            <div className="grid gap-2">
                              {block.problems.map((problem, pIndex) => (
                                <div
                                  key={pIndex}
                                  className="flex items-center justify-between p-2 rounded-md bg-background/50 border border-border/50 hover:border-primary/40 transition-colors cursor-pointer group"
                                  onClick={() => window.open(problem.url, '_blank', 'noopener,noreferrer')}
                                >
                                  <div className="flex items-center gap-2 flex-1">
                                    <span className="text-sm font-medium group-hover:text-primary transition-colors">
                                      {problem.title}
                                    </span>
                                    <Badge variant="outline" className={`text-xs ${getDifficultyColor(problem.difficulty)}`}>
                                      {problem.difficulty}
                                    </Badge>
                                  </div>
                                  <ExternalLink className="h-3 w-3 text-muted-foreground group-hover:text-primary transition-colors" />
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Progress Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Target Problems</span>
                    <span className="font-semibold">{todaySchedule.target_problems}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Completed</span>
                    <span className="font-semibold text-accent">{todaySchedule.completed_problems}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Remaining</span>
                    <span className="font-semibold text-chart-4">
                      {todaySchedule.target_problems - todaySchedule.completed_problems}
                    </span>
                  </div>
                </div>
                <div className="pt-2 border-t">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Completion Rate</span>
                    <span className="font-semibold">
                      {Math.round((todaySchedule.completed_problems / todaySchedule.target_problems) * 100)}%
                    </span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-accent transition-all"
                      style={{
                        width: `${(todaySchedule.completed_problems / todaySchedule.target_problems) * 100}%`
                      }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Schedule Breakdown</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-primary/20" />
                    <span className="text-sm">Coding Practice</span>
                  </div>
                  <span className="text-sm font-medium">
                    {todaySchedule.schedule_blocks.filter(b => b.task_type === 'coding').length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-accent/20" />
                    <span className="text-sm">Revision</span>
                  </div>
                  <span className="text-sm font-medium">
                    {todaySchedule.schedule_blocks.filter(b => b.task_type === 'revision').length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-chart-4/20" />
                    <span className="text-sm">New Topics</span>
                  </div>
                  <span className="text-sm font-medium">
                    {todaySchedule.schedule_blocks.filter(b => b.task_type === 'new_topics').length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-muted" />
                    <span className="text-sm">Breaks</span>
                  </div>
                  <span className="text-sm font-medium">
                    {todaySchedule.schedule_blocks.filter(b => b.task_type === 'break').length}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-primary/5 border-primary/20">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  <CardTitle className="text-lg">AI Tips</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p>✅ Focus on weak areas first for maximum improvement</p>
                <p>✅ Take all scheduled breaks to maintain focus</p>
                <p>✅ Click problem links to open them directly</p>
                <p>✅ Check off completed tasks to track progress</p>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Schedule for Today</h3>
            <p className="text-muted-foreground mb-4 max-w-md mx-auto">
              Generate a personalized AI-driven schedule based on your available time and coding profile
            </p>
            {!hasProfiles && (
              <p className="text-sm text-chart-4 mb-4">
                💡 Add your coding profile first for better recommendations
              </p>
            )}
            <Button onClick={() => setDialogOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Generate Today's Schedule
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
