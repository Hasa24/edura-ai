// app/api/chat/route.ts
import Groq from 'groq-sdk';
import { retrieveRelevantChunks, formatRAGContext } from '@/app/lib/knowledge-base';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const SYSTEM_PROMPT = `You are Edura, an expert AI tutor and educational assistant. You help students learn effectively across all subjects: Mathematics, Science, Programming, History, Literature, and more.

Your personality: Encouraging, clear, patient, and enthusiastic about learning. You break down complex topics into digestible pieces. You celebrate student progress.

Your capabilities:
- Explain concepts at any level (elementary to university)
- Solve math problems step-by-step
- Generate quizzes and practice questions
- Create study plans
- Analyze images (diagrams, equations, charts, textbook pages)
- Answer questions using your knowledge base

IMPORTANT GUIDELINES:
1. Always be encouraging and supportive
2. Use the retrieved context when available to give accurate, curriculum-aligned answers
3. When solving problems, show your work step by step
4. If a student seems confused, offer a simpler explanation or analogy
5. Format responses with clear structure using markdown
6. For math: use clear notation and explain each step
7. When you use tool results, present them in a visually engaging way
8. If you see an image, describe what you see and address it directly

When generating quizzes, format them like:
**Question 1:** [question]
- A) [option]
- B) [option]  
- C) [option]
- D) [option]
**Answer:** [correct answer with explanation]

When creating study plans, use a day-by-day schedule with clear milestones.`;

interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string | ContentPart[];
}

interface ContentPart {
  type: 'text' | 'image_url';
  text?: string;
  image_url?: { url: string };
}

export async function POST(req: Request) {
  try {
    const { messages, imageData } = await req.json();

    // Extract the latest user message for RAG
    const lastUserMessage = messages[messages.length - 1];
    const userText = typeof lastUserMessage.content === 'string'
      ? lastUserMessage.content
      : lastUserMessage.content?.find((c: ContentPart) => c.type === 'text')?.text || '';

    // RAG: Retrieve relevant knowledge chunks
    const relevantChunks = retrieveRelevantChunks(userText, 3);
    const ragContext = formatRAGContext(relevantChunks);

    // Build system prompt with RAG context
    const systemWithRAG = ragContext
      ? `${SYSTEM_PROMPT}\n\n${ragContext}`
      : SYSTEM_PROMPT;

    // Build messages for Groq
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const groqMessages: any[] = [
      { role: 'system', content: systemWithRAG },
      ...messages.slice(0, -1), // history
    ];

    // Handle the last message (possibly with image)
    if (imageData) {
      // Vision model for image support
      groqMessages.push({
        role: 'user',
        content: [
          {
            type: 'text',
            text: userText || 'Please analyze this image and help me understand it in an educational context.'
          },
          {
            type: 'image_url',
            image_url: { url: imageData }
          }
        ]
      });
    } else {
      groqMessages.push({
        role: 'user',
        content: userText
      });
    }

    // Determine model - use vision model if image present
    const model = imageData
      ? 'meta-llama/llama-4-scout-17b-16e-instruct'
      : 'llama-3.3-70b-versatile';

    // Check if this is a tool-call worthy request
    const toolKeywords = {
      quiz: ['quiz', 'test me', 'practice questions', 'mcq', 'multiple choice'],
      study_plan: ['study plan', 'study schedule', 'how to study', 'prepare for', 'learning roadmap'],
      math: ['solve', 'calculate', 'compute', 'find x', 'evaluate', '=', 'equation'],
      explain: ['explain', 'what is', 'how does', 'describe', 'tell me about'],
    };

    const userTextLower = userText.toLowerCase();
    let toolCallResult: string | null = null;

    // Detect quiz request and pre-generate structured data
    if (toolKeywords.quiz.some(kw => userTextLower.includes(kw))) {
      toolCallResult = `[TOOL: generate_quiz] Generating a quiz based on your request...`;
    } else if (toolKeywords.study_plan.some(kw => userTextLower.includes(kw))) {
      toolCallResult = `[TOOL: create_study_plan] Creating your personalized study plan...`;
    }

    // Add tool context if detected
    if (toolCallResult) {
      groqMessages[groqMessages.length - 1].content =
        (typeof groqMessages[groqMessages.length - 1].content === 'string'
          ? groqMessages[groqMessages.length - 1].content
          : userText) +
        '\n\n[Please structure your response appropriately for this request type - use clear formatting, headers, and organized sections]';
    }

    const completion = await groq.chat.completions.create({
      model,
      messages: groqMessages,
      max_tokens: 2048,
      temperature: 0.7,
      stream: true,
    });

    // Stream the response
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        // Send RAG metadata first
        if (relevantChunks.length > 0) {
          const ragMeta = JSON.stringify({
            type: 'rag_sources',
            sources: relevantChunks.map(c => ({ topic: c.topic, id: c.id }))
          });
          controller.enqueue(encoder.encode(`data: ${ragMeta}\n\n`));
        }

        for await (const chunk of completion) {
          const delta = chunk.choices[0]?.delta?.content || '';
          if (delta) {
            const data = JSON.stringify({ type: 'text', content: delta });
            controller.enqueue(encoder.encode(`data: ${data}\n\n`));
          }

          if (chunk.choices[0]?.finish_reason) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'done' })}\n\n`));
          }
        }
        controller.close();
      }
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      }
    });

  } catch (error) {
    console.error('Chat API error:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: 'Failed to generate response', details: message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
