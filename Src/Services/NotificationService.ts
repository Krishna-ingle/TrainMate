import { TokenStorage } from './TokenService';
import { Alert, PermissionsAndroid, Platform } from 'react-native';
import axios from 'axios';
import { store } from '../Redux/store';
import { addNotification } from '../Redux/slices/notificationSlice';
import { incrementUnread, fetchChatFriends } from '../Redux/slices/chatSlice';
import ApiHelper from './ApiHelper';

class NotificationService {
    private socket: WebSocket | null = null;
    private pingInterval: any = null;
    private reconnectTimeout: any = null;
    private reconnectAttempts = 0;
    private isUserLoggedOut = false;
    private readonly NOTIFICATION_SERVER_URL = "https://trainmate-notification-server.onrender.com";
    private messageListeners: Set<(message: any) => void> = new Set();

    public addMessageListener(listener: (message: any) => void) {
        this.messageListeners.add(listener);
    }

    public removeMessageListener(listener: (message: any) => void) {
        this.messageListeners.delete(listener);
    }

    public async connect(): Promise<void> {
        const token = await TokenStorage.getAccessToken();
        if (!token) return;

        // Retrieve persistent device ID from storage
        const deviceId = await TokenStorage.getDeviceId() || "default_device";
        console.log("🌐 [NOTIF] Using Device ID for WebSocket:", deviceId);

        if (this.reconnectTimeout) {
            clearTimeout(this.reconnectTimeout);
            this.reconnectTimeout = null;
        }
        this.isUserLoggedOut = false;

        const wsUrl = `wss://trainmate-notification-server.onrender.com/ws?token=${token}&device_id=${deviceId}`;

        this.socket = new WebSocket(wsUrl);

        this.socket.onopen = () => {
            console.log("🟢 Connected to live notifications");
            this.reconnectAttempts = 0; // Reset attempts on success

            // Keep-alive ping every 30 seconds
            this.pingInterval = setInterval(() => {
                if (this.socket && this.socket.readyState === WebSocket.OPEN) {
                    this.socket.send(JSON.stringify({ type: "ping" }));
                }
            }, 30000);
        };

        this.socket.onmessage = (event) => {
            try {
                const rawMessage = JSON.parse(event.data);
                console.log("📥 Notification Received:", rawMessage);

                // Broadcast to all registered listeners (e.g. ChatScreen)
                this.messageListeners.forEach(listener => listener(rawMessage));

                // Use provided title/message/body if available, otherwise use defaults based on type
                const payload = rawMessage.data && typeof rawMessage.data === 'object' ? rawMessage.data : rawMessage;
                const mType = (payload.type || rawMessage.type || "").toLowerCase();

                // Dispatch to Redux store
                if (mType === "friend_request") {
                    const senderIdentifier = rawMessage.sender_name || payload.sender_name || payload.sender_id || "Someone";
                    store.dispatch(addNotification({
                        type: "friend_request",
                        title: rawMessage.title || payload.title || "New Friend Request",
                        message: rawMessage.body || payload.message || payload.body || `${senderIdentifier} sent you a friend request!`,
                        data: { sender_id: payload.sender_id || payload.sender }
                    }));
                } else if (mType === "friend_request_response") {
                    const senderIdentifier = rawMessage.sender_name || payload.sender_name || payload.sender_id || "Someone";
                    store.dispatch(addNotification({
                        type: "friend_request_response",
                        title: rawMessage.title || payload.title || "Friend Request Update",
                        message: rawMessage.body || payload.message || payload.body || `${senderIdentifier} ${payload.status} your friend request.`
                    }));

                    if (payload.status === "accepted") {
                        store.dispatch(fetchChatFriends() as any);
                    }
                } else if (mType === "station_reached") {
                    const name = rawMessage.user_name || payload.user_name || payload.sender_name || "A friend";
                    const station = rawMessage.station_name || payload.station_name || payload.station || "their destination";
                    const body = rawMessage.body || payload.body || payload.message || `${name} has reached ${station}.`;
                    store.dispatch(addNotification({
                        type: "station_reached",
                        title: rawMessage.title || payload.title || "Station Reached",
                        message: body
                    }));
                } else if (mType === "chat" || mType === "new_message") {
                    const sId = payload.sender_id || payload.senderId || rawMessage.actor_id || payload.sender;

                    if (sId) {
                        store.dispatch(incrementUnread(Number(sId)));
                        const currentFriends = store.getState().chat.friends;
                        if (!currentFriends.find(f => f.user_id === Number(sId))) {
                            store.dispatch(fetchChatFriends() as any);
                        }
                    }
                } else {
                    console.log("Unrecognized or internal notification type:", mType);
                }
            } catch (err) {
                console.warn("Failed to parse notification message", err);
            }
        };

        this.socket.onclose = (e) => {
            console.log(`🔴 Live notifications disconnected. Code: ${e.code}, Reason: ${e.reason}`);
            if (this.pingInterval) {
                clearInterval(this.pingInterval);
                this.pingInterval = null;
            }
            
            if (!this.isUserLoggedOut) {
                this.reconnect();
            }
        };

        this.socket.onerror = (error: any) => {
            console.log("🔴 WebSocket Error Received. Message:", error.message || "Unknown native WS error");
            // onerror is often followed by onclose, but we can trigger reconnect here if it's not closed
        };
    }

    private reconnect() {
        if (this.isUserLoggedOut) return;
        if (this.reconnectTimeout) return;

        // Exponential backoff: 2s, 4s, 8s, 16s, max 30s
        const delay = Math.min(Math.pow(2, this.reconnectAttempts) * 1000, 30000);
        this.reconnectAttempts++;

        console.log(`🔄 Attempting to reconnect in ${delay / 1000}s (Attempt ${this.reconnectAttempts})...`);

        this.reconnectTimeout = setTimeout(() => {
            this.reconnectTimeout = null;
            this.connect();
        }, delay);
    }

    public disconnect() {
        this.isUserLoggedOut = true;
        
        if (this.socket) {
            this.socket.close();
            this.socket = null;
        }
        if (this.pingInterval) {
            clearInterval(this.pingInterval);
            this.pingInterval = null;
        }
        if (this.reconnectTimeout) {
            clearTimeout(this.reconnectTimeout);
            this.reconnectTimeout = null;
        }
        this.reconnectAttempts = 0;
    }

    // Trigger Notification APIs

    private async getHeaders() {
        const token = await TokenStorage.getAccessToken();
        return {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        };
    }

    public async sendFriendRequest(receiverId: number) {
        try {
            const headers = await this.getHeaders();
            await axios.post(`${this.NOTIFICATION_SERVER_URL}/notifications/friend-request`, {
                type: "friend_request",
                receiver_id: receiverId
            }, { headers });
            console.log("Friend request notification sent.");
        } catch (error) {
            console.error("Error sending friend request notification:", error);
        }
    }

    public async respondFriendRequest(senderId: number, status: "accepted" | "rejected") {
        try {
            const headers = await this.getHeaders();
            await axios.post(`${this.NOTIFICATION_SERVER_URL}/notifications/friend-request-response`, {
                type: "friend_request_response",
                sender_id: senderId,
                status: status
            }, { headers });
            console.log("Friend request response notification sent.");
        } catch (error) {
            console.error("Error sending response notification:", error);
        }
    }

    public async notifyStationReached() {
        try {
            const headers = await this.getHeaders();
            await axios.post(`${this.NOTIFICATION_SERVER_URL}/notifications/station-reached`, {
                type: "station_reached",
                reached: true
            }, { headers });
            console.log("Station reached notification sent.");
        } catch (error) {
            console.error("Error sending station reached notification:", error);
        }
    }

    public async sendChatMessage(receiverId: number, content: string) {
        try {
            const headers = await this.getHeaders();
            const response = await axios.post(`${this.NOTIFICATION_SERVER_URL}/chat/send`, {
                receiver_id: receiverId,
                content: content
            }, { headers });
            return response.data;
        } catch (error) {
            console.error("Error sending chat message:", error);
            throw error;
        }
    }

    public async getChatHistory(friendId: number, offset: number = 0, limit: number = 50) {
        try {
            const headers = await this.getHeaders();
            const response = await axios.post(`${this.NOTIFICATION_SERVER_URL}/chat/history`, {
                friend_id: friendId,
                limit: limit,
                offset: offset
            }, { headers });
            return response.data;
        } catch (error) {
            console.error("Error fetching chat history:", error);
            throw error;
        }
    }

    public async registerDevice() {
        try {
            if (Platform.OS === 'android' && Platform.Version >= 33) {
                const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
                if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
                    console.log("Notification permission explicitly denied on Android 13+");
                    return;
                }
            }

            const messaging = require('@react-native-firebase/messaging').default;
            const authStatus = await messaging().requestPermission();
            const enabled =
                authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
                authStatus === messaging.AuthorizationStatus.PROVISIONAL;

            if (!enabled) return;

            const fcmToken = await messaging().getToken();
            const storedDeviceId = await TokenStorage.getDeviceId();
            const deviceId = storedDeviceId || ("default_device_" + Math.floor(Math.random() * 10000));
            
            const deviceName = "React Native Android";
            const deviceType = "android";

            const headers = await this.getHeaders();
            const payload = {
                device_id: deviceId,
                fcm_token: fcmToken,
                device_name: deviceName,
                device_type: deviceType
            };

            await axios.post(`${this.NOTIFICATION_SERVER_URL}/devices/register`, payload, { headers });
            console.log("🟢 Device FCM Token registered with Notification Server!");

            try {
                await ApiHelper.post('/register-device', payload);
                console.log("🟢 Device FCM Token registered with Main Backend!");
            } catch (backendErr: any) {
                console.error("Error registering with Main Backend:", backendErr.response?.data || backendErr.message);
            }

        } catch (error) {
            console.error("Error registering device for push notifications:", error);
        }
    }
}

export default new NotificationService();
