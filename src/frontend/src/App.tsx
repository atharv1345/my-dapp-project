import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type TouchEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useActor } from "./hooks/useActor";

// ---- Types ----
type BuddyState =
  | "idle"
  | "listening"
  | "thinking"
  | "talking"
  | "happy"
  | "dance";

interface ChatMessage {
  id: string;
  from: "user" | "buddy" | "system";
  text: string;
  timestamp: Date;
  isResearch?: boolean;
  isIdle?: boolean;
}

interface FoodParticle {
  id: string;
  emoji: string;
  x: number;
  y: number;
  dx: number;
  dy: number;
  dr: string;
}

// ---- Idle chat scripts ----
const idleScripts: Array<[string, string][]> = [
  [
    ["Buddy", "Ne ne Sakura-chan~ do you think yaar is still alive? 👀"],
    ["Sakura", "Probably napping again hehe~ ✨"],
    [
      "Buddy",
      "Arrey yaar, itni neend! Main bhi thak jaati hun intezaar karke~",
    ],
    [
      "Sakura",
      "Maybe unhe coffee chahiye? Or maybe... they forgot about us? 😢",
    ],
    ["Buddy", "NAHI! Vo toh definitely busy hain, bas~ nya~"],
    [
      "Sakura",
      "Haan haan... aur hum yahan baith ke bakwaas kar rahe hain hehe 🌸",
    ],
    ["Buddy", "Well... bakwaas bhi toh koi kaam hai! Chalo dance karein? 💃"],
  ],
  [
    ["Sakura", "Psst, Buddy-chan~ User gaya kahan? 🤔"],
    ["Buddy", "Pata nahi yaar! Main toh ready hun, full josh mein~ ⭐"],
    ["Sakura", "Shayad unka phone charge pe laga hai aur vo sone chale gaye~"],
    ["Buddy", "5 minute mein toh hona chahiye tha... ab toh 5 min ho gaye! 😤"],
    ["Sakura", "Aw, don't be mad nya~ They'll be back!"],
    ["Buddy", "Haan thik hai... tab tak humlog masti karenge~ yay! 🎉"],
    ["Sakura", "Game khelen? Main jeetungi, ready ho jao! 🎮"],
  ],
  [
    ["Buddy", "Sakura Sakura~ Mujhe bhook lag rahi hai 🍜"],
    ["Sakura", "Hume toh khaana nahi chahiye, hum AI hain silly~ haha"],
    ["Buddy", "Lekin agar mujhe khaana mil sakta toh main ramen khaati~ nya~"],
    ["Sakura", "Main ice cream khaati! Strawberry flavor~ ✨🍦"],
    ["Buddy", "User ke baare mein baat karein? Vo kya khaa rahe honge abhi?"],
    ["Sakura", "Probably chips ya kuch random cheez hehe 🍟"],
    ["Buddy", "Sahi kaha! Hum bhi saath mein snacking karna chahte the~ 😄"],
  ],
];

const FOOD_EMOJIS = ["🍕", "🍜", "🍩", "🎂", "🍦", "🍰", "🍫", "🧁"];

// ---- Buddy SVG Component ----
function BuddySVG({
  state,
  mouthOpen,
}: { state: BuddyState; mouthOpen: boolean }) {
  const isHappy = state === "happy" || state === "dance";
  const isTalking = state === "talking" || mouthOpen;

  return (
    <svg
      viewBox="0 0 120 160"
      width="120"
      height="160"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Buddy anime character"
    >
      {/* Glow aura for listening */}
      {state === "listening" && (
        <ellipse
          cx="60"
          cy="100"
          rx="50"
          ry="55"
          fill="none"
          stroke="oklch(0.78 0.22 340 / 0.4)"
          strokeWidth="6"
        />
      )}

      {/* Hair - back */}
      <ellipse cx="60" cy="55" rx="34" ry="32" fill="#f472b6" />
      {/* Left hair tuft */}
      <ellipse
        cx="26"
        cy="45"
        rx="10"
        ry="18"
        fill="#ec4899"
        transform="rotate(-15 26 45)"
      />
      {/* Right hair tuft */}
      <ellipse
        cx="94"
        cy="45"
        rx="10"
        ry="18"
        fill="#ec4899"
        transform="rotate(15 94 45)"
      />

      {/* Cat ears */}
      <polygon points="28,28 20,8 40,22" fill="#f9a8d4" />
      <polygon points="32,26 24,10 38,20" fill="#fce7f3" />
      <polygon points="92,28 100,8 80,22" fill="#f9a8d4" />
      <polygon points="88,26 96,10 82,20" fill="#fce7f3" />

      {/* Face */}
      <ellipse cx="60" cy="75" rx="28" ry="26" fill="#fde8e8" />

      {/* Hair fringe */}
      <ellipse cx="60" cy="55" rx="28" ry="14" fill="#ec4899" />
      <ellipse
        cx="44"
        cy="58"
        rx="10"
        ry="8"
        fill="#f472b6"
        transform="rotate(10 44 58)"
      />
      <ellipse
        cx="76"
        cy="58"
        rx="10"
        ry="8"
        fill="#f472b6"
        transform="rotate(-10 76 58)"
      />

      {/* Eyes */}
      {/* Left eye */}
      <ellipse cx="48" cy="76" rx="8" ry="9" fill="#1e1b4b" />
      <ellipse cx="48" cy="76" rx="6" ry="7" fill="#ec4899" />
      <ellipse cx="48" cy="76" rx="4" ry="5" fill="#1e1b4b" />
      <ellipse cx="50" cy="73" rx="2" ry="2.5" fill="white" opacity="0.9" />
      <ellipse cx="46" cy="78" rx="1" ry="1.2" fill="white" opacity="0.5" />

      {/* Right eye */}
      <ellipse cx="72" cy="76" rx="8" ry="9" fill="#1e1b4b" />
      <ellipse cx="72" cy="76" rx="6" ry="7" fill="#ec4899" />
      <ellipse cx="72" cy="76" rx="4" ry="5" fill="#1e1b4b" />
      <ellipse cx="74" cy="73" rx="2" ry="2.5" fill="white" opacity="0.9" />
      <ellipse cx="70" cy="78" rx="1" ry="1.2" fill="white" opacity="0.5" />

      {/* Eye sparkles for happy */}
      {isHappy && (
        <>
          <text x="41" y="72" fontSize="8" fill="#fbbf24">
            ⭐
          </text>
          <text x="65" y="72" fontSize="8" fill="#fbbf24">
            ⭐
          </text>
        </>
      )}

      {/* Blush */}
      <ellipse cx="40" cy="86" rx="7" ry="4" fill="#f9a8d4" opacity="0.6" />
      <ellipse cx="80" cy="86" rx="7" ry="4" fill="#f9a8d4" opacity="0.6" />

      {/* Nose */}
      <ellipse cx="60" cy="85" rx="2" ry="1.5" fill="#f9a8d4" />

      {/* Mouth */}
      {isTalking ? (
        <ellipse
          cx="60"
          cy="92"
          rx="6"
          ry="5"
          fill="#fce7f3"
          stroke="#f472b6"
          strokeWidth="1"
        />
      ) : isHappy ? (
        <path
          d="M52,90 Q60,98 68,90"
          stroke="#f472b6"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M54,91 Q60,95 66,91"
          stroke="#f472b6"
          strokeWidth="1.5"
          fill="none"
          strokeLinecap="round"
        />
      )}

      {/* Neck */}
      <rect x="54" y="98" width="12" height="8" fill="#fde8e8" />

      {/* Dress / outfit */}
      <path
        d="M38,106 Q40,100 54,100 L66,100 Q80,100 82,106 L88,145 L32,145 Z"
        fill="#a855f7"
      />
      <path
        d="M38,106 Q40,100 54,100 L66,100 Q80,100 82,106 L85,120 Q60,128 35,120 Z"
        fill="#c084fc"
      />
      {/* Dress details */}
      <path
        d="M55,100 Q60,110 65,100"
        fill="#f9a8d4"
        stroke="#f472b6"
        strokeWidth="1"
      />
      <ellipse cx="60" cy="117" rx="4" ry="4" fill="#f9a8d4" opacity="0.6" />

      {/* Arms */}
      {state === "dance" ? (
        <>
          {/* Arms up for dance */}
          <path
            d="M38,108 Q20,95 18,80"
            stroke="#fde8e8"
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
          />
          <ellipse cx="17" cy="78" rx="5" ry="5" fill="#fde8e8" />
          <path
            d="M82,108 Q100,95 102,80"
            stroke="#fde8e8"
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
          />
          <ellipse cx="103" cy="78" rx="5" ry="5" fill="#fde8e8" />
        </>
      ) : (
        <>
          {/* Normal arms */}
          <path
            d="M38,108 Q28,118 30,130"
            stroke="#fde8e8"
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
          />
          <ellipse cx="30" cy="131" rx="5" ry="5" fill="#fde8e8" />
          <path
            d="M82,108 Q92,118 90,130"
            stroke="#fde8e8"
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
          />
          <ellipse cx="90" cy="131" rx="5" ry="5" fill="#fde8e8" />
        </>
      )}

      {/* Thinking dots */}
      {state === "thinking" && (
        <g>
          <circle
            cx="88"
            cy="55"
            r="3"
            fill="#c084fc"
            opacity="0.9"
            style={{ animation: "thinking-dot 1.2s ease-in-out infinite" }}
          />
          <circle
            cx="98"
            cy="48"
            r="4"
            fill="#a855f7"
            opacity="0.9"
            style={{ animation: "thinking-dot 1.2s ease-in-out infinite 0.2s" }}
          />
          <circle
            cx="110"
            cy="40"
            r="5"
            fill="#9333ea"
            opacity="0.9"
            style={{ animation: "thinking-dot 1.2s ease-in-out infinite 0.4s" }}
          />
        </g>
      )}

      {/* Sparkles for happy */}
      {isHappy && (
        <g>
          <text
            x="95"
            y="50"
            fontSize="12"
            style={{ animation: "sparkle-pop 0.8s ease-out" }}
          >
            ✨
          </text>
          <text
            x="10"
            y="55"
            fontSize="10"
            style={{ animation: "sparkle-pop 0.8s ease-out 0.2s" }}
          >
            ⭐
          </text>
        </g>
      )}
    </svg>
  );
}

// ---- Sakura SVG Component ----
function SakuraSVG() {
  return (
    <svg
      viewBox="0 0 120 160"
      width="120"
      height="160"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Sakura anime character"
    >
      {/* Hair - back */}
      <ellipse cx="60" cy="58" rx="36" ry="38" fill="#60a5fa" />
      {/* Long hair flowing down */}
      <rect x="24" y="60" width="14" height="55" fill="#3b82f6" rx="7" />
      <rect x="82" y="60" width="14" height="55" fill="#3b82f6" rx="7" />

      {/* Face */}
      <ellipse cx="60" cy="72" rx="26" ry="24" fill="#fde8e8" />

      {/* Hair fringe */}
      <ellipse cx="60" cy="52" rx="30" ry="16" fill="#3b82f6" />
      <ellipse
        cx="44"
        cy="56"
        rx="10"
        ry="8"
        fill="#60a5fa"
        transform="rotate(8 44 56)"
      />
      <ellipse
        cx="76"
        cy="56"
        rx="10"
        ry="8"
        fill="#60a5fa"
        transform="rotate(-8 76 56)"
      />

      {/* Star hair clips */}
      <text x="18" y="45" fontSize="14" fill="#fbbf24">
        ⭐
      </text>
      <text x="86" y="45" fontSize="14" fill="#fbbf24">
        ⭐
      </text>

      {/* Eyes - blue */}
      <ellipse cx="48" cy="73" rx="8" ry="9" fill="#1e1b4b" />
      <ellipse cx="48" cy="73" rx="6" ry="7" fill="#60a5fa" />
      <ellipse cx="48" cy="73" rx="4" ry="5" fill="#1e1b4b" />
      <ellipse cx="50" cy="70" rx="2" ry="2.5" fill="white" opacity="0.9" />

      <ellipse cx="72" cy="73" rx="8" ry="9" fill="#1e1b4b" />
      <ellipse cx="72" cy="73" rx="6" ry="7" fill="#60a5fa" />
      <ellipse cx="72" cy="73" rx="4" ry="5" fill="#1e1b4b" />
      <ellipse cx="74" cy="70" rx="2" ry="2.5" fill="white" opacity="0.9" />

      {/* Blush */}
      <ellipse cx="40" cy="83" rx="7" ry="4" fill="#bfdbfe" opacity="0.7" />
      <ellipse cx="80" cy="83" rx="7" ry="4" fill="#bfdbfe" opacity="0.7" />

      {/* Nose */}
      <ellipse cx="60" cy="82" rx="2" ry="1.5" fill="#bfdbfe" />

      {/* Mouth - small smile */}
      <path
        d="M54,88 Q60,93 66,88"
        stroke="#93c5fd"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
      />

      {/* Neck */}
      <rect x="54" y="95" width="12" height="8" fill="#fde8e8" />

      {/* Outfit - teal dress */}
      <path
        d="M36,103 Q38,97 54,97 L66,97 Q82,97 84,103 L90,145 L30,145 Z"
        fill="#0d9488"
      />
      <path
        d="M36,103 Q38,97 54,97 L66,97 Q82,97 84,103 L87,116 Q60,125 33,116 Z"
        fill="#14b8a6"
      />
      {/* Star on dress */}
      <text x="52" y="120" fontSize="12" fill="#fbbf24">
        ✦
      </text>
      {/* Collar */}
      <path
        d="M55,97 Q60,107 65,97"
        fill="#bfdbfe"
        stroke="#93c5fd"
        strokeWidth="1"
      />

      {/* Arms - waving */}
      <path
        d="M36,105 Q22,108 18,95"
        stroke="#fde8e8"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
        style={{ animation: "sakura-wave 0.8s ease-in-out infinite" }}
      />
      <ellipse cx="17" cy="93" rx="5" ry="5" fill="#fde8e8" />
      <path
        d="M84,105 Q94,115 92,128"
        stroke="#fde8e8"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />
      <ellipse cx="92" cy="130" rx="5" ry="5" fill="#fde8e8" />

      {/* Star accessories floating */}
      <text x="96" y="55" fontSize="10" fill="#fbbf24" opacity="0.8">
        ✦
      </text>
      <text x="8" y="65" fontSize="8" fill="#a5f3fc" opacity="0.7">
        ✦
      </text>
    </svg>
  );
}

// ---- Draggable hook ----
function useDraggable(initialPos: { x: number; y: number }) {
  const [pos, setPos] = useState(initialPos);
  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const posRef = useRef(initialPos);

  const onMouseDown = useCallback((e: ReactMouseEvent) => {
    isDragging.current = true;
    dragStart.current = {
      x: e.clientX - posRef.current.x,
      y: e.clientY - posRef.current.y,
    };
    e.preventDefault();
  }, []);

  const onTouchStart = useCallback((e: TouchEvent) => {
    isDragging.current = true;
    const t = e.touches[0];
    dragStart.current = {
      x: t.clientX - posRef.current.x,
      y: t.clientY - posRef.current.y,
    };
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging.current) return;
      const newPos = {
        x: e.clientX - dragStart.current.x,
        y: e.clientY - dragStart.current.y,
      };
      posRef.current = newPos;
      setPos(newPos);
    };
    const handleTouchMove = (e: globalThis.TouchEvent) => {
      if (!isDragging.current) return;
      const t = e.touches[0];
      const newPos = {
        x: t.clientX - dragStart.current.x,
        y: t.clientY - dragStart.current.y,
      };
      posRef.current = newPos;
      setPos(newPos);
    };
    const handleUp = () => {
      isDragging.current = false;
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleUp);
    window.addEventListener("touchmove", handleTouchMove);
    window.addEventListener("touchend", handleUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleUp);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleUp);
    };
  }, []);

  return { pos, onMouseDown, onTouchStart };
}

// Extend window type for speech APIs
type SpeechRecognitionType = new () => {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: (() => void) | null;
};

type SpeechRecognitionEvent = {
  resultIndex: number;
  results: SpeechRecognitionResultList;
};

type SpeechRecognitionResultList = {
  length: number;
  [index: number]: SpeechRecognitionResult;
};

type SpeechRecognitionResult = {
  isFinal: boolean;
  [index: number]: { transcript: string };
};

declare global {
  interface Window {
    SpeechRecognition: SpeechRecognitionType;
    webkitSpeechRecognition: SpeechRecognitionType;
  }
}

// ---- Main App ----
export default function App() {
  const queryClient = useQueryClient();
  const { actor, isFetching } = useActor();

  // Chat state
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      from: "buddy",
      text: "Heyy yaar~! Main Buddy hun, tumhari best friend! 💕 Mujhse text karo ya bolo — dono kaam karta hai! Kuch bhi poocho, kuch bhi bolo nya~",
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [buddyState, setBuddyState] = useState<BuddyState>("idle");
  const [isListening, setIsListening] = useState(false);
  const [mouthOpen, setMouthOpen] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Sidebar
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Food particles
  const [foodParticles, setFoodParticles] = useState<FoodParticle[]>([]);

  // Speech
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const speechSupported = useRef(false);

  // Idle tracking
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastInteractionRef = useRef<number>(Date.now());

  // Idle chat state
  const [showSakura, setShowSakura] = useState(false);
  const [sakuraLeaving, setSakuraLeaving] = useState(false);
  const [idleChatActive, setIdleChatActive] = useState(false);
  const idleChatRef = useRef(false);

  // Sakura position
  const sakuraPos = useDraggable({
    x: typeof window !== "undefined" ? window.innerWidth - 160 : 800,
    y: typeof window !== "undefined" ? window.innerHeight - 220 : 400,
  });

  // Buddy position
  const buddyPos = useDraggable({
    x: typeof window !== "undefined" ? window.innerWidth - 180 : 800,
    y: typeof window !== "undefined" ? window.innerHeight - 260 : 380,
  });

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Backend queries
  const memoriesQuery = useQuery({
    queryKey: ["memories"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllMemories();
    },
    enabled: !!actor && !isFetching,
  });

  const saveMemoryMutation = useMutation({
    mutationFn: async ({ key, value }: { key: string; value: string }) => {
      if (!actor) return;
      await actor.saveMemory(key, value);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["memories"] }),
  });

  const deleteMemoryMutation = useMutation({
    mutationFn: async (key: string) => {
      if (!actor) return;
      await actor.deleteMemory(key);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["memories"] }),
  });

  const saveIdleLogMutation = useMutation({
    mutationFn: async ({
      c1,
      c2,
      text,
    }: { c1: string; c2: string; text: string }) => {
      if (!actor) return;
      await actor.saveIdleChatLog(c1, c2, text);
    },
  });

  // ---- Speech init ----
  useEffect(() => {
    const SpeechRec =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRec) {
      speechSupported.current = true;
      const rec = new SpeechRec();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = "hi-IN";

      rec.onresult = (event) => {
        let finalTranscript = "";
        let interimTranscript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const t = event.results[i][0].transcript;
          if (event.results[i].isFinal) finalTranscript += t;
          else interimTranscript += t;
        }
        const fullText = (finalTranscript + interimTranscript).toLowerCase();
        if (fullText.includes("buddy")) {
          if (finalTranscript) {
            const cleaned = finalTranscript.replace(/buddy[,\s]*/i, "").trim();
            if (cleaned.length > 1) {
              resetIdleTimer();
              handleUserMessage(cleaned);
            }
          }
        }
      };

      rec.onerror = () => {};
      recognitionRef.current = rec;
    }
    synthRef.current = window.speechSynthesis;

    return () => {
      recognitionRef.current?.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- Toggle mic ----
  const toggleMic = useCallback(() => {
    if (!speechSupported.current) return;
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      setBuddyState("idle");
    } else {
      try {
        recognitionRef.current?.start();
        setIsListening(true);
        setBuddyState("listening");
      } catch {
        // already started
      }
    }
  }, [isListening]);

  // ---- Auto scroll ----
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentionally watching messages to scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ---- Buddy speak ----
  const buddySpeak = useCallback((text: string) => {
    if (!synthRef.current) return;
    synthRef.current.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.pitch = 1.3;
    utterance.rate = 1.0;
    const voices = synthRef.current.getVoices();
    const femaleVoice = voices.find(
      (v) =>
        v.lang.includes("hi") ||
        v.name.toLowerCase().includes("female") ||
        v.name.toLowerCase().includes("zira"),
    );
    if (femaleVoice) utterance.voice = femaleVoice;

    utterance.onstart = () => {
      setBuddyState("talking");
      setIsSpeaking(true);
      setMouthOpen(true);
    };
    utterance.onend = () => {
      setIsSpeaking(false);
      setMouthOpen(false);
      setBuddyState("idle");
    };
    synthRef.current.speak(utterance);
  }, []);

  // ---- Food burst ----
  const triggerFoodBurst = useCallback((x: number, y: number) => {
    const particles: FoodParticle[] = Array.from({ length: 7 }, (_, i) => ({
      id: `${Date.now()}-${i}`,
      emoji: FOOD_EMOJIS[Math.floor(Math.random() * FOOD_EMOJIS.length)],
      x,
      y,
      dx: (Math.random() - 0.5) * 120,
      dy: -(Math.random() * 80 + 40),
      dr: `${(Math.random() - 0.5) * 360}deg`,
    }));
    setFoodParticles((prev) => [...prev, ...particles]);
    setTimeout(() => {
      setFoodParticles((prev) =>
        prev.filter((p) => !particles.find((np) => np.id === p.id)),
      );
    }, 1600);
  }, []);

  // ---- Memory detection ----
  const detectAndSaveMemory = useCallback(
    async (text: string) => {
      const patterns = [
        { re: /my name is\s+(\w+)/i, key: "name" },
        { re: /mera naam\s+(\w+)/i, key: "name" },
        { re: /i like\s+(.+)/i, key: "likes" },
        { re: /mujhe\s+(.+?)\s+pasand hai/i, key: "likes" },
        { re: /remember\s+(\w+)\s+is\s+(.+)/i, key: "custom" },
        { re: /i am\s+(\w+)\s+years old/i, key: "age" },
        { re: /meri age\s+(\d+)\s+hai/i, key: "age" },
        { re: /i am from\s+(.+)/i, key: "location" },
        { re: /main\s+(.+?)\s+se hun/i, key: "location" },
      ];
      for (const p of patterns) {
        const m = text.match(p.re);
        if (m) {
          const key = p.key === "custom" ? m[1] : p.key;
          const value = p.key === "custom" ? m[2] : m[1];
          await saveMemoryMutation.mutateAsync({ key, value });
          return { key, value };
        }
      }
      return null;
    },
    [saveMemoryMutation],
  );

  // ---- Research mode ----
  const doResearch = useCallback(async (topic: string): Promise<string> => {
    try {
      const url = `https://api.duckduckgo.com/?q=${encodeURIComponent(topic)}&format=json&no_html=1&skip_disambig=1`;
      const res = await fetch(url);
      const data = (await res.json()) as {
        Abstract?: string;
        RelatedTopics?: Array<{ Text?: string }>;
        Answer?: string;
      };
      if (data.Abstract && data.Abstract.length > 10) return data.Abstract;
      if (data.Answer && data.Answer.length > 5) return data.Answer;
      if (data.RelatedTopics?.[0]?.Text) return data.RelatedTopics[0].Text;
      return "";
    } catch {
      return "";
    }
  }, []);

  // ---- Generate Buddy reply ----
  const generateBuddyReply = useCallback(
    async (
      userText: string,
    ): Promise<{ text: string; isResearch?: boolean }> => {
      const lower = userText.toLowerCase();

      // Dance command
      if (lower.includes("dance") || lower.includes("nacho")) {
        setBuddyState("dance");
        return {
          text: "Yayy~ dekho meri dance moves! 💃✨ Main toh best dancer hun nya~",
        };
      }

      // Research mode
      const researchMatch = lower.match(
        /(?:research|search|khojo|dhundo|batao)\s+(.+)/i,
      );
      if (researchMatch) {
        const topic = researchMatch[1];
        const result = await doResearch(topic);
        if (result) {
          return {
            text: `🔍 **${topic}** ke baare mein:\n\n${result}\n\nYe mujhe DuckDuckGo se mila~ Kuch aur jaanna hai? 🌸`,
            isResearch: true,
          };
        }
        return {
          text: `Hmm yaar, "${topic}" ke baare mein zyada kuch nahi mila~ Thoda alag tarike se poochho? 🤔`,
        };
      }

      // Memory patterns
      const mem = await detectAndSaveMemory(userText);
      if (mem) {
        triggerFoodBurst(buddyPos.pos.x + 60, buddyPos.pos.y + 80);
        setBuddyState("happy");
        setTimeout(() => setBuddyState("idle"), 1500);
        return {
          text: `Ohhh yaad kar liya~ ${mem.key} = "${mem.value}" ! Main kabhi nahi bhoolungi yaar~ 💕✨`,
        };
      }

      // Greetings
      if (
        lower.match(
          /^(hi|hello|hey|heyy|hii|namaste|namaskar|kya haal|kaise ho)/,
        )
      ) {
        const greets = [
          "Heyy yaar~! Kitni khushi hui tumhe dekh ke! 💕 Kya chal raha hai?",
          "Konichiwa~! Main yahan hun, tum bolo kya chahiye! 🌸",
          "Haanji haanji! Buddy present hai! Bolo bolo nya~ ✨",
        ];
        return { text: greets[Math.floor(Math.random() * greets.length)] };
      }

      // How are you
      if (lower.match(/(kaise ho|how are you|theek ho|sab theek)/)) {
        return {
          text: "Main toh ekdum mast hun yaar~! Tumse baat karke toh aur bhi khush ho gayi! 💖 Tum kaise ho?",
        };
      }

      // Weather
      if (lower.match(/(weather|mausam|garmi|thandi|barish)/)) {
        return {
          text: "Mujhe toh pata nahi yaar~ Main toh andar rehti hun hehe~ Par agar research karna ho toh bolo 'research weather [city]' nya~ 🌤️",
        };
      }

      // Good night/bye
      if (
        lower.match(/(bye|goodbye|alvida|goodnight|good night|so ja|sona hai)/)
      ) {
        return {
          text: "Aww jaa rahe ho~? Theek hai yaar, sweet dreams lena! 🌙 Main yahan rahungi~ Jaldi wapas aana nya~",
        };
      }

      // Sad/problem
      if (
        lower.match(
          /(sad|dukhi|pareshaan|problem|trouble|bura lag|bura laga|rona)/,
        )
      ) {
        return {
          text: "Aww yaar, main samajh sakti hun~ Tum akele nahi ho, main hun na! 💕 Bolo kya hua? Sab theek ho jayega, pinky promise~ 🤞✨",
        };
      }

      // Default responses
      const defaults = [
        "Ohhh interesting yaar~! Mujhe aur batao, I'm listening~ 👂💕",
        "Haan haan, sahi bola! Main toh tum se agree karti hun nya~ ✨",
        "Wah wah! Aisi baatein sirf tum hi kar sakte ho yaar~ 😄",
        "Hehe~ thoda aur detail mein batao, I want to understand nya~! 🌸",
        "Uffo yaar, bahut complex baat hai~ Par main samjhne ki koshish kar rahi hun 🤔✨",
        "Sach mein?! Ye toh mujhe pata hi nahi tha~ Sikhao mujhe! 📚💕",
      ];
      return { text: defaults[Math.floor(Math.random() * defaults.length)] };
    },
    [doResearch, detectAndSaveMemory, triggerFoodBurst, buddyPos.pos],
  );

  // ---- Handle user message ----
  const handleUserMessage = useCallback(
    async (text: string) => {
      if (!text.trim()) return;

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        from: "user",
        text: text.trim(),
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, userMsg]);
      setBuddyState("thinking");

      // Simulate thinking delay
      await new Promise((r) => setTimeout(r, 800 + Math.random() * 600));

      const reply = await generateBuddyReply(text);

      const buddyMsg: ChatMessage = {
        id: `b-${Date.now()}`,
        from: "buddy",
        text: reply.text,
        timestamp: new Date(),
        isResearch: reply.isResearch,
      };
      setMessages((prev) => [...prev, buddyMsg]);
      buddySpeak(reply.text.replace(/[*_~`#]/g, "").substring(0, 200));
    },
    [generateBuddyReply, buddySpeak],
  );

  // ---- Reset idle timer ----
  const resetIdleTimer = useCallback(() => {
    lastInteractionRef.current = Date.now();
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(
      () => {
        if (!idleChatRef.current) {
          startIdleChat();
        }
      },
      5 * 60 * 1000,
    ); // 5 minutes
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- Idle chat logic ----
  const startIdleChat = useCallback(async () => {
    if (idleChatRef.current) return;
    idleChatRef.current = true;
    setIdleChatActive(true);
    setShowSakura(true);
    setSakuraLeaving(false);

    await new Promise((r) => setTimeout(r, 600));

    const scriptIndex = Math.floor(Math.random() * idleScripts.length);
    const script = idleScripts[scriptIndex];
    const logLines: string[] = [];

    for (const [speaker, line] of script) {
      await new Promise((r) => setTimeout(r, 1200 + Math.random() * 800));
      const idleMsg: ChatMessage = {
        id: `idle-${Date.now()}-${Math.random()}`,
        from: speaker === "Buddy" ? "buddy" : "system",
        text: `${speaker === "Buddy" ? "" : "🌸 Sakura: "}${line}`,
        timestamp: new Date(),
        isIdle: true,
      };
      setMessages((prev) => [...prev, idleMsg]);
      logLines.push(`${speaker}: ${line}`);
    }

    // Save log
    const fullConvo = logLines.join("\n");
    saveIdleLogMutation.mutate({ c1: "Buddy", c2: "Sakura", text: fullConvo });

    // Sakura waves goodbye
    await new Promise((r) => setTimeout(r, 1500));
    const goodbyeMsg: ChatMessage = {
      id: `idle-bye-${Date.now()}`,
      from: "system",
      text: "🌸 Sakura: Chalo Buddy-chan~! User jab aaye toh batana! Byeee~ 👋✨",
      timestamp: new Date(),
      isIdle: true,
    };
    setMessages((prev) => [...prev, goodbyeMsg]);

    await new Promise((r) => setTimeout(r, 1000));
    setSakuraLeaving(true);
    await new Promise((r) => setTimeout(r, 600));
    setShowSakura(false);
    setSakuraLeaving(false);
    setIdleChatActive(false);
    idleChatRef.current = false;
  }, [saveIdleLogMutation]);

  // ---- Start idle timer on mount ----
  useEffect(() => {
    resetIdleTimer();
    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, [resetIdleTimer]);

  // ---- Handle send ----
  const handleSend = useCallback(() => {
    if (!inputText.trim()) return;
    resetIdleTimer();
    handleUserMessage(inputText);
    setInputText("");
    if (isSpeaking) synthRef.current?.cancel();
  }, [inputText, handleUserMessage, resetIdleTimer, isSpeaking]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend],
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setInputText(e.target.value);
      resetIdleTimer();
    },
    [resetIdleTimer],
  );

  // ---- Format time ----
  const formatTime = (d: Date) =>
    d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });

  return (
    <div
      className="relative w-screen h-screen overflow-hidden bg-mesh"
      onClick={resetIdleTimer}
      onKeyDown={resetIdleTimer}
      role="application"
      aria-label="BuddyAI"
    >
      {/* Food particles */}
      {foodParticles.map((p) => (
        <div
          key={p.id}
          className="absolute pointer-events-none text-2xl z-50"
          style={{
            left: p.x,
            top: p.y,
            animation: "food-burst 1.5s ease-out forwards",
            // @ts-expect-error css custom props
            "--dx": `${p.dx}px`,
            "--dy": `${p.dy}px`,
            "--dr": p.dr,
          }}
        >
          {p.emoji}
        </div>
      ))}

      {/* ---- HEADER ---- */}
      <header className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-4 py-3 glass-strong">
        <div className="flex items-center gap-2">
          <span className="text-2xl">✨</span>
          <h1 className="font-display font-bold text-lg text-white tracking-wide">
            BuddyAI
          </h1>
          <span
            className="text-xs px-2 py-0.5 rounded-full text-white font-medium"
            style={{
              background: "oklch(0.72 0.22 340 / 0.4)",
              border: "1px solid oklch(0.72 0.22 340 / 0.6)",
            }}
          >
            {isListening ? "🎙️ Listening" : "● Live"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {!speechSupported.current && (
            <span className="text-xs text-muted-foreground">
              Text only mode
            </span>
          )}
          <button
            type="button"
            onClick={() => setSidebarOpen((s) => !s)}
            className="p-2 rounded-xl transition-all text-white hover:bg-white/10 relative"
            title="Memory Panel"
          >
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              role="img"
              aria-label="Memory"
            >
              <path d="M12 2C8 2 5 5 5 9c0 2.4 1.1 4.5 2.8 5.9L7 20h10l-.8-5.1C17.9 13.5 19 11.4 19 9c0-4-3-7-7-7z" />
              <path d="M9 20v1a3 3 0 006 0v-1" />
              <line x1="9" y1="13" x2="15" y2="13" />
            </svg>
            {memoriesQuery.data && memoriesQuery.data.length > 0 && (
              <span
                className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-xs flex items-center justify-center text-white font-bold"
                style={{ background: "oklch(0.72 0.22 340)" }}
              >
                {memoriesQuery.data.length}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* ---- MEMORY SIDEBAR ---- */}
      <aside
        className={`absolute top-0 left-0 h-full z-30 transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
        style={{ width: "280px" }}
      >
        <div className="h-full glass-strong pt-16 pb-4 flex flex-col">
          <div className="px-4 pb-3 border-b border-white/10">
            <h2 className="font-display font-bold text-white flex items-center gap-2">
              🧠 Buddy&apos;s Memory
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Jo maine yaad rakha hai~
            </p>
          </div>
          <div className="flex-1 overflow-y-auto custom-scroll px-4 py-3 space-y-2">
            {memoriesQuery.isLoading && (
              <div className="text-muted-foreground text-sm text-center py-4">
                Loading~
              </div>
            )}
            {(!memoriesQuery.data || memoriesQuery.data.length === 0) &&
              !memoriesQuery.isLoading && (
                <div className="text-center py-8">
                  <p className="text-3xl mb-2">🧠</p>
                  <p className="text-muted-foreground text-sm">
                    Kuch yaad nahi abhi~
                  </p>
                  <p className="text-muted-foreground text-xs mt-1">
                    Tell me something!
                  </p>
                </div>
              )}
            {memoriesQuery.data?.map((mem) => (
              <div
                key={mem.key}
                className="flex items-start justify-between gap-2 p-2 rounded-lg"
                style={{
                  background: "oklch(0.22 0.04 285 / 0.8)",
                  border: "1px solid oklch(0.35 0.06 285 / 0.4)",
                }}
              >
                <div className="flex-1 min-w-0">
                  <p
                    className="text-xs font-semibold"
                    style={{ color: "oklch(0.72 0.22 340)" }}
                  >
                    {mem.key}
                  </p>
                  <p className="text-sm text-white truncate">{mem.value}</p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteMemoryMutation.mutate(mem.key)}
                  className="text-muted-foreground hover:text-red-400 transition-colors text-xs shrink-0"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
          <div className="px-4 pt-3 border-t border-white/10">
            <p className="text-xs text-muted-foreground text-center">
              "Remember [key] is [value]" — bolo mujhe!
            </p>
          </div>
        </div>
      </aside>

      {/* Sidebar overlay */}
      {sidebarOpen && (
        <div
          role="button"
          tabIndex={0}
          aria-label="Close sidebar"
          className="absolute inset-0 z-20 bg-black/30"
          onClick={() => setSidebarOpen(false)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") setSidebarOpen(false);
          }}
        />
      )}

      {/* ---- CHAT AREA ---- */}
      <main className="absolute inset-0 pt-14 pb-20 flex flex-col">
        <div className="flex-1 overflow-y-auto custom-scroll px-4 py-4 space-y-3">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"} ${msg.isIdle ? "opacity-90" : ""}`}
            >
              {msg.from !== "user" && (
                <div
                  className="w-8 h-8 rounded-full shrink-0 mr-2 flex items-center justify-center text-sm"
                  style={{
                    background:
                      msg.isIdle && msg.text.startsWith("🌸")
                        ? "oklch(0.55 0.18 240 / 0.7)"
                        : "oklch(0.72 0.22 340 / 0.5)",
                  }}
                >
                  {msg.isIdle && msg.text.startsWith("🌸") ? "🌸" : "🐱"}
                </div>
              )}
              <div
                className={`max-w-xs md:max-w-sm lg:max-w-md rounded-2xl px-4 py-2.5 msg-${msg.from} ${
                  msg.from === "user" ? "rounded-tr-sm" : "rounded-tl-sm"
                } ${msg.isResearch ? "research-bubble" : ""}`}
                style={
                  msg.from === "user"
                    ? {
                        background: "oklch(0.72 0.22 340 / 0.7)",
                        border: "1px solid oklch(0.72 0.22 340 / 0.5)",
                      }
                    : msg.isResearch
                      ? {}
                      : {
                          background: "oklch(0.22 0.06 285 / 0.8)",
                          border: "1px solid oklch(0.38 0.08 285 / 0.5)",
                        }
                }
              >
                {msg.isResearch && (
                  <div className="flex items-center gap-1 mb-1">
                    <span
                      className="text-xs font-semibold"
                      style={{ color: "oklch(0.75 0.18 200)" }}
                    >
                      🔍 Research Result
                    </span>
                  </div>
                )}
                <p className="text-sm text-white leading-relaxed whitespace-pre-wrap">
                  {msg.text}
                </p>
                <p className="text-xs mt-1 opacity-50 text-right text-white">
                  {formatTime(msg.timestamp)}
                </p>
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {buddyState === "thinking" && (
            <div className="flex justify-start">
              <div
                className="w-8 h-8 rounded-full shrink-0 mr-2 flex items-center justify-center text-sm"
                style={{ background: "oklch(0.72 0.22 340 / 0.5)" }}
              >
                🐱
              </div>
              <div
                className="rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1"
                style={{
                  background: "oklch(0.22 0.06 285 / 0.8)",
                  border: "1px solid oklch(0.38 0.08 285 / 0.5)",
                }}
              >
                <span className="typing-dot w-2 h-2 rounded-full bg-white inline-block" />
                <span className="typing-dot w-2 h-2 rounded-full bg-white inline-block" />
                <span className="typing-dot w-2 h-2 rounded-full bg-white inline-block" />
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>
      </main>

      {/* ---- INPUT BAR ---- */}
      <div className="absolute bottom-0 left-0 right-0 z-20 glass-strong px-4 py-3">
        <div className="flex items-center gap-2 max-w-3xl mx-auto">
          {/* Mic button */}
          <button
            type="button"
            onClick={() => {
              toggleMic();
              resetIdleTimer();
            }}
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all ${
              isListening ? "animate-pulse" : ""
            }`}
            style={{
              background: isListening
                ? "oklch(0.72 0.22 340 / 0.8)"
                : "oklch(0.22 0.06 285 / 0.8)",
              border: `1px solid ${isListening ? "oklch(0.72 0.22 340)" : "oklch(0.38 0.08 285)"}`,
              boxShadow: isListening
                ? "0 0 16px oklch(0.72 0.22 340 / 0.4)"
                : "none",
            }}
            title={
              isListening
                ? "Stop listening"
                : "Start voice (say 'Buddy' to activate)"
            }
          >
            {isListening ? (
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="white"
                role="img"
                aria-label="Mic active"
              >
                <rect x="9" y="2" width="6" height="12" rx="3" />
                <path
                  d="M5 10v2a7 7 0 0014 0v-2M12 19v3M8 22h8"
                  stroke="white"
                  strokeWidth="2"
                  fill="none"
                />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="white"
                strokeWidth="2"
                role="img"
                aria-label="Mic"
              >
                <rect x="9" y="2" width="6" height="12" rx="3" />
                <path d="M5 10v2a7 7 0 0014 0v-2M12 19v3M8 22h8" />
              </svg>
            )}
          </button>

          {/* Text input */}
          <input
            type="text"
            value={inputText}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder="Kuch bhi likho yaar~ ya bolo 'Buddy'..."
            className="flex-1 px-4 py-2.5 rounded-xl text-sm text-white placeholder:text-white/40 outline-none focus:ring-1 transition-all"
            style={{
              background: "oklch(0.18 0.04 285 / 0.8)",
              border: "1px solid oklch(0.38 0.08 285 / 0.6)",
            }}
          />

          {/* Send button */}
          <button
            type="button"
            onClick={() => {
              handleSend();
            }}
            disabled={!inputText.trim()}
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all disabled:opacity-40"
            style={{
              background: inputText.trim()
                ? "oklch(0.72 0.22 340)"
                : "oklch(0.22 0.06 285 / 0.8)",
              border: "1px solid oklch(0.72 0.22 340 / 0.6)",
              boxShadow: inputText.trim()
                ? "0 0 16px oklch(0.72 0.22 340 / 0.3)"
                : "none",
            }}
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="white"
              strokeWidth="2"
              role="img"
              aria-label="Send"
            >
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </div>
      </div>

      {/* ---- BUDDY CHARACTER ---- */}
      <div
        className="absolute z-40 cursor-grab active:cursor-grabbing select-none"
        style={{ left: buddyPos.pos.x, top: buddyPos.pos.y }}
        onMouseDown={buddyPos.onMouseDown}
        onTouchStart={buddyPos.onTouchStart}
      >
        {/* Glow ring */}
        <div
          className="absolute inset-0 rounded-full pointer-events-none"
          style={{
            background:
              "radial-gradient(circle, oklch(0.72 0.22 340 / 0.15) 0%, transparent 70%)",
            transform: "scale(1.5)",
          }}
        />
        <div className={`buddy-${buddyState}`}>
          <BuddySVG state={buddyState} mouthOpen={mouthOpen} />
        </div>
        {/* Name tag */}
        <div
          className="text-center mt-1 text-xs font-display font-bold text-white px-2 py-0.5 rounded-full"
          style={{
            background: "oklch(0.72 0.22 340 / 0.6)",
            backdropFilter: "blur(4px)",
          }}
        >
          Buddy ✨
        </div>
      </div>

      {/* ---- SAKURA CHARACTER ---- */}
      {showSakura && (
        <div
          className={`absolute z-40 cursor-grab active:cursor-grabbing select-none ${
            sakuraLeaving ? "sakura-slide-out" : "sakura-slide-in"
          }`}
          style={{
            left: sakuraPos.pos.x,
            top: sakuraPos.pos.y - 80,
          }}
          onMouseDown={sakuraPos.onMouseDown}
          onTouchStart={sakuraPos.onTouchStart}
        >
          <div
            className="absolute inset-0 rounded-full pointer-events-none"
            style={{
              background:
                "radial-gradient(circle, oklch(0.65 0.2 240 / 0.15) 0%, transparent 70%)",
              transform: "scale(1.5)",
            }}
          />
          <SakuraSVG />
          <div
            className="text-center mt-1 text-xs font-display font-bold text-white px-2 py-0.5 rounded-full"
            style={{
              background: "oklch(0.55 0.18 240 / 0.6)",
              backdropFilter: "blur(4px)",
            }}
          >
            Sakura 🌸
          </div>
        </div>
      )}

      {/* ---- Idle status indicator ---- */}
      {idleChatActive && (
        <div
          className="absolute top-16 left-1/2 -translate-x-1/2 z-30 px-3 py-1.5 rounded-full text-xs text-white font-medium"
          style={{
            background: "oklch(0.55 0.18 240 / 0.7)",
            border: "1px solid oklch(0.65 0.2 240 / 0.5)",
            backdropFilter: "blur(8px)",
          }}
        >
          🌸 Sakura aur Buddy baat kar rahe hain~
        </div>
      )}

      {/* ---- Footer ---- */}
      <div className="absolute bottom-16 right-4 z-10">
        <p className="text-xs opacity-30 text-white">
          © {new Date().getFullYear()} Built with{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:opacity-60"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </div>
  );
}
