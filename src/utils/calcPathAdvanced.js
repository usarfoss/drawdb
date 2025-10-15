import { tableFieldHeight, tableHeaderHeight, tableWidth } from "../data/constants";

/**
 * Advanced path calculation with safety margins, collision detection, and shortest path routing
 */

// Configuration constants
const SAFETY_MARGIN = 20; // Safety margin around tables
const MIN_PATH_DISTANCE = 30; // Minimum distance between parallel paths
const CORNER_RADIUS = 10; // Radius for path corners

/**
 * Get table bounds including safety margin
 */
function getTableBounds(table, fieldIndex, tableWidth = 220) {
  const fieldY = table.y + fieldIndex * tableFieldHeight + tableHeaderHeight + tableFieldHeight / 2;
  
  return {
    left: table.x - SAFETY_MARGIN,
    right: table.x + tableWidth + SAFETY_MARGIN,
    top: table.y - SAFETY_MARGIN,
    bottom: table.y + tableHeaderHeight + (fieldIndex + 1) * tableFieldHeight + SAFETY_MARGIN,
    fieldY: fieldY
  };
}

/**
 * Check if a point is inside any table bounds
 */
function isPointInTableBounds(point, tables, excludeTableIds = []) {
  return tables.some(table => {
    if (excludeTableIds.includes(table.id)) return false;
    
    const bounds = {
      left: table.x - SAFETY_MARGIN,
      right: table.x + tableWidth + SAFETY_MARGIN,
      top: table.y - SAFETY_MARGIN,
      bottom: table.y + tableHeaderHeight + table.fields.length * tableFieldHeight + SAFETY_MARGIN
    };
    
    return point.x >= bounds.left && point.x <= bounds.right &&
           point.y >= bounds.top && point.y <= bounds.bottom;
  });
}

/**
 * Check if a line segment intersects with any table bounds
 */
function lineIntersectsTable(lineStart, lineEnd, tables, excludeTableIds = []) {
  return tables.some(table => {
    if (excludeTableIds.includes(table.id)) return false;
    
    const bounds = {
      left: table.x - SAFETY_MARGIN,
      right: table.x + tableWidth + SAFETY_MARGIN,
      top: table.y - SAFETY_MARGIN,
      bottom: table.y + tableHeaderHeight + table.fields.length * tableFieldHeight + SAFETY_MARGIN
    };
    
    // Check if line intersects with table rectangle
    return lineIntersectsRect(lineStart, lineEnd, bounds);
  });
}

/**
 * Check if line segment intersects with rectangle
 */
function lineIntersectsRect(lineStart, lineEnd, rect) {
  const { left, right, top, bottom } = rect;
  
  // Check if both points are on the same side of any edge
  if ((lineStart.x < left && lineEnd.x < left) ||
      (lineStart.x > right && lineEnd.x > right) ||
      (lineStart.y < top && lineEnd.y < top) ||
      (lineStart.y > bottom && lineEnd.y > bottom)) {
    return false;
  }
  
  // Check if line intersects with any edge of the rectangle
  const edges = [
    { start: { x: left, y: top }, end: { x: right, y: top } },      // top
    { start: { x: right, y: top }, end: { x: right, y: bottom } },  // right
    { start: { x: right, y: bottom }, end: { x: left, y: bottom } }, // bottom
    { start: { x: left, y: bottom }, end: { x: left, y: top } }     // left
  ];
  
  return edges.some(edge => 
    lineSegmentsIntersect(lineStart, lineEnd, edge.start, edge.end)
  );
}

/**
 * Check if two line segments intersect
 */
function lineSegmentsIntersect(p1, p2, p3, p4) {
  const denom = (p1.x - p2.x) * (p3.y - p4.y) - (p1.y - p2.y) * (p3.x - p4.x);
  if (Math.abs(denom) < 1e-10) return false; // Lines are parallel
  
  const t = ((p1.x - p3.x) * (p3.y - p4.y) - (p1.y - p3.y) * (p3.x - p4.x)) / denom;
  const u = -((p1.x - p2.x) * (p1.y - p3.y) - (p1.y - p2.y) * (p1.x - p3.x)) / denom;
  
  return t >= 0 && t <= 1 && u >= 0 && u <= 1;
}

/**
 * Calculate shortest path avoiding table collisions
 */
function calculateShortestPath(startPoint, endPoint, tables, excludeTableIds = []) {
  const directPath = [startPoint, endPoint];
  
  // If direct path doesn't intersect with any tables, use it
  if (!lineIntersectsTable(startPoint, endPoint, tables, excludeTableIds)) {
    return directPath;
  }
  
  // Try different routing strategies
  const strategies = [
    () => routeAroundTables(startPoint, endPoint, tables, excludeTableIds),
    () => routeWithWaypoints(startPoint, endPoint, tables, excludeTableIds),
    () => routeWithOffset(startPoint, endPoint, tables, excludeTableIds)
  ];
  
  for (const strategy of strategies) {
    const path = strategy();
    if (path && !pathIntersectsTables(path, tables, excludeTableIds)) {
      return path;
    }
  }
  
  // Fallback to original direct path if all strategies fail
  return directPath;
}

/**
 * Route around tables by finding clear paths
 */
function routeAroundTables(startPoint, endPoint, tables, excludeTableIds = []) {
  const dx = endPoint.x - startPoint.x;
  const dy = endPoint.y - startPoint.y;
  
  // Try routing above tables
  const aboveOffset = -SAFETY_MARGIN - MIN_PATH_DISTANCE;
  const abovePath = [
    startPoint,
    { x: startPoint.x, y: startPoint.y + aboveOffset },
    { x: endPoint.x, y: endPoint.y + aboveOffset },
    endPoint
  ];
  
  if (!pathIntersectsTables(abovePath, tables, excludeTableIds)) {
    return abovePath;
  }
  
  // Try routing below tables
  const belowOffset = SAFETY_MARGIN + MIN_PATH_DISTANCE;
  const belowPath = [
    startPoint,
    { x: startPoint.x, y: startPoint.y + belowOffset },
    { x: endPoint.x, y: endPoint.y + belowOffset },
    endPoint
  ];
  
  if (!pathIntersectsTables(belowPath, tables, excludeTableIds)) {
    return belowPath;
  }
  
  // Try routing left of tables
  const leftOffset = -SAFETY_MARGIN - MIN_PATH_DISTANCE;
  const leftPath = [
    startPoint,
    { x: startPoint.x + leftOffset, y: startPoint.y },
    { x: endPoint.x + leftOffset, y: endPoint.y },
    endPoint
  ];
  
  if (!pathIntersectsTables(leftPath, tables, excludeTableIds)) {
    return leftPath;
  }
  
  // Try routing right of tables
  const rightOffset = SAFETY_MARGIN + MIN_PATH_DISTANCE;
  const rightPath = [
    startPoint,
    { x: startPoint.x + rightOffset, y: startPoint.y },
    { x: endPoint.x + rightOffset, y: endPoint.y },
    endPoint
  ];
  
  if (!pathIntersectsTables(rightPath, tables, excludeTableIds)) {
    return rightPath;
  }
  
  return null;
}

/**
 * Route with intermediate waypoints
 */
function routeWithWaypoints(startPoint, endPoint, tables, excludeTableIds = []) {
  const midX = (startPoint.x + endPoint.x) / 2;
  const midY = (startPoint.y + endPoint.y) / 2;
  
  const waypoints = [
    { x: midX, y: startPoint.y },
    { x: midX, y: midY },
    { x: midX, y: endPoint.y }
  ];
  
  const path = [startPoint, ...waypoints, endPoint];
  
  return pathIntersectsTables(path, tables, excludeTableIds) ? null : path;
}

/**
 * Route with offset to avoid collisions
 */
function routeWithOffset(startPoint, endPoint, tables, excludeTableIds = []) {
  const dx = endPoint.x - startPoint.x;
  const dy = endPoint.y - startPoint.y;
  const distance = Math.sqrt(dx * dx + dy * dy);
  
  if (distance < MIN_PATH_DISTANCE * 2) return null;
  
  // Calculate perpendicular offset
  const offsetX = -dy / distance * MIN_PATH_DISTANCE;
  const offsetY = dx / distance * MIN_PATH_DISTANCE;
  
  const waypoint1 = { x: startPoint.x + offsetX, y: startPoint.y + offsetY };
  const waypoint2 = { x: endPoint.x + offsetX, y: endPoint.y + offsetY };
  
  const path = [startPoint, waypoint1, waypoint2, endPoint];
  
  return pathIntersectsTables(path, tables, excludeTableIds) ? null : path;
}

/**
 * Check if a path intersects with any tables
 */
function pathIntersectsTables(path, tables, excludeTableIds = []) {
  for (let i = 0; i < path.length - 1; i++) {
    if (lineIntersectsTable(path[i], path[i + 1], tables, excludeTableIds)) {
      return true;
    }
  }
  return false;
}

/**
 * Convert path points to SVG path string with smooth curves
 */
function pathToSVGString(path, radius = CORNER_RADIUS) {
  if (path.length < 2) return "";
  
  if (path.length === 2) {
    return `M ${path[0].x} ${path[0].y} L ${path[1].x} ${path[1].y}`;
  }
  
  let svgPath = `M ${path[0].x} ${path[0].y}`;
  
  for (let i = 1; i < path.length - 1; i++) {
    const current = path[i];
    const next = path[i + 1];
    const prev = path[i - 1];
    
    // Calculate control points for smooth curves
    const dx1 = current.x - prev.x;
    const dy1 = current.y - prev.y;
    const dx2 = next.x - current.x;
    const dy2 = next.y - current.y;
    
    const dist1 = Math.sqrt(dx1 * dx1 + dy1 * dy1);
    const dist2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);
    
    const controlRadius1 = Math.min(radius, dist1 / 3);
    const controlRadius2 = Math.min(radius, dist2 / 3);
    
    const cp1x = current.x - (dx1 / dist1) * controlRadius1;
    const cp1y = current.y - (dy1 / dist1) * controlRadius1;
    const cp2x = current.x + (dx2 / dist2) * controlRadius2;
    const cp2y = current.y + (dy2 / dist2) * controlRadius2;
    
    svgPath += ` Q ${cp1x} ${cp1y} ${current.x} ${current.y}`;
  }
  
  svgPath += ` L ${path[path.length - 1].x} ${path[path.length - 1].y}`;
  
  return svgPath;
}

/**
 * Main function to calculate advanced relationship path
 */
export function calcPathAdvanced(r, tableWidth = 220, zoom = 1, allTables = []) {
  if (!r) return "";
  
  const width = tableWidth * zoom;
  
  // Calculate connection points
  const startPoint = {
    x: r.startTable.x + width,
    y: r.startTable.y + r.startFieldIndex * tableFieldHeight + tableHeaderHeight + tableFieldHeight / 2
  };
  
  const endPoint = {
    x: r.endTable.x,
    y: r.endTable.y + r.endFieldIndex * tableFieldHeight + tableHeaderHeight + tableFieldHeight / 2
  };
  
  // Adjust connection points based on table positioning
  if (r.startTable.x + width <= r.endTable.x) {
    // Start table is to the left of end table
    startPoint.x = r.startTable.x + width;
    endPoint.x = r.endTable.x;
  } else if (r.endTable.x + width <= r.startTable.x) {
    // End table is to the left of start table
    startPoint.x = r.startTable.x;
    endPoint.x = r.endTable.x + width;
  } else {
    // Tables overlap horizontally
    if (Math.abs(r.startTable.x - r.endTable.x) < width / 2) {
      // Start table is more to the left
      startPoint.x = r.startTable.x + width;
      endPoint.x = r.endTable.x;
    } else {
      // End table is more to the left
      startPoint.x = r.startTable.x;
      endPoint.x = r.endTable.x + width;
    }
  }
  
  // Get table IDs to exclude from collision detection
  const excludeTableIds = [r.startTable.id, r.endTable.id].filter(Boolean);
  
  // Calculate optimal path
  const optimalPath = calculateShortestPath(startPoint, endPoint, allTables, excludeTableIds);
  
  // Convert to SVG path string
  return pathToSVGString(optimalPath, CORNER_RADIUS * zoom);
}

/**
 * Legacy function for backward compatibility
 */
export function calcPath(r, tableWidth = 200, zoom = 1) {
  return calcPathAdvanced(r, tableWidth, zoom, []);
}
