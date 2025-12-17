import { useEffect, useState } from 'react';
import { opportunitiesApi } from '@/db/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Briefcase, Calendar, Building2, ExternalLink, Clock, Sparkles, List } from 'lucide-react';
import type { Opportunity, OpportunityStatus } from '@/types';

export default function Opportunities() {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadOpportunities();
  }, []);

  const loadOpportunities = async () => {
    try {
      setError(null);
      const data = await opportunitiesApi.getAll();
      
      // Only update if we have data
      if (data && data.length > 0) {
        setOpportunities(data);
      } else if (opportunities.length === 0) {
        // If no data and no cached data, set error
        setError('No opportunities available at the moment.');
      }
    } catch (err) {
      console.error('Failed to load opportunities:', err);
      // Keep existing opportunities if fetch fails
      if (opportunities.length === 0) {
        setError('Failed to load opportunities. Please try again later.');
      }
    } finally {
      setLoading(false);
    }
  };

  const getOpportunityStatus = (opportunity: Opportunity): OpportunityStatus => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const startDate = new Date(opportunity.start_date);
    startDate.setHours(0, 0, 0, 0);
    
    const endDate = new Date(opportunity.end_date);
    endDate.setHours(0, 0, 0, 0);

    // Show opportunity if end date is today or in the future
    if (endDate < today) {
      return 'closed';
    } else if (startDate > today) {
      return 'upcoming';
    } else {
      return 'open';
    }
  };

  const isNewOpportunity = (createdAt: string): boolean => {
    const created = new Date(createdAt);
    const today = new Date();
    const daysDiff = Math.floor((today.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
    return daysDiff <= 7;
  };

  const getDaysUntilDeadline = (endDate: string): number => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const deadline = new Date(endDate);
    deadline.setHours(0, 0, 0, 0);
    return Math.floor((deadline.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  };

  const sortOpportunities = (opps: Opportunity[]): Opportunity[] => {
    return [...opps].sort((a, b) => {
      // Sort by closest deadline first
      const daysA = getDaysUntilDeadline(a.end_date);
      const daysB = getDaysUntilDeadline(b.end_date);
      return daysA - daysB;
    });
  };

  const filteredOpportunities = sortOpportunities(
    opportunities.filter((opp) => {
      const status = getOpportunityStatus(opp);
      if (selectedStatus === 'all') {
        return status === 'open' || status === 'upcoming';
      } else if (selectedStatus === 'open') {
        return status === 'open';
      } else if (selectedStatus === 'upcoming') {
        return status === 'upcoming';
      }
      return false;
    })
  );

  const allCount = opportunities.filter((opp) => {
    const status = getOpportunityStatus(opp);
    return status === 'open' || status === 'upcoming';
  }).length;
  const openCount = opportunities.filter((opp) => getOpportunityStatus(opp) === 'open').length;
  const upcomingCount = opportunities.filter((opp) => getOpportunityStatus(opp) === 'upcoming').length;

  const handleApplyClick = (opportunity: Opportunity, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }
    if (opportunity.application_url) {
      window.open(opportunity.application_url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleCardClick = (opportunity: Opportunity) => {
    const status = getOpportunityStatus(opportunity);
    if (status === 'open' && opportunity.application_url) {
      window.open(opportunity.application_url, '_blank', 'noopener,noreferrer');
    }
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      internship: 'bg-primary/10 text-primary border-primary/20',
      job: 'bg-accent/10 text-accent border-accent/20',
      hackathon: 'bg-secondary/10 text-secondary border-secondary/20',
      scholarship: 'bg-chart-4/10 text-chart-4 border-chart-4/20',
    };
    return colors[type] || 'bg-muted text-muted-foreground';
  };

  const getStatusBadge = (opportunity: Opportunity) => {
    const status = getOpportunityStatus(opportunity);
    const daysUntil = getDaysUntilDeadline(opportunity.end_date);
    
    if (status === 'open') {
      if (daysUntil <= 3) {
        return (
          <Badge variant="destructive" className="text-xs">
            Closing Soon
          </Badge>
        );
      }
      return (
        <Badge variant="default" className="text-xs bg-accent">
          Open
        </Badge>
      );
    } else if (status === 'upcoming') {
      return (
        <Badge variant="secondary" className="text-xs">
          Upcoming
        </Badge>
      );
    }
    return null;
  };

  return (
    <div className="p-6 xl:p-8 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Opportunities</h1>
        <p className="text-muted-foreground">
          Discover and apply to real opportunities from top companies. Click any card or "Apply Now" to visit the official application page.
        </p>
      </div>

      <Tabs value={selectedStatus} onValueChange={setSelectedStatus}>
        <TabsList>
          <TabsTrigger value="all" className="gap-2">
            <List className="h-4 w-4" />
            All ({allCount})
          </TabsTrigger>
          <TabsTrigger value="open" className="gap-2">
            <Clock className="h-4 w-4" />
            Open ({openCount})
          </TabsTrigger>
          <TabsTrigger value="upcoming" className="gap-2">
            <Sparkles className="h-4 w-4" />
            Upcoming ({upcomingCount})
          </TabsTrigger>
        </TabsList>

        <TabsContent value={selectedStatus} className="mt-6">
          {loading ? (
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
              {[...Array(6)].map((_, i) => (
                <Card key={i}>
                  <CardHeader>
                    <Skeleton className="h-6 w-3/4 bg-muted" />
                    <Skeleton className="h-4 w-1/2 bg-muted" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-20 w-full bg-muted" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredOpportunities.length > 0 ? (
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
              {filteredOpportunities.map((opportunity) => {
                const daysUntil = getDaysUntilDeadline(opportunity.end_date);
                const isNew = isNewOpportunity(opportunity.created_at);
                
                const status = getOpportunityStatus(opportunity);
                const isClickable = status === 'open' && opportunity.application_url;
                
                return (
                  <Card
                    key={opportunity.id}
                    className={`hover:shadow-lg transition-all duration-300 relative ${
                      isClickable 
                        ? 'cursor-pointer hover:border-primary/60 hover:scale-[1.02]' 
                        : 'hover:border-primary/40'
                    }`}
                    onClick={() => handleCardClick(opportunity)}
                  >
                    {isNew && (
                      <div className="absolute -top-2 -right-2 z-10">
                        <Badge className="bg-secondary text-secondary-foreground shadow-md gap-1">
                          <Sparkles className="h-3 w-3" />
                          New
                        </Badge>
                      </div>
                    )}
                    <CardHeader>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <CardTitle className="text-lg">{opportunity.title}</CardTitle>
                          <CardDescription className="flex items-center gap-1 mt-1">
                            <Building2 className="h-3 w-3" />
                            {opportunity.organization}
                          </CardDescription>
                        </div>
                        <div className="flex flex-col gap-1 items-end">
                          <Badge className={getTypeColor(opportunity.type)} variant="outline">
                            {opportunity.type}
                          </Badge>
                          {getStatusBadge(opportunity)}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-sm text-muted-foreground line-clamp-3">
                        {opportunity.description}
                      </p>
                      
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <div className="flex-1">
                            <div className="text-xs text-muted-foreground">Application Period</div>
                            <div className="font-medium">
                              {new Date(opportunity.start_date).toLocaleDateString()} - {new Date(opportunity.end_date).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                        
                        {selectedStatus === 'open' && (
                          <div className="flex items-center gap-2 text-sm">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            <span className={daysUntil <= 7 ? 'text-destructive font-medium' : 'text-muted-foreground'}>
                              {daysUntil === 0 ? 'Last day!' : daysUntil === 1 ? '1 day left' : `${daysUntil} days left`}
                            </span>
                          </div>
                        )}
                        
                        {selectedStatus === 'upcoming' && (
                          <div className="flex items-center gap-2 text-sm">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            <span className="text-muted-foreground">
                              Opens in {Math.floor((new Date(opportunity.start_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} days
                            </span>
                          </div>
                        )}
                      </div>
                      
                      {opportunity.requirements && opportunity.requirements.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-xs font-medium">Requirements:</p>
                          <div className="flex flex-wrap gap-1">
                            {opportunity.requirements.slice(0, 3).map((req, idx) => (
                              <Badge key={idx} variant="secondary" className="text-xs">
                                {req}
                              </Badge>
                            ))}
                            {opportunity.requirements.length > 3 && (
                              <Badge variant="secondary" className="text-xs">
                                +{opportunity.requirements.length - 3} more
                              </Badge>
                            )}
                          </div>
                        </div>
                      )}
                      
                      <Button
                        className="w-full gap-2"
                        onClick={(e) => handleApplyClick(opportunity, e)}
                        disabled={selectedStatus === 'upcoming'}
                      >
                        <ExternalLink className="h-4 w-4" />
                        {selectedStatus === 'upcoming' ? 'Not Open Yet' : 'Apply Now'}
                      </Button>
                  </CardContent>
                </Card>
              );
              })}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <Briefcase className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  {error || (selectedStatus === 'all' 
                    ? 'No opportunities available at the moment. Check back later for new additions!' 
                    : selectedStatus === 'open' 
                    ? 'No open opportunities at the moment. Try the "All" or "Upcoming" tab!' 
                    : 'No upcoming opportunities at the moment. Check the "All" or "Open" tab!')}
                </p>
                {error && opportunities.length === 0 && (
                  <Button 
                    onClick={loadOpportunities} 
                    className="mt-4"
                    variant="outline"
                  >
                    Retry
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
