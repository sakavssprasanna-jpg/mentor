# OAuth Email Integration - Quick Setup Guide

## Current Status: Demo Mode

The email integration is currently running in **demo mode** with mock data to demonstrate the categorization and UI features. To enable real email integration, follow this guide.

## What Works Now (Demo Mode)

✅ Email connection dialog
✅ AI-powered email categorization
✅ Priority detection
✅ Email filtering and search
✅ Connected accounts UI
✅ Sync functionality (with mock data)
✅ Database schema ready
✅ Edge Function deployed

## What's Needed for Production

### 1. Gmail OAuth Setup (15 minutes)

#### Step 1: Create Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create new project or select existing
3. Enable Gmail API:
   - Go to "APIs & Services" > "Library"
   - Search for "Gmail API"
   - Click "Enable"

#### Step 2: Create OAuth Credentials
1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "OAuth client ID"
3. Configure consent screen if prompted:
   - User Type: External
   - App name: "Personal AI Mentor"
   - Support email: your email
   - Scopes: Add `gmail.readonly`
4. Application type: "Web application"
5. Name: "Personal AI Mentor - Gmail"
6. Authorized redirect URIs:
   ```
   https://your-app-domain.com/auth/gmail/callback
   http://localhost:3000/auth/gmail/callback (for testing)
   ```
7. Click "Create"
8. **Save Client ID and Client Secret**

### 2. Outlook OAuth Setup (15 minutes)

#### Step 1: Register Azure Application
1. Go to [Azure Portal](https://portal.azure.com/)
2. Navigate to "Azure Active Directory" > "App registrations"
3. Click "New registration"
4. Name: "Personal AI Mentor"
5. Supported account types: "Accounts in any organizational directory and personal Microsoft accounts"
6. Redirect URI:
   - Platform: Web
   - URI: `https://your-app-domain.com/auth/outlook/callback`
7. Click "Register"

#### Step 2: Configure API Permissions
1. Go to "API permissions"
2. Click "Add a permission"
3. Select "Microsoft Graph"
4. Select "Delegated permissions"
5. Add: `Mail.Read` and `offline_access`
6. Click "Add permissions"
7. (Optional) Click "Grant admin consent"

#### Step 3: Create Client Secret
1. Go to "Certificates & secrets"
2. Click "New client secret"
3. Description: "Personal AI Mentor Secret"
4. Expires: 24 months (or custom)
5. Click "Add"
6. **Save the secret value immediately** (won't be shown again)
7. **Save Application (client) ID** from Overview page

### 3. Configure Supabase Secrets

Add environment variables to your Supabase project:

```bash
# Using Supabase CLI
supabase secrets set GMAIL_CLIENT_ID=your_gmail_client_id
supabase secrets set GMAIL_CLIENT_SECRET=your_gmail_client_secret
supabase secrets set GMAIL_REDIRECT_URI=https://your-app.com/auth/gmail/callback

supabase secrets set OUTLOOK_CLIENT_ID=your_outlook_client_id
supabase secrets set OUTLOOK_CLIENT_SECRET=your_outlook_client_secret
supabase secrets set OUTLOOK_REDIRECT_URI=https://your-app.com/auth/outlook/callback
```

Or via Supabase Dashboard:
1. Go to Project Settings > Edge Functions
2. Add secrets one by one

### 4. Create OAuth Callback Edge Function

Create `supabase/functions/oauth-callback/index.ts`:

```typescript
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { code, provider, userId } = await req.json();

    // Get OAuth credentials from environment
    const clientId = provider === 'gmail' 
      ? Deno.env.get('GMAIL_CLIENT_ID')
      : Deno.env.get('OUTLOOK_CLIENT_ID');
    
    const clientSecret = provider === 'gmail'
      ? Deno.env.get('GMAIL_CLIENT_SECRET')
      : Deno.env.get('OUTLOOK_CLIENT_SECRET');
    
    const redirectUri = provider === 'gmail'
      ? Deno.env.get('GMAIL_REDIRECT_URI')
      : Deno.env.get('OUTLOOK_REDIRECT_URI');

    // Exchange code for tokens
    const tokenEndpoint = provider === 'gmail'
      ? 'https://oauth2.googleapis.com/token'
      : 'https://login.microsoftonline.com/common/oauth2/v2.0/token';

    const tokenResponse = await fetch(tokenEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId!,
        client_secret: clientSecret!,
        redirect_uri: redirectUri!,
        grant_type: 'authorization_code',
      }),
    });

    const tokens = await tokenResponse.json();

    if (!tokenResponse.ok) {
      throw new Error(tokens.error_description || 'Token exchange failed');
    }

    // Get user email
    let userEmail = '';
    if (provider === 'gmail') {
      const profileResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: { 'Authorization': `Bearer ${tokens.access_token}` },
      });
      const profile = await profileResponse.json();
      userEmail = profile.email;
    } else {
      const profileResponse = await fetch('https://graph.microsoft.com/v1.0/me', {
        headers: { 'Authorization': `Bearer ${tokens.access_token}` },
      });
      const profile = await profileResponse.json();
      userEmail = profile.mail || profile.userPrincipalName;
    }

    // Store connection in database
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    const { data: connection, error } = await supabase
      .from('email_connections')
      .insert({
        user_id: userId,
        provider,
        email_address: userEmail,
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        token_expires_at: new Date(Date.now() + tokens.expires_in * 1000).toISOString(),
        is_active: true,
      })
      .select()
      .single();

    if (error) throw error;

    return new Response(
      JSON.stringify({ success: true, connection }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('OAuth callback error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
```

Deploy:
```bash
supabase functions deploy oauth-callback
```

### 5. Update Frontend OAuth Handler

Update `src/pages/Emails.tsx` - replace the `handleConnect` function:

```typescript
const handleConnect = async (provider: EmailProvider) => {
  if (!profile?.id) return;
  
  setIsConnecting(true);
  try {
    // Build OAuth URL
    const clientId = provider === 'gmail' 
      ? import.meta.env.VITE_GMAIL_CLIENT_ID
      : import.meta.env.VITE_OUTLOOK_CLIENT_ID;
    
    const redirectUri = provider === 'gmail'
      ? import.meta.env.VITE_GMAIL_REDIRECT_URI
      : import.meta.env.VITE_OUTLOOK_REDIRECT_URI;

    const scope = provider === 'gmail'
      ? 'https://www.googleapis.com/auth/gmail.readonly'
      : 'Mail.Read offline_access';

    const authUrl = provider === 'gmail'
      ? `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=${scope}&access_type=offline&prompt=consent&state=${profile.id}`
      : `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=${scope}&response_mode=query&state=${profile.id}`;

    // Open OAuth popup
    window.location.href = authUrl;
  } catch (error) {
    console.error('Error initiating OAuth:', error);
    toast.error('Failed to initiate email connection');
  } finally {
    setIsConnecting(false);
  }
};
```

### 6. Create OAuth Callback Route

Create `src/pages/OAuthCallback.tsx`:

```typescript
import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '@/db/supabase';
import { toast } from 'sonner';

export default function OAuthCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    handleCallback();
  }, []);

  const handleCallback = async () => {
    const code = searchParams.get('code');
    const state = searchParams.get('state'); // userId
    const provider = window.location.pathname.includes('gmail') ? 'gmail' : 'outlook';

    if (!code || !state) {
      toast.error('Invalid OAuth callback');
      navigate('/emails');
      return;
    }

    try {
      // Call Edge Function to exchange code for tokens
      const { data, error } = await supabase.functions.invoke('oauth-callback', {
        body: { code, provider, userId: state },
      });

      if (error) throw error;

      toast.success(`${provider} account connected successfully!`);
      navigate('/emails');
    } catch (error) {
      console.error('OAuth callback error:', error);
      toast.error('Failed to connect email account');
      navigate('/emails');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
        <p className="text-muted-foreground">Connecting your email account...</p>
      </div>
    </div>
  );
}
```

Add routes to `src/routes.tsx`:

```typescript
{
  path: '/auth/gmail/callback',
  element: <OAuthCallback />,
},
{
  path: '/auth/outlook/callback',
  element: <OAuthCallback />,
},
```

### 7. Add Environment Variables

Create `.env.local`:

```env
# Gmail OAuth
VITE_GMAIL_CLIENT_ID=your_gmail_client_id
VITE_GMAIL_REDIRECT_URI=http://localhost:3000/auth/gmail/callback

# Outlook OAuth
VITE_OUTLOOK_CLIENT_ID=your_outlook_client_id
VITE_OUTLOOK_REDIRECT_URI=http://localhost:3000/auth/outlook/callback
```

For production, set these in your hosting platform (Vercel, Netlify, etc.)

## Testing

### 1. Test Gmail Connection
1. Click "Connect Email"
2. Select Gmail
3. Should redirect to Google login
4. Grant permissions
5. Should redirect back to app
6. Connection should appear in Connected Accounts
7. Click "Sync" to fetch emails

### 2. Test Outlook Connection
1. Click "Connect Email"
2. Select Outlook
3. Should redirect to Microsoft login
4. Grant permissions
5. Should redirect back to app
6. Connection should appear in Connected Accounts
7. Click "Sync" to fetch emails

### 3. Verify Categorization
1. Check that emails are correctly categorized
2. Verify priority detection
3. Test search and filters
4. Check unread counts

## Troubleshooting

### "Redirect URI mismatch"
- Verify redirect URI in OAuth app settings matches exactly
- Include protocol (http:// or https://)
- No trailing slash

### "Invalid scope"
- Check scope permissions in OAuth app
- For Gmail: `gmail.readonly`
- For Outlook: `Mail.Read` and `offline_access`

### "Token expired"
- Implement token refresh mechanism
- Check token_expires_at before API calls
- Use refresh_token to get new access_token

### No emails fetched
- Check API permissions
- Verify access token is valid
- Check Edge Function logs
- Verify user has emails in inbox

## Security Checklist

- [ ] OAuth credentials stored in environment variables
- [ ] Redirect URIs configured correctly
- [ ] Read-only scopes only
- [ ] HTTPS in production
- [ ] Token encryption (recommended)
- [ ] Rate limiting implemented
- [ ] Error handling for all API calls
- [ ] User can disconnect anytime
- [ ] Privacy policy updated
- [ ] Terms of service updated

## Next Steps

After completing OAuth setup:

1. **Test thoroughly** with real email accounts
2. **Monitor API usage** and respect rate limits
3. **Implement token refresh** for long-term connections
4. **Add error recovery** for network issues
5. **Optimize sync frequency** based on usage
6. **Consider incremental sync** for large inboxes
7. **Add user notifications** for new emails
8. **Implement email threading** for better UX
9. **Add attachment support** if needed
10. **Set up monitoring** and alerts

## Support

For issues or questions:
- Check Edge Function logs in Supabase Dashboard
- Review browser console for errors
- Verify OAuth app settings
- Test with different email accounts
- Check API rate limits

## Estimated Time

- **Gmail Setup**: 15 minutes
- **Outlook Setup**: 15 minutes
- **Supabase Configuration**: 10 minutes
- **Frontend Updates**: 20 minutes
- **Testing**: 30 minutes
- **Total**: ~90 minutes

## Demo Mode vs Production

| Feature | Demo Mode | Production |
|---------|-----------|------------|
| OAuth Flow | ❌ Simulated | ✅ Real |
| Email Fetching | ❌ Mock data | ✅ Real emails |
| Categorization | ✅ Working | ✅ Working |
| Priority Detection | ✅ Working | ✅ Working |
| UI/UX | ✅ Complete | ✅ Complete |
| Database | ✅ Ready | ✅ Ready |
| Edge Functions | ✅ Deployed | ✅ Ready |

The system is fully functional in demo mode for showcasing features. Follow this guide to enable real email integration.
