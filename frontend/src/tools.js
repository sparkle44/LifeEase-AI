import {
  Activity, BookOpen, BriefcaseBusiness, Calculator, Code2, FileText, Gamepad2,
  GraduationCap, HeartPulse, QrCode, Sparkles, Wallet, WandSparkles,
} from "lucide-react";

export const groups = [
  { name: "AI & writing", icon: Sparkles, color: "violet" },
  { name: "Study smarter", icon: GraduationCap, color: "blue" },
  { name: "Career studio", icon: BriefcaseBusiness, color: "orange" },
  { name: "Everyday tools", icon: Calculator, color: "green" },
  { name: "Wellbeing", icon: HeartPulse, color: "pink" },
  { name: "Play & unwind", icon: Gamepad2, color: "yellow" },
];

export const tools = [
  { id: "assistant", name: "AI assistant", description: "Think, write, and solve with Gemma.", group: "AI & writing", icon: WandSparkles, color: "violet", route: "/ai" },
  { id: "summarizer", name: "Text summarizer", description: "Turn long reads into the essentials.", group: "AI & writing", icon: FileText, color: "violet", prompt: "Summarize this text into clear key takeaways." },
  { id: "grammar", name: "Grammar & rewrite", description: "Polish a draft while keeping your voice.", group: "AI & writing", icon: Code2, color: "violet", prompt: "Correct grammar and improve clarity while preserving the original meaning." },
  { id: "notes-ai", name: "AI notes generator", description: "Create structured notes from any topic.", group: "Study smarter", icon: BookOpen, color: "blue", prompt: "Create useful study notes with headings, definitions, and a concise recap." },
  { id: "mcq", name: "MCQ generator", description: "Practice with topic-based questions.", group: "Study smarter", icon: GraduationCap, color: "blue", prompt: "Create multiple-choice questions with four options and an answer key." },
  { id: "explain", name: "Explain a topic", description: "Make difficult ideas easy to understand.", group: "Study smarter", icon: BookOpen, color: "blue", prompt: "Explain this topic simply, then give an example and a short recap." },
  { id: "study-plan", name: "Study planner", description: "Build a practical plan for your goals.", group: "Study smarter", icon: GraduationCap, color: "blue", prompt: "Create a realistic study plan with focused sessions and breaks." },
  { id: "cv", name: "CV maker", description: "Build and print a polished CV.", group: "Career studio", icon: BriefcaseBusiness, color: "orange" },
  { id: "cover-letter", name: "Cover letter", description: "Draft a tailored, confident application.", group: "Career studio", icon: FileText, color: "orange", prompt: "Write a tailored professional cover letter based on my details." },
  { id: "interview", name: "Interview prep", description: "Practice role-specific interview questions.", group: "Career studio", icon: BriefcaseBusiness, color: "orange", prompt: "Prepare interview questions for this role, with strong sample answers." },
  { id: "career", name: "Career guidance", description: "Explore a path that fits your strengths.", group: "Career studio", icon: Activity, color: "orange", prompt: "Give practical career guidance based on the interests and skills I describe." },
  { id: "calculator", name: "Scientific calculator", description: "Fast calculations, right in your browser.", group: "Everyday tools", icon: Calculator, color: "green" },
  { id: "qr", name: "QR code generator", description: "Create a QR code from text or a link.", group: "Everyday tools", icon: QrCode, color: "green" },
  { id: "password", name: "Password generator", description: "Generate a strong password locally.", group: "Everyday tools", icon: Code2, color: "green" },
  { id: "age", name: "Age calculator", description: "Find your age down to the day.", group: "Everyday tools", icon: Activity, color: "green" },
  { id: "percentage", name: "Percentage calculator", description: "Work out percentages and changes.", group: "Everyday tools", icon: Calculator, color: "green" },
  { id: "gpa", name: "GPA calculator", description: "Estimate a credit-weighted GPA.", group: "Everyday tools", icon: GraduationCap, color: "green" },
  { id: "converter", name: "Unit converter", description: "Convert common length and weight units.", group: "Everyday tools", icon: Calculator, color: "green" },
  { id: "word-counter", name: "Word counter", description: "Count words, characters, and reading time.", group: "Everyday tools", icon: FileText, color: "green" },
  { id: "text-case", name: "Text case converter", description: "Switch between useful text formats.", group: "Everyday tools", icon: Code2, color: "green" },
  { id: "bmi", name: "BMI calculator", description: "Understand your BMI estimate.", group: "Wellbeing", icon: HeartPulse, color: "pink" },
  { id: "memory", name: "Memory match", description: "Flip cards and find matching pairs.", group: "Play & unwind", icon: Gamepad2, color: "yellow" },
  { id: "number-game", name: "Number guess", description: "Find the hidden number in fewer tries.", group: "Play & unwind", icon: Gamepad2, color: "yellow" },
  { id: "word-game", name: "Word scramble", description: "Unscramble the letters before time runs out.", group: "Play & unwind", icon: Gamepad2, color: "yellow" },
  { id: "quiz-game", name: "Quick quiz", description: "Test your general knowledge.", group: "Play & unwind", icon: Gamepad2, color: "yellow" },
  { id: "math-game", name: "Math sprint", description: "Solve quick math challenges.", group: "Play & unwind", icon: Gamepad2, color: "yellow" },
];
