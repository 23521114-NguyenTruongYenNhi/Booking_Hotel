import axios from 'axios';

// Cấu hình Axios cơ bản
const axiosClient = axios.create({
    baseURL: 'http://localhost:3000/api', // Đảm bảo port 3000
    headers: {
        'Content-Type': 'application/json',
    },
});

// Xử lý lỗi chung (Optional)
axiosClient.interceptors.response.use(
    (response) => response,
    (error) => {
        console.error("❌ [Axios] Error:", error?.response?.data || error.message);
        return Promise.reject(error);
    }
);

export default axiosClient;