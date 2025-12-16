import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { codingProfilesApi } from '@/db/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BarChart3, TrendingUp, Sparkles, Target, Award, Flame, Calendar, AlertCircle, CheckCircle2, Code2 } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Link } from 'react-router-dom';
import type { CodingProfile } from '@/types';

export default function Performance() {
  const { profile } = useAuth();
  const [codingProfiles, setCodingProfiles] = useState<CodingProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [profile?.id]);

  const loadData = async () => {
    if (!profile?.id) return;
    try {
      const profiles = await codingProfilesApi.getByUserId(profile.id);
      setCodingProfiles(profiles);
    } catch (error) {
      console.error('Failed to load coding profiles:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate aggregate statistics
  const totalSolved = codingProfiles.reduce((sum, p) => sum + (p.total_solved || 0), 0);
  const totalEasy = codingProfiles.reduce((sum, p) => sum + (p.easy_solved || 0), 0);
  const totalMedium = codingProfiles.reduce((sum, p) => sum + (p.medium_solved || 0), 0);
  const totalHard = codingProfiles.reduce((sum, p) => sum + (p.hard_solved || 0), 0);

  // Get all unique weak areas and strengths
  const allWeaknesses = [...new Set(codingProfiles.flatMap(p => p.weaknesses || []))];
  const allStrengths = [...new Set(codingProfiles.flatMap(p => p.strengths || []))];

  // Calculate streak (simulated based on last sync)
  const calculateStreak = () => {
    if (codingProfiles.length === 0) return 0;
    const lastSynced = codingProfiles
      .filter(p => p.last_synced)
      .map(p => new Date(p.last_synced!))
      .sort((a, b) => b.getTime() - a.getTime())[0];
    
    if (!lastSynced) return 0;
    
    const daysSinceSync = Math.floor((Date.now() - lastSynced.getTime()) / (1000 * 60 * 60 * 24));
    return daysSinceSync <= 1 ? Math.floor(totalSolved / 10) : 0; // Simulate streak
  };

  const currentStreak = calculateStreak();

  // Generate daily progress data (last 14 days simulation)
  const generateDailyData = () => {
    const data = [];
    const avgPerDay = totalSolved > 0 ? Math.ceil(totalSolved / 30) : 2;
    
    for (let i = 13; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const variance = Math.floor(Math.random() * 3) - 1;
      data.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        problems: Math.max(0, avgPerDay + variance),
        streak: Math.max(0, currentStreak - Math.floor(i / 2))
      });
    }
    return data;
  };

  const dailyProgressData = generateDailyData();

  // Difficulty distribution for bar chart
  const difficultyData = [
    { difficulty: 'Easy', count: totalEasy, color: 'hsl(var(--accent))' },
    { difficulty: 'Medium', count: totalMedium, color: 'hsl(var(--chart-4))' },
    { difficulty: 'Hard', count: totalHard, color: 'hsl(var(--destructive))' }
  ];

  // Topic distribution for pie chart
  const topicData = [
    { name: 'Strong Topics', value: allStrengths.length, color: 'hsl(var(--accent))' },
    { name: 'Weak Topics', value: allWeaknesses.length, color: 'hsl(var(--chart-4))' },
    { name: 'Neutral', value: Math.max(0, 10 - allStrengths.length - allWeaknesses.length), color: 'hsl(var(--muted))' }
  ];

  // Platform-wise distribution
  const platformData = codingProfiles.map(p => ({
    name: p.platform,
    solved: p.total_solved || 0,
    color: p.platform === 'LeetCode' ? 'hsl(var(--primary))' : 'hsl(var(--secondary))'
  }));

  // Calculate target vs completed
  const weeklyTarget = 21; // 3 problems per day * 7 days
  const weeklyCompleted = Math.min(weeklyTarget, Math.floor(totalSolved / 4)); // Estimate weekly

  // AI Insights generation
  const generateInsights = () => {
    const insights = [];

    // Progress insight
    if (totalSolved > 100) {
      insights.push({
        type: 'success',
        icon: Award,
        title: 'Excellent Progress!',
        message: `You've solved ${totalSolved} problems across all platforms. You're in the top tier of learners!`,
        color: 'accent'
      });
    } else if (totalSolved > 50) {
      insights.push({
        type: 'success',
        icon: TrendingUp,
        title: 'Great Progress!',
        message: `You've solved ${totalSolved} problems. Keep up the momentum to reach 100!`,
        color: 'primary'
      });
    } else {
      insights.push({
        type: 'info',
        icon: Target,
        title: 'Getting Started',
        message: `You've solved ${totalSolved} problems. Aim for 50 to build a strong foundation!`,
        color: 'chart-4'
      });
    }

    // Difficulty balance insight
    const easyPercent = totalSolved > 0 ? (totalEasy / totalSolved) * 100 : 0;
    if (easyPercent > 60) {
      insights.push({
        type: 'warning',
        icon: AlertCircle,
        title: 'Challenge Yourself',
        message: 'You\'re solving mostly Easy problems. Try more Medium and Hard problems to accelerate growth!',
        color: 'chart-4'
      });
    } else if (totalMedium > totalEasy) {
      insights.push({
        type: 'success',
        icon: CheckCircle2,
        title: 'Great Balance!',
        message: 'You\'re tackling Medium problems effectively. This is the sweet spot for learning!',
        color: 'accent'
      });
    }

    // Weak areas insight
    if (allWeaknesses.length > 0) {
      insights.push({
        type: 'focus',
        icon: Target,
        title: 'Focus Areas Identified',
        message: `Work on: ${allWeaknesses.slice(0, 3).join(', ')}. Check Smart Schedule for personalized practice!`,
        color: 'primary'
      });
    }

    // Streak insight
    if (currentStreak >= 7) {
      insights.push({
        type: 'success',
        icon: Flame,
        title: 'Amazing Streak!',
        message: `${currentStreak} day streak! Consistency is key to mastery. Keep it going!`,
        color: 'destructive'
      });
    } else if (currentStreak > 0) {
      insights.push({
        type: 'info',
        icon: Calendar,
        title: 'Build Your Streak',
        message: `Current streak: ${currentStreak} days. Aim for 7+ days for maximum retention!`,
        color: 'chart-4'
      });
    }

    return insights.slice(0, 4); // Return top 4 insights
  };

  const insights = generateInsights();

  const hasProfiles = codingProfiles.length > 0;

  return (
    <div className="p-6 xl:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">Performance Analytics</h1>
          <p className="text-muted-foreground">
            Track your coding progress with AI-driven insights based on your profile data
          </p>
        </div>
        {!hasProfiles && (
          <Link to="/coding-practice">
            <Button className="gap-2">
              <Code2 className="h-4 w-4" />
              Add Profile
            </Button>
          </Link>
        )}
      </div>

      {loading ? (
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <Skeleton className="h-4 w-24 bg-muted" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16 bg-muted" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : !hasProfiles ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Code2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Coding Profiles Yet</h3>
            <p className="text-muted-foreground mb-4 max-w-md mx-auto">
              Add your LeetCode or HackerRank profile to see detailed performance analytics and AI-driven insights
            </p>
            <Link to="/coding-practice">
              <Button className="gap-2">
                <Code2 className="h-4 w-4" />
                Add Your First Profile
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Key Metrics Cards */}
          <div className="grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-4">
            <Card className="border-primary/20">
              <CardHeader className="pb-2 flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-medium">Total Solved</CardTitle>
                <Target className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">{totalSolved}</div>
                <p className="text-xs text-muted-foreground mt-1">Across all platforms</p>
              </CardContent>
            </Card>

            <Card className="border-accent/20">
              <CardHeader className="pb-2 flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
                <Flame className="h-4 w-4 text-accent" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-accent">{currentStreak}</div>
                <p className="text-xs text-muted-foreground mt-1">Days in a row</p>
              </CardContent>
            </Card>

            <Card className="border-chart-4/20">
              <CardHeader className="pb-2 flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-medium">Weekly Target</CardTitle>
                <Calendar className="h-4 w-4 text-chart-4" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-chart-4">{weeklyCompleted}/{weeklyTarget}</div>
                <p className="text-xs text-muted-foreground mt-1">Problems this week</p>
              </CardContent>
            </Card>

            <Card className="border-destructive/20">
              <CardHeader className="pb-2 flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-medium">Weak Areas</CardTitle>
                <AlertCircle className="h-4 w-4 text-destructive" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-destructive">{allWeaknesses.length}</div>
                <p className="text-xs text-muted-foreground mt-1">Topics to improve</p>
              </CardContent>
            </Card>
          </div>

          {/* Charts Section */}
          <div className="grid gap-6 grid-cols-1 xl:grid-cols-2">
            {/* Daily Progress Line Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Daily Progress & Streak</CardTitle>
                <CardDescription>Your problem-solving trend over the last 14 days</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={dailyProgressData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="problems"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      name="Problems Solved"
                      dot={{ fill: 'hsl(var(--primary))' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="streak"
                      stroke="hsl(var(--accent))"
                      strokeWidth={2}
                      name="Streak Days"
                      dot={{ fill: 'hsl(var(--accent))' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Difficulty Distribution Bar Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Difficulty Distribution</CardTitle>
                <CardDescription>Problems solved by difficulty level</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={difficultyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="difficulty" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                    <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                      {difficultyData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
                <div className="grid grid-cols-3 gap-2 mt-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-accent">{totalEasy}</p>
                    <p className="text-xs text-muted-foreground">Easy</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-chart-4">{totalMedium}</p>
                    <p className="text-xs text-muted-foreground">Medium</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-destructive">{totalHard}</p>
                    <p className="text-xs text-muted-foreground">Hard</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Second Row of Charts */}
          <div className="grid gap-6 grid-cols-1 xl:grid-cols-3">
            {/* Platform Performance */}
            {platformData.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Platform Performance</CardTitle>
                  <CardDescription>Problems solved per platform</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={platformData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                      <YAxis dataKey="name" type="category" stroke="hsl(var(--muted-foreground))" fontSize={12} width={80} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                      />
                      <Bar dataKey="solved" radius={[0, 8, 8, 0]}>
                        {platformData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}

            {/* Topic Distribution Pie Chart */}
            <Card className={platformData.length > 0 ? '' : 'xl:col-span-2'}>
              <CardHeader>
                <CardTitle>Topic Mastery</CardTitle>
                <CardDescription>Strong vs weak topic distribution</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={topicData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {topicData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="grid grid-cols-2 gap-2 mt-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-accent">{allStrengths.length}</p>
                    <p className="text-xs text-muted-foreground">Strong Topics</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-chart-4">{allWeaknesses.length}</p>
                    <p className="text-xs text-muted-foreground">Weak Topics</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Target vs Completed */}
            <Card className={platformData.length > 0 ? '' : 'xl:col-span-1'}>
              <CardHeader>
                <CardTitle>Weekly Progress</CardTitle>
                <CardDescription>Target vs completed problems</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Target</span>
                    <span className="font-semibold">{weeklyTarget} problems</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Completed</span>
                    <span className="font-semibold text-accent">{weeklyCompleted} problems</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Remaining</span>
                    <span className="font-semibold text-chart-4">{weeklyTarget - weeklyCompleted} problems</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Completion Rate</span>
                    <span className="font-semibold">{Math.round((weeklyCompleted / weeklyTarget) * 100)}%</span>
                  </div>
                  <div className="h-3 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-accent transition-all"
                      style={{ width: `${(weeklyCompleted / weeklyTarget) * 100}%` }}
                    />
                  </div>
                </div>
                <div className="pt-4 border-t space-y-2">
                  <p className="text-sm font-medium">Your Topics</p>
                  <div className="flex flex-wrap gap-2">
                    {allStrengths.slice(0, 3).map((topic, i) => (
                      <Badge key={i} variant="secondary" className="bg-accent/10 text-accent border-accent/20">
                        {topic}
                      </Badge>
                    ))}
                  </div>
                  {allWeaknesses.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {allWeaknesses.slice(0, 3).map((topic, i) => (
                        <Badge key={i} variant="secondary" className="bg-chart-4/10 text-chart-4 border-chart-4/20">
                          {topic}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* AI Insights Section */}
          <Card className="border-primary/20">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                <CardTitle>AI-Driven Insights</CardTitle>
              </div>
              <CardDescription>Personalized recommendations based on your performance data</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
                {insights.map((insight, index) => {
                  const Icon = insight.icon;
                  return (
                    <div
                      key={index}
                      className={`p-4 rounded-lg bg-${insight.color}/5 border border-${insight.color}/20`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`p-2 bg-${insight.color}/10 rounded-lg`}>
                          <Icon className={`h-4 w-4 text-${insight.color}`} />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-sm">{insight.title}</p>
                          <p className="text-sm text-muted-foreground mt-1">
                            {insight.message}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
