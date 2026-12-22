'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import type { Database, Profile } from '@/types/database';

interface SignInResult {
  error: string | null;
  profile: Profile | null;
}

interface AuthContextValue {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  isConfigured: boolean;
  signIn: (email: string, password: string) => Promise<SignInResult>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function isValidHttpUrl(value: string): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const isSupabaseConfiguredEnv =
  isValidHttpUrl(process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? '') &&
  (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? '').length > 0;

let supabaseModulePromise: Promise<SupabaseClient<Database> | null> | null =
  null;

function loadSupabaseClient(): Promise<SupabaseClient<Database> | null> {
  if (!isSupabaseConfiguredEnv) return Promise.resolve(null);
  if (!supabaseModulePromise) {
    supabaseModulePromise = import('@/lib/supabase').then(
      (mod) => mod.supabase
    );
  }
  return supabaseModulePromise;
}

async function fetchProfile(
  client: SupabaseClient<Database>,
  userId: string
): Promise<Profile | null> {
  const { data, error } = await client
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error || !data) {
    return null;
  }
  return data;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfiguredEnv);

  useEffect(() => {
    if (!isSupabaseConfiguredEnv) {
      return;
    }

    let isMounted = true;
    let unsubscribe: (() => void) | null = null;

    async function hydrateSession() {
      try {
        const client = await loadSupabaseClient();
        if (!client || !isMounted) return;

        const {
          data: { session },
        } = await client.auth.getSession();

        if (!isMounted) return;

        const currentUser = session?.user ?? null;
        setUser(currentUser);

        if (currentUser) {
          const loadedProfile = await fetchProfile(client, currentUser.id);
          if (!isMounted) return;
          if (!loadedProfile || loadedProfile.status !== 'active') {
            await client.auth.signOut();
            if (isMounted) {
              setUser(null);
              setProfile(null);
            }
          } else {
            setProfile(loadedProfile);
          }
        } else {
          setProfile(null);
        }

        const {
          data: { subscription },
        } = client.auth.onAuthStateChange((_event, nextSession) => {
          const nextUser = nextSession?.user ?? null;

          if (!nextUser) {
            setUser(null);
            setProfile(null);
            setLoading(false);
            return;
          }

          void fetchProfile(client, nextUser.id).then(async (loadedProfile) => {
            if (!isMounted) return;
            if (!loadedProfile || loadedProfile.status !== 'active') {
              await client.auth.signOut();
              if (isMounted) {
                setUser(null);
                setProfile(null);
                setLoading(false);
              }
              return;
            }
            setUser(nextUser);
            setProfile(loadedProfile);
            setLoading(false);
          });
        });

        unsubscribe = () => subscription.unsubscribe();
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    void hydrateSession();

    return () => {
      isMounted = false;
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const signIn = useCallback(
    async (email: string, password: string): Promise<SignInResult> => {
      const client = await loadSupabaseClient();
      if (!client) {
        return {
          error:
            'La conexión con Supabase aún no está configurada. Define NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY.',
          profile: null,
        };
      }

      const { data, error } = await client.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error || !data.user) {
        return {
          error:
            'Correo o contraseña incorrectos. Verifica tus datos e inténtalo de nuevo.',
          profile: null,
        };
      }

      const loadedProfile = await fetchProfile(client, data.user.id);
      if (!loadedProfile) {
        await client.auth.signOut();
        return {
          error:
            'Tu cuenta aún no tiene un perfil asignado en LingoBridge. Contacta al administrador.',
          profile: null,
        };
      }

      if (loadedProfile.status !== 'active') {
        await client.auth.signOut();
        return {
          error:
            'Tu cuenta está inactiva o pendiente de aprobación. Contacta al administrador.',
          profile: null,
        };
      }

      setUser(data.user);
      setProfile(loadedProfile);
      return { error: null, profile: loadedProfile };
    },
    []
  );

  const signOut = useCallback(async () => {
    const client = await loadSupabaseClient();
    if (client) {
      await client.auth.signOut();
    }
    setUser(null);
    setProfile(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      loading,
      isConfigured: isSupabaseConfiguredEnv,
      signIn,
      signOut,
    }),
    [user, profile, loading, signIn, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe utilizarse dentro de un AuthProvider.');
  }
  return ctx;
}
