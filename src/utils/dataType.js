// utils/dataTypes.js
export const BASE_DATA_TYPES = {
  // PostgreSQL standard types
  INTEGER: 'INTEGER',
  BIGINT: 'BIGINT',
  SMALLINT: 'SMALLINT',
  SERIAL: 'SERIAL',
  BIGSERIAL: 'BIGSERIAL',
  NUMERIC: 'NUMERIC',
  DECIMAL: 'DECIMAL',
  REAL: 'REAL',
  DOUBLE_PRECISION: 'DOUBLE_PRECISION',
  VARCHAR: 'VARCHAR',
  CHAR: 'CHAR',
  TEXT: 'TEXT',
  BOOLEAN: 'BOOLEAN',
  DATE: 'DATE',
  TIME: 'TIME',
  TIMESTAMP: 'TIMESTAMP',
  TIMESTAMPTZ: 'TIMESTAMPTZ',
  INTERVAL: 'INTERVAL',
  JSON: 'JSON',
  JSONB: 'JSONB',
  UUID: 'UUID',
  BYTEA: 'BYTEA',
};

export const CUSTOM_DATA_TYPES = {
  // Popular custom types
  ULID: 'ULID',
  EMAIL: 'EMAIL',
  URL: 'URL',
  IP_ADDRESS: 'IP_ADDRESS',
  MAC_ADDR: 'MAC_ADDR',
  INET: 'INET',
  CIDR: 'CIDR',
  TSVECTOR: 'TSVECTOR',
  LTREE: 'LTREE',
};

export const ENUM_TYPE = 'USER_DEFINED_ENUM';

// Data type categories for organization
export const DATA_TYPE_CATEGORIES = {
  NUMERIC: {
    label: 'Numeric',
    types: [
      BASE_DATA_TYPES.INTEGER,
      BASE_DATA_TYPES.BIGINT,
      BASE_DATA_TYPES.SMALLINT,
      BASE_DATA_TYPES.SERIAL,
      BASE_DATA_TYPES.BIGSERIAL,
      BASE_DATA_TYPES.NUMERIC,
      BASE_DATA_TYPES.DECIMAL,
      BASE_DATA_TYPES.REAL,
      BASE_DATA_TYPES.DOUBLE_PRECISION,
    ]
  },
  STRING: {
    label: 'String',
    types: [
      BASE_DATA_TYPES.VARCHAR,
      BASE_DATA_TYPES.CHAR,
      BASE_DATA_TYPES.TEXT,
    ]
  },
  TEMPORAL: {
    label: 'Date/Time',
    types: [
      BASE_DATA_TYPES.DATE,
      BASE_DATA_TYPES.TIME,
      BASE_DATA_TYPES.TIMESTAMP,
      BASE_DATA_TYPES.TIMESTAMPTZ,
      BASE_DATA_TYPES.INTERVAL,
    ]
  },
  BOOLEAN: {
    label: 'Boolean',
    types: [BASE_DATA_TYPES.BOOLEAN]
  },
  JSON: {
    label: 'JSON',
    types: [
      BASE_DATA_TYPES.JSON,
      BASE_DATA_TYPES.JSONB,
    ]
  },
  NETWORK: {
    label: 'Network',
    types: [
      CUSTOM_DATA_TYPES.INET,
      CUSTOM_DATA_TYPES.CIDR,
      CUSTOM_DATA_TYPES.MAC_ADDR,
      CUSTOM_DATA_TYPES.IP_ADDRESS,
    ]
  },
  CUSTOM: {
    label: 'Custom',
    types: [
      CUSTOM_DATA_TYPES.ULID,
      CUSTOM_DATA_TYPES.EMAIL,
      CUSTOM_DATA_TYPES.URL,
      ENUM_TYPE,
    ]
  },
  OTHER: {
    label: 'Other',
    types: [
      BASE_DATA_TYPES.UUID,
      BASE_DATA_TYPES.BYTEA,
      CUSTOM_DATA_TYPES.TSVECTOR,
      CUSTOM_DATA_TYPES.LTREE,
    ]
  }
};

// Data type templates for custom types
export const CUSTOM_TYPE_TEMPLATES = {
  [CUSTOM_DATA_TYPES.ULID]: {
    name: 'ULID',
    description: 'Universally Unique Lexicographically Sortable Identifier',
    definition: 'ULID',
    requiresExtension: false,
  },
  [CUSTOM_DATA_TYPES.EMAIL]: {
    name: 'EMAIL',
    description: 'Email address with validation',
    definition: 'VARCHAR(255) CHECK (value ~* \'^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$\')',
    requiresExtension: false,
  },
  [ENUM_TYPE]: {
    name: 'ENUM',
    description: 'User-defined enumerated type',
    definition: null, // Will be defined by user
    requiresExtension: false,
    isEnum: true,
  },
};

// Get SQL definition for a data type
export const getDataTypeDefinition = (dataType, enumValues = [], length = null) => {
  if (dataType === ENUM_TYPE) {
    return enumValues.length > 0 ? `ENUM('${enumValues.join("','")}')` : 'TEXT';
  }
  
  const template = CUSTOM_TYPE_TEMPLATES[dataType];
  if (template) {
    return template.definition;
  }
  
  // Handle length for string types
  if ((dataType === BASE_DATA_TYPES.VARCHAR || dataType === BASE_DATA_TYPES.CHAR) && length) {
    return `${dataType}(${length})`;
  }
  
  if (dataType === BASE_DATA_TYPES.NUMERIC && length) {
    return `${dataType}(${length})`;
  }
  
  return dataType;
};

// Validate data type
export const isValidDataType = (dataType) => {
  return Object.values(BASE_DATA_TYPES).includes(dataType) ||
         Object.values(CUSTOM_DATA_TYPES).includes(dataType) ||
         dataType === ENUM_TYPE;
};