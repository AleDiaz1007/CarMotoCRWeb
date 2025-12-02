# 📚 RTK Query - Complete Explanation

## 🎯 What is RTK Query?

RTK Query is a **data fetching and caching tool** built into Redux Toolkit. Think of it as a smart assistant that:

- Fetches data from APIs
- Stores (caches) that data so you don't fetch it twice
- Automatically updates your UI when data changes
- Handles loading and error states for you

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                         Your App                            │
│  ┌────────────────────────────────────────────────────┐     │
│  │         VehiclesSearch Component                   │     │
│  │  ┌──────────────────────────────────────────────┐  │     │
│  │  │ useGetBrandsQuery("car")                     │  │     │
│  │  │ useGetModelsQuery({vehicleType, brand})      │  │     │
│  │  └──────────────────────────────────────────────┘  │     │
│  └────────────────────────────────────────────────────┘     │
│                          ↕                                  │
│  ┌────────────────────────────────────────────────────┐     │
│  │              Redux Store                           │     │
│  │  ┌──────────────────────────────────────────────┐  │     │
│  │  │ vehiclesApi (RTK Query Cache)                │  │     │
│  │  │  - Brands: {car: [...], motorcycle: [...]}   │  │     │
│  │  │  - Models: {Toyota: [...], Honda: [...]}     │  │     │
│  │  │  - Loading states, errors, etc.              │  │     │
│  │  └──────────────────────────────────────────────┘  │     │
│  │  ┌──────────────────────────────────────────────┐  │     │
│  │  │ vehicleSearch (Regular Slice)                │  │     │
│  │  │  - selectedVehicle: "car"                    │  │     │
│  │  │  - selectedBrand: "Toyota"                   │  │     │
│  │  │  - selectedModel: "Corolla"                  │  │     │
│  │  └──────────────────────────────────────────────┘  │     │
│  └────────────────────────────────────────────────────┘     │
│                          ↕                                  │
│  ┌────────────────────────────────────────────────────┐     │
│  │              API / Data Source                     │     │
│  │  - JSON Files (current)                            │     │
│  │  - REST API (future)                               │     │
│  └────────────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔧 How Each Part Works

### 1️⃣ **The API Definition** (`src/store/api/vehiclesApi.ts`)

This is where you define your API endpoints. Think of it as a menu of all the data operations you can perform.

```typescript
export const vehiclesApi = createApi({
  reducerPath: "vehiclesApi", // Name in Redux store
  baseQuery: fetchBaseQuery({
    baseUrl: "/api/", // Base URL for all requests
  }),
  tagTypes: ["Vehicle", "Brand", "Model"], // For cache invalidation
  endpoints: (builder) => ({
    // Define your endpoints here...
  }),
});
```

**Key Concepts:**

- **`createApi`**: Creates the API slice with all the hooks and logic
- **`reducerPath`**: Where this API's cache lives in the Redux store
- **`baseQuery`**: How to make HTTP requests (uses `fetch` under the hood)
- **`tagTypes`**: Labels for organizing cached data (more on this later)

#### Endpoint Example - `getBrands`:

```typescript
getBrands: builder.query<string[], string>({
  //                      ↑         ↑
  //                   Return    Input
  //                    Type     Type

  queryFn: async (vehicleType) => {
    // Custom logic to fetch data
    if (vehicleType === "car") {
      const carBrands = await import("../../dummy-data/CarBrands.json");
      return { data: carBrands.default };
    }
    // ...
  },
  providesTags: ['Brand'],  // This endpoint provides "Brand" data
}),
```

**What happens:**

1. Component calls `useGetBrandsQuery("car")`
2. RTK Query checks: "Do I have cached brands for 'car'?"
3. If NO → Runs `queryFn`, fetches data, stores in cache
4. If YES → Returns cached data immediately (no network call!)
5. Returns `{ data, isLoading, error }` to component

---

### 2️⃣ **The Generated Hooks**

RTK Query automatically creates React hooks for each endpoint:

```typescript
export const {
  useGetBrandsQuery, // Hook for getBrands endpoint
  useGetModelsQuery, // Hook for getModels endpoint
  useGetVehiclesQuery, // Hook for getVehicles endpoint
  useAddVehicleMutation, // Hook for addVehicle mutation
} = vehiclesApi;
```

**Query vs Mutation:**

- **Query** = Read data (GET requests) → Returns `data`, `isLoading`, `error`
- **Mutation** = Write data (POST/PUT/DELETE) → Returns a trigger function

---

### 3️⃣ **Using Hooks in Components** (`VehiclesSearch.tsx`)

```typescript
const VehiclesSearch = () => {
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleType>("car");
  const [selectedBrand, setSelectedBrand] = useState<string>("");

  // ✨ This hook automatically:
  // - Fetches brands when component mounts
  // - Re-fetches when selectedVehicle changes
  // - Provides loading/error states
  // - Caches results
  const {
    data: brandsData = [], // The actual data (default to empty array)
    isLoading: brandsLoading, // true while fetching
    error: brandsError, // Any error that occurred
  } = useGetBrandsQuery(selectedVehicle);
  //                    ↑
  //        This is the "query key" - when it changes, refetch!

  // ✨ This hook with skip option:
  const { data: modelsData = [] } = useGetModelsQuery(
    { vehicleType: selectedVehicle, brand: selectedBrand },
    { skip: !selectedBrand } // Don't run if no brand selected
  );

  return (
    <Dropdown options={brandsData} /> // Use the data!
  );
};
```

**The Magic Flow:**

1. **Initial Render:**

   ```
   selectedVehicle = "car"
   → useGetBrandsQuery("car") runs
   → isLoading = true
   → Fetches car brands
   → isLoading = false, data = ["Toyota", "Honda", ...]
   → Component re-renders with data
   ```

2. **User Selects Motorcycle:**

   ```
   setSelectedVehicle("motorcycle")
   → selectedVehicle changes to "motorcycle"
   → useGetBrandsQuery("motorcycle") runs
   → Checks cache: Do I have motorcycle brands?
   → If NO: Fetches and caches
   → If YES: Returns cached data instantly
   → Component re-renders
   ```

3. **User Selects Brand:**
   ```
   setSelectedBrand("Honda")
   → selectedBrand changes to "Honda"
   → useGetModelsQuery({ vehicleType: "motorcycle", brand: "Honda" })
   → skip = false (brand exists now!)
   → Query runs and fetches Honda motorcycle models
   ```

---

### 4️⃣ **The Redux Store** (`src/store/store.ts`)

```typescript
export const store = configureStore({
  reducer: {
    // RTK Query reducer - manages the cache
    [vehiclesApi.reducerPath]: vehiclesApi.reducer,

    // Regular Redux slice - manages local state
    vehicleSearch: vehicleSearchReducer,
  },

  // RTK Query middleware - handles background refetching, caching, etc.
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(vehiclesApi.middleware),
});
```

**What's stored in the Redux state:**

```javascript
{
  vehiclesApi: {
    queries: {
      'getBrands("car")': {
        status: 'fulfilled',
        data: ['Toyota', 'Honda', 'Ford', ...],
        requestId: 'abc123',
      },
      'getBrands("motorcycle")': {
        status: 'fulfilled',
        data: ['Harley-Davidson', 'Yamaha', ...],
      },
      'getModels({"vehicleType":"car","brand":"Toyota"})': {
        status: 'fulfilled',
        data: ['Corolla', 'Camry', 'RAV4', ...],
      },
    },
    mutations: {},
    subscriptions: {},
  },
  vehicleSearch: {
    selectedVehicle: 'car',
    selectedBrand: 'Toyota',
    selectedModel: 'Corolla',
    selectedYear: '2024',
  }
}
```

---

### 5️⃣ **Regular Redux Slice** (`vehicleSearchSlice.ts`)

This is for **local UI state** that doesn't come from an API:

```typescript
export const vehicleSearchSlice = createSlice({
  name: "vehicleSearch",
  initialState: {
    selectedVehicle: "car",
    selectedBrand: "",
    selectedModel: "",
    // ...
  },
  reducers: {
    setSelectedVehicle: (state, action) => {
      state.selectedVehicle = action.payload;
      state.selectedBrand = ""; // Reset dependent fields
      state.selectedModel = "";
    },
    // More actions...
  },
});
```

**Use this when:**

- ✅ You need to store UI state (selections, filters, form data)
- ✅ The data doesn't come from an API
- ✅ You want to share state between multiple components

**Use RTK Query when:**

- ✅ You're fetching data from an API
- ✅ You want automatic caching
- ✅ You need loading/error states

---

## 🔄 Complete Data Flow Example

Let's trace what happens when a user searches for a car:

### **Step 1: User Clicks "Car" Button**

```typescript
// Component
<button onClick={() => handleVehicleSelect("car")}>

// Handler
const handleVehicleSelect = (vehicleType) => {
  setSelectedVehicle(vehicleType);  // ← Local state updates
};
```

### **Step 2: React Re-renders**

```typescript
const { data: brandsData } = useGetBrandsQuery(selectedVehicle);
//                                              ↑
//                            This changed! "car" is the new value
```

### **Step 3: RTK Query Hook Activates**

```
RTK Query thinks:
1. "The argument changed from 'motorcycle' to 'car'"
2. "Do I have cached data for getBrands('car')?"
3. Check cache...
```

**Scenario A: Cache Hit ✅**

```
4. "Yes! I fetched this 2 minutes ago"
5. "Return cached data immediately"
6. Component gets data: ["Toyota", "Honda", "Ford"]
7. No loading state, instant response!
```

**Scenario B: Cache Miss ❌**

```
4. "No, I've never fetched car brands"
5. "Set isLoading = true"
6. "Run the queryFn function"
7. queryFn fetches data from JSON/API
8. "Store result in cache"
9. "Set isLoading = false"
10. Component gets data: ["Toyota", "Honda", "Ford"]
```

### **Step 4: User Selects "Toyota"**

```typescript
const handleBrandSelect = (brand) => {
  setSelectedBrand(brand); // "Toyota"
};
```

### **Step 5: Models Query Triggers**

```typescript
const { data: modelsData } = useGetModelsQuery(
  { vehicleType: selectedVehicle, brand: selectedBrand },
  { skip: !selectedBrand } // skip was true, now false!
);

// Before: selectedBrand = "" → skip = true → No query
// After:  selectedBrand = "Toyota" → skip = false → Query runs!
```

RTK Query fetches models for Toyota and caches them.

### **Step 6: User Switches Back to "Car" Later**

```typescript
// User clicks Car button again
setSelectedVehicle("car");

// RTK Query:
// "I already have car brands cached!"
// "Return them instantly, no loading spinner!"
```

---

## 🎁 Key Benefits in Your Code

### **1. Automatic Re-fetching**

```typescript
// When selectedVehicle changes, brands refetch automatically
useGetBrandsQuery(selectedVehicle);
```

### **2. Conditional Queries**

```typescript
// Only fetch models when a brand is selected
useGetModelsQuery(
  { vehicleType, brand },
  { skip: !brand } // Don't waste API calls!
);
```

### **3. Loading States for Free**

```typescript
const { data, isLoading, error } = useGetBrandsQuery("car");

if (isLoading) return <div>Loading...</div>;
if (error) return <div>Error!</div>;
return <Dropdown options={data} />;
```

### **4. Smart Caching**

```typescript
// Component A
useGetBrandsQuery("car"); // Fetches

// Component B (somewhere else in your app)
useGetBrandsQuery("car"); // Uses cached data! No fetch!
```

### **5. Background Updates**

RTK Query can automatically refetch data:

- When the window regains focus
- At specified intervals
- When you mark data as "stale"

---

## 🆚 Comparison: Before vs After

### **Before RTK Query:**

```typescript
const [brands, setBrands] = useState([]);
const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);

const fetchBrands = async (vehicleType) => {
  setLoading(true);
  try {
    const response = await fetch(`/api/brands/${vehicleType}`);
    const data = await response.json();
    setBrands(data);
  } catch (err) {
    setError(err);
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  fetchBrands(selectedVehicle);
}, [selectedVehicle]);
```

**Problems:**

- ❌ Manual state management
- ❌ No caching (fetches every time)
- ❌ Repetitive code
- ❌ No sharing between components
- ❌ Hard to test

### **After RTK Query:**

```typescript
const { data: brands, isLoading, error } = useGetBrandsQuery(selectedVehicle);
```

**Benefits:**

- ✅ Automatic caching
- ✅ Built-in loading/error states
- ✅ One line of code
- ✅ Shared across all components
- ✅ Easy to test

---

## 🎓 Mental Model

Think of RTK Query as a **smart librarian**:

1. **You ask for a book** (make a query)

   ```typescript
   useGetBrandsQuery("car");
   ```

2. **Librarian checks the shelf** (cache)

   - Book is there? → Hands it to you instantly
   - Book not there? → Goes to get it, puts it on shelf, hands it to you

3. **Multiple people can read the same book** (shared cache)

   - Person A asks for "car brands" → Librarian fetches it
   - Person B asks for "car brands" → Librarian: "Here, use this copy!"

4. **Librarian knows when books are outdated** (cache invalidation)
   - You add a new car brand → Librarian throws away old list
   - Next request → Fetches fresh data

---

## 🚀 Next Steps for Your App

### **To Connect Real API:**

Replace the `queryFn` with a simple query:

```typescript
getBrands: builder.query<string[], string>({
  query: (vehicleType) => `vehicles/${vehicleType}/brands`,
  // That's it! RTK Query handles the fetch
}),
```

### **To Add Mutations (Create/Update/Delete):**

```typescript
addVehicle: builder.mutation<Vehicle, Partial<Vehicle>>({
  query: (newVehicle) => ({
    url: 'vehicles',
    method: 'POST',
    body: newVehicle,
  }),
  invalidatesTags: ['Vehicle'],  // Refresh vehicle lists
}),

// In component:
const [addVehicle, { isLoading }] = useAddVehicleMutation();

const handleSubmit = async () => {
  await addVehicle({ brand: 'Toyota', model: 'Camry' });
};
```

---

## 📝 Summary

- **RTK Query** = Smart data fetching + caching for Redux
- **Hooks** = `useGetBrandsQuery()`, `useGetModelsQuery()` - use in components
- **Automatic** = Caching, re-fetching, loading states
- **Cache** = Stores data in Redux, shares between components
- **Benefits** = Less code, better performance, better UX

Your app now has enterprise-grade data fetching with minimal code! 🎉
