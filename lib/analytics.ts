export interface AnalyticsResult {
  safetyScore: number;
  status: "SAFE" | "WARNING" | "DANGER";
  summary: string;
  recommendations: string[];
  anomalies: string[];
}

export function calculateAnalytics(
  dailyInsight: any,
  motionData: any[]
): AnalyticsResult {

  let safetyScore = 100;

  const recommendations: string[] = [];
  const anomalies: string[] = [];

  if (dailyInsight.peak_temperature > 35) {
    safetyScore -= 25;

    recommendations.push(
      "Temperature is unusually high. Improve ventilation."
    );
  }

  if (dailyInsight.avg_humidity > 80) {
    safetyScore -= 20;

    recommendations.push(
      "Humidity is too high. Consider using a dehumidifier."
    );
  }

  if (dailyInsight.peak_gas > 700) {
    safetyScore -= 40;

    recommendations.push(
      "Potential gas hazard detected."
    );
  }

  let status:
    | "SAFE"
    | "WARNING"
    | "DANGER";

  if (safetyScore >= 80) {
    status = "SAFE";
  }
  else if (safetyScore >= 60) {
    status = "WARNING";
  }
  else {
    status = "DANGER";
  }

  const summary =
    status === "SAFE"
      ? `Home conditions are stable with safety score: ${safetyScore}%`
      : status === "WARNING"
      ? `Several environmental indicators need attention with safety score: ${safetyScore}%`
      : `Immediate action is recommended with safety score: ${safetyScore}%`;

  return {
    safetyScore,
    status,
    summary,
    recommendations,
    anomalies,
  };
}