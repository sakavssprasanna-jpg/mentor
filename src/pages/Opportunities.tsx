import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { opportunitiesApi } from '@/db/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import { Briefcase, Calendar, Building2, ExternalLink, X } from 'lucide-react';
import AIChatbot from '@/components/features/AIChatbot';
import type { Opportunity, OpportunityContext } from '@/types';

export default function Opportunities() {
  const { profile } = useAuth();
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [splitScreenOpen, setSplitScreenOpen] = useState(false);
  const [selectedOpportunity, setSelectedOpportunity] = useState<Opportunity | null>(null);

  useEffect(() => {
    loadOpportunities();
  }, []);

  const loadOpportunities = async () => {
    try {
      const data = await opportunitiesApi.getAll();
      setOpportunities(data);
    } catch (error) {
      console.error('Failed to load opportunities:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredOpportunities =
    selectedType === 'all'
      ? opportunities
      : opportunities.filter((opp) => opp.type === selectedType);

  const handleApplyClick = (opportunity: Opportunity) => {
    setSelectedOpportunity(opportunity);
    setSplitScreenOpen(true);
  };

  const getOpportunityContext = (opportunity: Opportunity): OpportunityContext => {
    return {
      title: opportunity.title,
      organization: opportunity.organization,
      deadline: opportunity.deadline,
      description: opportunity.description || '',
      requirements: opportunity.requirements || [],
      userSkills: profile?.skills || [],
      userProfile: profile?.full_name || 'User',
    };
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

  return (
    <div className="p-6 xl:p-8 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Present Opportunities</h1>
        <p className="text-muted-foreground">
          Discover internships, jobs, hackathons, and scholarships tailored for you
        </p>
      </div>

      <Tabs value={selectedType} onValueChange={setSelectedType}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="internship">Internships</TabsTrigger>
          <TabsTrigger value="job">Jobs</TabsTrigger>
          <TabsTrigger value="hackathon">Hackathons</TabsTrigger>
          <TabsTrigger value="scholarship">Scholarships</TabsTrigger>
        </TabsList>

        <TabsContent value={selectedType} className="mt-6">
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
              {filteredOpportunities.map((opportunity) => (
                <Card
                  key={opportunity.id}
                  className="hover:shadow-lg transition-all duration-300 hover:border-primary/40"
                >
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <CardTitle className="text-lg">{opportunity.title}</CardTitle>
                        <CardDescription className="flex items-center gap-1 mt-1">
                          <Building2 className="h-3 w-3" />
                          {opportunity.organization}
                        </CardDescription>
                      </div>
                      <Badge className={getTypeColor(opportunity.type)} variant="outline">
                        {opportunity.type}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground line-clamp-3">
                      {opportunity.description}
                    </p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span>Deadline: {new Date(opportunity.deadline).toLocaleDateString()}</span>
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
                      onClick={() => handleApplyClick(opportunity)}
                    >
                      <Briefcase className="h-4 w-4" />
                      Apply Now
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <Briefcase className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No opportunities found in this category</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={splitScreenOpen} onOpenChange={setSplitScreenOpen}>
        <DialogContent className="max-w-[95vw] h-[90vh] p-0">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <h2 className="text-lg font-semibold">Apply: {selectedOpportunity?.title}</h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSplitScreenOpen(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <ResizablePanelGroup direction="horizontal" className="flex-1">
            <ResizablePanel defaultSize={60} minSize={30}>
              <div className="h-full flex flex-col">
                <div className="p-4 border-b border-border bg-muted/30">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <ExternalLink className="h-4 w-4" />
                    <span>Application Website</span>
                  </div>
                </div>
                <iframe
                  src={selectedOpportunity?.application_url || 'about:blank'}
                  className="flex-1 w-full border-0"
                  title="Application Website"
                  sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
                />
              </div>
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize={40} minSize={25}>
              {selectedOpportunity && (
                <AIChatbot context={getOpportunityContext(selectedOpportunity)} />
              )}
            </ResizablePanel>
          </ResizablePanelGroup>
        </DialogContent>
      </Dialog>
    </div>
  );
}
