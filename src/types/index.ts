export interface DemoSpec {
  name: string;
  duration: number;
  platform: string;
  aspectRatio: string;
  resolution: {
    width: number;
    height: number;
  };
  segments: Segment[];
  transitions?: {
    type: string;
    duration: number;
  };
  branding?: {
    watermark: string;
    position: string;
    opacity: number;
  };
  audio?: {
    music: string;
    volume: number;
  };
}

export interface Segment {
  id: string;
  type: 'title-card' | 'screen-recording';
  asset: string;
  duration: number;
  trim?: {
    start: number;
    end: number;
  };
  overlay?: {
    text: string;
    position: string;
    style?: string;
  };
  text?: string;
  style?: string;
}

export interface RecordingClip {
  id: string;
  filename: string;
  duration: string;
  description: string;
  keyMoments: string[];
  technicalSpecs: {
    resolution: string;
    fps: number;
    format: string;
    theme?: string;
    zoom?: string;
    source?: string;
  };
  tips?: string[];
}

export interface AssetCheckResult {
  found: boolean;
  path?: string;
  size?: number;
  duration?: number;
  resolution?: {
    width: number;
    height: number;
  };
  issues?: string[];
}

export interface BrandConfig {
  brand: {
    name: string;
    tagline: string;
    website: string;
    colors: Record<string, any>;
    typography: Record<string, any>;
    layout: Record<string, any>;
  };
}
