import OpenAI from 'openai';
import { config } from '../config';
import { GeneratedTask } from '../types';

export class LLMService {
  private openai: OpenAI;

  constructor() {
    this.openai = new OpenAI({
      apiKey: config.llm.apiKey || 'ollama', // Ollama doesn't require a real API key
      baseURL: config.llm.baseUrl,
    });
  }

  /**
   * Generate task list from a source material using LLM
   */
  async generateTasks(
    taskSource: string,
    taskCount: number
  ): Promise<GeneratedTask[]> {
    const prompt = `You are helping create a study plan. Given the source material "${taskSource}", generate exactly ${taskCount} specific, actionable study tasks.

Each task should be:
- Atomic (can be completed in one session)
- Concrete and actionable
- Progressive (building on previous tasks)
- Focused on active learning

Return ONLY a JSON array of strings, one per task. Example format:
["Task 1 description", "Task 2 description", ...]

Do not include any other text or explanation.`;

    const completion = await this.openai.chat.completions.create({
      model: config.llm.model,
      messages: [
        {
          role: 'system',
          content: 'You are an expert study planner who creates specific, actionable learning tasks.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 1000,
    });

    const content = completion.choices[0]?.message?.content?.trim();
    if (!content) {
      throw new Error('No response from LLM');
    }

    try {
      const taskNames: string[] = JSON.parse(content);

      if (!Array.isArray(taskNames) || taskNames.length !== taskCount) {
        throw new Error(`Expected ${taskCount} tasks, got ${taskNames.length}`);
      }

      return taskNames.map(name => ({ name }));
    } catch (error) {
      throw new Error(`Failed to parse LLM response: ${error}`);
    }
  }
}

export const llmService = new LLMService();
