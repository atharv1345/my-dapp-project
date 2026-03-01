# BuddyAI

## Current State

Frontend-only app with no App.tsx present yet. Standard shadcn/ui component library installed. React + TypeScript + Tailwind setup ready. No backend canister exists yet (backend directory only has system-idl).

## Requested Changes (Diff)

### Add

- **Dual Input Mode**: User can type text OR speak — both work simultaneously. No restriction on one or the other.
- **Buddy Anime Character**: A draggable anime girl character (SVG/CSS animated) that can be freely moved anywhere on screen. She has idle, listening, thinking, talking, happy, and **dance** animation states.
- **Dance Mode**: Buddy can dance with CSS keyframe animations when triggered by user command or randomly.
- **Voice Recognition**: Continuous mic listening. Buddy responds when she hears "Buddy" as wake word. Also responds to direct text input.
- **Buddy Responses**: Buddy speaks back (Web Speech Synthesis) in a friendly anime-style personality — uses casual Hindi/English mix, adds "~", "nya", etc.
- **5-Minute Idle System**: If user doesn't interact for 5 minutes, a second anime character ("Sakura" — Buddy's friend) appears on screen and the two characters have a funny, playful conversation between themselves.
- **Idle Conversation Log**: All conversations between the two idle characters are saved to backend storage as "friend chat logs" with timestamps.
- **Memory Engine**: Information shared by user ("my name is", "I like", "remember") is saved to backend.
- **Research Mode**: "research [topic]" triggers a web search simulation and returns an answer.
- **Reward Bursts**: Food emoji burst animation after each task completion.

### Modify

- App.tsx: Build full BuddyAI interface from scratch replacing any placeholder.

### Remove

- Nothing to remove.

## Implementation Plan

1. **Backend canister**: 
   - `saveMemory(key: Text, value: Text)` — save user facts
   - `getMemories()` — retrieve all memories
   - `deleteMemory(key: Text)` — remove a memory
   - `saveIdleChat(log: Text)` — save idle friend conversation log
   - `getIdleChats()` — retrieve all idle chat logs

2. **Frontend — App.tsx**:
   - Full-screen chat interface with glassmorphism dark theme
   - Bottom input bar: text field + send button + mic toggle button (both always active)
   - Chat message bubbles (user vs Buddy)
   - Buddy anime SVG character component — draggable (mouse + touch), positioned absolutely anywhere on screen
   - Buddy states: idle (floating bob), listening (glow pulse), thinking (spinning dots), talking (mouth move), happy (jump), dance (full body sway)
   - Voice: Web Speech Recognition for input, Web Speech Synthesis for Buddy's output
   - Wake word detection: only process if "buddy" is in transcript
   - 5-min idle timer: spawns "Sakura" second anime character, they auto-generate a funny dialogue exchange, save to backend
   - Memory panel: collapsible sidebar showing saved facts
   - Research: fetch from a public search API (DuckDuckGo instant answer API or similar)
   - Reward burst: CSS particle animation with food emojis

3. **Character Design**:
   - Buddy: pink-haired anime girl with cat ears, drawn in SVG
   - Sakura: blue-haired anime girl with star accessories, drawn in SVG
   - Both support CSS animation states via className switching
