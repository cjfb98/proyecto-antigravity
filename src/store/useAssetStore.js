import { create } from 'zustand';

const API_URL = 'http://localhost:3001/api';

export const useAssetStore = create((set, get) => ({
  assets: [],
  movements: [],
  isLoading: false,
  error: null,

  fetchData: async () => {
    set({ isLoading: true, error: null });
    try {
      const [assetsRes, movementsRes] = await Promise.all([
        fetch(`${API_URL}/assets`),
        fetch(`${API_URL}/movements`)
      ]);
      
      if (!assetsRes.ok || !movementsRes.ok) throw new Error('Failed to fetch data');
      
      const assets = await assetsRes.json();
      const movements = await movementsRes.json();
      
      set({ assets, movements, isLoading: false });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },

  addAsset: async (asset) => {
    try {
      const res = await fetch(`${API_URL}/assets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(asset)
      });
      if (!res.ok) throw new Error('Failed to add asset');
      const newAsset = await res.json();
      set((state) => ({ assets: [...state.assets, newAsset] }));
    } catch (error) {
      console.error(error);
    }
  },

  updateAsset: async (id, updatedAsset) => {
    try {
      const res = await fetch(`${API_URL}/assets/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedAsset)
      });
      if (!res.ok) throw new Error('Failed to update asset');
      set((state) => ({
        assets: state.assets.map((a) => (a.id === id ? { ...a, ...updatedAsset } : a)),
      }));
    } catch (error) {
      console.error(error);
    }
  },

  addMovement: async (movement) => {
    try {
      const res = await fetch(`${API_URL}/movements`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(movement)
      });
      if (!res.ok) throw new Error('Failed to add movement');
      const newMovement = await res.json();
      set((state) => ({ movements: [...state.movements, newMovement] }));
    } catch (error) {
      console.error(error);
    }
  },
}));
