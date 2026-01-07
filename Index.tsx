import { useState, useEffect } from "react";
import Papa from "papaparse";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Wind, Thermometer, Droplets, CloudOff, Upload, AlertCircle, TrendingUp, Activity, Loader2 } from "lucide-react";
import { PollutionCard } from "@/components/PollutionCard";
import { PollutionChart } from "@/components/PollutionChart";
import { PollutionData, calculateAQI, getPollutionLevel, calculateMovingAverage, detectMissingValues, imputeMissingValues, calculateStats } from "@/utils/pollutionUtils";
import { performClustering } from "@/utils/clustering";

const Index = () => {
  const [data, setData] = useState<PollutionData[]>([]);
  const [processedData, setProcessedData] = useState<PollutionData[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [clustering, setClustering] = useState<any>(null);
  const [missingInfo, setMissingInfo] = useState<any>(null);
  const { toast } = useToast();

  useEffect(() => { loadSampleData(); }, []);

  useEffect(() => {
    if (isPlaying && data.length > 0) {
      const interval = setInterval(() => { setCurrentIndex((prev) => (prev + 1) % data.length); }, 3000);
      return () => clearInterval(interval);
    }
  }, [isPlaying, data.length]);

  const loadSampleData = async () => {
    try {
      const response = await fetch("/sample-pollution-data.csv");
      const csvText = await response.text();
      Papa.parse(csvText, {
        header: true, dynamicTyping: true, skipEmptyLines: true,
        complete: (results) => {
          const parsedData = results.data.map((row: any) => ({ timestamp: row.timestamp, PM2_5: row["PM2.5"], PM10: row.PM10, CO: row.CO, NO2: row.NO2, SO2: row.SO2, O3: row.O3, Temperature: row.Temperature, Humidity: row.Humidity })) as PollutionData[];
          setData(parsedData);
          setMissingInfo(detectMissingValues(parsedData));
          setProcessedData(imputeMissingValues(parsedData));
          toast({ title: "Data Loaded", description: `${parsedData.length} records loaded successfully.` });
        }
      });
    } catch (error) { toast({ title: "Error", description: "Failed to load sample data.", variant: "destructive" }); }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    Papa.parse(file, {
      header: true, dynamicTyping: true, skipEmptyLines: true,
      complete: (results) => {
        const parsedData = results.data.map((row: any) => ({ timestamp: row.timestamp, PM2_5: row["PM2.5"], PM10: row.PM10, CO: row.CO, NO2: row.NO2, SO2: row.SO2, O3: row.O3, Temperature: row.Temperature, Humidity: row.Humidity })) as PollutionData[];
        setData(parsedData);
        setMissingInfo(detectMissingValues(parsedData));
        setProcessedData(imputeMissingValues(parsedData));
        toast({ title: "File Uploaded", description: `${parsedData.length} records loaded successfully.` });
      }
    });
  };

  const trainClusteringModel = () => {
    if (processedData.length === 0) { toast({ title: "No Data", description: "Please load data first.", variant: "destructive" }); return; }
    setClustering(performClustering(processedData, 3));
    toast({ title: "Model Trained", description: "K-Means clustering completed successfully." });
  };

  const currentData = processedData[currentIndex] || processedData[0];
  const aqi = currentData ? calculateAQI(currentData.PM2_5) : 0;
  const pollutionLevel = getPollutionLevel(aqi);
  const pm25Values = processedData.slice(0, currentIndex + 1).map((d) => d.PM2_5);
  const movingAvg = calculateMovingAverage(pm25Values);
  const trend = movingAvg.length > 1 ? movingAvg[movingAvg.length - 1] > movingAvg[movingAvg.length - 2] ? "up" : movingAvg[movingAvg.length - 1] < movingAvg[movingAvg.length - 2] ? "down" : "stable" : "stable";

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div><h1 className="text-3xl font-bold text-foreground">Real-Time Pollution Monitor</h1><p className="text-muted-foreground">Data Analytics Dashboard</p></div>
          <Button variant={isPlaying ? "destructive" : "default"} onClick={() => setIsPlaying(!isPlaying)} disabled={data.length === 0}>{isPlaying ? "Pause" : "Start"} Simulation</Button>
        </div>
        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5"><TabsTrigger value="upload">Upload</TabsTrigger><TabsTrigger value="dashboard">Dashboard</TabsTrigger><TabsTrigger value="preprocessing">Preprocessing</TabsTrigger><TabsTrigger value="training">Model</TabsTrigger><TabsTrigger value="clusters">Clusters</TabsTrigger></TabsList>
          <TabsContent value="upload" className="space-y-4"><Card><CardHeader><CardTitle>Data Upload</CardTitle><CardDescription>Upload your pollution data CSV or use the sample dataset</CardDescription></CardHeader><CardContent className="space-y-4"><div className="space-y-2"><Label htmlFor="file-upload">Upload CSV File</Label><Input id="file-upload" type="file" accept=".csv" onChange={handleFileUpload} /></div><Button onClick={loadSampleData} variant="outline">Load Sample Data</Button>{data.length > 0 && <Alert><AlertCircle className="h-4 w-4" /><AlertDescription>{data.length} records loaded. Expected columns: timestamp, PM2.5, PM10, CO, NO2, SO2, O3, Temperature, Humidity</AlertDescription></Alert>}</CardContent></Card></TabsContent>
          <TabsContent value="dashboard" className="space-y-4">{!currentData ? <Card><CardContent className="flex items-center justify-center h-64"><div className="text-center"><Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" /><p className="text-muted-foreground">No data loaded. Please upload a CSV file.</p></div></CardContent></Card> : <><Alert className={`${pollutionLevel.bgColor} border-l-4`}><Activity className="h-4 w-4" /><AlertDescription className="flex items-center justify-between"><div><strong className={pollutionLevel.color}>{pollutionLevel.level} (AQI: {aqi})</strong><p className="text-sm mt-1">{pollutionLevel.description}</p></div><Badge variant="outline" className={pollutionLevel.color}>{new Date(currentData.timestamp).toLocaleString()}</Badge></AlertDescription></Alert><div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"><PollutionCard title="PM2.5" value={currentData.PM2_5} unit="µg/m³" icon={Wind} trend={trend} /><PollutionCard title="PM10" value={currentData.PM10} unit="µg/m³" icon={CloudOff} /><PollutionCard title="Temperature" value={currentData.Temperature} unit="°C" icon={Thermometer} /><PollutionCard title="Humidity" value={currentData.Humidity} unit="%" icon={Droplets} /></div><PollutionChart data={processedData.slice(0, currentIndex + 1)} title="Real-Time Pollution Trends" description="Live updating pollution levels" /><div className="grid grid-cols-1 md:grid-cols-2 gap-4"><Card><CardHeader><CardTitle className="text-sm">Other Pollutants</CardTitle></CardHeader><CardContent className="space-y-2"><div className="flex justify-between"><span className="text-sm text-muted-foreground">CO:</span><span className="font-medium">{currentData.CO.toFixed(2)} mg/m³</span></div><div className="flex justify-between"><span className="text-sm text-muted-foreground">NO2:</span><span className="font-medium">{currentData.NO2.toFixed(1)} ppb</span></div><div className="flex justify-between"><span className="text-sm text-muted-foreground">SO2:</span><span className="font-medium">{currentData.SO2.toFixed(1)} ppb</span></div><div className="flex justify-between"><span className="text-sm text-muted-foreground">O3:</span><span className="font-medium">{currentData.O3.toFixed(1)} ppb</span></div></CardContent></Card><Card><CardHeader><CardTitle className="text-sm">Moving Average (PM2.5)</CardTitle></CardHeader><CardContent className="space-y-2"><div className="flex justify-between"><span className="text-sm text-muted-foreground">Current:</span><span className="font-medium">{currentData.PM2_5.toFixed(2)} µg/m³</span></div><div className="flex justify-between"><span className="text-sm text-muted-foreground">5-Point MA:</span><span className="font-medium">{movingAvg[movingAvg.length - 1]?.toFixed(2) || "N/A"} µg/m³</span></div><div className="flex justify-between"><span className="text-sm text-muted-foreground">Trend:</span><Badge variant="outline">{trend === "up" && "↑ Increasing"}{trend === "down" && "↓ Decreasing"}{trend === "stable" && "→ Stable"}</Badge></div></CardContent></Card></div></>}</TabsContent>
          <TabsContent value="preprocessing" className="space-y-4"><Card><CardHeader><CardTitle>Data Preprocessing</CardTitle><CardDescription>Missing value detection and imputation</CardDescription></CardHeader><CardContent className="space-y-4">{missingInfo && <><Alert variant={missingInfo.hasMissing ? "destructive" : "default"}><AlertCircle className="h-4 w-4" /><AlertDescription>{missingInfo.hasMissing ? <><strong>Missing Values Detected:</strong> {missingInfo.missingCount} missing values in fields: {missingInfo.fields.join(", ")}<p className="mt-2 text-sm">Missing values have been imputed using mean imputation.</p></> : <strong>No missing values detected in the dataset.</strong>}</AlertDescription></Alert>{processedData.length > 0 && <div className="space-y-4"><h3 className="font-semibold">Dataset Statistics</h3><div className="grid grid-cols-1 md:grid-cols-2 gap-4">{["PM2_5", "PM10", "CO", "NO2"].map((field) => { const values = processedData.map((d) => d[field as keyof PollutionData]) as number[]; const stats = calculateStats(values); return <Card key={field}><CardHeader><CardTitle className="text-sm">{field}</CardTitle></CardHeader><CardContent className="space-y-1 text-sm"><div className="flex justify-between"><span className="text-muted-foreground">Mean:</span><span className="font-medium">{stats.mean}</span></div><div className="flex justify-between"><span className="text-muted-foreground">Min:</span><span className="font-medium">{stats.min}</span></div><div className="flex justify-between"><span className="text-muted-foreground">Max:</span><span className="font-medium">{stats.max}</span></div><div className="flex justify-between"><span className="text-muted-foreground">Std Dev:</span><span className="font-medium">{stats.std}</span></div></CardContent></Card>; })}</div></div>}</>}</CardContent></Card></TabsContent>
          <TabsContent value="training" className="space-y-4"><Card><CardHeader><CardTitle>K-Means Clustering Model</CardTitle><CardDescription>Train a clustering model to group pollution levels</CardDescription></CardHeader><CardContent className="space-y-4"><Button onClick={trainClusteringModel} disabled={processedData.length === 0}><TrendingUp className="mr-2 h-4 w-4" />Train Model (K=3)</Button>{clustering && <><Alert><Activity className="h-4 w-4" /><AlertDescription><strong>Model trained successfully!</strong><p className="mt-2">The dataset has been clustered into 3 groups based on PM2.5, PM10, CO, and NO2 levels.</p></AlertDescription></Alert><div className="space-y-4"><h3 className="font-semibold">Cluster Centroids</h3><div className="grid grid-cols-1 md:grid-cols-3 gap-4">{clustering.centroids.map((centroid: any, idx: number) => <Card key={idx} className="border-l-4" style={{ borderColor: centroid.color }}><CardHeader><CardTitle className="text-sm">{centroid.label}</CardTitle></CardHeader><CardContent className="text-sm"><Badge style={{ backgroundColor: centroid.color, color: "white" }}>Cluster {idx}</Badge><p className="mt-2 text-muted-foreground">{clustering.clusters.filter((c: number) => c === idx).length} data points</p></CardContent></Card>)}</div></div></>}</CardContent></Card></TabsContent>
          <TabsContent value="clusters" className="space-y-4">{!clustering ? <Card><CardContent className="flex items-center justify-center h-64"><div className="text-center"><Loader2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" /><p className="text-muted-foreground">No clustering results. Please train the model first.</p></div></CardContent></Card> : <Card><CardHeader><CardTitle>Cluster Distribution</CardTitle><CardDescription>Visualization of pollution level clusters</CardDescription></CardHeader><CardContent><div className="space-y-4">{clustering.centroids.map((centroid: any, idx: number) => { const count = clustering.clusters.filter((c: number) => c === idx).length; const percentage = ((count / clustering.clusters.length) * 100).toFixed(1); return <div key={idx} className="space-y-2"><div className="flex items-center justify-between"><div className="flex items-center gap-2"><div className="w-4 h-4 rounded" style={{ backgroundColor: centroid.color }} /><span className="font-medium">{centroid.label}</span></div><span className="text-sm text-muted-foreground">{count} records ({percentage}%)</span></div><div className="w-full bg-secondary rounded-full h-2"><div className="h-2 rounded-full" style={{ width: `${percentage}%`, backgroundColor: centroid.color }} /></div></div>; })}</div></CardContent></Card>}</TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Index;