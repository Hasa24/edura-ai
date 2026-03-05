// app/lib/tools.ts
// Tool-calling definitions for Edura AI

export const tools = {
  generate_quiz: {
    description: "Generate a multiple-choice quiz on a given educational topic. Use when the user asks for practice questions, a quiz, or wants to test their knowledge.",
    parameters: {
      type: "object",
      properties: {
        topic: {
          type: "string",
          description: "The educational topic for the quiz (e.g., 'calculus derivatives', 'Newton laws', 'Python basics')"
        },
        num_questions: {
          type: "number",
          description: "Number of quiz questions to generate (1-5)"
        },
        difficulty: {
          type: "string",
          enum: ["beginner", "intermediate", "advanced"],
          description: "Difficulty level of the quiz"
        }
      },
      required: ["topic", "num_questions", "difficulty"]
    }
  },

  explain_concept: {
    description: "Provide a structured step-by-step explanation of a concept with examples. Use when the user wants a detailed breakdown of a concept.",
    parameters: {
      type: "object",
      properties: {
        concept: {
          type: "string",
          description: "The concept to explain"
        },
        learning_level: {
          type: "string",
          enum: ["elementary", "middle_school", "high_school", "college"],
          description: "The learner's educational level"
        }
      },
      required: ["concept", "learning_level"]
    }
  },

  solve_math: {
    description: "Solve a mathematical problem step by step. Use when the user provides a math equation or problem to solve.",
    parameters: {
      type: "object",
      properties: {
        problem: {
          type: "string",
          description: "The mathematical problem or equation to solve"
        },
        show_steps: {
          type: "boolean",
          description: "Whether to show intermediate steps"
        }
      },
      required: ["problem", "show_steps"]
    }
  },

  create_study_plan: {
    description: "Create a structured study plan for a subject or exam. Use when user asks for a study schedule or learning roadmap.",
    parameters: {
      type: "object",
      properties: {
        subject: {
          type: "string",
          description: "The subject to study"
        },
        days_available: {
          type: "number",
          description: "Number of days available for study"
        },
        goal: {
          type: "string",
          description: "The study goal (e.g., 'pass exam', 'learn basics', 'master topic')"
        }
      },
      required: ["subject", "days_available", "goal"]
    }
  }
};
