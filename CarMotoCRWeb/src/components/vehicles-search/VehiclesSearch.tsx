import { useState, useEffect } from "react";
import "./VehiclesSearch.css";

import carIcon from "../../assets/car.png";
import motorcycleIcon from "../../assets/motorcycle.png";
import busIcon from "../../assets/bus.png";
import truckIcon from "../../assets/truck.png";

import {
  useGetBrandsQuery,
  useGetModelsQuery,
  useGetVehiclesQuery,
} from "../../store/api/vehiclesApi";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  setSelectedVehicle,
  setSelectedBrand,
  setSelectedModel,
  setSelectedYear,
  setSelectedMileage,
  setSelectedTransmission,
  setSearchTerm,
} from "../../store/slices/vehicleSearchSlice";
import Dropdown from "../shared/dropdown/Dropdown";

type VehicleType = "car" | "motorcycle" | "bus" | "truck";

const VehiclesSearch = () => {
  const dispatch = useAppDispatch();
  const {
    selectedVehicle,
    selectedBrand,
    selectedMileage,
    selectedModel,
    selectedYear,
    selectedTransmission,
    searchTerm,
  } = useAppSelector((state) => state.vehicleSearch);

  const [yearsData, setYearsData] = useState<string[]>([]);
  const [transmissionsData] = useState<string[]>(["Manual", "Automatic"]);

  const {
    data: brandsData = [],
    isLoading: brandsLoading,
    error: brandsError,
  } = useGetBrandsQuery(selectedVehicle);

  const {
    data: modelsData = [],
    isLoading: modelsLoading,
    error: modelsError,
  } = useGetModelsQuery(
    { vehicleType: selectedVehicle, brand: selectedBrand },
    { skip: !selectedBrand }
  );

  const [shouldFetchVehicles, setShouldFetchVehicles] = useState(false);
  const {
    data: vehiclesData = [],
    isLoading: vehiclesLoading,
    error: vehiclesError,
  } = useGetVehiclesQuery(undefined, {
    skip: !shouldFetchVehicles,
  });

  const handleVehicleSelect = (vehicleType: VehicleType) => {
    dispatch(setSelectedVehicle(vehicleType));
  };

  const handleBrandSelect = (brand: string) => {
    dispatch(setSelectedBrand(brand));
  };

  const handleModelSelect = (model: string) => {
    dispatch(setSelectedModel(model));
  };

  const handleYearSelect = (year: string) => {
    dispatch(setSelectedYear(year));
  };

  const handleMileageSelect = (mileage: string) => {
    dispatch(setSelectedMileage(mileage));
    console.log("Selected Mileage:", mileage);
  };

  const handleTransmissionSelect = (transmission: string) => {
    dispatch(setSelectedTransmission(transmission.toLocaleLowerCase()));
  };

  const handleSearchTermChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    dispatch(setSearchTerm(e.target.value));
  };

  const handleSearch = () => {
    console.log("Searching with:", {
      vehicleType: selectedVehicle,
      brand: selectedBrand,
      model: selectedModel,
      year: selectedYear,
      searchTerm,
    });
    setShouldFetchVehicles(true);
  };

  useEffect(() => {
    const currentYear = new Date().getFullYear();
    const startYear = currentYear - 100;
    const years: string[] = [];
    for (let year = currentYear; year >= startYear; year--) {
      years.push(year.toString());
    }
    setYearsData(years);
  }, []);

  return (
    <div className="search-box">
      <div className="vehicles-buttons">
        <button
          className={`vehicle-button ${
            selectedVehicle === "car" ? "active" : ""
          }`}
          onClick={() => handleVehicleSelect("car")}
        >
          <img src={carIcon} className="vehicle-icon" alt="Car" />
        </button>
        <button
          className={`vehicle-button ${
            selectedVehicle === "motorcycle" ? "active" : ""
          }`}
          onClick={() => handleVehicleSelect("motorcycle")}
        >
          <img src={motorcycleIcon} className="vehicle-icon" alt="Motorcycle" />
        </button>
        <button
          className={`vehicle-button ${
            selectedVehicle === "bus" ? "active" : ""
          }`}
          onClick={() => handleVehicleSelect("bus")}
        >
          <img src={busIcon} className="vehicle-icon" alt="Bus" />
        </button>
        <button
          className={`vehicle-button ${
            selectedVehicle === "truck" ? "active" : ""
          }`}
          onClick={() => handleVehicleSelect("truck")}
        >
          <img src={truckIcon} className="vehicle-icon" alt="Truck" />
        </button>
      </div>
      <div className="search-container">
        <div className="dropdowns-container">
          <Dropdown
            options={brandsData}
            selectedValue={selectedBrand}
            onValueChange={handleBrandSelect}
            placeholder="Fabricante"
          />
          <Dropdown
            options={modelsData}
            selectedValue={selectedModel}
            onValueChange={handleModelSelect}
            placeholder="Modelo"
          />
          <Dropdown
            options={yearsData}
            selectedValue={selectedYear}
            onValueChange={handleYearSelect}
            placeholder="Año"
          />
        </div>
        <div className="dropdowns-container">
          <div className="input-container">
            <a className="input-title">Kilometraje Máximo</a>
            <input
              type="text"
              className="search-input"
              placeholder="Kilometraje Máximo"
              value={selectedMileage}
              onChange={(e) => handleMileageSelect(e.target.value)}
            />
          </div>
          <Dropdown
            options={transmissionsData}
            selectedValue={selectedTransmission}
            onValueChange={handleTransmissionSelect}
            placeholder="Transmisión"
          />
        </div>
        <button className="search-button" onClick={handleSearch}>
          Search
        </button>
      </div>

      {/* Loading and error states */}
      {brandsLoading && <div>Loading brands...</div>}
      {brandsError && <div>Error loading brands</div>}
      {modelsLoading && <div>Loading models...</div>}
      {modelsError && <div>Error loading models</div>}

      {/* Vehicles search results */}
      {vehiclesLoading && <div>Searching vehicles...</div>}
      {vehiclesError && <div>Error loading vehicles</div>}
      {vehiclesData.length > 0 && (
        <div>
          <h3>Found {vehiclesData.length} vehicles</h3>
          {vehiclesData.map((vehicle) => (
            <div key={vehicle.id}>
              {vehicle.brand} {vehicle.model} ({vehicle.year})
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default VehiclesSearch;
