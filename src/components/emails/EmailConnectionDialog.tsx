import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Mail, Shield, CheckCircle2, AlertCircle } from 'lucide-react';
import type { EmailProvider } from '@/types';

interface EmailConnectionDialogProps {
  onConnect: (provider: EmailProvider) => void;
  isConnecting: boolean;
}

export function EmailConnectionDialog({ onConnect, isConnecting }: EmailConnectionDialogProps) {
  const [open, setOpen] = useState(false);

  const providers = [
    {
      id: 'gmail' as EmailProvider,
      name: 'Gmail',
      description: 'Connect your Google account',
      icon: '📧',
      color: 'bg-red-500',
    },
    {
      id: 'outlook' as EmailProvider,
      name: 'Outlook',
      description: 'Connect your Microsoft account',
      icon: '📨',
      color: 'bg-blue-500',
    },
  ];

  const handleConnect = (provider: EmailProvider) => {
    onConnect(provider);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Mail className="h-4 w-4" />
          Connect Email
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl">Connect Your Email Account</DialogTitle>
          <DialogDescription className="text-base">
            Connect your email to automatically categorize and manage your inbox with AI
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Security Notice */}
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <Shield className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <div className="space-y-2">
                  <p className="font-semibold text-sm">Secure & Private</p>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-3 w-3 text-accent" />
                      Read-only access to your inbox
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-3 w-3 text-accent" />
                      We never send or delete emails
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-3 w-3 text-accent" />
                      Encrypted token storage
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-3 w-3 text-accent" />
                      Disconnect anytime
                    </li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Provider Selection */}
          <div className="space-y-3">
            <p className="text-sm font-medium">Choose your email provider:</p>
            <div className="grid gap-3">
              {providers.map((provider) => (
                <Card
                  key={provider.id}
                  className="cursor-pointer hover:border-primary/40 transition-all"
                  onClick={() => handleConnect(provider.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-lg ${provider.color} flex items-center justify-center text-2xl`}>
                          {provider.icon}
                        </div>
                        <div>
                          <p className="font-semibold">{provider.name}</p>
                          <p className="text-sm text-muted-foreground">{provider.description}</p>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        disabled={isConnecting}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleConnect(provider.id);
                        }}
                      >
                        {isConnecting ? 'Connecting...' : 'Connect'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Important Notice */}
          <Card className="border-chart-4/20 bg-chart-4/5">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-chart-4 flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold text-sm">Demo Mode Notice</p>
                  <p className="text-sm text-muted-foreground">
                    This is a demonstration of OAuth integration. In production, you would need to:
                  </p>
                  <ul className="text-sm text-muted-foreground space-y-1 mt-2">
                    <li>• Register OAuth apps with Google and Microsoft</li>
                    <li>• Configure redirect URIs and API credentials</li>
                    <li>• Set up environment variables with client IDs and secrets</li>
                    <li>• Implement token refresh mechanism</li>
                  </ul>
                  <p className="text-sm text-muted-foreground mt-2">
                    For now, the system will use mock data to demonstrate the categorization features.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}
