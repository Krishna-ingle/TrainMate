import ApiHelper from './ApiHelper';

export const TrackingService = {
  /**
   * Updates the user's availability status in the database, 
   * marking them as available at the station.
   */
  updateUserStatus: async (stationCode: string, atSource: boolean, lat?: number, lon?: number) => {
    try {
      // The error detail says "loc": ["query", "at_source"], meaning it's a query param
      const response = await ApiHelper.post('/update_user_status', { 
        station_code: stationCode,
        latitude: lat,
        longitude: lon
      }, {
        params: { at_source: atSource }
      });
      console.log("Update User Status Response:", response.data);
      return response.data;
    } catch (error: any) {
      const errorDetail = JSON.stringify(error.response?.data || error.message);
      console.error("Error updating user status:", errorDetail);
      throw error;
    }
  },

  /**
   * Returns a list of friends who are currently available at the station.
   */
  getFriendsAtStation: async () => {
    try {
      const response = await ApiHelper.post('/get_friends_at_station');
      console.log("Get Friends At Station Response:", response.data);
      return response.data;
    } catch (error: any) {
      console.error("Error getting friends at station:", error.response?.data || error.message);
      throw error;
    }
  }
};
