import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { schedulesApi, codingProfilesApi } from '@/db/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Calendar, Clock, Plus, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import type { Schedule, ScheduleBlock } from '@/types';

export default function SchedulePage() {
  const { profile } = useAuth();
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [availableHours, setAvailableHours] = useState('');
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    loadSchedules();
  }, [profile?.id]);

  const loadSchedules = async () => {
    if (!profile?.id) return;
    try {
      const data = await schedulesApi.getByUserId(profile.id, 7);
      setSchedules(data);
    } catch (error) {
      console.error('Failed to load schedules:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateSchedule = async () => {
    if (!profile?.id || !availableHours) {
      toast.error('Please enter available hours');
      return;
    }

    const hours = parseInt(availableHours);
    if (isNaN(hours) || hours < 1 || hours > 24) {
      toast.error('Please enter a valid number of hours (1-24)');
      return;
    }

    setGenerating(true);
    try {
      // Fetch coding profiles to identify weak areas
      const codingProfiles = await codingProfilesApi.getByUserId(profile.id);
      const allWeaknesses = codingProfiles.flatMap((p) => p.weaknesses || []);
      const primaryWeakness = allWeaknesses[0] || 'Data Structures';

      const blocks: ScheduleBlock[] = [];
      const hourBlocks = Math.floor(hours);
      let currentTime = 9;

      // Generate activities based on weak areas
      const activities = [
        { type: 'coding' as const, activity: `Practice ${primaryWeakness} Problems`, duration: 90 },
        { type: 'revision' as const, activity: `Review ${primaryWeakness} Concepts`, duration: 60 },
        { type: 'practice' as const, activity: 'Solve Medium Difficulty Problems', duration: 60 },
        { type: 'break' as const, activity: 'Break & Refresh', duration: 15 },
        { type: 'coding' as const, activity: 'Work on Weak Areas', duration: 90 },
        { type: 'revision' as const, activity: 'Review Problem-Solving Patterns', duration: 60 },
      ];

      let totalMinutes = hours * 60;
      let activityIndex = 0;

      while (totalMinutes > 0 && activityIndex < activities.length) {
        const activity = activities[activityIndex];
        const duration = Math.min(activity.duration, totalMinutes);

        const hour = Math.floor(currentTime);
        const minute = (currentTime % 1) * 60;
        const timeStr = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;

        blocks.push({
          time: timeStr,
          activity: activity.activity,
          duration,
          type: activity.type,
        });

        totalMinutes -= duration;
        currentTime += duration / 60;
        activityIndex++;
      }

      const today = new Date().toISOString().split('T')[0];
      await schedulesApi.create({
        user_id: profile.id,
        date: today,
        available_hours: hours,
        schedule_blocks: blocks,
      });

      toast.success('Schedule generated successfully!');
      setDialogOpen(false);
      setAvailableHours('');
      loadSchedules();
    } catch (error: any) {
      toast.error(error.message || 'Failed to generate schedule');
    } finally {
      setGenerating(false);
    }
  };

  const getBlockColor = (type: string) => {
    const colors: Record<string, string> = {
      coding: 'bg-primary/10 border-primary/20 text-primary',
      revision: 'bg-accent/10 border-accent/20 text-accent',
      practice: 'bg-secondary/10 border-secondary/20 text-secondary',
      break: 'bg-muted border-border text-muted-foreground',
    };
    return colors[type] || 'bg-muted';
  };

  const todaySchedule = schedules.find(
    (s) => s.date === new Date().toISOString().split('T')[0]
  );

  return (
    <div className="p-6 xl:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">Smart Daily Schedule</h1>
          <p className="text-muted-foreground">
            AI-powered personalized learning schedule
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
              <DialogTitle>Generate Daily Schedule</DialogTitle>
              <DialogDescription>
                Tell us how many hours you can study today, and we'll create a personalized schedule
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="hours">Available Study Hours</Label>
                <Input
                  id="hours"
                  type="number"
                  min="1"
                  max="24"
                  placeholder="e.g., 6"
                  value={availableHours}
                  onChange={(e) => setAvailableHours(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Enter a number between 1 and 24 hours
                </p>
              </div>
              <Button onClick={generateSchedule} disabled={generating} className="w-full gap-2">
                <Sparkles className="h-4 w-4" />
                {generating ? 'Generating...' : 'Generate Schedule'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {todaySchedule ? (
        <div className="grid gap-6 grid-cols-1 xl:grid-cols-3">
          <Card className="xl:col-span-2">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                <CardTitle>Today's Schedule</CardTitle>
              </div>
              <CardDescription>
                {todaySchedule.available_hours} hours of focused learning
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {todaySchedule.schedule_blocks.map((block, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border ${getBlockColor(block.type)} transition-all hover:shadow-md`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="flex items-center gap-2 text-sm font-medium min-w-[60px]">
                        <Clock className="h-4 w-4" />
                        {block.time}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{block.activity}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {block.duration} minutes
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline" className="capitalize">
                      {block.type}
                    </Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Schedule Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Total Time</span>
                  <span className="font-semibold">{todaySchedule.available_hours}h</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Activities</span>
                  <span className="font-semibold">{todaySchedule.schedule_blocks.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Date</span>
                  <span className="font-semibold">
                    {new Date(todaySchedule.date).toLocaleDateString()}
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
                <p>✅ Take regular breaks to maintain focus</p>
                <p>✅ Start with easier problems to build momentum</p>
                <p>✅ Review concepts before practicing</p>
                <p>✅ Track your progress daily</p>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Schedule for Today</h3>
            <p className="text-muted-foreground mb-4">
              Generate a personalized schedule based on your available time
            </p>
            <Button onClick={() => setDialogOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Generate Today's Schedule
            </Button>
          </CardContent>
        </Card>
      )}

      {schedules.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Schedules</CardTitle>
            <CardDescription>Your past week's learning schedules</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {schedules.slice(1).map((schedule) => (
                <div
                  key={schedule.id}
                  className="flex items-center justify-between p-3 rounded-lg border border-border hover:border-primary/40 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="font-medium text-sm">
                        {new Date(schedule.date).toLocaleDateString('en-US', {
                          weekday: 'long',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {schedule.schedule_blocks.length} activities
                      </p>
                    </div>
                  </div>
                  <Badge variant="secondary">{schedule.available_hours}h</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
