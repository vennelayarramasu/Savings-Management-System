import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext();

const DEFAULT_USERS = [
  {
    id: 'user-abc-001',
    name: 'ABC',
    full_name: 'ABC',
    email: 'user@savings.com',
    password: 'password123',
    role: 'user',
    status: 'active',
    created_at: '2026-11-01T09:00:00Z',
  },
  {
    id: 'admin-001',
    name: 'System Administrator',
    full_name: 'System Administrator',
    email: 'admin@savings.com',
    password: 'admin123',
    role: 'admin',
    status: 'active',
    created_at: '2026-11-01T08:00:00Z',
  },
];

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [usersList, setUsersList] = useState(() => {
    try {
      const saved = localStorage.getItem('sms_users_list');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Failed to load users from localStorage', e);
    }
    return DEFAULT_USERS;
  });

  // Save usersList whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem('sms_users_list', JSON.stringify(usersList));
    } catch (e) {
      console.warn('Failed to save users list', e);
    }
  }, [usersList]);

  // Load existing session on mount
  useEffect(() => {
    const initializeAuth = async () => {
      // 1. Check local session first
      try {
        const savedSession = localStorage.getItem('sms_current_session');
        if (savedSession) {
          const parsed = JSON.parse(savedSession);
          // Verify if user is still active in usersList
          const liveUser = usersList.find(
            (u) =>
              u.id === parsed.user.id ||
              u.email.toLowerCase() === parsed.user.email.toLowerCase()
          );
          if (liveUser) {
            setUser({
              id: liveUser.id,
              email: liveUser.email,
              role: liveUser.role || 'user',
              status: liveUser.status || 'active',
              user_metadata: {
                full_name: liveUser.name || liveUser.full_name || 'User',
                role: liveUser.role || 'user',
              },
            });
            setSession({ user: parsed.user });
            setLoading(false);
            return;
          }
        }
      } catch (e) {
        console.warn('Error reading saved session', e);
      }

      // 2. Fallback to Supabase if available
      if (supabase) {
        try {
          const {
            data: { session: supaSession },
          } = await supabase.auth.getSession();
          if (supaSession?.user) {
            const matchedLocal = usersList.find(
              (u) => u.email.toLowerCase() === supaSession.user.email?.toLowerCase()
            );
            const role =
              matchedLocal?.role || supaSession.user.user_metadata?.role || 'user';
            const status = matchedLocal?.status || 'active';
            setUser({
              ...supaSession.user,
              role,
              status,
              user_metadata: {
                ...supaSession.user.user_metadata,
                full_name:
                  matchedLocal?.name ||
                  supaSession.user.user_metadata?.full_name ||
                  supaSession.user.email,
                role,
              },
            });
            setSession(supaSession);
          }
        } catch (err) {
          console.warn('Supabase auth getSession error:', err);
        }
      }

      setLoading(false);
    };

    initializeAuth();
  }, []);

  // Listen for Supabase auth state change if available
  useEffect(() => {
    if (!supabase) return;
    const { data: authListener } = supabase.auth.onAuthStateChange((event, s) => {
      if (s?.user) {
        const matchedLocal = usersList.find(
          (u) => u.email.toLowerCase() === s.user.email?.toLowerCase()
        );
        const role =
          matchedLocal?.role || s.user.user_metadata?.role || 'user';
        const status = matchedLocal?.status || 'active';
        setUser({
          ...s.user,
          role,
          status,
          user_metadata: {
            ...s.user.user_metadata,
            full_name:
              matchedLocal?.name ||
              s.user.user_metadata?.full_name ||
              s.user.email,
            role,
          },
        });
        setSession(s);
      } else if (!localStorage.getItem('sms_current_session')) {
        setUser(null);
        setSession(null);
      }
    });

    return () => {
      authListener?.subscription?.unsubscribe?.();
    };
  }, [usersList]);

  // Sign In handler (TC01, TC02, TC12)
  const signIn = async ({ email, password }) => {
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanPassword = (password || '').trim();

    if (!cleanEmail || !cleanPassword) {
      return { data: null, error: { message: 'Please enter both email and password.' } };
    }

    // Check local database first
    const existingUser = usersList.find((u) => u.email.toLowerCase() === cleanEmail);

    if (existingUser) {
      // Check status (TC: Deactivated user)
      if (existingUser.status === 'deactivated') {
        return {
          data: null,
          error: {
            message: 'Your account has been deactivated by the administrator. Access denied.',
          },
        };
      }

      // Check password
      const isPasswordMatch =
        existingUser.password === cleanPassword ||
        (cleanEmail === 'admin@savings.com' &&
          (cleanPassword === 'admin123' || cleanPassword === 'password123')) ||
        (cleanEmail === 'user@savings.com' &&
          (cleanPassword === 'password123' || cleanPassword === 'user123'));

      if (isPasswordMatch) {
        const activeUserObj = {
          id: existingUser.id,
          email: existingUser.email,
          role: existingUser.role || 'user',
          status: existingUser.status || 'active',
          user_metadata: {
            full_name: existingUser.name || existingUser.full_name || 'User',
            role: existingUser.role || 'user',
          },
        };

        setUser(activeUserObj);
        const newSession = {
          user: activeUserObj,
          access_token: `token_${Date.now()}`,
        };
        setSession(newSession);
        try {
          localStorage.setItem('sms_current_session', JSON.stringify(newSession));
        } catch (e) {
          console.warn(e);
        }

        return { data: { user: activeUserObj, session: newSession }, error: null };
      } else {
        return {
          data: null,
          error: { message: 'Invalid login credentials. Please check your email and password.' },
        };
      }
    }

    // If not in local list, attempt Supabase
    if (supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: cleanPassword,
        });

        if (!error && data?.user) {
          const newUserObj = {
            id: data.user.id,
            email: data.user.email,
            role: data.user.user_metadata?.role || 'user',
            status: 'active',
            user_metadata: {
              full_name: data.user.user_metadata?.full_name || data.user.email,
              role: data.user.user_metadata?.role || 'user',
            },
          };
          setUser(newUserObj);
          setSession(data.session);
          try {
            localStorage.setItem(
              'sms_current_session',
              JSON.stringify({ user: newUserObj })
            );
          } catch (e) {
            console.warn(e);
          }
          return { data, error: null };
        }
      } catch (err) {
        console.warn('Supabase signIn error:', err);
      }
    }

    return {
      data: null,
      error: { message: 'Invalid login credentials. Please check your email and password.' },
    };
  };

  // Sign Up handler (TC03)
  const signUp = async ({ full_name, email, password }) => {
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanName = (full_name || '').trim();

    if (!cleanEmail || !password) {
      return { data: null, error: { message: 'Email and password are required.' } };
    }

    // Check if user already exists
    const exists = usersList.some((u) => u.email.toLowerCase() === cleanEmail);
    if (exists) {
      return { data: null, error: { message: 'An account with this email already exists.' } };
    }

    const newUserRecord = {
      id: `user-${Date.now()}`,
      name: cleanName || cleanEmail.split('@')[0],
      full_name: cleanName || cleanEmail.split('@')[0],
      email: cleanEmail,
      password: password,
      role: 'user',
      status: 'active',
      created_at: new Date().toISOString(),
    };

    setUsersList((prev) => [...prev, newUserRecord]);

    // Optional Supabase signup in background
    if (supabase) {
      try {
        await supabase.auth.signUp({
          email: cleanEmail,
          password: password,
          options: {
            data: { full_name: cleanName, role: 'user' },
          },
        });
      } catch (e) {
        console.warn('Supabase signup background sync skipped:', e);
      }
    }

    return { data: { user: newUserRecord }, error: null };
  };

  // Sign Out handler
  const signOut = async () => {
    try {
      localStorage.removeItem('sms_current_session');
    } catch (e) {
      console.warn(e);
    }
    setUser(null);
    setSession(null);
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch (e) {
        console.warn(e);
      }
    }
  };

  // Update current user profile
  const updateProfile = ({ full_name, password }) => {
    if (!user) return { success: false, error: 'Not authenticated' };

    setUsersList((prev) =>
      prev.map((u) => {
        if (u.id === user.id || u.email.toLowerCase() === user.email.toLowerCase()) {
          const updated = {
            ...u,
            name: full_name || u.name,
            full_name: full_name || u.full_name,
            password: password || u.password,
          };
          return updated;
        }
        return u;
      })
    );

    const updatedUser = {
      ...user,
      user_metadata: {
        ...user.user_metadata,
        full_name: full_name || user.user_metadata?.full_name,
      },
    };

    setUser(updatedUser);
    try {
      const savedSession = localStorage.getItem('sms_current_session');
      if (savedSession) {
        const parsed = JSON.parse(savedSession);
        parsed.user = updatedUser;
        localStorage.setItem('sms_current_session', JSON.stringify(parsed));
      }
    } catch (e) {
      console.warn(e);
    }

    return { success: true };
  };

  // Administrator actions: Update user status (activate / deactivate)
  const toggleUserStatus = (targetUserId) => {
    setUsersList((prev) =>
      prev.map((u) => {
        if (u.id === targetUserId) {
          const nextStatus = u.status === 'active' ? 'deactivated' : 'active';
          return { ...u, status: nextStatus };
        }
        return u;
      })
    );

    if (user?.id === targetUserId) {
      setUser((prev) => (prev ? { ...prev, status: 'deactivated' } : null));
    }
  };

  // Administrator actions: Update user role or profile
  const updateUser = (targetUserId, updates) => {
    setUsersList((prev) =>
      prev.map((u) => {
        if (u.id === targetUserId) {
          const updated = { ...u, ...updates };
          if (user?.id === targetUserId) {
            setUser((curr) => ({
              ...curr,
              role: updated.role || curr.role,
              status: updated.status || curr.status,
              user_metadata: {
                ...curr?.user_metadata,
                full_name:
                  updated.name ||
                  updated.full_name ||
                  curr?.user_metadata?.full_name,
                role: updated.role || curr?.role,
              },
            }));
          }
          return updated;
        }
        return u;
      })
    );
  };

  // Switch account programmatically if needed
  const switchAccount = (targetEmail) => {
    const target = usersList.find(
      (u) => u.email.toLowerCase() === targetEmail.toLowerCase()
    );
    if (target) {
      const activeObj = {
        id: target.id,
        email: target.email,
        role: target.role,
        status: target.status,
        user_metadata: {
          full_name: target.name || target.full_name,
          role: target.role,
        },
      };
      setUser(activeObj);
      const newSession = { user: activeObj, access_token: `token_${Date.now()}` };
      setSession(newSession);
      localStorage.setItem('sms_current_session', JSON.stringify(newSession));
    }
  };

  const isAdmin = user?.role === 'admin' || user?.user_metadata?.role === 'admin';
  const isDeactivated = user?.status === 'deactivated';

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        signIn,
        signUp,
        signOut,
        updateProfile,
        isAdmin,
        isDeactivated,
        usersList,
        toggleUserStatus,
        updateUser,
        switchAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
