import { useEffect, useRef, useState } from 'react';
import type { GameSummary, MoveAnalysis } from '../../types';
import { explainBestMove, explainMove, explainOverall, explainVerdict } from '../../engine/explain';

interface ChatMessage {
  id: number;
  from: 'bot' | 'user';
  text: string;
}

interface Props {
  move: MoveAnalysis | null;
  summary: GameSummary;
}

let idCounter = 0;
function nextId() {
  idCounter += 1;
  return idCounter;
}

function answerFor(question: string, move: MoveAnalysis | null, summary: GameSummary): string {
  const q = question.toLowerCase();
  if (!move) return "Select a move from the list first, then ask me about it.";

  if (/(overall|summary|how did i do|accuracy)/.test(q)) return explainOverall(summary);
  if (/(best|should have|better|instead)/.test(q)) return explainBestMove(move);
  if (/(right|wrong|good|bad|correct|mistake|blunder|was (it|that))/.test(q)) return explainVerdict(move);
  if (/(why|explain|reason)/.test(q)) return explainMove(move);
  if (/(hi|hello|hey)/.test(q)) return "Hi! Ask me things like \"was that the best move?\" or \"what should I have played?\"";
  return explainMove(move);
}

const QUICK_PROMPTS = [
  'Was this the best move?',
  'Was it right or wrong?',
  'What should I have played instead?',
  'How did I do overall?',
];

export function ChatBot({ move, summary }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: nextId(), from: 'bot', text: 'Pick a move to review, or ask me a question about the game.' },
  ]);
  const [input, setInput] = useState('');
  const lastMoveRef = useRef<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!move) return;
    if (lastMoveRef.current === move.ply) return;
    lastMoveRef.current = move.ply;
    setMessages((m) => [...m, { id: nextId(), from: 'bot', text: explainMove(move) }]);
  }, [move]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  function send(text: string) {
    if (!text.trim()) return;
    setMessages((m) => [
      ...m,
      { id: nextId(), from: 'user', text },
      { id: nextId(), from: 'bot', text: answerFor(text, move, summary) },
    ]);
    setInput('');
  }

  return (
    <div className="chatbot">
      <h3>Coach</h3>
      <div className="chatbot-messages" ref={scrollRef}>
        {messages.map((m) => (
          <div key={m.id} className={`chat-bubble chat-${m.from}`}>
            {m.text}
          </div>
        ))}
      </div>
      <div className="chatbot-quick-prompts">
        {QUICK_PROMPTS.map((p) => (
          <button key={p} className="quick-prompt-btn" onClick={() => send(p)}>
            {p}
          </button>
        ))}
      </div>
      <form
        className="chatbot-input-row"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about this move…"
        />
        <button type="submit">Send</button>
      </form>
    </div>
  );
}
