import axios from 'axios';
import axiosInstance from './axiosInstance';

const registerNewUser = (email, username, password, captchaToken) => {
  return axios.post('http://localhost:2207/api/v1/Register', {
    email, username, password, captchaToken
  })
}

const loginUser = (email, password, captchaToken) => {
  return axios.post('http://localhost:2207/api/v1/Login', {
    email, password, captchaToken
  })
}

const fetchAllUsers = (page, limit) => {
  return axiosInstance.get(`/user/read?page=${page}&limit=${limit}`);
};

const deleteUser = (user) => {
  return axiosInstance.delete('/user/delete', { data: { id: user.id } });
};

const createUser = (data) => {
  return axiosInstance.post('/user/create', data);
};

const updateUser = (data) => {
  return axiosInstance.put('/user/updateadmin', data);
};

const registerNewPost = (formData) => {
  return axios.post('http://localhost:2207/api/v1/projects', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    }
  });
}
const fetchAllPosts = () => {
  return axios.get('http://localhost:2207/api/v1/posts');
};

export {
  registerNewUser, loginUser, fetchAllUsers, deleteUser, registerNewPost, fetchAllPosts,
  createUser, updateUser
};