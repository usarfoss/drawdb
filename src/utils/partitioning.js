// utils/partitioning.js
export const PARTITION_METHODS = {
  RANGE: 'RANGE',
  LIST: 'LIST',
  HASH: 'HASH',
};

export const PARTITION_STRATEGIES = {
  BY_RANGE: 'BY RANGE',
  BY_LIST: 'BY LIST',
  BY_HASH: 'BY HASH',
};

// Partition configuration template
export const createPartitionConfig = (method, columns, options = {}) => {
  const config = {
    method,
    columns: Array.isArray(columns) ? columns : [columns],
    options,
  };

  switch (method) {
    case PARTITION_METHODS.RANGE:
      config.definition = `PARTITION BY RANGE (${config.columns.join(', ')})`;
      break;
    case PARTITION_METHODS.LIST:
      config.definition = `PARTITION BY LIST (${config.columns.join(', ')})`;
      break;
    case PARTITION_METHODS.HASH:
      config.definition = `PARTITION BY HASH (${config.columns.join(', ')})`;
      break;
    default:
      config.definition = '';
  }

  return config;
};

// Generate partition DDL
export const generatePartitionDDL = (tableName, partitionConfig, partitions = []) => {
  const baseDDL = `CREATE TABLE ${tableName} (\n  -- your columns here\n) ${partitionConfig.definition};\n\n`;

  const partitionDDL = partitions.map(partition => {
    switch (partitionConfig.method) {
      case PARTITION_METHODS.RANGE:
        return `CREATE TABLE ${tableName}_${partition.name}\nPARTITION OF ${tableName}\nFOR VALUES FROM ('${partition.from}') TO ('${partition.to}');`;
      
      case PARTITION_METHODS.LIST:
        const values = partition.values.map(v => `'${v}'`).join(', ');
        return `CREATE TABLE ${tableName}_${partition.name}\nPARTITION OF ${tableName}\nFOR VALUES IN (${values});`;
      
      case PARTITION_METHODS.HASH:
        return `CREATE TABLE ${tableName}_${partition.name}\nPARTITION OF ${tableName}\nFOR VALUES WITH (MODULUS ${partition.modulus}, REMAINDER ${partition.remainder});`;
      
      default:
        return '';
    }
  }).join('\n\n');

  return baseDDL + partitionDDL;
};

// Validate partition configuration
export const validatePartitionConfig = (partitionConfig, partitions) => {
  const errors = [];

  if (!partitionConfig.columns || partitionConfig.columns.length === 0) {
    errors.push('At least one partition column is required');
  }

  if (partitions.length === 0) {
    errors.push('At least one partition is required');
  }

  switch (partitionConfig.method) {
    case PARTITION_METHODS.RANGE:
      partitions.forEach((partition, index) => {
        if (!partition.from || !partition.to) {
          errors.push(`Partition ${partition.name} must have both FROM and TO values`);
        }
      });
      break;

    case PARTITION_METHODS.LIST:
      partitions.forEach((partition, index) => {
        if (!partition.values || partition.values.length === 0) {
          errors.push(`Partition ${partition.name} must have at least one value`);
        }
      });
      break;

    case PARTITION_METHODS.HASH:
      partitions.forEach((partition, index) => {
        if (partition.modulus === undefined || partition.remainder === undefined) {
          errors.push(`Partition ${partition.name} must have modulus and remainder`);
        }
        if (partition.remainder >= partition.modulus) {
          errors.push(`Partition ${partition.name} remainder must be less than modulus`);
        }
      });
      
      // Check that all remainders are unique and cover the range
      const remainders = partitions.map(p => p.remainder);
      const uniqueRemainders = new Set(remainders);
      if (uniqueRemainders.size !== remainders.length) {
        errors.push('All partition remainders must be unique');
      }
      break;
  }

  return errors;
};

// Generate default partitions based on method
export const generateDefaultPartitions = (method, count = 4) => {
  switch (method) {
    case PARTITION_METHODS.RANGE:
      // Generate monthly partitions for the next year
      const ranges = [];
      const now = new Date();
      for (let i = 0; i < count; i++) {
        const month = new Date(now.getFullYear(), now.getMonth() + i, 1);
        const nextMonth = new Date(now.getFullYear(), now.getMonth() + i + 1, 1);
        ranges.push({
          name: `p${(month.getMonth() + 1).toString().padStart(2, '0')}_${month.getFullYear()}`,
          from: month.toISOString().split('T')[0],
          to: nextMonth.toISOString().split('T')[0],
        });
      }
      return ranges;

    case PARTITION_METHODS.LIST:
      // Generate partitions for common categories
      return [
        { name: 'active', values: ['active', 'enabled'] },
        { name: 'inactive', values: ['inactive', 'disabled'] },
        { name: 'pending', values: ['pending', 'draft'] },
      ];

    case PARTITION_METHODS.HASH:
      // Generate hash partitions
      return Array.from({ length: count }, (_, i) => ({
        name: `p${i}`,
        modulus: count,
        remainder: i,
      }));

    default:
      return [];
  }
};