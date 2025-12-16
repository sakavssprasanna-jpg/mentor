import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Mail, Trash2, RefreshCw, CheckCircle2 } from 'lucide-react';
import type { EmailConnection } from '@/types';

interface ConnectedAccountsProps {
  connections: EmailConnection[];
  onDisconnect: (id: string) => void;
  onSync: (id: string) => void;
  syncing: string | null;
}

export function ConnectedAccounts({ connections, onDisconnect, onSync, syncing }: ConnectedAccountsProps) {
  if (connections.length === 0) {
    return null;
  }

  const getProviderIcon = (provider: string) => {
    return provider === 'gmail' ? '📧' : '📨';
  };

  const getProviderColor = (provider: string) => {
    return provider === 'gmail' ? 'bg-red-500' : 'bg-blue-500';
  };

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium">Connected Accounts</p>
      <div className="grid gap-3">
        {connections.map((connection) => (
          <Card key={connection.id} className="border-primary/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-lg ${getProviderColor(connection.provider)} flex items-center justify-center text-xl`}>
                    {getProviderIcon(connection.provider)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{connection.email_address}</p>
                      {connection.is_active && (
                        <Badge variant="outline" className="bg-accent/10 text-accent border-accent/20">
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          Active
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground capitalize">
                      {connection.provider} • Last synced: {connection.last_synced ? new Date(connection.last_synced).toLocaleString() : 'Never'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onSync(connection.id)}
                    disabled={syncing === connection.id}
                    className="gap-2"
                  >
                    <RefreshCw className={`h-3 w-3 ${syncing === connection.id ? 'animate-spin' : ''}`} />
                    Sync
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onDisconnect(connection.id)}
                    className="gap-2 text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-3 w-3" />
                    Disconnect
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
