/**
 * ============================================================================
 * 🎬 VIDEO CONFIGURATION & YOUTUBE VIDEO ID SEED REPOSITORY
 * ============================================================================
 * 
 * HOW TO ADD / UPDATE VIDEO IDs:
 * 1. Find the lesson or course you want to update below.
 * 2. Paste ONLY the 11-character YouTube video ID (NOT the full URL).
 *    Example: For "https://www.youtube.com/watch?v=kkOuRJ69BRY", paste: "kkOuRJ69BRY"
 * 3. If a lesson has no video ID (empty string or undefined), the player will
 *    automatically display: "Video coming soon" (no generic fallback video is used).
 * ============================================================================
 */

// ----------------------------------------------------------------------------
// 1. FULL STACK WEB DEVELOPMENT COURSE PLAYLIST
// Source Playlist: https://www.youtube.com/playlist?list=PLbtI3_MArDOk_A-GnYHPOiHSxlK2Vd3Zn
// ----------------------------------------------------------------------------
export const FULL_STACK_PLAYLIST_IDS: string[] = [
  'kkOuRJ69BRY', // Video 1: HTML, CSS & Web Architecture Intro
  'J_r6hBo9lO4', // Video 2: Modern JavaScript Fundamentals
  'a-wVHL0lpb0', // Video 3: Asynchronous JavaScript & Promises
  '1aR7tcmWo_w', // Video 4: DOM Manipulation & Events
  'wH6uf20dpAo', // Video 5: Node.js & NPM Essentials
  'GVdBPJzmwQg', // Video 6: Express.js REST API Development
  '3LRZRSIh_KE', // Video 7: Middleware & Route Handlers
  'Q5TqsetwCoE', // Video 8: MongoDB & Database Schemas
  'lVzb6pmel_E', // Video 9: User Authentication & JWT Tokens
  '0IciwnJ6PJI', // Video 10: React Fundamentals & Components
  'NQOAQP0mow0', // Video 11: React State & Effect Hooks
  'pkKn8q5AvsY', // Video 12: Full Stack Integration (Frontend + Backend)
  'zG3hNL08Dro', // Video 13: Production Deployment & Cloud Hosting
];

// ----------------------------------------------------------------------------
// 2. LESSON-SPECIFIC VIDEO ID MAPPING
// Paste any custom video ID for a specific lesson ID here.
// If a lesson ID is not in this map and has no youtubeVideoId field,
// it displays "Video coming soon".
// ----------------------------------------------------------------------------
export const LESSON_YOUTUBE_CONFIG: Record<string, string> = {
  // === Full Stack Course (course-react-fullstack) ===
  'les-r1-1': 'kkOuRJ69BRY',
  'les-r1-2': 'J_r6hBo9lO4',
  'les-r1-3': 'a-wVHL0lpb0',
  'les-r2-1': '1aR7tcmWo_w',
  'les-r2-2': 'wH6uf20dpAo',
  'les-r2-3': 'GVdBPJzmwQg',
  'les-r3-1': '3LRZRSIh_KE',
  'les-r3-2': 'Q5TqsetwCoE',
  'les-r3-3': 'lVzb6pmel_E',
  'les-r4-1': '0IciwnJ6PJI',
  'les-r4-2': 'NQOAQP0mow0',
  'les-r4-3': 'pkKn8q5AvsY',
  'les-r4-4': 'zG3hNL08Dro',

  // === Distributed Systems & Microservices (course-dist-sys-101) ===
  'les-1-1': 'm8Icp_Cid5o', // System Design Blueprint
  'les-1-2': 'Ch5VhJzaoaI', // Kafka Streaming Architecture
  'les-2-1': 'jgpVdJB2sKQ', // Redis Caching Architecture
  'les-3-1': 'oaJq18519JA', // Redis Cluster & High Availability
  'les-3-2': 'R873BlNVUB4', // Event-Driven Microservices

  // === Autonomous AI Agents (course-ai-agents) ===
  'les-ai-1-1': 'aywZrzNaKjs', // Autonomous AI Agents Overview
  'les-ai-1-2': 'b-V5gC0eO94', // Multi-Agent Tool Calling
  'les-ai-2-1': 'tcqEUSNCn8I', // RAG & Vector Embeddings

  // === DevOps & Kubernetes (course-devops-cloud) ===
  'les-dev-1-1': 'fqMOX6JJhGo', // Docker Containerization
  'les-dev-2-1': 'X48VuDVv0do', // Kubernetes Deployment
  'les-dev-2-2': 'R8_veQiYBjI', // CI/CD Pipelines

  // === UI/UX Design Systems (course-uiux-figma) ===
  'les-ui-1-1': 'c9Wg6Cb_YlU', // Figma Design Essentials
  'les-ui-2-1': 'jwCmIBJ8Jtc', // Design Tokens to Tailwind

  // === High-Throughput Golang (course-golang-fintech) ===
  'les-go-1-1': 'un6ZyFkqFJU', // Go Fundamentals & Goroutines
  'les-go-1-2': 'yyUHQIec83I', // Go Microservices
};

/**
 * Helper to resolve the YouTube video ID for any lesson.
 * Extracts only the raw 11-character video ID if a full URL was provided by mistake.
 */
export const resolveYouTubeVideoId = (
  lesson?: { id?: string; youtubeVideoId?: string; streamUrl?: string } | null
): string | null => {
  if (!lesson) return null;

  // 1. Direct explicit youtubeVideoId field on lesson
  if (lesson.youtubeVideoId && typeof lesson.youtubeVideoId === 'string' && lesson.youtubeVideoId.trim()) {
    const raw = lesson.youtubeVideoId.trim();
    // In case user pasted full URL instead of ID:
    const match = raw.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
    return match ? match[1] : (raw.length === 11 ? raw : null);
  }

  // 2. Lookup in LESSON_YOUTUBE_CONFIG map
  if (lesson.id && LESSON_YOUTUBE_CONFIG[lesson.id]) {
    return LESSON_YOUTUBE_CONFIG[lesson.id];
  }

  // 3. Extract from streamUrl if it's a YouTube link
  if (lesson.streamUrl && typeof lesson.streamUrl === 'string') {
    const match = lesson.streamUrl.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
    if (match) return match[1];
  }

  // No video ID assigned -> Returns null (will display "Video coming soon")
  return null;
};
