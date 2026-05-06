import { useCallback, useMemo, useState } from 'react';
import {
  changeCurrentPassword,
  clearSession,
  fetchCurrentUser,
  loginUser,
  oauthLogin,
  readSession,
  registerUser,
  requestPasswordReset,
  resetPassword,
  saveSession,
  updateCurrentUser,
} from '../utils/authApi';
import { AuthContext } from './authContextValue';

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(() => readSession());
  const [authModal, setAuthModal] = useState(null);
  const [status, setStatus] = useState({ loading: false, error: '', message: '' });

  const runAuthAction = useCallback(async (action) => {
    setStatus({ loading: true, error: '', message: '' });
    try {
      const result = await action();
      setStatus({ loading: false, error: '', message: result?.message || '' });
      return result;
    } catch (error) {
      setStatus({ loading: false, error: error.message || 'Có lỗi xảy ra', message: '' });
      throw error;
    }
  }, []);

  const persistSession = useCallback((nextSession) => {
    saveSession(nextSession);
    setSession(nextSession);
    window.dispatchEvent(new CustomEvent('dt-auth-change', { detail: nextSession }));
  }, []);

  const login = useCallback(
    (payload) =>
      runAuthAction(async () => {
        const nextSession = await loginUser(payload);
        persistSession(nextSession);
        setAuthModal(null);
        return nextSession;
      }),
    [persistSession, runAuthAction],
  );

  const register = useCallback(
    (payload) =>
      runAuthAction(async () => {
        const nextSession = await registerUser(payload);
        persistSession(nextSession);
        setAuthModal(null);
        return nextSession;
      }),
    [persistSession, runAuthAction],
  );

  const forgotPassword = useCallback(
    (email) =>
      runAuthAction(async () => {
        const result = await requestPasswordReset(email);
        return result;
      }),
    [runAuthAction],
  );

  const completeResetPassword = useCallback(
    (payload) =>
      runAuthAction(async () => {
        const nextSession = await resetPassword(payload);
        persistSession(nextSession);
        return nextSession;
      }),
    [persistSession, runAuthAction],
  );

  const loginWithProvider = useCallback(
    (payload) =>
      runAuthAction(async () => {
        const nextSession = await oauthLogin(payload);
        persistSession(nextSession);
        setAuthModal(null);
        return nextSession;
      }),
    [persistSession, runAuthAction],
  );

  const refreshMe = useCallback(
    () =>
      runAuthAction(async () => {
        if (!session?.token) return null;
        const result = await fetchCurrentUser(session.token);
        persistSession({ ...session, user: result.user });
        return result.user;
      }),
    [persistSession, runAuthAction, session],
  );

  const updateProfile = useCallback(
    (payload) =>
      runAuthAction(async () => {
        const result = await updateCurrentUser(session.token, payload);
        persistSession({ ...session, user: result.user });
        return result.user;
      }),
    [persistSession, runAuthAction, session],
  );

  const changePassword = useCallback(
    (payload) =>
      runAuthAction(async () => {
        const result = await changeCurrentPassword(session.token, payload);
        return result;
      }),
    [runAuthAction, session],
  );

  const logout = useCallback(() => {
    clearSession();
    setSession(null);
    window.dispatchEvent(new CustomEvent('dt-auth-change'));
  }, []);

  const value = useMemo(
    () => ({
      authModal,
      changePassword,
      completeResetPassword,
      forgotPassword,
      isAuthenticated: Boolean(session?.user),
      login,
      loginWithProvider,
      logout,
      openAuthModal: setAuthModal,
      refreshMe,
      register,
      session,
      status,
      updateProfile,
      user: session?.user || null,
    }),
    [
      authModal,
      changePassword,
      completeResetPassword,
      forgotPassword,
      login,
      loginWithProvider,
      logout,
      refreshMe,
      register,
      session,
      status,
      updateProfile,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
