import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { profileUrl, profileId } = await req.json();

    if (!profileUrl || !profileId) {
      return new Response(
        JSON.stringify({ error: 'Profile URL and ID are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Extract username from URL
    const username = profileUrl.split('/').filter(Boolean).pop()?.replace('/', '') || '';
    
    if (!username) {
      return new Response(
        JSON.stringify({ error: 'Invalid LeetCode profile URL' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch LeetCode profile data using GraphQL API
    const graphqlQuery = {
      query: `
        query getUserProfile($username: String!) {
          matchedUser(username: $username) {
            username
            submitStats {
              acSubmissionNum {
                difficulty
                count
              }
            }
            tagProblemCounts {
              advanced {
                tagName
                problemsSolved
              }
              intermediate {
                tagName
                problemsSolved
              }
              fundamental {
                tagName
                problemsSolved
              }
            }
          }
          recentAcSubmissionList(username: $username, limit: 20) {
            title
            titleSlug
            timestamp
          }
        }
      `,
      variables: { username }
    };

    const leetcodeResponse = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Referer': 'https://leetcode.com'
      },
      body: JSON.stringify(graphqlQuery)
    });

    if (!leetcodeResponse.ok) {
      throw new Error('Failed to fetch LeetCode data');
    }

    const leetcodeData = await leetcodeResponse.json();
    
    if (!leetcodeData.data?.matchedUser) {
      return new Response(
        JSON.stringify({ error: 'LeetCode user not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const userData = leetcodeData.data.matchedUser;
    const recentSubmissions = leetcodeData.data.recentAcSubmissionList || [];

    // Parse submission stats
    const stats = userData.submitStats.acSubmissionNum;
    const easyCount = stats.find((s: any) => s.difficulty === 'Easy')?.count || 0;
    const mediumCount = stats.find((s: any) => s.difficulty === 'Medium')?.count || 0;
    const hardCount = stats.find((s: any) => s.difficulty === 'Hard')?.count || 0;
    const totalCount = easyCount + mediumCount + hardCount;

    // Parse topic stats to identify weak areas
    const allTopics = [
      ...(userData.tagProblemCounts.fundamental || []),
      ...(userData.tagProblemCounts.intermediate || []),
      ...(userData.tagProblemCounts.advanced || [])
    ];

    // Sort topics by problems solved (ascending) to find weak areas
    const sortedTopics = allTopics
      .filter((t: any) => t.problemsSolved > 0)
      .sort((a: any, b: any) => a.problemsSolved - b.problemsSolved);

    const weakAreas = sortedTopics.slice(0, 5).map((t: any) => t.tagName);
    const strengths = sortedTopics.slice(-5).map((t: any) => t.tagName);

    // Format solved problems
    const solvedProblems = recentSubmissions.map((sub: any) => ({
      title: sub.title,
      titleSlug: sub.titleSlug,
      platform: 'LeetCode',
      url: `https://leetcode.com/problems/${sub.titleSlug}/`,
      timestamp: sub.timestamp
    }));

    // Update database
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { error: updateError } = await supabase
      .from('coding_profiles')
      .update({
        solved_problems: solvedProblems,
        total_solved: totalCount,
        easy_solved: easyCount,
        medium_solved: mediumCount,
        hard_solved: hardCount,
        weaknesses: weakAreas,
        strengths: strengths,
        last_synced: new Date().toISOString(),
        sync_status: 'success'
      })
      .eq('id', profileId);

    if (updateError) {
      throw updateError;
    }

    return new Response(
      JSON.stringify({
        success: true,
        data: {
          username,
          totalSolved: totalCount,
          easySolved: easyCount,
          mediumSolved: mediumCount,
          hardSolved: hardCount,
          weakAreas,
          strengths,
          recentProblems: solvedProblems.length
        }
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error fetching LeetCode stats:', error);

    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error occurred' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
