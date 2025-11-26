// frontend/screens/ChatScreen.jsx
import React, { useState, useRef } from 'react';
import { View, FlatList, TextInput as RNTextInput, Text, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView, Platform } from 'react-native';
import axios from 'axios';
import Constants from 'expo-constants';
import { supabase } from '../utils/supabase';

const AGENT_URL = Constants.expoConfig.extra.AGENT_URL;

export default function ChatScreen({ session }) {
  const [messages, setMessages] = useState([
    { id: 'm0', from: 'bot', text: 'Halo — saya chat agent. Ketik: "search tesla" atau "quote: AAPL".' }
  ]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [expandedToolId, setExpandedToolId] = useState(null);
  const listRef = useRef(null);

  function pushMessage(msg) {
    setMessages(prev => [...prev, msg]);
    // scroll to bottom after short delay
    setTimeout(() => {
      listRef.current?.scrollToEnd?.({ animated: true });
    }, 100);
  }

  async function send() {
    if (!text.trim()) return;
    const userText = text.trim();
    const userMsg = { id: String(Date.now()), from: 'user', text: userText };
    pushMessage(userMsg);
    setText('');
    setLoading(true);
    setErrorMsg('');

    try {
      const res = await axios.post(AGENT_URL, { user: userText }, { timeout: 30000 });
      const data = res.data;

      if (data.type === 'direct') {
        pushMessage({ id: String(Date.now()+1), from: 'bot', text: data.assistant });
      } else if (data.type === 'tool_result') {
        // agent returns assistant final answer plus tool_result object
        const assistantText = data.assistant || '[no assistant text]';
        const toolPayload = data.tool_result;
        // push assistant summary
        pushMessage({ id: String(Date.now()+2), from: 'bot', text: assistantText, meta: { tool: data.tool, tool_result: toolPayload } });
      } else {
        // unknown shape — show raw
        pushMessage({ id: String(Date.now()+3), from: 'bot', text: JSON.stringify(data) });
      }
    } catch (err) {
      console.error("Chat send error:", err);
      // Better error message from axios
      const msg = err.response?.data?.detail || err.message || 'Network Error';
      setErrorMsg(String(msg));
      pushMessage({ id: String(Date.now()+4), from: 'bot', text: `Error: ${msg}` });
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    await supabase.auth.signOut();
  }

  function renderItem({ item }) {
    const isUser = item.from === 'user';
    const toolMeta = item.meta?.tool_result ?? item.meta?.tool_result ?? item.meta?.tool_result;
    return (
      <View style={[styles.msgWrap, isUser ? styles.userWrap : styles.botWrap]}>
        <View style={[styles.msgBubble, isUser ? styles.userBubble : styles.botBubble]}>
          <Text style={styles.msgText}>{item.text}</Text>
          {toolMeta && (
            <TouchableOpacity
              style={styles.expandBtn}
              onPress={() => setExpandedToolId(expandedToolId === item.id ? null : item.id)}
            >
              <Text style={styles.expandText}>{expandedToolId === item.id ? "Sembunyikan detail" : "Lihat detail"}</Text>
            </TouchableOpacity>
          )}
          {expandedToolId === item.id && toolMeta && (
            <ScrollView style={styles.toolBox}>
              <Text style={styles.toolTitle}>Tool: {item.meta.tool}</Text>
              <Text style={styles.toolJson}>{JSON.stringify(toolMeta, null, 2)}</Text>
            </ScrollView>
          )}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Chatbot (Agent + MCP)</Text>
        <TouchableOpacity onPress={logout}>
          <Text style={styles.logout}>Logout</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={i => i.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 12, paddingBottom: 20 }}
      />

      {errorMsg ? <Text style={styles.err}>{errorMsg}</Text> : null}

      <View style={styles.inputRow}>
        <RNTextInput
          value={text}
          onChangeText={setText}
          placeholder='Contoh: "search tesla" atau "quote: AAPL"'
          onSubmitEditing={send}
          style={styles.input}
          editable={!loading}
        />
        <TouchableOpacity style={[styles.sendBtn, loading && styles.sendBtnDisabled]} onPress={send} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.sendText}>Kirim</Text>}
        </TouchableOpacity>
      </View>
    </View>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { padding: 12, borderBottomWidth: 1, borderColor: '#eee', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle: { fontSize: 16, fontWeight: '700' },
  logout: { color: '#d00' },
  msgWrap: { marginVertical: 6, flexDirection: 'row' },
  userWrap: { justifyContent: 'flex-end', paddingLeft: 60 },
  botWrap: { justifyContent: 'flex-start', paddingRight: 60 },
  msgBubble: { padding: 10, borderRadius: 10, maxWidth: '85%' },
  userBubble: { backgroundColor: '#d1f0ff' },
  botBubble: { backgroundColor: '#f1f1f1' },
  msgText: { fontSize: 14, color: '#111' },
  inputRow: { flexDirection: 'row', padding: 10, borderTopWidth: 1, borderColor: '#eee' },
  input: { flex: 1, borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, marginRight: 8 },
  sendBtn: { backgroundColor: '#111', paddingHorizontal: 14, justifyContent: 'center', borderRadius: 8 },
  sendBtnDisabled: { opacity: 0.6 },
  sendText: { color: '#fff', fontWeight: '700' },
  err: { color: 'red', padding: 8, textAlign: 'center' },
  expandBtn: { marginTop: 8 },
  expandText: { color: '#0066cc', fontWeight: '600' },
  toolBox: { marginTop: 8, backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd', padding: 8, borderRadius: 6, maxHeight: 220 },
  toolTitle: { fontWeight: '700', marginBottom: 6 },
  toolJson: { fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace', fontSize: 12, color: '#333' }
});
