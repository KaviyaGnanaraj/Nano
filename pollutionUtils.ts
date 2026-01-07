// Utility functions for pollution level calculations and data processing

export interface PollutionData {
  timestamp: string;
  PM2_5: number;
  PM10: number;
  CO: number;
  NO2: number;
  SO2: number;
  O3: number;
  Temperature: number;
  Humidity: number;
}

export interface PollutionLevel {
  level: string;
  color: string;
  bgColor: string;
  description: string;
}

// Calculate Air Quality Index (AQI) based on PM2.5 levels
export function calculateAQI(pm25: number): number {
  if (pm25 <= 12.0) return Math.round(((50 - 0) / (12.0 - 0.0)) * (pm25 - 0.0) + 0);
  if (pm25 <= 35.4) return Math.round(((100 - 51) / (35.4 - 12.1)) * (pm25 - 12.1) + 51);
  if (pm25 <= 55.4) return Math.round(((150 - 101) / (55.4 - 35.5)) * (pm25 - 35.5) + 101);
  if (pm25 <= 150.4) return Math.round(((200 - 151) / (150.4 - 55.5)) * (pm25 - 55.5) + 151);
  if (pm25 <= 250.4) return Math.round(((300 - 201) / (250.4 - 150.5)) * (pm25 - 150.5) + 201);
  return Math.round(((500 - 301) / (500.4 - 250.5)) * (pm25 - 250.5) + 301);
}

// Get pollution level classification based on AQI
export function getPollutionLevel(aqi: number): PollutionLevel {
  if (aqi <= 50) {
    return {
      level: "Good",
      color: "text-good",
      bgColor: "bg-good/10",
      description: "Air quality is satisfactory, and air pollution poses little or no risk.",
    };
  } else if (aqi <= 100) {
    return {
      level: "Moderate",
      color: "text-moderate",
      bgColor: "bg-moderate/10",
      description: "Air quality is acceptable. However, there may be a risk for some people.",
    };
  } else if (aqi <= 150) {
    return {
      level: "Unhealthy for Sensitive Groups",
      color: "text-unhealthy",
      bgColor: "bg-unhealthy/10",
      description: "Members of sensitive groups may experience health effects.",
    };
  } else if (aqi <= 200) {
    return {
      level: "Unhealthy",
      color: "text-very-unhealthy",
      bgColor: "bg-very-unhealthy/10",
      description: "Everyone may begin to experience health effects.",
    };
  } else if (aqi <= 300) {
    return {
      level: "Very Unhealthy",
      color: "text-very-unhealthy",
      bgColor: "bg-very-unhealthy/10",
      description: "Health alert: The risk of health effects is increased for everyone.",
    };
  } else {
    return {
      level: "Hazardous",
      color: "text-hazardous",
      bgColor: "bg-hazardous/10",
      description: "Health warning of emergency conditions: everyone is more likely to be affected.",
    };
  }
}

// Calculate moving average for trend analysis
export function calculateMovingAverage(data: number[], windowSize: number = 5): number[] {
  const result: number[] = [];
  for (let i = 0; i < data.length; i++) {
    const start = Math.max(0, i - windowSize + 1);
    const window = data.slice(start, i + 1);
    const avg = window.reduce((sum, val) => sum + val, 0) / window.length;
    result.push(Number(avg.toFixed(2)));
  }
  return result;
}

// Detect and impute missing values
export function detectMissingValues(data: PollutionData[]): {
  hasMissing: boolean;
  missingCount: number;
  fields: string[];
} {
  const fields = new Set<string>();
  let missingCount = 0;

  data.forEach((row) => {
    Object.entries(row).forEach(([key, value]) => {
      if (key !== "timestamp" && (value === null || value === undefined || value === "")) {
        fields.add(key);
        missingCount++;
      }
    });
  });

  return {
    hasMissing: missingCount > 0,
    missingCount,
    fields: Array.from(fields),
  };
}

// Impute missing values using mean imputation
export function imputeMissingValues(data: PollutionData[]): PollutionData[] {
  const numericFields = ["PM2_5", "PM10", "CO", "NO2", "SO2", "O3", "Temperature", "Humidity"];
  
  // Calculate means for each field
  const means: Record<string, number> = {};
  numericFields.forEach((field) => {
    const values = data
      .map((row) => row[field as keyof PollutionData])
      .filter((val) => val !== null && val !== undefined && val !== "") as number[];
    means[field] = values.reduce((sum, val) => sum + val, 0) / values.length;
  });

  // Impute missing values
  return data.map((row) => {
    const newRow = { ...row };
    numericFields.forEach((field) => {
      const value = newRow[field as keyof PollutionData];
      if (value === null || value === undefined || value === "") {
        (newRow as any)[field] = Number(means[field].toFixed(2));
      }
    });
    return newRow;
  });
}

// Calculate statistics for a numeric array
export function calculateStats(data: number[]): {
  mean: number;
  min: number;
  max: number;
  std: number;
} {
  const mean = data.reduce((sum, val) => sum + val, 0) / data.length;
  const variance =
    data.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / data.length;
  const std = Math.sqrt(variance);
  
  return {
    mean: Number(mean.toFixed(2)),
    min: Number(Math.min(...data).toFixed(2)),
    max: Number(Math.max(...data).toFixed(2)),
    std: Number(std.toFixed(2)),
  };
}