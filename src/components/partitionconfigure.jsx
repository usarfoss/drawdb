// components/PartitionConfigurator.jsx
import React, { useState, useEffect } from 'react';
import {
  PARTITION_METHODS,
  PARTITION_STRATEGIES,
  createPartitionConfig,
  generateDefaultPartitions,
  validatePartitionConfig,
} from '../utils/partitioning';
import './PartitionConfigurator.css';

const PartitionConfigurator = ({ tableColumns, onConfigChange }) => {
  const [isPartitioned, setIsPartitioned] = useState(false);
  const [partitionMethod, setPartitionMethod] = useState(PARTITION_METHODS.RANGE);
  const [partitionColumns, setPartitionColumns] = useState([]);
  const [partitions, setPartitions] = useState([]);
  const [errors, setErrors] = useState([]);

  useEffect(() => {
    if (isPartitioned) {
      const config = createPartitionConfig(partitionMethod, partitionColumns);
      const validationErrors = validatePartitionConfig(config, partitions);
      setErrors(validationErrors);
      
      onConfigChange({
        enabled: isPartitioned,
        config: validationErrors.length === 0 ? config : null,
        partitions: validationErrors.length === 0 ? partitions : [],
        errors: validationErrors,
      });
    } else {
      onConfigChange({ enabled: false, config: null, partitions: [], errors: [] });
    }
  }, [isPartitioned, partitionMethod, partitionColumns, partitions, onConfigChange]);

  const handleMethodChange = (method) => {
    setPartitionMethod(method);
    setPartitions(generateDefaultPartitions(method));
  };

  const handleAddPartition = () => {
    const newPartition = { name: `p${partitions.length + 1}` };
    
    switch (partitionMethod) {
      case PARTITION_METHODS.RANGE:
        newPartition.from = '';
        newPartition.to = '';
        break;
      case PARTITION_METHODS.LIST:
        newPartition.values = [''];
        break;
      case PARTITION_METHODS.HASH:
        newPartition.modulus = partitions.length + 1;
        newPartition.remainder = partitions.length;
        break;
    }
    
    setPartitions([...partitions, newPartition]);
  };

  const handlePartitionChange = (index, field, value) => {
    const updatedPartitions = [...partitions];
    
    if (field === 'values' && partitionMethod === PARTITION_METHODS.LIST) {
      // For list values, split by comma and trim
      updatedPartitions[index].values = value.split(',').map(v => v.trim()).filter(v => v);
    } else {
      updatedPartitions[index][field] = value;
    }
    
    setPartitions(updatedPartitions);
  };

  const handleRemovePartition = (index) => {
    setPartitions(partitions.filter((_, i) => i !== index));
  };

  const addListValue = (partitionIndex) => {
    const updatedPartitions = [...partitions];
    updatedPartitions[partitionIndex].values.push('');
    setPartitions(updatedPartitions);
  };

  const removeListValue = (partitionIndex, valueIndex) => {
    const updatedPartitions = [...partitions];
    updatedPartitions[partitionIndex].values = updatedPartitions[partitionIndex].values.filter((_, i) => i !== valueIndex);
    setPartitions(updatedPartitions);
  };

  return (
    <div className="partition-configurator">
      <div className="partition-toggle">
        <label>
          <input
            type="checkbox"
            checked={isPartitioned}
            onChange={(e) => setIsPartitioned(e.target.checked)}
          />
          Enable Table Partitioning
        </label>
      </div>

      {isPartitioned && (
        <div className="partition-settings">
          <div className="partition-method">
            <label>Partition Method:</label>
            <select
              value={partitionMethod}
              onChange={(e) => handleMethodChange(e.target.value)}
            >
              <option value={PARTITION_METHODS.RANGE}>Range Partitioning</option>
              <option value={PARTITION_METHODS.LIST}>List Partitioning</option>
              <option value={PARTITION_METHODS.HASH}>Hash Partitioning</option>
            </select>
          </div>

          <div className="partition-columns">
            <label>Partition Columns:</label>
            <select
              multiple
              value={partitionColumns}
              onChange={(e) => setPartitionColumns(
                Array.from(e.target.selectedOptions, option => option.value)
              )}
            >
              {tableColumns.map(column => (
                <option key={column.name} value={column.name}>
                  {column.name} ({column.type})
                </option>
              ))}
            </select>
            <small>Hold Ctrl/Cmd to select multiple columns</small>
          </div>

          <div className="partitions-list">
            <label>Partitions:</label>
            {partitions.map((partition, index) => (
              <div key={index} className="partition-item">
                <input
                  type="text"
                  value={partition.name}
                  onChange={(e) => handlePartitionChange(index, 'name', e.target.value)}
                  placeholder="Partition name"
                />

                {partitionMethod === PARTITION_METHODS.RANGE && (
                  <>
                    <input
                      type="text"
                      value={partition.from}
                      onChange={(e) => handlePartitionChange(index, 'from', e.target.value)}
                      placeholder="FROM value"
                    />
                    <input
                      type="text"
                      value={partition.to}
                      onChange={(e) => handlePartitionChange(index, 'to', e.target.value)}
                      placeholder="TO value"
                    />
                  </>
                )}

                {partitionMethod === PARTITION_METHODS.LIST && (
                  <div className="list-values">
                    {partition.values.map((value, valueIndex) => (
                      <div key={valueIndex} className="list-value">
                        <input
                          type="text"
                          value={value}
                          onChange={(e) => {
                            const newValues = [...partition.values];
                            newValues[valueIndex] = e.target.value;
                            handlePartitionChange(index, 'values', newValues.join(','));
                          }}
                          placeholder="Value"
                        />
                        {partition.values.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeListValue(index, valueIndex)}
                          >
                            ×
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => addListValue(index)}
                    >
                      + Add Value
                    </button>
                  </div>
                )}

                {partitionMethod === PARTITION_METHODS.HASH && (
                  <>
                    <input
                      type="number"
                      value={partition.modulus}
                      onChange={(e) => handlePartitionChange(index, 'modulus', parseInt(e.target.value))}
                      placeholder="Modulus"
                    />
                    <input
                      type="number"
                      value={partition.remainder}
                      onChange={(e) => handlePartitionChange(index, 'remainder', parseInt(e.target.value))}
                      placeholder="Remainder"
                    />
                  </>
                )}

                <button
                  type="button"
                  onClick={() => handleRemovePartition(index)}
                  className="remove-partition"
                >
                  Remove
                </button>
              </div>
            ))}

            <button type="button" onClick={handleAddPartition}>
              + Add Partition
            </button>
          </div>

          {errors.length > 0 && (
            <div className="partition-errors">
              <h4>Configuration Errors:</h4>
              <ul>
                {errors.map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PartitionConfigurator;