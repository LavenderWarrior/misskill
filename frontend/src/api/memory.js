import { get, post, del } from '../utils/request';

export const createLetter = (data) => post('/memory/letter', data);
export const getLetters = (avatarId) => get(`/memory/letters/${avatarId}`);
export const createAnniversary = (data) => post('/memory/anniversary', data);
export const getAnniversaries = () => get('/memory/anniversaries');
export const deleteAnniversary = (id) => del(`/memory/anniversary/${id}`);
export const generateDiary = (avatarId) => get(`/memory/diary/${avatarId}`);
export const repairPhoto = (photoUrl) => post('/memory/photo-repair', { photoUrl });
export const createAlbum = (data) => post('/memory/album', data);
export const getAlbums = () => get('/memory/albums');
export const shareAlbum = (id, password) => post(`/memory/album/${id}/share`, { password });
export const generateWallpaper = (photoUrl, text) =>
  post('/memory/wallpaper', { photoUrl, text });
