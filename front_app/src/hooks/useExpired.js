import { create } from 'zustand';

const useExpired = create((set, get) => ({
  isExpired: false,
  
  // Action to set the expired state
  setExpired: (expired) => {
    set({ isExpired: expired });
    console.log('isExpired set to:', get().isExpired); // Log the new value
  },
  
  // Action to reset the expired state to false
  resetExpired: () => {
    set({ isExpired: false });
    console.log('isExpired reset to:', get().isExpired); // Log the new value
  },
   
  // Centralized error handler function
  handleSessionError: (error) => {
    if (error.response?.data?.detail === "Session expired") {
      console.error("Session expired:", error.response?.data?.detail);
      set({ isExpired: true }); // Update the state
      console.log('isExpired set to:', get().isExpired); // Log the new value
    } else {
      console.error("Other error:", error.response?.data);
    }
  },
}));

export default useExpired;