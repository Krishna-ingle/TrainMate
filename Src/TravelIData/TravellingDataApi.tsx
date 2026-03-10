import { Alert } from 'react-native';
import ApiHelper from '../Services/ApiHelper';

export interface TravelDataPayload {
  src_lat: number;
  src_long: number;
  dest_lat: number;
  dest_long: number;
  office_name: string;
  start_time: string;
  end_time: string;
  src_name: string; 
  dest_name: string;
}

export const saveTravelDataApi = async (payload: TravelDataPayload) => {
  try {

    const response = await ApiHelper.post('/save_travel_data', payload);
    console.log("SENT TO SERVER:", payload); // Check if source_name is actually there
    console.log("RECEIVED FROM SERVER:", response.data);
    return response.data;
  } catch (error: any) {
    console.error("Save Travel Data Error:", error.response?.data || error.message);
    throw error;
  }
};