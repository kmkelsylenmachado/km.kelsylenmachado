import { supabase } from '@/lib/supabaseClient';

const getRedirectUrl = (path = '/') => `${window.location.origin}${path}`;

const enrichUser = async (user) => {
  if (!user) return null;

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('role, full_name, email')
    .eq('id', user.id)
    .maybeSingle();

  return {
    ...user,
    email: user.email || profile?.email,
    full_name: profile?.full_name || user.user_metadata?.full_name || '',
    role: profile?.role || user.user_metadata?.role || user.app_metadata?.role || 'user',
  };
};

const getCurrentUser = async () => {
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;

  if (!sessionData.session?.access_token) {
    return null;
  }

  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  return enrichUser(data.user);
};

export const authService = {
  me: getCurrentUser,

  currentUser: getCurrentUser,

  isAuthenticated: async () => {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    return Boolean(data.session);
  },

  login: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return enrichUser(data.user);
  },

  loginViaEmailPassword: (email, password) => authService.login(email, password),

  loginWithProvider: async (provider = 'google', redirectTo = '/admin') => {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: getRedirectUrl(redirectTo),
      },
    });
    if (error) throw error;
    return data;
  },

  register: async ({ email, password }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: getRedirectUrl('/admin'),
      },
    });
    if (error) throw error;
    return data;
  },

  verifyOtp: async ({ email, otpCode }) => {
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token: otpCode,
      type: 'signup',
    });
    if (error) throw error;
    return {
      ...data,
      access_token: data.session?.access_token,
    };
  },

  resendOtp: async (email) => {
    const { data, error } = await supabase.auth.resend({
      type: 'signup',
      email,
    });
    if (error) throw error;
    return data;
  },

  resetPasswordRequest: async (email) => {
    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: getRedirectUrl('/reset-password'),
    });
    if (error) throw error;
    return data;
  },

  resetPassword: async ({ newPassword }) => {
    const { data, error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw error;
    return data;
  },

  setToken: async (accessToken) => {
    if (!accessToken) return null;
    const { data, error } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: '',
    });
    if (error) throw error;
    return data;
  },

  logout: async (redirectUrl) => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    if (typeof redirectUrl === 'string') {
      window.location.href = redirectUrl;
    }
  },

  redirectToLogin: (nextUrl) => {
    const next = nextUrl ? `?next=${encodeURIComponent(nextUrl)}` : '';
    window.location.href = `/login${next}`;
  },

  updateMe: async (data) => {
    const { data: result, error } = await supabase.auth.updateUser({ data });
    if (error) throw error;
    return enrichUser(result.user);
  },

  onAuthStateChange: (callback) => {
    const { data } = supabase.auth.onAuthStateChange(async (event, session) => {
      const user = session?.user ? await enrichUser(session.user) : null;
      callback(event, session, user);
    });
    return data.subscription;
  },
};

const defaultEntities = new Proxy({}, {
  get: () => ({
    filter: async () => [],
    get: async () => null,
    create: async () => ({}),
    update: async () => ({}),
    delete: async () => ({}),
  }),
});

globalThis.__B44_DB__ = {
  ...(globalThis.__B44_DB__ || {}),
  entities: globalThis.__B44_DB__?.entities ?? defaultEntities,
  auth: authService,
};

export default authService;
