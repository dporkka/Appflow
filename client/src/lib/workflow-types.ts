export interface NodeTemplate {
  id: string;
  type: string;
  label: string;
  description: string;
  icon: string;
  category: 'trigger' | 'action' | 'logic';
  defaultConfig: Record<string, any>;
}

export interface WorkflowExecution {
  id: string;
  status: 'pending' | 'running' | 'success' | 'error';
  startedAt: Date;
  completedAt?: Date;
  logs: string[];
  input?: any;
  output?: any;
}

export const NODE_TEMPLATES: NodeTemplate[] = [
  {
    id: 'webhook',
    type: 'webhook',
    label: 'Webhook',
    description: 'Triggered by HTTP requests',
    icon: 'globe',
    category: 'trigger',
    defaultConfig: {
      endpoint: '/api/webhook',
      method: 'POST',
      headers: {},
    },
  },
  {
    id: 'schedule',
    type: 'schedule',
    label: 'Schedule',
    description: 'Run at specific times',
    icon: 'clock',
    category: 'trigger',
    defaultConfig: {
      cron: '0 9 * * 1-5',
      timezone: 'UTC',
    },
  },
  {
    id: 'email',
    type: 'email',
    label: 'Send Email',
    description: 'Send email notifications',
    icon: 'mail',
    category: 'action',
    defaultConfig: {
      to: '',
      subject: '',
      template: '',
      variables: {},
    },
  },
  {
    id: 'http',
    type: 'http',
    label: 'HTTP Request',
    description: 'Make API calls',
    icon: 'arrow-up-down',
    category: 'action',
    defaultConfig: {
      url: '',
      method: 'GET',
      headers: {},
      body: {},
    },
  },
  {
    id: 'database',
    type: 'database',
    label: 'Database',
    description: 'Store or retrieve data',
    icon: 'database',
    category: 'action',
    defaultConfig: {
      operation: 'insert',
      table: '',
      data: {},
      query: '',
    },
  },
  {
    id: 'condition',
    type: 'condition',
    label: 'Condition',
    description: 'If/then logic',
    icon: 'git-branch',
    category: 'logic',
    defaultConfig: {
      condition: '',
      trueAction: '',
      falseAction: '',
    },
  },
  {
    id: 'delay',
    type: 'delay',
    label: 'Delay',
    description: 'Wait before continuing',
    icon: 'pause',
    category: 'logic',
    defaultConfig: {
      duration: 5,
      unit: 'minutes',
    },
  },
];

export const getNodeTemplate = (type: string): NodeTemplate | undefined => {
  return NODE_TEMPLATES.find(template => template.type === type);
};

export const getNodesByCategory = (category: string): NodeTemplate[] => {
  return NODE_TEMPLATES.filter(template => template.category === category);
};
