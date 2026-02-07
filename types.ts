
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  image?: string;
  images?: string[];
  sources?: Array<{ title: string; uri: string }>;
}

export interface SavedInsight {
  id: string;
  title: string;
  content: string;
  timestamp: number;
  sources?: Array<{ title: string; uri: string }>;
}

export interface WeatherData {
  temp: number;
  condition: string;
  location: string;
}

export interface FarmingResource {
  id: string;
  title: string;
  category: 'pest' | 'crop' | 'scheme' | 'market';
  description: string;
  content: string;
}

export interface ChatSession {
  id: string;
  messages: Message[];
}
