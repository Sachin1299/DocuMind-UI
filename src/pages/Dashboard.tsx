import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Send, FileText, Bot, User, 
  LogOut, FolderOpen, X
} from 'lucide-react';
import { authService } from '../services/auth.service';
import { documentService } from '../services/document.service';
import { chatService } from '../services/chat.service';
import { UserFileResponse } from '../services/types';
import { useNavigate } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [documents, setDocuments] = useState<UserFileResponse[]>([]);
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDocuments();
    setMessages([
      { id: '1', role: 'ai', content: 'Hello! I am DocuMind AI. Select one or more documents from the sidebar to ask specific questions, or just ask a general question about your knowledge base.' }
    ]);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchDocuments = async () => {
    try {
      const res = await documentService.getDocuments();
      setDocuments(res.data);
    } catch (err) {
      console.error('Failed to fetch documents', err);
    }
  };

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      await documentService.upload(file);
      fetchDocuments();
    } catch (err) {
      alert('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = { id: Date.now().toString(), role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    const currentInput = input;
    setInput('');
    setLoading(true);

    try {
      const res = await chatService.ask({
        question: currentInput,
        documentIds: selectedDocIds.length > 0 ? selectedDocIds : undefined
      });
      
      const aiMsg = { 
        id: (Date.now() + 1).toString(), 
        role: 'ai', 
        content: res.data.answer,
        suggestions: res.data.suggestions,
        ambiguity: res.data.ambiguity
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      setMessages(prev => [...prev, { id: 'err', role: 'ai', content: 'Sorry, I encountered an error processing your request.' }]);
    } finally {
      setLoading(false);
    }
  };

  const toggleDocSelection = (id: string) => {
    setSelectedDocIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', overflow: 'hidden' }}>
      {/* Sidebar */}
      <aside className="glass" style={{ width: '320px', margin: '0.75rem', marginRight: '0', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)' }}>
          <h2 style={{ color: 'var(--primary)', marginBottom: '1.5rem', fontSize: '1.5rem' }}>DocuMind</h2>
          
          <label className="button-primary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontSize: '0.875rem', cursor: 'pointer' }}>
            <Plus size={18} />
            {uploading ? 'Analyzing...' : 'Upload Document'}
            <input type="file" hidden onChange={handleFileUpload} accept=".pdf,.docx,.txt" disabled={uploading} />
          </label>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', paddingLeft: '0.5rem' }}>
            Your Knowledge Base
          </p>
          
          {documents.map(doc => (
            <motion.div
              key={doc.documentId}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => toggleDocSelection(doc.documentId)}
              style={{
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-md)',
                background: selectedDocIds.includes(doc.documentId) ? 'var(--primary-light)' : 'transparent',
                border: selectedDocIds.includes(doc.documentId) ? '1px solid var(--primary)' : '1px solid transparent',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                transition: 'var(--transition)'
              }}
            >
              <div style={{ color: selectedDocIds.includes(doc.documentId) ? 'var(--primary)' : 'var(--text-muted)' }}>
                <FileText size={20} />
              </div>
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <p style={{ fontSize: '0.875rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{doc.fileName}</p>
                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{new Date(doc.createdAt).toLocaleDateString()}</p>
              </div>
            </motion.div>
          ))}

          {documents.length === 0 && !uploading && (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              <FolderOpen size={32} style={{ marginBottom: '1rem', opacity: 0.5 }} />
              <p style={{ fontSize: '0.875rem' }}>No documents yet.</p>
            </div>
          )}
        </div>

        <div style={{ padding: '1rem', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button onClick={handleLogout} style={{ color: '#f87171', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', margin: '0.75rem' }}>
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <AnimatePresence>
            {messages.map((msg, index) => (
              <motion.div
                key={msg.id || index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  display: 'flex',
                  gap: '1rem',
                  maxWidth: '80%',
                  alignSelf: msg.role === 'ai' ? 'flex-start' : 'flex-end',
                  flexDirection: msg.role === 'ai' ? 'row' : 'row-reverse'
                }}
              >
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: msg.role === 'ai' ? 'var(--primary)' : 'rgba(255,255,255,0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  {msg.role === 'ai' ? <Bot size={18} color="white" /> : <User size={18} />}
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <div className="glass" style={{
                    padding: '1rem 1.25rem',
                    background: msg.role === 'ai' ? 'var(--bg-card)' : 'var(--primary)',
                    color: 'white',
                    borderRadius: 'var(--radius-md)'
                  }}>
                    <p style={{ fontSize: '0.925rem', lineHeight: 1.5 }}>{msg.content}</p>
                  </div>
                  
                  {msg.suggestions && msg.suggestions.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                      {msg.suggestions.map((s: string, i: number) => (
                        <button
                          key={i}
                          onClick={() => setInput(s)}
                          style={{
                            fontSize: '0.75rem',
                            padding: '0.4rem 0.8rem',
                            borderRadius: '100px',
                            background: 'rgba(255,255,255,0.05)',
                            border: '1px solid var(--border)',
                            color: 'var(--text-muted)'
                          }}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {loading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ alignSelf: 'flex-start', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <Bot size={18} color="var(--primary)" />
              <div style={{ display: 'flex', gap: '3px' }}>
                <motion.div animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1 }} style={{ width: '4px', height: '4px', background: 'var(--primary)', borderRadius: '50%' }} />
                <motion.div animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} style={{ width: '4px', height: '4px', background: 'var(--primary)', borderRadius: '50%' }} />
                <motion.div animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} style={{ width: '4px', height: '4px', background: 'var(--primary)', borderRadius: '50%' }} />
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div style={{ padding: '0 1rem 1rem' }}>
          {selectedDocIds.length > 0 && (
            <div style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Focusing on:</span>
              {selectedDocIds.map(id => {
                const doc = documents.find(d => d.documentId === id);
                return (
                  <div key={id} style={{
                    fontSize: '0.7rem',
                    background: 'rgba(99, 102, 241, 0.2)',
                    color: 'var(--primary)',
                    padding: '0.2rem 0.5rem',
                    borderRadius: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.3rem'
                  }}>
                    {doc?.fileName}
                    <X size={12} style={{ cursor: 'pointer' }} onClick={() => toggleDocSelection(id)} />
                  </div>
                );
              })}
            </div>
          )}
          
          <form onSubmit={handleSend} className="glass" style={{
            display: 'flex',
            alignItems: 'center',
            padding: '0.5rem 0.5rem 0.5rem 1.25rem',
            gap: '1rem'
          }}>
            <input
              type="text"
              placeholder={selectedDocIds.length > 0 ? "Ask about selected docs..." : "Ask me anything..."}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              style={{ flex: 1, background: 'transparent', border: 'none', padding: '0.5rem 0' }}
              disabled={loading}
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              style={{
                width: '40px',
                height: '40px',
                borderRadius: 'var(--radius-md)',
                background: input.trim() ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white'
              }}
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
