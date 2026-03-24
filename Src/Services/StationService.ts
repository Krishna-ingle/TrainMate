import stationsData from '../Assets/Data/stations.json';

/**
 * Service to handle station-related data lookups.
 * Maps station names to their respective codes using the local stations.json dataset.
 */
const getStationCode = (name: string | null | undefined): string | null => {
  if (!name) return null;
  
  const normalizedName = name.trim().toUpperCase();
  
  // The stations.json is a FeatureCollection
  const features = (stationsData as any).features || [];
  
  // Find a feature where the property name matches our input
  const station = features.find((f: any) => {
    const stationName = f.properties?.name;
    return stationName && stationName.toUpperCase() === normalizedName;
  });

  if (station) {
    return station.properties.code;
  }

  // Fallback: If not found exactly, try finding if the name starts with the input
  // (e.g. "BORIVALI" might match "Borivali West" if the server sends that)
  const partialMatch = features.find((f: any) => {
    const stationName = f.properties?.name;
    return stationName && stationName.toUpperCase().startsWith(normalizedName);
  });

  return partialMatch ? partialMatch.properties.code : null;
};

const getStationCoordinates = (name: string | null | undefined): { lat: number, lon: number } | null => {
  if (!name) return null;
  const normalizedName = name.trim().toUpperCase();
  const features = (stationsData as any).features || [];
  
  const station = features.find((f: any) => {
    const stationName = f.properties?.name;
    return stationName && stationName.toUpperCase() === normalizedName;
  });

  if (station && station.geometry && station.geometry.coordinates) {
    // GeoJSON is [lon, lat]
    return {
      lon: station.geometry.coordinates[0],
      lat: station.geometry.coordinates[1],
    };
  }
  return null;
};

export default {
  getStationCode,
  getStationCoordinates,
};
