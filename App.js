import React, { useState, useEffect } from 'react';
import { SafeAreaView } from 'react-native';
import { Provider as PaperProvider } from 'react-native-paper';
import AuthScreen from './screens/AuthScreen';
import ChatScreen from './screens/ChatScreen';
import { supabase } from './utils/supabase';

export default function App() {
  const [session, setSession] = useState(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getSession();
      setSession(data?.session ?? null);
    })();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => listener?.subscription?.unsubscribe?.();
  }, []);

  return (
    <PaperProvider>
      <SafeAreaView style={{ flex: 1 }}>
        {session ? <ChatScreen session={session} /> : <AuthScreen />}
      </SafeAreaView>
    </PaperProvider>
  );
}
