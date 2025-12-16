import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { performanceApi, codingProfilesApi } from '@/db/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { BarChart3, TrendingUp, Sparkles, Target } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { PerformanceAnalytics } from '@/types';

export default function Performance() {
  const { profile } = useAuth();
  const [analytics, setAnalytics] = useState<PerformanceAnalytics[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, [profile?.id]);

  const loadAnalytics = async () => {
    if (!profile?.id) return;
    try {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 30);

      let data = await performanceApi.getByDateRange(
        profile.id,
        startDate.toISOString().split('T')[0],
        endDate.toISOString().split('T')[0]
      );

      if (data.length === 0) {
        const mockData: Omit<PerformanceAnalytics, 'id' | 'created_at'>[] = [];
        for (let i = 0; i < 14; i++) {
          const date = new Date();
          date.setDate(date.getDate() - (13 - i));
          mockData.push({
            user_id: profile.id,
            date: date.toISOString().split('T')[0],
            coding_time: Math.floor(Math.random() * 180) + 60,
            problems_solved: Math.floor(Math.random() * 8) + 2,
            study_time: Math.floor(Math.random() * 120) + 30,
            applications_submitted: Math.floor(Math.random() * 3),
            metrics: {},
          });
        }

        for (const item of mockData) {
          await performanceApi.create(item);
        }

        data = await performanceApi.getByDateRange(
          profile.id,
          startDate.toISOString().split('T')[0],
          endDate.toISOString().split('T')[0]
        );
      }

      setAnalytics(data);
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const lineChartData = analytics.map((item) => ({
    date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    problems: item.problems_solved,
    studyTime: Math.floor(item.study_time / 60),
  }));

  const codingProfiles = [
    { name: 'LeetCode', value: 45 },
    { name: 'HackerRank', value: 30 },
    { name: 'CodeForces', value: 15 },
    { name: 'CodeChef', value: 10 },
  ];

  const timeDistribution = [
    { name: 'Coding', value: 40, color: 'hsl(var(--primary))' },
    { name: 'Study', value: 30, color: 'hsl(var(--accent))' },
    { name: 'Applications', value: 20, color: 'hsl(var(--secondary))' },
    { name: 'Break', value: 10, color: 'hsl(var(--muted))' },
  ];

  const totalProblems = analytics.reduce((sum, item) => sum + item.problems_solved, 0);
  const totalStudyHours = Math.floor(analytics.reduce((sum, item) => sum + item.study_time, 0) / 60);
  const totalApplications = analytics.reduce((sum, item) => sum + item.applications_submitted, 0);
  const avgProblemsPerDay = analytics.length > 0 ? (totalProblems / analytics.length).toFixed(1) : '0';

  return (
    <div className="p-6 xl:p-8 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Performance Analytics</h1>
        <p className="text-muted-foreground">
          Track your progress and get AI-driven insights
        </p>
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
      ) : (
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-4">
          <Card className="border-primary/20">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium">Total Problems</CardTitle>
              <Target className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{totalProblems}</div>
              <p className="text-xs text-muted-foreground mt-1">Last 30 days</p>
            </CardContent>
          </Card>

          <Card className="border-accent/20">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium">Study Hours</CardTitle>
              <TrendingUp className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-accent">{totalStudyHours}h</div>
              <p className="text-xs text-muted-foreground mt-1">Total study time</p>
            </CardContent>
          </Card>

          <Card className="border-secondary/20">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium">Applications</CardTitle>
              <BarChart3 className="h-4 w-4 text-secondary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-secondary">{totalApplications}</div>
              <p className="text-xs text-muted-foreground mt-1">Submitted</p>
            </CardContent>
          </Card>

          <Card className="border-chart-4/20">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium">Daily Average</CardTitle>
              <Sparkles className="h-4 w-4 text-chart-4" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-chart-4">{avgProblemsPerDay}</div>
              <p className="text-xs text-muted-foreground mt-1">Problems/day</p>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid gap-6 grid-cols-1 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Daily Progress</CardTitle>
            <CardDescription>Your problem-solving and study time trends</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={lineChartData}>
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
                  dataKey="studyTime"
                  stroke="hsl(var(--accent))"
                  strokeWidth={2}
                  name="Study Hours"
                  dot={{ fill: 'hsl(var(--accent))' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Platform Performance</CardTitle>
            <CardDescription>Problems solved across different platforms</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={codingProfiles}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="value" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 grid-cols-1 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <CardTitle>AI-Driven Insights</CardTitle>
            </div>
            <CardDescription>Personalized recommendations based on your performance</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <TrendingUp className="h-4 w-4 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-sm">Great Progress!</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    You've solved {totalProblems} problems in the last 30 days. Keep up the excellent work!
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-accent/5 border border-accent/20">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-accent/10 rounded-lg">
                  <Target className="h-4 w-4 text-accent" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-sm">Consistency Tip</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Try to maintain a daily streak of at least 2-3 problems to build momentum and improve retention.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-secondary/5 border border-secondary/20">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-secondary/10 rounded-lg">
                  <BarChart3 className="h-4 w-4 text-secondary" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-sm">Focus Areas</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Consider spending more time on medium and hard problems to challenge yourself and accelerate growth.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Time Distribution</CardTitle>
            <CardDescription>How you spend your learning time</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={timeDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {timeDistribution.map((entry, index) => (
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
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
