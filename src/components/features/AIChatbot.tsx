import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card } from '@/components/ui/card';
import { Loader2, Send, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import type { ChatMessage, OpportunityContext } from '@/types';

interface AIChatbotProps {
  context: OpportunityContext;
}

export default function AIChatbot({ context }: AIChatbotProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const systemMessage: ChatMessage = {
      role: 'model',
      parts: [
        {
          text: `Hello! I'm your AI mentor assistant. I'm here to help you with the **${context.title}** opportunity at **${context.organization}**.

**Deadline:** ${new Date(context.deadline).toLocaleDateString()}

I can help you with:
- ✅ Checking your eligibility
- 📝 Step-by-step application guidance
- 💼 Resume improvement suggestions
- ⚠️ Common mistakes to avoid
- ❓ Answering your questions

How can I assist you today?`,
        },
      ],
    };
    setMessages([systemMessage]);
  }, [context]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage: ChatMessage = {
      role: 'user',
      parts: [{ text: input }],
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    const systemContext = `You are an AI mentor helping a user apply for: "${context.title}" at "${context.organization}".
Deadline: ${context.deadline}
Description: ${context.description}
Requirements: ${context.requirements.join(', ')}
User Skills: ${context.userSkills.join(', ')}
User Profile: ${context.userProfile}

Provide helpful, encouraging, and specific guidance. Be concise but thorough.`;

    const conversationHistory = [
      {
        role: 'user' as const,
        parts: [{ text: systemContext }],
      },
      {
        role: 'model' as const,
        parts: [{ text: 'I understand. I will help the user with this opportunity.' }],
      },
      ...messages.slice(1),
      userMessage,
    ];

    try {
      abortControllerRef.current = new AbortController();

      const response = await fetch(
        'https://api-integrations.appmedo.com/app-89yhackaaqrl/api-rLob8RdzAOl9/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-App-Id': 'app-89yhackaaqrl',
          },
          body: JSON.stringify({
            contents: conversationHistory,
          }),
          signal: abortControllerRef.current.signal,
        }
      );

      if (!response.ok) {
        throw new Error('Failed to get response from AI');
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('No response body');

      let accumulatedText = '';
      const assistantMessage: ChatMessage = {
        role: 'model',
        parts: [{ text: '' }],
      };

      setMessages((prev) => [...prev, assistantMessage]);

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const jsonData = JSON.parse(line.slice(6));
              const text = jsonData.candidates?.[0]?.content?.parts?.[0]?.text;
              if (text) {
                accumulatedText += text;
                setMessages((prev) => {
                  const newMessages = [...prev];
                  const lastMessage = newMessages[newMessages.length - 1];
                  if (lastMessage.role === 'model') {
                    lastMessage.parts[0].text = accumulatedText;
                  }
                  return newMessages;
                });
              }
            } catch (e) {
              console.error('Error parsing SSE data:', e);
            }
          }
        }
      }
    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.log('Request aborted');
      } else {
        console.error('AI Chat error:', error);
        toast.error('Failed to get AI response. Please try again.');
        setMessages((prev) => prev.slice(0, -1));
      }
    } finally {
      setLoading(false);
      abortControllerRef.current = null;
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex flex-col h-full bg-background">
      <div className="p-4 border-b border-border bg-card">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold">AI Mentor Assistant</h3>
            <p className="text-xs text-muted-foreground">Helping you with {context.title}</p>
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="space-y-4">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <Card
                className={`max-w-[85%] p-3 ${
                  message.role === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-card border-border'
                }`}
              >
                <div className="text-sm whitespace-pre-wrap">
                  {message.parts[0].text}
                </div>
              </Card>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <Card className="p-3 bg-card border-border">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
              </Card>
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="p-4 border-t border-border bg-card">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask me anything about this opportunity..."
            disabled={loading}
            className="flex-1"
          />
          <Button onClick={sendMessage} disabled={loading || !input.trim()} size="icon">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </div>
  );
}
