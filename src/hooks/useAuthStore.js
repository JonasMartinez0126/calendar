import { useDispatch, useSelector } from "react-redux";
import { calendarApi } from "../api";
import {
  clearErrorMessage,
  onChecking,
  onLogin,
  onLogout,
  onLogoutCalendar,
} from "../store";

export const useAuthStore = () => {
  const { status, user, errorMessage } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const startLogin = async ({ email, password }) => {
    try {
      dispatch(onChecking());
      const { data } = await calendarApi.post("/auth", { email, password });
      localStorage.setItem("x-token", data.token);
      localStorage.setItem("x-token-init-date", new Date().getTime());
      dispatch(onLogin({ name: data.name, uid: data.uid }));
      // eslint-disable-next-line no-unused-vars
    } catch (error) {
      dispatch(onLogout("Credenciales incorrectas"));
      setTimeout(() => {
        dispatch(clearErrorMessage());
      }, 10);
    }
  };

  const startRegister = async ({ name, email, password }) => {
    try {
      dispatch(onChecking());
      const { data } = await calendarApi.post("/auth/new", {
        name,
        email,
        password,
      });
      localStorage.setItem("x-token", data.token);
      localStorage.setItem("x-token-init-date", new Date().getTime());
      dispatch(onLogin({ name: data.name, uid: data.uid }));
    } catch (error) {
      dispatch(onLogout(error.response.data?.msg || "--"));
      setTimeout(() => {
        dispatch(clearErrorMessage());
      }, 10);
    }
  };

  const checkAuthToken = async () => {
    const token = localStorage.getItem("x-token");
    if (!token) return dispatch(onLogout());

    try {
      const { data } = calendarApi.get("auth/renew");
      localStorage.setItem("x-token", data.token);
      localStorage.setItem("x-token-init-date", new Date().getTime());
      dispatch(onLogin({ name: data.name, uid: data.uid }));
      // eslint-disable-next-line no-unused-vars
    } catch (error) {
      localStorage.removeItem("x-token");
      localStorage.removeItem("x-token-init-date");
      return dispatch(onLogout());
    }
  };

  const startLogout = () => {
    localStorage.removeItem("x-token");
    localStorage.removeItem("x-token-init-date");
    dispatch(onLogoutCalendar());
    dispatch(onLogout());
  };

  return {
    // propiedades
    status,
    user,
    errorMessage,
    // metodos
    startLogin,
    startRegister,
    checkAuthToken,
    startLogout,
  };
};
