import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { opportunitiesApi, codingProfilesApi, performanceApi } from '@/db/api';
import { Briefcase, Code2, TrendingUp, Calendar, Target, Zap } from 'lucide-react';
import type { Opportunity, CodingProfile, PerformanceAnalytics } from '@/types';

export default function Dashboard() {
  const { profile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [codingProfiles, setCodingProfiles] = useState<CodingProfile[]>([]);
  const [recentPerformance, setRecentPerformance] = useState<PerformanceAnalytics[]>([]);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const [opps, coding, perf] = await Promise.all([
          opportunitiesApi.getAll(),
          profile?.id ? codingProfilesApi.getByUserId(profile.id) : Promise.resolve([]),
          profile?.id ? performanceApi.getByUserId(profile.id, 7) : Promise.resolve([]),
        ]);
        setOpportunities(opps.slice(0, 3));
        setCodingProfiles(coding);
        setRecentPerformance(perf);
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, [profile?.id]);

  const totalSolved = codingProfiles.reduce((sum, p) => sum + p.total_solved, 0);
  const weeklyProblems = recentPerformance.reduce((sum, p) => sum + p.problems_solved, 0);
  const weeklyStudyTime = recentPerformance.reduce((sum, p) => sum + p.study_time, 0);
  const upcomingDeadlines = opportunities.filter(
    (opp) => new Date(opp.deadline) > new Date()
  ).length;

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="p-6 xl:p-8 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">
          {getGreeting()}, {profile?.full_name || 'there'}! 👋
        </h1>
        <p className="text-muted-foreground">
          Here's your personalized learning dashboard for today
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
          <Card className="border-primary/20 hover:border-primary/40 transition-colors">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium">Total Problems Solved</CardTitle>
              <Code2 className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">{totalSolved}</div>
              <p className="text-xs text-muted-foreground mt-1">Across all platforms</p>
            </CardContent>
          </Card>

          <Card className="border-accent/20 hover:border-accent/40 transition-colors">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium">This Week</CardTitle>
              <TrendingUp className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-accent">{weeklyProblems}</div>
              <p className="text-xs text-muted-foreground mt-1">Problems solved</p>
            </CardContent>
          </Card>

          <Card className="border-secondary/20 hover:border-secondary/40 transition-colors">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium">Study Time</CardTitle>
              <Target className="h-4 w-4 text-secondary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-secondary">
                {Math.floor(weeklyStudyTime / 60)}h
              </div>
              <p className="text-xs text-muted-foreground mt-1">This week</p>
            </CardContent>
          </Card>

          <Card className="border-chart-4/20 hover:border-chart-4/40 transition-colors">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-medium">Upcoming Deadlines</CardTitle>
              <Calendar className="h-4 w-4 text-chart-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-chart-4">{upcomingDeadlines}</div>
              <p className="text-xs text-muted-foreground mt-1">Opportunities available</p>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid gap-6 grid-cols-1 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" />
              <CardTitle>Today's Focus</CardTitle>
            </div>
            <CardDescription>Your personalized priorities for today</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3 p-3 rounded-lg bg-primary/5 border border-primary/20">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Code2 className="h-4 w-4 text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-sm">Practice Dynamic Programming</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Focus on your weak areas to improve problem-solving skills
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-lg bg-accent/5 border border-accent/20">
              <div className="p-2 bg-accent/10 rounded-lg">
                <Briefcase className="h-4 w-4 text-accent" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-sm">Review Upcoming Opportunities</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {upcomingDeadlines} opportunities with approaching deadlines
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary/5 border border-secondary/20">
              <div className="p-2 bg-secondary/10 rounded-lg">
                <Target className="h-4 w-4 text-secondary" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-sm">Complete Daily Schedule</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Stay on track with your personalized learning plan
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-primary" />
              <CardTitle>Recent Opportunities</CardTitle>
            </div>
            <CardDescription>Latest opportunities matching your profile</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              [...Array(3)].map((_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-4 w-full bg-muted" />
                  <Skeleton className="h-3 w-2/3 bg-muted" />
                </div>
              ))
            ) : opportunities.length > 0 ? (
              opportunities.map((opp) => (
                <div
                  key={opp.id}
                  className="p-3 rounded-lg border border-border hover:border-primary/40 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{opp.title}</p>
                      <p className="text-xs text-muted-foreground mt-1">{opp.organization}</p>
                    </div>
                    <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary">
                      {opp.type}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Deadline: {new Date(opp.deadline).toLocaleDateString()}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                No opportunities available yet
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
