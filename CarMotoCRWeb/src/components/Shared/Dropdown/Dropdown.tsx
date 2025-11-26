import "./Dropdown.css";

interface DropdownProps {
  options: string[];
  selectedValue: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
}

const Dropdown = ({
  options,
  selectedValue,
  onValueChange,
  placeholder,
}: DropdownProps) => {
  return (
    <div className="dropdown-contianer">
      <a className="dropdown-title">{placeholder}</a>
      <select
        className="dropdown"
        value={selectedValue}
        onChange={(e) => onValueChange(e.target.value)}
      >
        <option value="all">All</option>
        {options.map((option) => (
          <option key={option} value={option.toLowerCase()}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
};

export default Dropdown;
