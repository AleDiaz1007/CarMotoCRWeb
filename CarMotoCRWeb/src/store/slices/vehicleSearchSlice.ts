import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

export interface VehicleSearchState {
  selectedVehicle: "car" | "motorcycle" | "bus" | "truck";
  selectedBrand: string;
  selectedModel: string;
  selectedYear: string;
  selectedMileage: string;
  selectedTransmission: string;
  searchTerm: string;
  searchResults: any[];
  isSearching: boolean;
}

const initialState: VehicleSearchState = {
  selectedVehicle: "car",
  selectedBrand: "",
  selectedModel: "",
  selectedYear: "",
  selectedMileage: "",
  selectedTransmission: "",
  searchTerm: "",
  searchResults: [],
  isSearching: false,
};

export const vehicleSearchSlice = createSlice({
  name: "vehicleSearch",
  initialState,
  reducers: {
    setSelectedVehicle: (
      state,
      action: PayloadAction<"car" | "motorcycle" | "bus" | "truck">
    ) => {
      state.selectedVehicle = action.payload;
      // Reset dependent selections when vehicle type changes
      state.selectedBrand = "";
      state.selectedModel = "";
    },
    setSelectedBrand: (state, action: PayloadAction<string>) => {
      state.selectedBrand = action.payload;
      // Reset model when brand changes
      state.selectedModel = "";
    },
    setSelectedModel: (state, action: PayloadAction<string>) => {
      state.selectedModel = action.payload;
    },
    setSelectedYear: (state, action: PayloadAction<string>) => {
      state.selectedYear = action.payload;
    },
    setSelectedMileage: (state, action: PayloadAction<string>) => {
      state.selectedMileage = action.payload;
    },
    setSelectedTransmission: (state, action: PayloadAction<string>) => {
      state.selectedTransmission = action.payload;
    },
    setSearchTerm: (state, action: PayloadAction<string>) => {
      state.searchTerm = action.payload;
    },
    setSearchResults: (state, action: PayloadAction<any[]>) => {
      state.searchResults = action.payload;
    },
    setIsSearching: (state, action: PayloadAction<boolean>) => {
      state.isSearching = action.payload;
    },
    clearSearch: (state) => {
      state.searchTerm = "";
      state.searchResults = [];
      state.isSearching = false;
    },
  },
});

export const {
  setSelectedVehicle,
  setSelectedBrand,
  setSelectedModel,
  setSelectedYear,
  setSelectedMileage,
  setSelectedTransmission,
  setSearchTerm,
  setSearchResults,
  setIsSearching,
  clearSearch,
} = vehicleSearchSlice.actions;

export default vehicleSearchSlice.reducer;
