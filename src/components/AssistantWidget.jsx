import { useEffect, useRef, useState } from 'react';
import { MessageCircle, SendHorizontal, X } from 'lucide-react';
import { Button } from './ui/button';
import { chatbotService } from '../services/chatbotService';

const ALLOWED_ROLES = new Set(['USER', 'CUSTOMER']);

export default function AssistantWidget({ role, open, onOpenChange }) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = typeof open === 'boolean';
  const isOpen = isControlled ? open : internalOpen;
  const setIsOpen = (value) => {
    const next = typeof value === 'function' ? value(isOpen) : value;
    if (!isControlled) {
      setInternalOpen(next);
    }
    onOpenChange?.(next);
  };
  const [bootStatus, setBootStatus] = useState('idle'); // idle | loading | ready | error
  const [messages, setMessages] = useState([
    { id: 0, from: 'bot', text: 'Hello! I am the Eco Assistant. Ask me about products, recommendations, or orders.' },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);

  const canRender = !role || ALLOWED_ROLES.has(role);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const openHandler = () => setIsOpen(true);
    const toggleHandler = () => setIsOpen((prev) => !prev);

    window.addEventListener('open-assistant', openHandler);
    window.addEventListener('toggle-assistant', toggleHandler);
    window.ecoAssistant = {
      open: () => setIsOpen(true),
      close: () => setIsOpen(false),
      toggle: () => setIsOpen((prev) => !prev),
    };

    return () => {
      window.removeEventListener('open-assistant', openHandler);
      window.removeEventListener('toggle-assistant', toggleHandler);
      delete window.ecoAssistant;
    };
  }, []);

  useEffect(() => {
    if (!isOpen || bootStatus !== 'idle') {
      return;
    }

    let cancelled = false;
    const boot = async () => {
      try {
        setBootStatus('loading');
        const health = await chatbotService.health();
        if (cancelled) return;
        const summary = `Assistant ready. Backend status: ${health?.status || 'unknown'}. Products loaded: ${health?.product_count ?? 'N/A'}.`;
        setMessages((prev) => [...prev, { id: prev.length, from: 'bot', text: summary }]);

        const recs = await chatbotService.recommend('Organic Cotton T-Shirt');
        if (cancelled || !recs.length) {
          setBootStatus('ready');
          return;
        }

        const recMsg = `You might like:\n${recs.map((item) => `• ${item}`).join('\n')}`;
        setMessages((prev) => [...prev, { id: prev.length + 1, from: 'bot', text: recMsg }]);
        setBootStatus('ready');
      } catch (error) {
        if (cancelled) return;
        setBootStatus('error');
        setMessages((prev) => [
          ...prev,
          { id: prev.length, from: 'bot', text: `Assistant is offline: ${error.message}` },
        ]);
      }
    };

    boot();
    return () => {
      cancelled = true;
    };
  }, [isOpen, bootStatus]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || sending) return;

    const userMessage = { id: Date.now(), from: 'user', text: trimmed };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setSending(true);

    try {
      const reply = await chatbotService.chat(trimmed);
      setMessages((prev) => [...prev, { id: Date.now(), from: 'bot', text: reply }]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { id: Date.now(), from: 'bot', text: `Sorry, I could not respond: ${error.message}` },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  if (!canRender) return null;

  if (!isOpen) {
    return (
      <Button
        className="fixed bottom-6 right-6 z-40 shadow-lg"
        size="lg"
        onClick={() => setIsOpen(true)}
      >
        <MessageCircle className="w-5 h-5 mr-2" />
        Eco Assistant
      </Button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-40 w-80 bg-white border rounded-xl shadow-2xl flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 border-b bg-emerald-600 text-white rounded-t-xl">
        <div>
          <p className="text-sm font-semibold">Eco Assistant</p>
          <p className="text-xs text-emerald-100">
            {bootStatus === 'error' ? 'Offline' : bootStatus === 'loading' ? 'Connecting…' : 'Online'}
          </p>
        </div>
        <Button variant="ghost" size="icon" className="text-white hover:bg-emerald-500" onClick={() => setIsOpen(false)}>
          <X className="w-4 h-4" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 max-h-80">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`text-sm rounded-lg px-3 py-2 whitespace-pre-line ${
              msg.from === 'user' ? 'bg-emerald-50 text-emerald-900 ml-6 text-right' : 'bg-gray-100 text-gray-800 mr-6'
            }`}
          >
            {msg.text}
          </div>
        ))}
        <div ref={endRef} />
      </div>

      <div className="border-t p-3 space-y-2">
        <textarea
          rows={2}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={handleKeyDown}
          className="w-full border rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          placeholder="Ask about eco products, orders, or returns"
        />
        <Button className="w-full" onClick={handleSend} disabled={sending || !input.trim()}>
          <SendHorizontal className="w-4 h-4 mr-2" />
          {sending ? 'Sending…' : 'Send'}
        </Button>
      </div>
    </div>
  );
}
