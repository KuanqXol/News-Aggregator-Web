import axios from 'axios';

const axiosInstance = axios.create({
    baseURL: 'http://localhost:2207/api/v1',
});

axiosInstance.interceptors.request.use(
    (config) => {
        const account = JSON.parse(sessionStorage.getItem('account'));
        const token = account?.token;
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export default axiosInstance;
