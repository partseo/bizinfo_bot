export interface HarnessConfig {
  persona: string;
  guardrails: {
    forbiddenTopics: string[];
    allowedScope: string;
    blockMessage: string;
  };
  tools: string[];
}

export const parseHarnessConfig = (mdContent: string): HarnessConfig => {
  const config: HarnessConfig = {
    persona: '',
    guardrails: {
      forbiddenTopics: [],
      allowedScope: '',
      blockMessage: ''
    },
    tools: []
  };

  const sections = mdContent.split('# ').filter(Boolean);

  sections.forEach(section => {
    const lines = section.trim().split('\n');
    const title = lines[0].trim().toLowerCase();
    const contentLines = lines.slice(1).map(l => l.trim()).filter(Boolean);

    if (title === 'persona') {
      config.persona = contentLines.join('\n');
    } else if (title === 'guardrails') {
      contentLines.forEach(line => {
        if (line.startsWith('- 금지주제:')) {
          config.guardrails.forbiddenTopics = line.replace('- 금지주제:', '').trim().split(',').map(s => s.trim());
        } else if (line.startsWith('- 제한범위:')) {
          config.guardrails.allowedScope = line.replace('- 제한범위:', '').trim();
        } else if (line.startsWith('- 차단메시지:')) {
          config.guardrails.blockMessage = line.replace('- 차단메시지:', '').replace(/"/g, '').trim();
        }
      });
    } else if (title === 'tools') {
      config.tools = contentLines.map(line => line.replace(/^- /, '').trim());
    }
  });

  return config;
};

// Simple rule-based validator simulating an AI guardrail and tool router
export const validateInput = (input: string, config: HarnessConfig | null): { isValid: boolean; reason?: string, tool?: string } => {
  if (!config) return { isValid: true };

  const lowerInput = input.toLowerCase();
  
  // Check forbidden topics directly (Simulation of Guardrail)
  for (const topic of config.guardrails.forbiddenTopics) {
    if (lowerInput.includes(topic)) {
      return { isValid: false, reason: config.guardrails.blockMessage };
    }
  }

  // Very basic simulation of checking if it's within allowed scope. 
  // In a real app, an LLM call would classify the intent.
  const isAllowedScope = lowerInput.includes('자금') || lowerInput.includes('대출') || 
                         lowerInput.includes('부동산') || lowerInput.includes('기업') ||
                         lowerInput.includes('안녕') || lowerInput.includes('중진공') ||
                         lowerInput.includes('공고') || lowerInput.includes('지원'); // Allow greetings and Kosmes

  if (!isAllowedScope && config.guardrails.forbiddenTopics.length > 0) {
     return { isValid: false, reason: config.guardrails.blockMessage };
  }

  // Determine Tool Routing
  let selectedTool = '정책자금검색'; // Default tool
  if (lowerInput.includes('부동산') || lowerInput.includes('지식산업센터') || lowerInput.includes('입지')) {
    selectedTool = '부동산검색';
  } else if (config.tools && config.tools.includes('부동산검색') && lowerInput.includes('건물')) {
    selectedTool = '부동산검색';
  }

  return { isValid: true, tool: selectedTool };
};
