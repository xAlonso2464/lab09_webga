import axios from "axios";
import https from "https";

// 👇 Fix para "self-signed certificate in certificate chain" en SSR (solo dev)
const agent = new https.Agent({ rejectUnauthorized: false });

const API = axios.create({
  baseURL: "https://www.omdbapi.com/",
  httpsAgent: agent,
  timeout: 10000,
});

// Usamos tu API key pública directamente; si quieres cambiarla, hazlo aquí
const OMDB_KEY = "f1def80d";

export async function omdbSearchSSR(params: { s?: string; t?: string; y?: string; i?: string }) {
  const res = await API.get("/", { params: { apikey: OMDB_KEY, ...params } });
  return res.data;
}
