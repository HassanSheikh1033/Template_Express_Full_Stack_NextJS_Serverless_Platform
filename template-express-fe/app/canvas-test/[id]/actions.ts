'use server';

import { getCanvasById } from '@/lib/actions/canvas';

export async function fetchCanvasData(id: string) {
  try {
    const response = await getCanvasById(id);
    if (!response.success) {
      throw new Error(response.message || 'Failed to load canvas data');
    }
    return response.data;
  } catch (error) {
    console.error('Error loading canvas:', error);
    throw error;
  }
}
