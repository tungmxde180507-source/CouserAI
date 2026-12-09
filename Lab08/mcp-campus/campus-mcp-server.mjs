// campus-mcp-server.mjs – Custom MCP Server for CampusFix (Session 5 Part E Stretch)
// Exposes 3 tools over stdio: lookup_campus_room, get_campus_weather_risk, estimate_repair_sla
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

const server = new McpServer({
  name: 'campus-facility-weather',
  version: '1.0.0',
});

const CAMPUS_ROOMS = {
  'BE-301': {
    building: 'Beta',
    floor: 3,
    capacity: 40,
    equipment: ['Epson Laser Projector', '2x Daikin Inverter AC', 'Aruba Wi-Fi 6 AP', '36 Desk Outlets'],
    zoneLead: 'Lê Quốc Bảo',
  },
  'AL-204': {
    building: 'Alpha',
    floor: 2,
    capacity: 35,
    equipment: ['BenQ HDMI Projector', '2x Panasonic AC', 'Cisco Wi-Fi 6 AP', '30 Desk Outlets'],
    zoneLead: 'Trần Văn Nam',
  },
  'GA-108': {
    building: 'Gamma',
    floor: 1,
    capacity: 60,
    equipment: ['Dual Lecture Projectors', '4x Ceiling Cassette AC', '2x Aruba Wi-Fi 6 AP', '60 Floor Sockets'],
    zoneLead: 'Lê Quốc Bảo',
  },
  'DE-402': {
    building: 'Delta Innovation Lab',
    floor: 4,
    capacity: 32,
    equipment: ['75-inch Smart Display', '2x Daikin AC', 'Dedicated Lab Switch', '32 UPS Outlets'],
    zoneLead: 'Nguyễn Hoàng Phúc',
  },
};

const text = (t) => ({ content: [{ type: 'text', text: t }] });
const fail = (t) => ({ content: [{ type: 'text', text: t }], isError: true });

async function fetchJsonWithTimeout(url, timeoutMs = 8000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (res.status === 429) {
      throw new Error('Weather API rate-limited (HTTP 429). Please retry in 60 seconds.');
    }
    if (!res.ok) {
      throw new Error(`Upstream API returned HTTP ${res.status}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

server.registerTool(
  'lookup_campus_room',
  {
    title: 'Lookup campus classroom metadata',
    description: 'Return building, floor, seat capacity, installed equipment inventory, and technician zone lead for a room code.',
    inputSchema: {
      roomCode: z.string().min(2).describe('Campus room code, e.g. BE-301 or AL-204'),
    },
  },
  async ({ roomCode }) => {
    const normalized = roomCode.trim().toUpperCase();
    const room = CAMPUS_ROOMS[normalized];
    if (!room) {
      return text(
        `Room "${normalized}" is not in the quick index. Known demo rooms: ${Object.keys(CAMPUS_ROOMS).join(', ')}.`,
      );
    }
    return text(
      [
        `Room: ${normalized} (${room.building} Building, Floor ${room.floor})`,
        `Capacity: ${room.capacity} seats`,
        `Zone Technician: ${room.zoneLead}`,
        `Equipment: ${room.equipment.join(' | ')}`,
      ].join('\n'),
    );
  },
);

server.registerTool(
  'get_campus_weather_risk',
  {
    title: 'Get campus weather & facility risk forecast',
    description: 'Fetch 3-day Open-Meteo temperature and rain probability for university campus to assess HVAC load and roof/window leak risks.',
    inputSchema: {
      latitude: z.number().min(-90).max(90).default(15.9686),
      longitude: z.number().min(-180).max(180).default(108.2605),
      days: z.number().int().min(1).max(7).default(3),
    },
  },
  async ({ latitude, longitude, days }) => {
    try {
      const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
        `&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
        `&forecast_days=${days}&timezone=auto`;
      const data = await fetchJsonWithTimeout(url);
      const lines = data.daily.time.map((day, idx) => {
        const maxT = data.daily.temperature_2m_max[idx];
        const minT = data.daily.temperature_2m_min[idx];
        const rain = data.daily.precipitation_probability_max[idx];
        const advisory =
          maxT >= 34
            ? 'HIGH HVAC LOAD'
            : rain >= 70
              ? 'WINDOW/CEILING LEAK WATCH'
              : 'NORMAL';
        return `${day}: ${minT}–${maxT}°C, rain ${rain}% [${advisory}]`;
      });
      return text(lines.join('\n'));
    } catch (err) {
      return fail(err instanceof Error ? err.message : 'Unable to reach Open-Meteo API');
    }
  },
);

server.registerTool(
  'estimate_repair_sla',
  {
    title: 'Estimate SLA hours and technician checklist',
    description: 'Compute target SLA response window and first-response safety checklist given category and priority.',
    inputSchema: {
      category: z.enum(['ELECTRICAL', 'HVAC', 'PROJECTOR', 'NETWORK', 'FURNITURE']),
      priority: z.enum(['LOW', 'MEDIUM', 'HIGH']),
    },
  },
  async ({ category, priority }) => {
    const slaMap = { HIGH: 4, MEDIUM: 24, LOW: 72 };
    const checklists = {
      ELECTRICAL: 'Isolate room breaker -> test outlet voltage -> inspect burnt receptacle',
      HVAC: 'Clear condensation drain line -> check refrigerant pressure -> clean return filter',
      PROJECTOR: 'Test spare HDMI cable -> inspect wall transmitter plate -> check lamp hours',
      NETWORK: 'Verify PoE switch port -> check AP LED status -> test DHCP lease pool',
      FURNITURE: 'Tighten mounting bolts -> tag unsafe seat -> schedule carpentry replacement',
    };
    return text(
      `Target SLA: ${slaMap[priority]} hours (${priority})\nChecklist (${category}): ${checklists[category]}`,
    );
  },
);

console.error('[campus-facility-weather] MCP server listening on stdio');
await server.connect(new StdioServerTransport());
