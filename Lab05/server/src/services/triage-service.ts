import { prisma } from '../lib/prisma';
import type {
  ISSUE_CATEGORIES,
  ISSUE_PRIORITIES,
} from '../schemas/issue-schema';
import type { TriageSuggestInput } from '../schemas/triage-schema';

type Category = (typeof ISSUE_CATEGORIES)[number];
type Priority = (typeof ISSUE_PRIORITIES)[number];

export interface TriageSuggestion {
  suggestedCategory: Category;
  suggestedPriority: Priority;
  slaHours: number;
  confidence: number;
  engine: 'gemini-llm' | 'heuristic-classifier';
  reasoning: string;
  checklist: string[];
  potentialDuplicates: Array<{
    id: number;
    title: string;
    room: string;
    status: string;
    upvotes: number;
  }>;
}

const KEYWORD_RULES: Array<{
  category: Category;
  keywords: string[];
  checklist: string[];
}> = [
  {
    category: 'PROJECTOR',
    keywords: ['projector', 'hdmi', 'máy chiếu', 'screen', 'màn chiếu', 'lamp', 'vga', 'display', 'flicker'],
    checklist: [
      'Test with spare 2m HDMI cable directly at podium port',
      'Verify projector lamp/laser status LED is not blinking red',
      'Check input source selection (HDMI 1 vs HDMI 2)',
    ],
  },
  {
    category: 'HVAC',
    keywords: ['ac', 'air conditioner', 'điều hòa', 'máy lạnh', 'leak', 'drip', 'rò nước', 'chảy nước', 'hot', 'nóng', 'hvac'],
    checklist: [
      'Move electronics/laptops away from condensation drip zone',
      'Inspect drain line blockage and indoor filter mesh',
      'Verify wall thermostat breaker in corridor panel',
    ],
  },
  {
    category: 'ELECTRICAL',
    keywords: ['outlet', 'socket', 'ổ cắm', 'ổ điện', 'power', 'mất điện', 'spark', 'chập', 'breaker', 'light', 'đèn'],
    checklist: [
      'Do NOT touch exposed or sparking receptacle; isolate sub-breaker immediately',
      'Test floor/wall circuit with non-contact voltage tester',
      'Check classroom RCB/MCB distribution board',
    ],
  },
  {
    category: 'NETWORK',
    keywords: ['wifi', 'wi-fi', 'mạng', 'internet', 'ethernet', 'lan', 'ap', 'switch', 'disconnect', 'ping'],
    checklist: [
      'Check ceiling Access Point power/PoE indicator LED',
      'Compare SSID signal & DHCP lease on two separate devices',
      'Verify floor switch PoE port status with IT desk',
    ],
  },
  {
    category: 'FURNITURE',
    keywords: ['chair', 'desk', 'table', 'bàn', 'ghế', 'door', 'cửa', 'lock', 'khóa', 'window', 'whiteboard', 'bảng'],
    checklist: [
      'Label broken chair/desk so students do not sit on it',
      'Inspect hinge/bolt fasteners for quick on-site tightening',
      'Log replacement unit count for carpentry storage',
    ],
  },
];

const URGENT_KEYWORDS = [
  'spark',
  'smoke',
  'chập',
  'khói',
  'fire',
  'leak',
  'dripping',
  'chảy nước',
  'no power',
  'mất điện',
  'exam',
  'thi',
  'dead',
  'shut down',
];

function classifyLocally(combinedText: string): {
  category: Category;
  priority: Priority;
  slaHours: number;
  confidence: number;
  reasoning: string;
  checklist: string[];
} {
  const lower = combinedText.toLowerCase();
  let bestRule = KEYWORD_RULES[0];
  let bestHits = 0;

  for (const rule of KEYWORD_RULES) {
    const hits = rule.keywords.filter((kw) => lower.includes(kw)).length;
    if (hits > bestHits) {
      bestHits = hits;
      bestRule = rule;
    }
  }

  const category: Category = bestHits > 0 ? bestRule.category : 'FURNITURE';
  const isUrgent = URGENT_KEYWORDS.some((kw) => lower.includes(kw));
  const priority: Priority = isUrgent ? 'HIGH' : bestHits >= 2 ? 'MEDIUM' : 'LOW';
  const slaHours = priority === 'HIGH' ? 4 : priority === 'MEDIUM' ? 24 : 72;
  const confidence = bestHits >= 2 ? 0.92 : bestHits === 1 ? 0.81 : 0.64;

  const reasoning = isUrgent
    ? `Detected safety/class-blocking symptom in ${category}; escalated to HIGH priority (${slaHours}h SLA).`
    : `Matched ${category} facility keywords; assigned ${priority} priority (${slaHours}h SLA).`;

  return {
    category,
    priority,
    slaHours,
    confidence,
    reasoning,
    checklist:
      bestHits > 0
        ? bestRule.checklist
        : [
            'Confirm exact classroom code and equipment asset tag',
            'Verify whether classes can continue safely in the room',
            'Dispatch zone technician for visual inspection',
          ],
  };
}

export async function suggestIssueTriage(
  input: TriageSuggestInput,
): Promise<TriageSuggestion> {
  const combined = `${input.title} ${input.description}`.trim();
  const local = classifyLocally(combined);

  let potentialDuplicates: TriageSuggestion['potentialDuplicates'] = [];
  if (input.room?.trim()) {
    const normalizedRoom = input.room.trim().toUpperCase();
    potentialDuplicates = await prisma.issue.findMany({
      where: {
        room: normalizedRoom,
        status: { not: 'RESOLVED' },
      },
      select: {
        id: true,
        title: true,
        room: true,
        status: true,
        upvotes: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 5,
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 4500);
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: ctrl.signal,
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `Classify this university classroom issue into JSON {"category":"ELECTRICAL|HVAC|PROJECTOR|NETWORK|FURNITURE","priority":"LOW|MEDIUM|HIGH","reasoning":"1 short sentence"}: ${combined}`,
                  },
                ],
              },
            ],
          }),
        },
      );
      if (res.ok) {
        const payload = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const rawText = payload.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
        const match = rawText.match(/\{[\s\S]*\}/);
        if (match) {
          const parsed = JSON.parse(match[0]) as {
            category?: Category;
            priority?: Priority;
            reasoning?: string;
          };
          if (parsed.category && parsed.priority) {
            const slaHours =
              parsed.priority === 'HIGH' ? 4 : parsed.priority === 'MEDIUM' ? 24 : 72;
            return {
              suggestedCategory: parsed.category,
              suggestedPriority: parsed.priority,
              slaHours,
              confidence: 0.95,
              engine: 'gemini-llm',
              reasoning: parsed.reasoning || local.reasoning,
              checklist: local.checklist,
              potentialDuplicates,
            };
          }
        }
      }
    } catch {
      // Graceful fallback per PRD US-05 acceptance criterion #2
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    suggestedCategory: local.category,
    suggestedPriority: local.priority,
    slaHours: local.slaHours,
    confidence: local.confidence,
    engine: 'heuristic-classifier',
    reasoning: local.reasoning,
    checklist: local.checklist,
    potentialDuplicates,
  };
}
