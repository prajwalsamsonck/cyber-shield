import axios from "axios";

const client = axios.create({
  baseURL: "/api",
  timeout: 20 * 60 * 1000,
});

async function request(config) {
  try {
    const response = await client(config);
    return response.data;
  } catch (error) {
    const message =
      error.response?.data?.error ||
      error.message ||
      "The Cyber Shield service could not complete the request.";
    throw new Error(message);
  }
}

export function fetchHealth() {
  return request({ method: "get", url: "/health" });
}

export function fetchDashboardSummary() {
  return request({ method: "get", url: "/dashboard" });
}

export function postTrivyScan(image) {
  return request({ method: "post", url: "/scans", data: { image } });
}

export function fetchMLPrediction() {
  return request({ method: "get", url: "/prediction" });
}

export function fetchReports() {
  return request({ method: "get", url: "/reports" });
}
