export enum ContentType {
  TEXT = 'TEXT',
  IMAGE = 'IMAGE',
}

export interface ContentBlock {
  id: string;
  type: ContentType;
  value: string; // For TEXT, this is markdown/text. For IMAGE, this is a URL.
  linkedBlockId?: string; // ID of the block this one is linked to
}

export interface Metadata {
  title: string;
  author: string;
  description: string;
  keywords: string[];
}

export interface Book {
  metadata: Metadata;
  content: ContentBlock[];
}

export interface Source {
  uri: string;
  title: string;
}

export interface ResearchResult {
  summary: string;
  sources: Source[];
}