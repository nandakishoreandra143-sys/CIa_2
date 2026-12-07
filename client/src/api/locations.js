import { apiClient } from './client.js';

export async function fetchLocations(params = {}) {
  const query = {};
  if (params.q?.trim()) query.q = params.q.trim();
  if (params.category) query.category = params.category;
  if (params.status) query.status = params.status;
  if (Array.isArray(params.accessibility) && params.accessibility.length > 0) {
    query.accessibility = params.accessibility.join(',');
  }
  if (params.page) query.page = params.page;
  if (params.limit) query.limit = params.limit;

  const res = await apiClient.get('/locations', { params: query });
  return res.data;
}

export async function fetchLocationById(id) {
  const res = await apiClient.get(`/locations/${id}`);
  return res.data.data;
}

export async function createLocation(payload) {
  const res = await apiClient.post('/locations', payload);
  return res.data.data;
}

export async function updateLocation(id, payload) {
  const res = await apiClient.patch(`/locations/${id}`, payload);
  return res.data.data;
}

export async function submitLocationCorrection(locationId, payload) {
  const res = await apiClient.post(`/locations/${locationId}/corrections`, payload);
  return res.data.data;
}

export async function submitLocationFlag(locationId, payload) {
  const res = await apiClient.post(`/locations/${locationId}/flags`, payload);
  return res.data.data;
}

export async function fetchModerationQueue() {
  const res = await apiClient.get('/moderation/queue');
  return res.data.data;
}

export async function resolveModerationFlag(flagId, payload) {
  const res = await apiClient.patch(`/moderation/flags/${flagId}`, payload);
  return res.data.data;
}

export async function reviewModerationCorrection(correctionId, payload) {
  const res = await apiClient.patch(`/moderation/corrections/${correctionId}`, payload);
  return res.data.data;
}
