// components/TableEditor.jsx (Updated)
import React, { useState } from 'react';
import PartitionConfigurator from './PartitionConfigurator';
import DataTypeSelector from './datatypeselector';

const TableEditor = ({ table, onSave, onCancel }) => {
  const [tableData, setTableData] = useState(table || { name: '', columns: [] });
  const [showPartitioning, setShowPartitioning] = useState(false);
  const [partitionConfig, setPartitionConfig] = useState(null);

  const handleAddColumn = () => {
    setTableData({
      ...tableData,
      columns: [
        ...tableData.columns,
        { name: '', type: 'VARCHAR', nullable: false, primaryKey: false }
      ]
    });
  };

  const handleColumnChange = (index, field, value) => {
    const updatedColumns = [...tableData.columns];
    updatedColumns[index][field] = value;
    setTableData({ ...tableData, columns: updatedColumns });
  };

  const handleRemoveColumn = (index) => {
    setTableData({
      ...tableData,
      columns: tableData.columns.filter((_, i) => i !== index)
    });
  };

  return (
    <div className="table-editor">
      <div className="editor-header">
        <h2>{table ? 'Edit Table' : 'Create Table'}</h2>
      </div>

      <div className="editor-section">
        <label>Table Name:</label>
        <input
          type="text"
          value={tableData.name}
          onChange={(e) => setTableData({ ...tableData, name: e.target.value })}
          placeholder="Enter table name"
        />
      </div>

      <div className="editor-section">
        <h3>Columns</h3>
        {tableData.columns.map((column, index) => (
          <div key={index} className="column-editor">
            <input
              type="text"
              value={column.name}
              onChange={(e) => handleColumnChange(index, 'name', e.target.value)}
              placeholder="Column name"
            />
            
            <DataTypeSelector
              value={{ type: column.type }}
              onChange={(dataType) => handleColumnChange(index, 'type', dataType.type)}
            />

            <label>
              <input
                type="checkbox"
                checked={column.nullable}
                onChange={(e) => handleColumnChange(index, 'nullable', e.target.checked)}
              />
              Nullable
            </label>

            <label>
              <input
                type="checkbox"
                checked={column.primaryKey}
                onChange={(e) => handleColumnChange(index, 'primaryKey', e.target.checked)}
              />
              Primary Key
            </label>

            <button onClick={() => handleRemoveColumn(index)}>Remove</button>
          </div>
        ))}
        
        <button onClick={handleAddColumn}>+ Add Column</button>
      </div>

      <div className="editor-section">
        <button 
          type="button" 
          onClick={() => setShowPartitioning(!showPartitioning)}
        >
          {showPartitioning ? 'Hide' : 'Show'} Partitioning Options
        </button>

        {showPartitioning && (
          <PartitionConfigurator
            tableColumns={tableData.columns}
            onConfigChange={setPartitionConfig}
          />
        )}
      </div>

      <div className="editor-actions">
        <button onClick={onCancel}>Cancel</button>
        <button onClick={() => onSave({ ...tableData, partitionConfig })}>
          Save Table
        </button>
      </div>
    </div>
  );
};

export default TableEditor;