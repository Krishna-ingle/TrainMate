import ApiHelper from './ApiHelper';
import NotificationService from './NotificationService';

export const FriendService = {
  // Get recommended users
  getRecommendations: async () => {
    try {
      console.log("--- Fetching Recommendations ---");
      const response = await ApiHelper.post('/get_recommendations',{});
      
      // Check if data exists
      console.log("API Status:", response.data.status);
      console.log("Users Found:", response.data.users_info?.length);
      
      return response.data;
    } catch (error: any) {
      // Log specific error details
      console.error("API Error Response:", error.response?.data || error.message);
      throw error;
    }
  },

  // Send request (Body-based)
  sendRequest: async (receiverId: number) => {
    const response = await ApiHelper.post('/send_friend_request', {
      receiver_id: receiverId
    });
    console.log("Send Request Response:", response.data);
    
    // Trigger real-time notification
    if (response.data?.status === true || response.data?.message === "success") {
       NotificationService.sendFriendRequest(receiverId);
    }
    
    return response.data;
  },

  // Cancel request (Query-based as per your description)
  cancelRequest: async (receiverId: number) => {
    const response = await ApiHelper.post(`/cancel_friend_request?receiver_id=${receiverId}`);
    console.log("Cancel Request Response:", response.data);
    return response.data;
  }
};