// components/DataTypeSelector.jsx
import React, { useState } from 'react';
import { 
  BASE_DATA_TYPES, 
  DATA_TYPE_CATEGORIES, 
  ENUM_TYPE, 
  CUSTOM_TYPE_TEMPLATES,
  getDataTypeDefinition 
} from '../utils/dataTypes';
import './DataTypeSelector.css';

const DataTypeSelector = ({ value, onChange, onEnumCreate }) => {
  const [showCustomTypes, setShowCustomTypes] = useState(false);
  const [customTypeName, setCustomTypeName] = useState('');
  const [enumValues, setEnumValues] = useState(['']);
  const [showEnumCreator, setShowEnumCreator] = useState(false);

  const handleDataTypeChange = (dataType) => {
    if (dataType === ENUM_TYPE) {
      setShowEnumCreator(true);
    } else {
      onChange({
        type: dataType,
        definition: getDataTypeDefinition(dataType),
      });
    }
  };

  const handleEnumCreate = () => {
    const validValues = enumValues.filter(val => val.trim() !== '');
    if (validValues.length > 0) {
      onEnumCreate?.(validValues);
      onChange({
        type: ENUM_TYPE,
        definition: `ENUM('${validValues.join("','")}')`,
        enumValues: validValues,
      });
      setShowEnumCreator(false);
      setEnumValues(['']);
    }
  };

  const addEnumValue = () => {
    setEnumValues([...enumValues, '']);
  };

  const updateEnumValue = (index, value) => {
    const newValues = [...enumValues];
    newValues[index] = value;
    setEnumValues(newValues);
  };

  const removeEnumValue = (index) => {
    if (enumValues.length > 1) {
      setEnumValues(enumValues.filter((_, i) => i !== index));
    }
  };

  const addCustomType = () => {
    if (customTypeName.trim()) {
      // Here you would save the custom type to user preferences or context
      console.log('Adding custom type:', customTypeName);
      setCustomTypeName('');
      setShowCustomTypes(false);
    }
  };

  return (
    <div className="data-type-selector">
      <div className="data-type-categories">
        {Object.entries(DATA_TYPE_CATEGORIES).map(([categoryKey, category]) => (
          <div key={categoryKey} className="data-type-category">
            <h4>{category.label}</h4>
            <div className="data-type-options">
              {category.types.map((dataType) => (
                <button
                  key={dataType}
                  type="button"
                  className={`data-type-option ${
                    value?.type === dataType ? 'selected' : ''
                  }`}
                  onClick={() => handleDataTypeChange(dataType)}
                >
                  {dataType}
                  {dataType === ENUM_TYPE && ' (ENUM)'}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Enum Creator Modal */}
      {showEnumCreator && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Create ENUM Type</h3>
            <p>Define the possible values for your ENUM type:</p>
            
            <div className="enum-values">
              {enumValues.map((value, index) => (
                <div key={index} className="enum-value-input">
                  <input
                    type="text"
                    value={value}
                    onChange={(e) => updateEnumValue(index, e.target.value)}
                    placeholder={`Value ${index + 1}`}
                  />
                  {enumValues.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeEnumValue(index)}
                      className="remove-enum-value"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>
            
            <button type="button" onClick={addEnumValue} className="add-enum-value">
              + Add Value
            </button>
            
            <div className="modal-actions">
              <button onClick={() => setShowEnumCreator(false)}>Cancel</button>
              <button onClick={handleEnumCreate} className="primary">
                Create ENUM
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Type Creator */}
      {showCustomTypes && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Add Custom Data Type</h3>
            <input
              type="text"
              value={customTypeName}
              onChange={(e) => setCustomTypeName(e.target.value)}
              placeholder="Enter custom type name (e.g., status_type)"
            />
            <div className="modal-actions">
              <button onClick={() => setShowCustomTypes(false)}>Cancel</button>
              <button onClick={addCustomType} className="primary">
                Add Type
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataTypeSelector;