import { useState, useEffect } from "react";
import "./VehiclesSearch.css";

import carIcon from "../../assets/car.png";
import motorcycleIcon from "../../assets/motorcycle.png";
import busIcon from "../../assets/bus.png";
import truckIcon from "../../assets/truck.png";

import carBrandsDD from "../../dummy-data/CarBrands.json";
import motorcycleBrandsDD from "../../dummy-data/MotorcycleBrands.json";
import carModelsDD from "../../dummy-data/Models.json";

import Dropdown from "../shared/dropdown/Dropdown";

type VehicleType = "car" | "motorcycle" | "bus" | "truck";

const VehiclesSearch = () => {
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleType>("car");
  const [selectedBrand, setSelectedBrand] = useState<string>("");
  const [selectedModel, setSelectedModel] = useState<string>("");
  const [selectedYear, setSelectedYear] = useState<string>("");
  const [brandsData, setBrandsData] = useState<string[]>([]);
  const [modelsData, setModelsData] = useState<string[]>([]);
  const [yearsData, setYearsData] = useState<string[]>([]);

  let carBrands: string[] = [];
  let motorcycleBrands: string[] = [];

  const fetchVehicleBrands = (vehicleType: VehicleType) => {
    if (vehicleType == "car") {
      if (carBrands.length == 0) {
        carBrands = carBrandsDD;
      }
      setBrandsData(carBrands);
    }

    if (vehicleType == "motorcycle") {
      if (motorcycleBrands.length == 0) {
        motorcycleBrands = motorcycleBrandsDD;
      }
      setBrandsData(motorcycleBrands);
    }
  };

  const fetchVehicleModels = (brand: string) => {
    if (selectedVehicle == "car" && brand) {
      const brandModels = carModelsDD[brand as keyof typeof carModelsDD];
      if (brandModels) {
        setModelsData(brandModels);
      } else {
        setModelsData([]);
      }
    } else {
      setModelsData([]);
    }
  };

  const handleVehicleSelect = (vehicleType: VehicleType) => {
    setSelectedVehicle(vehicleType);
    setSelectedBrand("");
    fetchVehicleBrands(vehicleType);
  };

  const handleBrandSelect = (brand: string) => {
    setSelectedBrand(brand);
    fetchVehicleModels(brand);
  };

  const handleModelSelect = (model: string) => {
    setSelectedModel(model);
    console.log(model);
  };

  const handleYearSelect = (year: string) => {
    setSelectedYear(year);
  };

  useEffect(() => {
    fetchVehicleBrands(selectedVehicle);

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

        <input
          type="text"
          className="search-input"
          placeholder="Search for vehicles, services, etc..."
        />
        <button className="search-button">Search</button>
      </div>
    </div>
  );
};

export default VehiclesSearch;
