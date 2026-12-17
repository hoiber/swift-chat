/**
 * SearXNG Search Provider
 * Uses a self-hosted SearXNG metasearch instance's JSON API directly,
 * returning content without a separate fetch phase.
 */

import { WebContent } from '../types';
import { getSearXNGUrl, getSearXNGApiKey } from '../../storage/StorageUtils';

interface SearXNGResult {
  url: string;
  title: string;
  content: string;
  score: number;
}

interface SearXNGResponse {
  query: string;
  results: SearXNGResult[];
}

export class SearXNGProvider {
  readonly name = 'SearXNG';

  /**
   * Perform a SearXNG search via its JSON API.
   * @param query Search query
   * @param maxResults Maximum number of results (default: 5)
   * @param abortController Optional abort controller to cancel the search
   * @returns Array of search results with content
   */
  async search(
    query: string,
    maxResults: number = 5,
    abortController?: AbortController
  ): Promise<WebContent[]> {
    const baseUrl = getSearXNGUrl().trim();

    if (!baseUrl) {
      throw new Error('SearXNG URL is not configured');
    }

    const apiKey = getSearXNGApiKey();

    try {
      if (abortController?.signal.aborted) {
        throw new Error('Search aborted by user');
      }

      const url = `${baseUrl.replace(/\/+$/, '')}/search?q=${encodeURIComponent(
        query
      )}&format=json`;
      const headers: Record<string, string> = {
        Accept: 'application/json',
      };
      if (apiKey) {
        headers.Authorization = `Bearer ${apiKey}`;
      }

      const response = await fetch(url, {
        method: 'GET',
        headers,
        signal: abortController?.signal,
        reactNative: { textStreaming: true },
      });

      if (!response.ok) {
        throw new Error(
          `SearXNG API error: ${response.status} ${response.statusText}`
        );
      }

      const data: SearXNGResponse = await response.json();

      return (data.results || []).slice(0, maxResults).map(result => ({
        title: result.title || 'No title',
        url: result.url || '',
        content: result.content || '',
        excerpt: result.content || '',
      }));
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      throw new Error(`SearXNG search failed: ${errorMessage}`);
    }
  }
}

export const searXNGProvider = new SearXNGProvider();
