# RTK Query Implementation Guide

This project now includes RTK Query for efficient data fetching and state management. RTK Query is the official data fetching and caching solution for Redux Toolkit.

## 🚀 What's Been Added

### 1. Core Dependencies

- `@reduxjs/toolkit` - Redux Toolkit with RTK Query
- `react-redux` - React bindings for Redux

### 2. Store Configuration

- **`src/store/store.ts`** - Redux store configuration with RTK Query middleware
- **`src/store/hooks.ts`** - Typed Redux hooks for TypeScript

### 3. API Layer

- **`src/store/api/vehiclesApi.ts`** - RTK Query API slice for vehicle data
- Endpoints for:
  - `getBrands` - Fetch vehicle brands by type
  - `getModels` - Fetch models by vehicle type and brand
  - `getVehicles` - Search vehicles with filters
  - `addVehicle` - Add new vehicle (mutation)

### 4. Redux Slice

- **`src/store/slices/vehicleSearchSlice.ts`** - Redux slice for search state management
- Manages selected vehicle type, brand, model, year, and search term

### 5. Updated Components

- **`VehiclesSearch.tsx`** - Updated to use RTK Query hooks
- **`VehiclesSearchWithRedux.tsx`** - Alternative version using Redux slice for state

## 🔧 How It Works

### RTK Query Benefits

1. **Automatic Caching** - API responses are cached and shared across components
2. **Background Updates** - Automatic refetching when data becomes stale
3. **Loading States** - Built-in loading, error, and success states
4. **Optimistic Updates** - UI updates before API confirmation
5. **TypeScript Support** - Full type safety for API responses

### Usage Example

```tsx
import { useGetBrandsQuery, useGetModelsQuery } from "../store/api/vehiclesApi";

const MyComponent = () => {
  // Fetch brands for selected vehicle type
  const {
    data: brands = [],
    isLoading: brandsLoading,
    error: brandsError,
  } = useGetBrandsQuery(selectedVehicle);

  // Fetch models (only when brand is selected)
  const { data: models = [], isLoading: modelsLoading } = useGetModelsQuery(
    { vehicleType: selectedVehicle, brand: selectedBrand },
    { skip: !selectedBrand } // Skip query if no brand selected
  );

  return (
    <div>
      {brandsLoading && <div>Loading brands...</div>}
      {brands.map((brand) => (
        <div key={brand}>{brand}</div>
      ))}
    </div>
  );
};
```

### Redux State Management

```tsx
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  setSelectedVehicle,
  setSelectedBrand,
} from "../store/slices/vehicleSearchSlice";

const MyComponent = () => {
  const dispatch = useAppDispatch();
  const { selectedVehicle, selectedBrand } = useAppSelector(
    (state) => state.vehicleSearch
  );

  const handleVehicleChange = (vehicle) => {
    dispatch(setSelectedVehicle(vehicle));
  };

  return (
    <select
      value={selectedVehicle}
      onChange={(e) => handleVehicleChange(e.target.value)}
    >
      <option value="car">Car</option>
      <option value="motorcycle">Motorcycle</option>
    </select>
  );
};
```

## 📁 File Structure

```
src/
├── store/
│   ├── store.ts                    # Redux store configuration
│   ├── hooks.ts                    # Typed Redux hooks
│   ├── api/
│   │   └── vehiclesApi.ts          # RTK Query API slice
│   └── slices/
│       └── vehicleSearchSlice.ts   # Redux slice for search state
├── components/
│   └── vehicles-search/
│       ├── VehiclesSearch.tsx              # Updated component with RTK Query
│       └── VehiclesSearchWithRedux.tsx     # Alternative with Redux state
└── main.tsx                        # App entry point with Redux Provider
```

## 🔄 Data Flow

1. **Component Mount** → RTK Query automatically fetches initial data
2. **User Selection** → Component dispatches action or triggers new query
3. **API Call** → RTK Query handles the request with caching
4. **State Update** → Component re-renders with new data
5. **Caching** → Subsequent requests use cached data when available

## 🌐 API Integration

Currently using local JSON data, but easily adaptable for real APIs:

```tsx
// In vehiclesApi.ts, replace queryFn with actual API calls:
getBrands: builder.query<string[], string>({
  query: (vehicleType) => `vehicles/${vehicleType}/brands`,
  providesTags: ['Brand'],
}),
```

## 📊 Performance Benefits

- **Reduced Bundle Size** - Only load data when needed
- **Efficient Caching** - Avoid duplicate API calls
- **Background Updates** - Keep data fresh automatically
- **Optimistic UI** - Immediate feedback for better UX
- **Error Handling** - Consistent error states across components

## 🎯 Next Steps

1. **Connect Real API** - Replace dummy data with actual backend endpoints
2. **Add Mutations** - Implement create, update, delete operations
3. **Pagination** - Add pagination support for large datasets
4. **Real-time Updates** - Add WebSocket support for live data
5. **Offline Support** - Implement offline-first functionality

## 🔍 Debugging

Redux DevTools Extension is supported for debugging:

- View API cache state
- Monitor query lifecycle
- Inspect actions and state changes
- Time-travel debugging

Install the [Redux DevTools Extension](https://chrome.google.com/webstore/detail/redux-devtools/lmhkpmbekcpmknklioeibfkpmmfibljd) for the best development experience.
