import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface EmailMessage {
  subject: string;
  sender: string;
  content: string;
  receivedAt: string;
  messageId: string;
}

// Categorize email based on sender, subject, and content
function categorizeEmail(sender: string, subject: string, content: string): string {
  const senderLower = sender.toLowerCase();
  const subjectLower = subject.toLowerCase();
  const contentLower = content.toLowerCase();

  // Coding platform domains
  const codingPlatforms = [
    'leetcode', 'hackerrank', 'codechef', 'codeforces', 'topcoder',
    'geeksforgeeks', 'codewars', 'exercism', 'codingame'
  ];

  if (codingPlatforms.some(platform => senderLower.includes(platform))) {
    return 'coding_platforms';
  }

  // Opportunity keywords
  const opportunityKeywords = [
    'job', 'internship', 'career', 'position', 'hiring', 'recruitment', 'application',
    'hackathon', 'scholarship', 'fellowship', 'opportunity', 'interview', 'offer',
    'apply', 'candidate', 'resume', 'cv', 'opening', 'vacancy'
  ];

  const opportunityScore = opportunityKeywords.filter(keyword =>
    subjectLower.includes(keyword) || contentLower.includes(keyword)
  ).length;

  if (opportunityScore >= 2 || opportunityKeywords.some(keyword => subjectLower.includes(keyword))) {
    return 'opportunities';
  }

  // Notification keywords
  const notificationKeywords = [
    'notification', 'alert', 'reminder', 'update', 'report', 'summary',
    'weekly', 'daily', 'progress', 'achievement', 'milestone'
  ];

  if (notificationKeywords.some(keyword => subjectLower.includes(keyword) || contentLower.includes(keyword))) {
    return 'notifications';
  }

  return 'general';
}

// Determine priority
function determinePriority(sender: string, subject: string, content: string, category: string): string {
  const subjectLower = subject.toLowerCase();
  const contentLower = content.toLowerCase();

  const highPriorityKeywords = [
    'urgent', 'important', 'deadline', 'interview', 'offer', 'final', 'action required',
    'expires', 'last chance', 'immediate'
  ];

  if (highPriorityKeywords.some(keyword => subjectLower.includes(keyword) || contentLower.includes(keyword))) {
    return 'high';
  }

  if (category === 'opportunities') {
    return 'high';
  }

  const mediumPriorityKeywords = ['reminder', 'upcoming', 'contest', 'event', 'application', 'review'];

  if (mediumPriorityKeywords.some(keyword => subjectLower.includes(keyword) || contentLower.includes(keyword))) {
    return 'medium';
  }

  return 'low';
}

// Fetch Gmail messages
async function fetchGmailMessages(accessToken: string, maxResults: number = 50): Promise<EmailMessage[]> {
  try {
    // Fetch message list
    const listResponse = await fetch(
      `https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=${maxResults}&q=in:inbox`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      }
    );

    if (!listResponse.ok) {
      throw new Error(`Gmail API error: ${listResponse.statusText}`);
    }

    const listData = await listResponse.json();
    const messages: EmailMessage[] = [];

    if (!listData.messages || listData.messages.length === 0) {
      return messages;
    }

    // Fetch details for each message
    for (const message of listData.messages.slice(0, maxResults)) {
      try {
        const detailResponse = await fetch(
          `https://gmail.googleapis.com/gmail/v1/users/me/messages/${message.id}?format=full`,
          {
            headers: {
              'Authorization': `Bearer ${accessToken}`,
            },
          }
        );

        if (!detailResponse.ok) continue;

        const detailData = await detailResponse.json();
        const headers = detailData.payload.headers;

        const subject = headers.find((h: any) => h.name === 'Subject')?.value || 'No Subject';
        const from = headers.find((h: any) => h.name === 'From')?.value || 'Unknown Sender';
        const date = headers.find((h: any) => h.name === 'Date')?.value || new Date().toISOString();

        // Extract email body
        let body = '';
        if (detailData.payload.body?.data) {
          body = atob(detailData.payload.body.data.replace(/-/g, '+').replace(/_/g, '/'));
        } else if (detailData.payload.parts) {
          const textPart = detailData.payload.parts.find((p: any) => p.mimeType === 'text/plain');
          if (textPart?.body?.data) {
            body = atob(textPart.body.data.replace(/-/g, '+').replace(/_/g, '/'));
          }
        }

        // Limit content length
        const content = body.substring(0, 1000);

        messages.push({
          subject,
          sender: from,
          content,
          receivedAt: new Date(date).toISOString(),
          messageId: message.id,
        });
      } catch (error) {
        console.error('Error fetching message details:', error);
        continue;
      }
    }

    return messages;
  } catch (error) {
    console.error('Error fetching Gmail messages:', error);
    throw error;
  }
}

// Fetch Outlook messages
async function fetchOutlookMessages(accessToken: string, maxResults: number = 50): Promise<EmailMessage[]> {
  try {
    const response = await fetch(
      `https://graph.microsoft.com/v1.0/me/mailFolders/inbox/messages?$top=${maxResults}&$select=subject,from,bodyPreview,receivedDateTime,id`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Microsoft Graph API error: ${response.statusText}`);
    }

    const data = await response.json();
    const messages: EmailMessage[] = [];

    if (!data.value || data.value.length === 0) {
      return messages;
    }

    for (const message of data.value) {
      messages.push({
        subject: message.subject || 'No Subject',
        sender: message.from?.emailAddress?.address || 'Unknown Sender',
        content: message.bodyPreview || '',
        receivedAt: message.receivedDateTime,
        messageId: message.id,
      });
    }

    return messages;
  } catch (error) {
    console.error('Error fetching Outlook messages:', error);
    throw error;
  }
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { connectionId, provider, accessToken, userId } = await req.json();

    if (!connectionId || !provider || !accessToken || !userId) {
      return new Response(
        JSON.stringify({ error: 'Missing required parameters' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch emails based on provider
    let emails: EmailMessage[] = [];
    if (provider === 'gmail') {
      emails = await fetchGmailMessages(accessToken);
    } else if (provider === 'outlook') {
      emails = await fetchOutlookMessages(accessToken);
    } else {
      return new Response(
        JSON.stringify({ error: 'Invalid provider' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Categorize and format emails
    const categorizedEmails = emails.map(email => {
      const category = categorizeEmail(email.sender, email.subject, email.content);
      const priority = determinePriority(email.sender, email.subject, email.content, category);

      return {
        user_id: userId,
        connection_id: connectionId,
        subject: email.subject,
        sender: email.sender,
        content: email.content,
        category,
        priority,
        received_at: email.receivedAt,
        is_read: false,
      };
    });

    return new Response(
      JSON.stringify({ 
        success: true, 
        emails: categorizedEmails,
        count: categorizedEmails.length 
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  } catch (error) {
    console.error('Error in fetch-emails function:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
