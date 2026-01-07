// K-Means clustering for pollution level grouping
import { kmeans } from "ml-kmeans";
import type { PollutionData } from "./pollutionUtils";

export interface ClusterResult {
  cluster: number;
  centroid: number[];
  label: string;
  color: string;
}

// Normalize data for clustering
function normalizeData(data: number[][]): number[][] {
  const features = data[0].length;
  const normalized: number[][] = [];
  
  // Calculate min and max for each feature
  const mins: number[] = [];
  const maxs: number[] = [];
  
  for (let j = 0; j < features; j++) {
    const column = data.map((row) => row[j]);
    mins.push(Math.min(...column));
    maxs.push(Math.max(...column));
  }
  
  // Normalize each row
  for (let i = 0; i < data.length; i++) {
    const row: number[] = [];
    for (let j = 0; j < features; j++) {
      const range = maxs[j] - mins[j];
      const normalized_val = range === 0 ? 0 : (data[i][j] - mins[j]) / range;
      row.push(normalized_val);
    }
    normalized.push(row);
  }
  
  return normalized;
}

// Perform K-Means clustering on pollution data
export function performClustering(
  data: PollutionData[],
  k: number = 3
): {
  clusters: number[];
  centroids: ClusterResult[];
} {
  // Extract features for clustering (PM2.5, PM10, CO, NO2)
  const features = data.map((row) => [
    row.PM2_5,
    row.PM10,
    row.CO,
    row.NO2,
  ]);
  
  // Normalize features
  const normalizedFeatures = normalizeData(features);
  
  // Perform K-Means clustering
  const result = kmeans(normalizedFeatures, k, {
    initialization: "kmeans++",
    maxIterations: 100,
  });
  
  // Assign labels and colors to clusters based on centroid values
  const centroidLabels = result.centroids.map((centroid, idx) => {
    // Average the normalized centroid values to determine pollution level
    const avgValue = centroid.reduce((sum, val) => sum + val, 0) / centroid.length;
    
    if (avgValue < 0.33) {
      return { label: "Low Pollution", color: "hsl(var(--good))" };
    } else if (avgValue < 0.66) {
      return { label: "Medium Pollution", color: "hsl(var(--moderate))" };
    } else {
      return { label: "High Pollution", color: "hsl(var(--hazardous))" };
    }
  });
  
  const centroids: ClusterResult[] = result.centroids.map((centroid, idx) => ({
    cluster: idx,
    centroid,
    label: centroidLabels[idx].label,
    color: centroidLabels[idx].color,
  }));
  
  return {
    clusters: result.clusters,
    centroids,
  };
}