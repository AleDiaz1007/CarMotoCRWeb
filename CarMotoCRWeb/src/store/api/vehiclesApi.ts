import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface VehicleBrand {
  id: string;
  name: string;
}

export interface VehicleModel {
  id: string;
  name: string;
  brandId: string;
}

export interface Vehicle {
  id: string;
  brand: string;
  model: string;
  year: number;
  type: "car" | "motorcycle" | "bus" | "truck";
  millage?: number;
  color?: string;
  transmission?: "manual" | "automatic";
  fuelType?: "gasoline" | "diesel" | "electric" | "hybrid";
  price?: number;
  description?: string;
  creted_at?: string;
  updated_at?: string;
}

export const vehiclesApi = createApi({
  reducerPath: "vehiclesApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "http://127.0.0.1:8000/api/",
  }),
  tagTypes: ["Vehicle", "Brand", "Model"],
  endpoints: (builder) => ({
    getBrands: builder.query<string[], string>({
      queryFn: async (vehicleType) => {
        try {
          if (vehicleType === "car") {
            const carBrands = await import("../../dummy-data/CarBrands.json");
            return { data: carBrands.default };
          } else if (vehicleType === "motorcycle") {
            const motorcycleBrands = await import(
              "../../dummy-data/MotorcycleBrands.json"
            );
            return { data: motorcycleBrands.default };
          }
          return { data: [] };
        } catch (error) {
          return {
            error: { status: "CUSTOM_ERROR", error: "Failed to load brands" },
          };
        }
      },
      providesTags: ["Brand"],
    }),

    getModels: builder.query<string[], { vehicleType: string; brand: string }>({
      queryFn: async ({ vehicleType, brand }) => {
        try {
          if (vehicleType === "car") {
            const carModels = await import("../../dummy-data/Models.json");
            const brandModels =
              carModels.default[brand as keyof typeof carModels.default];
            return { data: brandModels || [] };
          }
          return { data: [] };
        } catch (error) {
          return {
            error: { status: "CUSTOM_ERROR", error: "Failed to load models" },
          };
        }
      },
      providesTags: ["Model"],
    }),

    getVehicles: builder.query<Vehicle[], void>({
      query: () => "vehicles",
      providesTags: ["Vehicle"],
    }),

    addVehicle: builder.mutation<Vehicle, Partial<Vehicle>>({
      queryFn: async (vehicle) => {
        return { data: vehicle as Vehicle };
      },
      invalidatesTags: ["Vehicle"],
    }),
  }),
});

export const {
  useGetBrandsQuery,
  useGetModelsQuery,
  useGetVehiclesQuery,
  useAddVehicleMutation,
} = vehiclesApi;
